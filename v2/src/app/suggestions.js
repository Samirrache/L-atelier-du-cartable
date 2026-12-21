import { subjects,difficulties } from '../content/catalogue.js'
import { recommend,rotation } from '../engine/adaptive.js'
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
    node('b',subjects[pick.subject]+' · '+difficulties[pick.level]),
    node('p',(pick.review?reminder:'')+reasons[pick.reason]))
  const action=node('input')
  action.type='button'
  action.value='Choisir cette idée'
  action.setAttribute('aria-label',action.value+' · '+pick.label)
  action.onclick=()=>choose(pick)
  box.append(action)
  return box
}

// Les idées n'existent qu'à la demande, avant de démarrer une séance.
export function initSuggestions(db,form) {
  const details=form.querySelector('#suggestions')
  const status=details.querySelector('[role=status]')
  const list=details.querySelector('.ideas')
  const chosen=form.querySelector('#chosen-idea')
  const grade=form.querySelector('#session-grade')
  const subject=form.querySelector('#session-subject')
  const level=form.querySelector('#session-level')
  let profile,version=0

  function clear() {
    version++
    list.replaceChildren()
    status.textContent=''
    chosen.textContent=''
  }
  function reset(child) {
    clear()
    profile=child
    details.open=false
    details.hidden=!child || child.suggestions===false
  }
  async function refresh() {
    clear()
    if (details.hidden || !details.open || form.hidden) return
    const token=version
    const current=()=>token===version && details.open && !form.hidden && location.hash==='#entrainement'
    status.textContent='Je consulte ton cahier…'
    try {
      const data=await readProgress(db.forProfile(profile.id),profile.revision)
      if (!current()) return
      const {picks,skipped}=recommend(data,{grade:grade.value,subject:subject.value,mode:form.elements.mode.value,now:Date.now()})
      status.textContent='Une idée te plaît ? Tu peux la choisir, la modifier ou préparer ta séance toi-même.'+
        (skipped?' Certaines séances incompatibles ont été laissées de côté.':'')
      for (const pick of picks) list.append(card(pick,item=>{
        if (!current()) return
        const inputs=[...form.querySelectorAll('[name=notion]')]
        const selected=inputs.find(input=>input.value===item.notion)
        if (!selected) return
        for (const input of inputs) input.checked=input===selected
        level.value=String(item.level)
        details.open=false
        clear()
        chosen.textContent='Ton choix · '+item.label+' · '+difficulties[item.level]+'. Tu peux encore le modifier.'
        selected.focus()
      }))
    } catch {
      if (current()) status.textContent='Idées indisponibles pour le moment. Tu peux choisir tes exercices toi-même.'
    }
  }
  details.ontoggle=()=>{
    if (details.open) refresh()
    else {
      version++
      list.replaceChildren()
      status.textContent=''
    }
  }
  form.addEventListener('change',({target})=>{
    if (target===grade || target===subject || target.name==='mode') refresh()
    else if (target.name==='notion' || target===level) chosen.textContent=''
  })
  return {reset,invalidate:()=>reset(profile)}
}
