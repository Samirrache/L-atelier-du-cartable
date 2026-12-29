import { spaceFigure } from './diagrams.js'
import { listen } from './speech.js'
import { reading } from './lessons.js'
import { node, button } from './elements.js'
import { clock, fraction, geometry } from './diagrams.js'
import { composed, guided, steps } from '../engine/work.js'
import { hintsFor } from '../content/hints.js'
import './workshop.css'

const changed = input=>input.dispatchEvent(new Event('input',{bubbles:true}))
const label = (control,name)=>control.setAttribute('aria-label',name)

function reorder(box,answer,{items},alphabet) {
  const tiles = node('div',null,'tiles')
  const separator = alphabet?', ':' ; '
  const parse = text=>alphabet?text.trim().split(/[, ;]+/):text.split(separator)
  const saved = parse(answer.value)
  const values = saved.length===items.length && items.every(t=>saved.includes(t)) ? saved : [...items]
  const status = node('p')
  status.setAttribute('role','status')
  let selected = -1
  function draw() {
    Array.from(tiles.children).forEach((tile,i)=>{
      tile.textContent = values[i]
      label(tile,'Place '+(i+1)+' · '+values[i])
      tile.setAttribute('aria-pressed',String(selected===i))
    })
  }
  function swap(i,j) {
    const value = values[i]
    values[i] = values[j]
    values[j] = value
    selected = -1
    draw()
    answer.value = values.join(separator)
    changed(answer)
    status.textContent = 'Ton ordre · '+answer.value
  }
  items.forEach((_,i)=>{
    let dragged = false
    const tile = button('',e=>{
      if (dragged && e.detail) return
      if (selected!==-1 && selected!==i) return swap(selected,i)
      selected = selected===i ? -1 : i
      draw()
      status.textContent = selected===-1?'Sélection annulée.':'Choisis une autre étiquette à échanger avec '+values[i]+'.'
    },'tile')
    const destination = e=>Array.from(tiles.children).indexOf(document.elementFromPoint(e.clientX,e.clientY))
    tile.onpointerdown = e=>{
      if (!e.isPrimary || e.button!==0) return
      dragged = false
      tile.setPointerCapture(e.pointerId)
    }
    const clear = ()=>Array.from(tiles.children).forEach(t=>t.classList.remove('landing'))
    tile.onpointermove = e=>{
      if (!tile.hasPointerCapture(e.pointerId)) return
      clear()
      const j = destination(e)
      if (j>=0 && j!==i) tiles.children[j].classList.add('landing')
    }
    tile.onlostpointercapture = clear
    tile.onpointerup = e=>{
      if (!tile.hasPointerCapture(e.pointerId) || tile.disabled) return
      const j = destination(e)
      if (j>=0 && j!==i) {
        dragged = true
        swap(i,j)
      }
    }
    tiles.append(tile)
  })
  draw()
  box.append(node('p','Fais glisser une étiquette sur une autre, ou sélectionne deux étiquettes pour les échanger.'),tiles,status)
  if (alphabet) {
    const field = node('label','Ton ordre · tu peux aussi écrire')
    Object.assign(answer,{type:'text',required:true,spellcheck:false,maxLength:256})
    answer.setAttribute('autocorrect','off')
    answer.setAttribute('autocapitalize','off')
    field.append(answer)
    answer.oninput = ()=>{
      status.textContent = ''
      const next = parse(answer.value)
      if (next.length===items.length && items.every(t=>next.includes(t))) {
        values.splice(0,values.length,...next)
        draw()
      }
    }
    box.append(field,node('p','Sépare les mots par des virgules.'))
  }
}

function line(box,answer,{first,last}) {
  const ends = node('div',null,'ends')
  ends.append(node('span',first),node('span',last))
  const track = node('div',null,'track')
  track.setAttribute('role','group')
  label(track,'Cinq graduations régulièrement espacées, de '+first+' à '+last)
  function draw() {
    for (const tick of track.children) tick.setAttribute('aria-pressed',String(tick.textContent===answer.value))
  }
  for (const letter of 'ABCDE') {
    const tick = button(letter,()=>{
      answer.value = letter
      draw()
      changed(answer)
    },'tick')
    label(tick,'Graduation '+letter)
    track.append(tick)
  }
  draw()
  box.append(ends,track,node('p','Choisis une graduation de A à E.'))
}

function column(box,{terms},work) {
  box.append(node('p','Une case par chiffre. Les retenues en haut sont facultatives.'))
  const board = node('div',null,'column-board')
  const size = String(terms[0]).length
  const names = ['unités','dizaines','centaines','milliers']
  function digitRow(carry) {
    const row = node('div',null,carry?'carry':'sum')
    for (let i=size-1;i>=(carry?1:0);i--) {
      const field = work(node('input'))
      Object.assign(field,{inputMode:'numeric',pattern:'[0-9]',maxLength:1,required:!carry})
      label(field,(carry?'Retenue · ':'Résultat · ')+names[i])
      row.append(field)
    }
    board.append(row)
  }
  digitRow(true)
  terms.forEach((n,j)=>{
    const row = node('div')
    row.append(node('span',j?'+':''))
    for (const digit of String(n).padStart(size)) row.append(node('span',digit))
    board.append(row)
  })
  digitRow(false)
  box.append(board)
}

function objects(box,{n},work) {
  const mask = work(node('input'))
  mask.type = 'hidden'
  if (!mask.value) mask.value = '0'.repeat(n)
  const bag = node('div',null,'marbles')
  for (let i=0;i<n;i++) {
    const ball = button('',()=>{
      const next = mask.value.split('')
      next[i] = next[i]==='0'?'1':'0'
      mask.value = next.join('')
      ball.setAttribute('aria-pressed',String(next[i]==='1'))
      changed(mask)
    },'marble')
    label(ball,'Écarter la bille '+(i+1))
    ball.setAttribute('aria-pressed',String(mask.value[i]==='1'))
    bag.append(ball)
  }
  box.append(mask,node('p','Touche une bille pour l’écarter ou la remettre.'),bag)
}

// Le même champ sert à la saisie au clavier et aux boutons, y compris à la reprise.
function manipulable(box,answer,visual) {
  const field=node('label','Ta réponse')
  Object.assign(answer,{type:'text',required:true,maxLength:256,spellcheck:false})
  const status=node('p')
  status.setAttribute('role','status')
  const panel=node('div',null,'tiles')
  const picture=node('div')
  function draw() {
    const n=visual.paint?Number(answer.value.split('/')[0]):Number(answer.value)
    if (!Number.isSafeInteger(n) || n<0 || n>(visual.paint || visual.unit) ||
        (visual.paint && answer.value && answer.value.split('/')[1]!==String(visual.paint))) {
      picture.replaceChildren()
      status.textContent='Saisie au clavier. Le dessin suit les boutons.'
      return
    }
    if (visual.paint) {
      picture.replaceChildren(fraction({parts:visual.paint,filled:n}))
      status.textContent=n+' sur '+visual.paint+' parts coloriées.'
    } else {
      picture.replaceChildren(packets([...String(n)].reverse().map(Number)))
      status.textContent=n+' jeton'+(n>1?'s':'')+' ajouté'+(n>1?'s':'')+'.'
    }
  }
  const steps=visual.paint?[1]:[100,10,1].filter(s=>s<visual.unit)
  for (const step of steps) {
    for (const delta of [-step,step]) {
      const item=button((delta<0?'− ':'+ ')+step,()=>{
        const current=Number(answer.value.split('/')[0])
        const next=Math.min(visual.paint || visual.unit,Math.max(0,(Number.isSafeInteger(current)?current:0)+delta))
        answer.value=String(visual.paint?next+'/'+visual.paint:next)
        changed(answer)
      },'tile')
      label(item,(delta<0?'Retirer ':'Ajouter ')+step+(visual.paint?' part':step===1?' jeton':' jetons'))
      panel.append(item)
    }
  }
  answer.oninput=draw
  draw()
  field.append(answer)
  box.append(node('p',visual.paint?'Colorie avec les boutons ou écris une fraction.':'Ajoute les jetons manquants avec les boutons ou écris leur nombre.'),picture,panel,status,field)
}

function packets(groups) {
  const strip=node('div',null,'packet-strip')
  const names=['unité','dizaine','centaine','millier']
  groups.forEach((digit,k)=>{
    if (!digit) return
    const group=node('div')
    group.append(node('span',digit+' '+names[k]+(digit>1?'s':'')))
    for (let j=0;j<digit;j++) {
      const token=node('b',String(10**k))
      token.setAttribute('aria-hidden','true')
      group.append(token)
    }
    strip.prepend(group)
  })
  return strip
}

function written(box,{terms,op},work) {
  const board=node('div',null,'column-board written-board')
  terms.forEach((term,i)=>{
    const line=node('div')
    if (i) line.append(node('span',op))
    for (const digit of String(term)) line.append(node('span',digit))
    board.append(line)
  })
  const fields=op==='×'?['Première ligne','Deuxième ligne']:['Notes de calcul']
  box.append(board)
  for (const text of fields) {
    const item=node('label',text+' · facultatif')
    const input=work(node('input'))
    Object.assign(input,{inputMode:'numeric',pattern:'[0-9]*',maxLength:5})
    item.append(input)
    box.append(item)
  }
}

function guide(form,notion,saved) {
  const box = node('div',null,'guide')
  const open = button('Résoudre par étapes',()=>{
    open.remove()
    box.append(node('strong','Mes étapes'),node('p','Écris tes idées. Seule ta réponse finale est notée.'))
    const questions = ['Que cherches-tu ?', 'Quelles données sont utiles ?', 'Quelles opérations choisis-tu ?', ...steps[notion]]
    questions.forEach((title,i)=>{
      const field = node('label',(i+1)+'. '+title)
      const input = node('input')
      Object.assign(input,{name:'work',value:saved?.[i] ?? '',maxLength:120,spellcheck:false})
      if (i>=3) field.append(node('span','Calcul, résultat et unité'))
      field.append(input)
      box.append(field)
    })
    if (!saved) {
      changed(box)
      box.querySelector('input').focus()
    }
  },'secondary')
  box.append(open)
  form.append(box)
  if (saved?.length) open.click()
}

// Les champs de travail sont réhydratés avant l’écouteur commun de brouillon.
// Les réponses composées utilisent le même formulaire et le même correcteur.
export function exercise(form,view) {
  const {notion,visual} = view.question
  const saved = view.draft?.work
  if (guided(view)) guide(form,notion,saved)
  if (!visual) return false
  const box = node('div',null,'workshop')
  form.append(box)
  if (visual.figure) {
    box.append(spaceFigure(visual.figure))
    return false
  }
  const answer = node('input')
  Object.assign(answer,{type:'hidden',name:'answer',value:view.draft?.fields[0] ?? ''})
  const controls = []
  function work(field) {
    field.name = 'work'
    field.value = saved?.[controls.length] ?? ''
    controls.push(field)
    return field
  }
  function select(parent,title,options) {
    const field = node('label')
    field.append(node('span',title,'work-instruction'))
    const input = node('select')
    input.required = true
    input.add(new Option('Choisir',''))
    for (const [value,name] of options) input.add(new Option(name,value))
    field.append(work(input))
    parent.append(field)
    return input
  }
  switch (notion) {
    case 'reseauxmots': case 'associer':
      box.classList.add('matches')
      for (const term of visual.terms) select(box,term,visual.options.map(v=>[v,v]))
      break
    case 'collections':
      if (visual.groups) { box.append(packets(visual.groups)); return false }
      manipulable(box,answer,visual)
      return true
    case 'file': {
      const track=node('div',null,'track')
      track.setAttribute('aria-hidden','true')
      for (const name of 'ABCDE') track.append(node('span',name,'tick'))
      const endpoints=node('div',null,'ends')
      endpoints.append(node('span',String(visual.first)),node('span',String(visual.last)))
      box.append(endpoints,track)
      return false
    }
    case 'colonne': case 'retrait': case 'multipose':
      written(box,visual,work)
      return false
    case 'lirepart':
      if (visual.paint) { manipulable(box,answer,visual); return true }
      box.append(fraction(visual))
      return false
    case 'comparerpart': case 'calculpart':
      for (const [filled,parts] of visual.bands) box.append(fraction({filled,parts}))
      return false
    case 'ordrerecit': case 'phrasesmodele': case 'phraseordre': case 'inverse': case 'ordre': case 'alphabet': reorder(box,answer,visual,notion==='alphabet'); break
    case 'horloge': clock(box,visual,select); break
    case 'pose': column(box,visual,work); break
    case 'droite': line(box,answer,visual); break
    case 'objets': objects(box,visual,work); return false
    case 'fraction': box.append(fraction(visual)); return false
    case 'rectangle': case 'pythagore': box.append(geometry(visual)); return false
    default: return false
  }
  if (!answer.parentElement) box.append(answer)
  if (controls.length) {
    box.addEventListener('input',()=>{
      answer.value = composed(notion,controls.map(field=>field.value))
    })
  }
  return true
}

export function assistance(form,view) {
  const hints = hintsFor(view)
  if (!hints.length) return
  const list = node('div',null,'clues')
  list.setAttribute('aria-live','polite')
  const more = button('J’ai besoin d’aide',()=>{
    const i = list.childElementCount
    if (!i) list.after(listen('Écouter mes indices',()=>[...list.children]))
    list.append(node('p','Indice '+(i+1)+' · '+hints[i]))
    form.dataset.hints = String(i+1)
    if (i+1===hints.length) {
      more.hidden = true
      list.tabIndex = -1
      list.focus()
    } else more.textContent = 'Indice suivant · '+(i+2)+' sur 3'
    changed(list)
  },'secondary')
  form.append(list,more)
  if (view.mode==='learning') reading(form,view.grade,view.question.notion,()=>{
    if (!list.childElementCount) more.click()
  })
  for (let i=0;i<(view.draft?.hints ?? 0);i++) more.click()
}

export function reviewSteps(box,item) {
  if (item.hints) box.append(node('p','Indices consultés · '+item.hints+' sur 3'))
  if (item.steps) {
    box.append(node('strong','Tes étapes · à comparer au corrigé, sans note'))
    const labels = ['But','Données','Opérations',...steps[item.notion]]
    item.steps.forEach((text,i)=>box.append(node('p',labels[i]+' · '+(text || '—'))))
  }
}
