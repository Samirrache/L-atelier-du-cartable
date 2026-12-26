import { listen } from './speech.js'
import { node,button } from './elements.js'
import { grades } from '../domain/family.js'
import { difficulties } from '../content/catalogue.js'
import { games,checkGame } from '../engine/games.js'
import { gameClient } from '../storage/games.js'
import { storageMessage } from '../storage/database.js'
import { bindDraft } from './drafts.js'
import { boardFor } from './game-board.js'
import './games.css'

const section = document.querySelector('#games')
const stage = document.querySelector('#game-stage')
const alert = document.querySelector('#game-alert')
const dialog = document.querySelector('#game-confirm')
const paper = document.querySelector('#game-print')
const title = g=>games[g.kind][0]
const subtitle = g=>g.grade+' · '+difficulties[g.level]

function printPages(g) {
  paper.replaceChildren()
  for (const mode of ['blank','solution']) {
    const page = node('article')
    page.append(node('h2',(mode==='blank'?'':'Corrigé · ')+title(g)),node('p',subtitle(g)),boardFor(g,mode).box)
    paper.append(page)
  }
}

function selection(box,name,choices,value) {
  const label = node('label',name)
  const picker = node('select')
  choices.forEach(item=>picker.add(new Option(item,item)))
  picker.value = value
  label.append(picker)
  box.append(label)
  return picker
}

export function initGames(db) {
  let client, profile, visible = false, version = 0, draft, options, busy = false
  let pending = Promise.resolve()
  function clear() {
    draft?.detach()
    draft = null
    stage.replaceChildren()
    paper.replaceChildren()
    dialog.close()
    dialog.querySelector('.danger').onclick = null
    alert.textContent = ''
  }
  function back() {
    const link = node('a','Retour à M’entraîner','back-home')
    link.href = '#entrainement'
    return link
  }
  function show(panel) {
    clear()
    stage.append(panel,back())
    const heading = panel.querySelector('h3')
    heading.tabIndex = -1
    heading.focus({preventScroll:true})
    window.scrollTo(0,0)
  }
  function reload() {
    run(c=>c.resume(),menu)
  }
  async function run(operation,render) {
    if (busy) return
    busy = true
    alert.textContent=''
    const token = version
    const current = client
    const controls = [...stage.querySelectorAll('button:enabled, input:enabled, select:enabled')]
    controls.forEach(el=>el.disabled=true)
    const saving = draft?.flush()
    try {
      await pending.catch(()=>{})
      if (token!==version) return
      const error = await saving
      if (error) throw error
      pending = operation(current)
      const view = await pending
      if (token===version && location.hash==='#jeux') render(view)
    } catch (error) {
      if (token!==version) return
      if (error.name==='ConflictError' || !stage.childElementCount) {
        clear()
        const retry = button('Relire la partie',reload)
        stage.append(retry,back())
        retry.focus()
      }
      alert.textContent = storageMessage(error)
      if (error.name!=='ConflictError') alert.focus()
    } finally {
      if (token===version) busy=false
      controls.forEach(el=>el.disabled=false)
    }
  }
  function confirm(message,action,accept) {
    dialog.querySelector('h2').textContent=message
    const button = dialog.querySelector('.danger')
    button.textContent=action
    button.onclick=()=>{dialog.close(); accept()}
    dialog.showModal()
  }
  dialog.querySelector('.cancel').onclick=()=>dialog.close()

  function start(view,settings) {
    options = settings
    run(c=>c.start(settings,view),play)
  }
  function menu(view) {
    const panel = node('div',null,'panel')
    if (view?.status==='question') {
      const g = view.question
      panel.append(node('h3','Ta partie en cours'),node('p',title(g)+' · '+subtitle(g)),
        button('Reprendre la partie',()=>run(c=>c.resume(),next=>next?.status==='question'?play(next):menu(next))),
        button('Abandonner la partie',()=>confirm('Effacer cette partie sans résultat ?','Confirmer l’abandon',
          ()=>run(c=>c.abandon(view),menu)),'danger'))
    } else {
      panel.append(node('h3','À quoi veux-tu jouer ?'),node('p','Prends ton temps. Les jeux ne changent pas tes notes.'))
      const settings = node('div',null,'game-settings')
      const grade = selection(settings,'Classe',grades,options?.grade ?? profile?.grade ?? 'CP')
      const level = selection(settings,'Difficulté',difficulties,difficulties[options?.level ?? 0])
      const list = node('div',null,'game-list')
      for (const [kind,[name,description,icon]] of Object.entries(games)) {
        const item = button('',()=>start(view,{kind,grade:grade.value,level:level.selectedIndex}),'game-choice')
        const image = node('img')
        Object.assign(image,{src:'/icons/'+icon+'.svg',alt:''})
        const body = node('span')
        body.append(node('strong',name),node('span',description))
        item.append(image,body)
        list.append(item)
      }
      panel.append(settings,list)
      if (view?.status==='completed') panel.append(button('Revoir la dernière partie',()=>result(view),'cancel'))
    }
    panel.append(node('p',profile?'Ta partie est enregistrée sur cet appareil.':
      'Mode invité · La partie disparaît si tu recharges ou fermes cet onglet.','game-note'))
    show(panel)
  }

  function play(view) {
    const g = view.question
    const panel = node('div',null,'panel')
    const form = node('form')
    form.autocomplete='off'
    const board = boardFor(g,'play',view.draft?.fields)
    const finish = ()=>run(c=>c.finish(view),result)
    form.append(readGame(board.box),node('button','Vérifier','action'))
    form.onsubmit = event=>{
      event.preventDefault()
      const errors = checkGame(g,board.values)
      if (!errors.length) return finish()
      const messages = {
        memory:'Continue à retourner les cartes pour former toutes les paires.',
        search:'Il reste des mots à trouver. Regarde les lettres de départ.',
        logic:'Vérifie chaque ligne et chaque colonne. Un chiffre ne peut apparaître qu’une fois.',
        crossword:'Relis les définitions et regarde les lettres communes.',
        paint:'Reprends les calculs de la légende puis compare les couleurs.',
        riddle:'Relis les deux indices et essaie un autre nombre.',
      }
      board.live.textContent = messages[g.kind] ?? 'Essaie encore pour les questions suivantes · '+errors.map(i=>i+1).join(', ')+'.'
      board.live.tabIndex=-1
      board.live.focus()
    }
    panel.append(node('h3',title(g)),node('p',subtitle(g),'game-level'),form,
      button('Faire une pause',()=>run(c=>c.resume(),menu),'cancel'),
      button('Imprimer le jeu',()=>window.print(),'cancel'),
      button('Voir la solution',()=>confirm('Terminer cette partie et voir la solution ?','Terminer la partie',finish),'game-end'))
    show(panel)
    printPages(g)
    draft = bindDraft(form,view,client,profile?.id,()=>{
      clear()
      reload()
    })
  }
  function readGame(box,solved=false) {
    const parts=[...box.querySelectorAll('p:not(.game-live), legend, .missing > span, fieldset > strong, .missing > strong')]
    if (parts.length) box.prepend(listen(solved?'Écouter la solution':'Écouter les consignes',()=>parts,box.classList.contains('paint')))
    return box
  }

  function result(view) {
    const g = view.question
    const panel = node('div',null,'panel')
    const heading = node('div',null,'game-result')
    const star = node('img')
    Object.assign(star,{src:'/icons/star.svg',alt:''})
    heading.append(star,node('h3',view.result.solved?'Bravo, tu as réussi !':'Bien essayé !'),
      node('p',view.result.solved?'Tu peux expliquer ta méthode à quelqu’un.':'Regarde la solution à ton rythme.'))
    panel.append(heading,node('h4',title(g)+' · solution'),readGame(boardFor(g,'solution').box,true),
      button('Nouvelle partie',()=>start(view,{grade:g.grade,level:g.level,kind:g.kind})),
      button('Choisir un jeu',reload,'cancel'),button('Imprimer le jeu',()=>window.print(),'cancel'))
    show(panel)
    printPages(g)
  }

  return (child,reset=false)=>{
    const changed = reset || !client || child?.id!==profile?.id
    const active = !section.hidden
    if (!changed && active===visible) return
    const writing = draft?.flush()
    if (writing) pending = writing
    clear()
    version++
    busy=false
    if (changed) {
      client = gameClient(child?db.forProfile(child.id):null)
      options = null
    }
    profile=child
    visible=active
    if (active) reload()
  }
}
