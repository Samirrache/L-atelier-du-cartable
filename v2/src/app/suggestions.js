import { subjects,difficulties } from '../content/catalogue.js'
import { schoolPeriod } from '../domain/periods.js'
import { plan,rotation,workshop } from '../engine/adaptive.js'
import { readProgress } from '../storage/progress.js'
import { node } from './elements.js'
import './suggestions.css'

const reasons={
  discover:'Envie de découvrir une activité ? Tu peux commencer doucement.',
  assistedWin:'Tu as réussi avec un coup de pouce. On réessaie à ton rythme ?',
  assisted:'Tu as pris le temps de chercher. On peut reprendre les étapes ensemble.',
  simplify:'Cette notion t’a demandé des efforts sur plusieurs séances. On essaie une étape plus simple ?',
  together:'Cette notion t’a demandé des efforts sur plusieurs séances. On la reprend ensemble ?',
  challenge:'Tu as réussi des exercices variés sur plusieurs séances. Envie de monter d’un cran ?',
  maintain:'Tu as réussi plusieurs exercices différents. Veux-tu garder ce niveau ?',
  improving:'Tes réussites sont plus nombreuses sur les dernières séances. Continue à ton rythme !',
  practice:'Tes résultats varient selon les exercices. On garde le même niveau pour s’entraîner ?',
  variety:'Certains exercices sont déjà revenus. Tu peux aussi choisir une autre notion pour varier.',
  continue:'Tu as déjà essayé cette activité. On continue au même niveau ?',
}

function card(pick,choose) {
  const box=node('article',null,'idea '+pick.kind)
  const label=pick.review?'À revoir':pick.kind==='discover'?'Découverte':'Pour continuer'
  const reminder=pick.evidence?.gap>=rotation.otherSessions ?
    'Tu as fait d’autres activités depuis. ' : 'Cela fait un moment. '
  box.append(node('span',label),node('h3',pick.label),
    node('b',pick.grade+' · '+subjects[pick.subject]+' · '+difficulties[pick.level]),
    node('p',(pick.review?reminder+'Ce rappel ne change pas tes acquis. ':'')+reasons[pick.reason]))
  const action=node('input')
  action.type='button'
  action.value='Choisir cette idée'
  action.setAttribute('aria-label',action.value+' · '+pick.label+' · '+pick.grade+' · '+difficulties[pick.level])
  action.onclick=()=>choose(pick)
  box.append(action)
  return box
}

// Les idées n'existent qu'à la demande, avant de démarrer une séance.
export function initSuggestions(db,form,refreshTopics) {
  const details=form.querySelector('#suggestions')
  const status=details.querySelector('[role=status]')
  const list=details.querySelector('.ideas')
  const chosen=form.querySelector('#chosen-idea')
  const grade=form.querySelector('#session-grade')
  const subject=form.querySelector('#session-subject')
  const level=form.querySelector('#session-level')
  const count=form.querySelector('#session-count')
  const transition=details.querySelector('#transition')
  const bridge=transition.querySelector('input')
  const daily=details.querySelector('#daily')
  let profile,version=0
  function empty(keepToggle=false) {
    list.replaceChildren()
    daily.hidden=true
    if (!keepToggle) transition.hidden=true
    daily.querySelector('div').replaceChildren()
    daily.querySelector('p').textContent=''
    status.textContent=''
  }
  function choose(items,quantity) {
    const first=items[0]
    if (first.grade!==grade.value) {
      grade.value=first.grade
      refreshTopics()
    }
    const inputs=[...form.querySelectorAll('[name=notion]')]
    for (const input of inputs) input.checked=items.some(i=>i.notion===input.value)
    level.value=String(first.level)
    if (quantity) count.value=String(quantity)
    details.open=false
    clear()
    chosen.textContent='Ton choix · '+first.grade+' · '+items.map(i=>i.label).join(', ')+' · '+
      difficulties[first.level]+'. Tu peux encore le modifier.'
    inputs.find(input=>input.checked)?.focus()
  }
  function showWorkshop(picks,current) {
    const {items}=workshop(picks,5)
    daily.hidden=false
    daily.querySelector('p').textContent=items.map(p=>p.label).join(' + ')+' · '+difficulties[items[0].level]+
      '. Choisis une durée approximative, sans chronomètre. Tu peux tout modifier.'
    for (const minutes of [5,10,15]) {
      const action=node('input')
      const {count}=workshop(picks,minutes)
      action.type='button'
      action.value=minutes+' min'
      action.setAttribute('aria-label',minutes+' min · '+count+' questions')
      action.onclick=()=>{if (current()) choose(items,count)}
      daily.querySelector('div').append(action)
    }
  }

  function clear() {
    version++
    empty()
    bridge.checked=false
    chosen.textContent=''
  }
  function reset(child) {
    clear()
    profile=child
    details.open=false
    details.hidden=!child || child.suggestions===false
  }
  async function refresh() {
    version++
    empty(document.activeElement===bridge)
    chosen.textContent=''
    if (details.hidden || !details.open || form.hidden) return
    const token=version
    const current=()=>token===version && details.open && !form.hidden && location.hash==='#entrainement'
    status.textContent='Je consulte ton cahier…'
    try {
      const data=await readProgress(db.forProfile(profile.id),profile.revision)
      if (!current()) return
      const mode=form.elements.mode.value
      const now=new Date()
      const period=grade.value===profile.grade ? schoolPeriod(profile,now) : null
      transition.hidden=!profile.previousGrade || grade.value!==profile.grade
      const prior=!transition.hidden && bridge.checked ? profile.previousGrade : null
      const {picks,skipped}=plan(data,{grade:grade.value,subject:subject.value,mode,now:now.getTime(),period},prior)
      const intro=prior?'De '+prior+' vers '+grade.value+' · Choisis une activité à la fois. Ta classe ne change pas. ':
        'Une idée te plaît ? Tu peux la choisir, la modifier ou préparer ta séance toi-même.'
      status.textContent=(period?'Période '+period+' · ':'')+intro+
        (skipped?' Certaines séances incompatibles ont été laissées de côté.':'')
      for (const pick of picks) list.append(card(pick,item=>{
        if (current()) choose([item])
      }))
      if (picks.length && mode==='practice' && !prior) showWorkshop(picks,current)
    } catch {
      if (current()) status.textContent='Idées indisponibles pour le moment. Tu peux choisir tes exercices toi-même.'
    }
  }
  details.ontoggle=()=>{
    if (details.open) refresh()
    else {
      version++
      empty()
      bridge.checked=false
    }
  }
  form.addEventListener('change',({target})=>{
    if (target===grade) bridge.checked=false
    if (target===grade || target===subject || target.name==='mode' || target===bridge) refresh()
    else if (target.name==='notion' || target===level) chosen.textContent=''
  })
  return {reset,invalidate:()=>reset(profile)}
}
