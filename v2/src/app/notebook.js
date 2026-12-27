import { reading } from './lessons.js'
import { node,button,select,options } from './elements.js'
import { fraction,geometry } from './diagrams.js'
import { hintsFor } from '../content/hints.js'
import { correction,labels } from './interactive.js'
import { subjects,difficulties } from '../content/catalogue.js'
import { skillLabel } from '../content/skills.js'
import { grades } from '../domain/family.js'
import { category,topicFor,hasVariant } from '../engine/notebook.js'
import { readNotebook,readMistake } from '../storage/notebook.js'
import { storageMessage } from '../storage/database.js'
import './notebook.css'

const page=document.querySelector('#notebook')
const content=document.querySelector('#notebook-content')
const date=new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium',timeStyle:'short'})
const stamp=time=>time===undefined?'Date inconnue':date.format(time)
const kinds={calculation:'Résultat du calcul à revoir',incomplete:'Réponse incomplète'}
const link=(text,href)=>{
  const a=node('a',text,'cancel')
  a.href=href
  return a
}

function attempts(item) {
  const history=node('details',null,'trial-log')
  const list=node('ol')
  history.append(node('summary','Mes essais dans le carnet · '+item.attempts.length),list)
  history.ontoggle=()=>{
    if (!history.open || list.childElementCount) return
    for (const trial of item.attempts) {
      const what=trial.kind==='same'?'Même exercice':'Exercice similaire'
      const result=trial.correct?'Réussi':'À reprendre'
      list.append(node('li',stamp(trial.completedAt)+' · '+what+' · '+result+
        (trial.helped?' avec aide':' sans aide enregistrée')))
    }
  }
  return history
}

function entry(item,profile,child,request) {
  const detail=node('details',null,'panel mistake')
  const summary=node('summary')
  const topic=topicFor(item)
  const {group}=item
  const status=item.resolved?'Consolidé':item.attempts.length?'Retravaillé':'À pratiquer'
  summary.append(node('span',item.grade+' · '+subjects[item.subject],'context'),
    node('strong',topic?.label ?? item.notion),node('span',status,'tag'),
    node('small',labels[item.mode]+' · '+difficulties[item.level]+' · Question '+(item.index+1)),
    node('small',stamp(item.completedAt)))
  const body=node('div')
  detail.append(summary,body)
  detail.ontoggle=async()=>{
    if (!detail.open || body.childElementCount) return
    body.replaceChildren(node('p','Ouverture de ton exercice…'))
    const ref={id:item.id,index:item.index}
    try {
      const q=await readMistake(profile,ref,child.revision)
      if (!detail.isConnected) return
      body.replaceChildren(node('p',skillLabel(item.skill),'context'))
      if (!item.resolved && group.recurring) body.append(node('p',
        'Tu as rencontré cette difficulté sur plusieurs exercices et séances à ce niveau. On reprend ensemble ?','encourage'))
      else if (!item.resolved) body.append(node('p','Trop peu d’exemples différents pour parler d’une difficulté répétée.'))
      const kind=category(q)
      if (kind) body.append(node('b',kinds[kind]))
      body.append(node('h4',q.prompt))
      if (q.choices) body.append(node('p','Choix proposés · '+q.choices.join(' / ')))
      if (q.replayable && q.visual) {
        if (q.notion==='associer') body.append(node('p','Résultats proposés · '+q.visual.options.join(' / ')))
        if (q.notion==='droite') body.append(node('p','Graduations de gauche à droite · A — B — C — D — E'))
        if (q.notion==='fraction') body.append(fraction(q.visual))
        if (['rectangle','pythagore'].includes(q.notion)) body.append(geometry(q.visual))
      }
      if (!q.replayable) body.append(node('p','Ce corrigé ancien n’a pas pu être vérifié.'))
      body.append(correction(q))
      if (item.resolved) body.append(node('p','Tu as réussi plusieurs exercices différents depuis cette séance. Bravo pour tes progrès !','encourage'))
      if (item.attempts.length) {
        const latest=item.attempts[0]
        body.append(node('p',latest.correct?'Bravo, tu as réussi ton dernier essai'+(latest.helped?' avec un coup de pouce !':' !'):
          'Tu as déjà réessayé. Prends le temps de relire l’explication.','encourage'),attempts(item))
      }
      if (!topic || !q.replayable) {
        body.append(node('p','Le corrigé est conservé. Cet exercice ne peut pas être relancé dans cette version.'))
        return
      }
      const method=node('details')
      method.append(node('summary','Comment faire ?'))
      for (const hint of hintsFor({mode:'learning',question:q,grade:item.grade})) method.append(node('p',hint))
      body.append(method)
      reading(body,item.grade,item.notion)
      const start=kind=>request({id:child.id,revision:child.revision,retry:ref,kind})
      body.append(node('p','Tu peux t’exercer sans changer tes notes.'),
        q.outsideRange?node('p','Le nouveau trajet utilise des nombres jusqu’à 30.'):button('Refaire cet exercice',()=>start('same')))
      if (hasVariant(item)) body.append(button('Essayer un exercice similaire',()=>start('similar'),'cancel'))
    } catch (error) {
      if (detail.isConnected) body.textContent=storageMessage(error)
    }
  }
  return detail
}

function display(book,profile,child,request) {
  content.replaceChildren()
  if (book.blocked) {
    const box=node('section',null,'panel')
    const exam=book.blocked==='assessment'
    box.append(node('h3',exam?'Évaluation en cours':'Une séance en cours'),
      node('p','Ton carnet sera disponible après la séance. Tu peux la reprendre à ton rythme.'),
      link('Retrouver ma séance',exam?'#evaluation':'#entrainement'))
    content.append(box)
    return
  }
  if (book.skipped) content.append(node('p','Archives incompatibles laissées de côté · '+book.skipped))
  if (book.after!==undefined) content.append(node('p','Tes anciens corrigés restent dans Progression après le nouveau départ.'))
  if (!book.items.length) {
    const empty=node('section',null,'panel')
    empty.append(node('h3','Ton carnet est prêt !'),
      node('p','Quand une réponse sera à revoir après une séance, tu pourras la retrouver ici et réessayer.'),
      link('M’entraîner','#entrainement'))
    content.append(empty)
    return
  }
  const tools=node('section',null,'panel notebook-tools')
  const grid=node('div',null,'field-grid')
  const status=select(grid,'Je cherche','status')
  options(status,[['active','À pratiquer'],['tried','Retravaillés'],['resolved','Consolidés']],'Tous mes exercices')
  status.value='active'
  const subject=select(grid,'Matière','subject')
  options(subject,Object.entries(subjects))
  const refine=node('details')
  const extra=node('div',null,'field-grid')
  const grade=select(extra,'Classe','grade')
  options(grade,grades.map(g=>[g,g]))
  const mode=select(extra,'Mode','mode')
  options(mode,Object.entries(labels),'Tous')
  const skill=select(extra,'Compétence','skill')
  const notion=select(extra,'Notion','notion')
  refine.append(node('summary','Plus de filtres'),extra)
  tools.append(node('h3','Le carnet de '+child.name),grid,refine)
  const count=node('p',null,'context')
  count.setAttribute('role','status')
  const cards=node('div')
  const more=button('Voir la suite',()=>load(true),'cancel')
  content.append(tools,count,cards,more)
  let offset,filtered
  function load(focus) {
    let first
    for (const item of filtered.slice(offset,offset+6)) {
      const card=entry(item,profile,child,request)
      first ??=card
      cards.append(card)
      offset++
    }
    more.hidden=offset>=filtered.length
    if (focus) first?.querySelector('summary').focus()
  }
  function render() {
    const matches=(t,field)=>!field.value || t[field.name]===field.value
    const groups=book.groups.filter(t=>matches(t,subject) && matches(t,grade) && t.failed)
    options(skill,new Map(groups.map(t=>[t.skill,skillLabel(t.skill)])))
    options(notion,new Map(groups.filter(t=>matches(t,skill)).map(t=>[t.notion,topicFor(t)?.label ?? t.notion])))
    filtered=book.items.filter(t=>[grade,mode,subject,skill,notion].every(f=>matches(t,f)) &&
      (!status.value || (status.value==='active'?!t.resolved:status.value==='resolved'?t.resolved:t.attempts.length)))
    offset=0
    cards.replaceChildren()
    count.textContent=filtered.length?filtered.length+(filtered.length===1?' exercice':' exercices')+' · Ouvre une carte pour comprendre et réessayer.':
      'Aucun exercice dans cette sélection. Tu peux changer les filtres.'
    load(false)
  }
  tools.onchange=render
  render()
}

export function initNotebook(db,request) {
  let child,version=0,visible=false
  function sync(next,force=false) {
    if (!force && visible===!page.hidden && child?.id===next?.id && child?.revision===next?.revision) return
    visible=!page.hidden
    child=next
    const token=++version
    content.replaceChildren()
    if (!visible) return
    if (!next) {
      const guest=node('section',null,'panel')
      guest.append(node('h3','Mode invité'),node('p','Tes corrigés sont disponibles à la fin de ta séance. Aucun carnet personnel n’est conservé.'),
        link('M’entraîner','#entrainement'))
      return content.append(guest)
    }
    const profile=db.forProfile(next.id)
    content.append(node('p','Ouverture du carnet…'))
    readNotebook(profile,next.revision).then(book=>{
      if (token===version) display(book,profile,next,request)
    }).catch(error=>{
      if (token===version) content.replaceChildren(node('p',storageMessage(error)),button('Réessayer',()=>sync(next,true)))
    })
  }
  document.addEventListener('visibilitychange',()=>{
    if (!visible || !child) return
    if (document.hidden) {
      version++
      content.replaceChildren()
    } else sync.refresh()
  })
  sync.refresh=()=>{if (visible && child) sync(child,true)}
  return sync
}
