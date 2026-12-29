import { hasLocalFrenchVoice } from './speech.js'
import { subjects,difficulties } from '../content/catalogue.js'
import { schoolPeriod } from '../domain/periods.js'
import { activeDelays,intervals } from '../engine/reviews.js'
import { changeDelay } from '../storage/reviews.js'
import { plan,workshop } from '../engine/adaptive.js'
import { readProgress } from '../storage/progress.js'
import { node } from './elements.js'
import './suggestions.css'

const reasons={
  revisit:'Tu as déjà réussi des exercices variés. On reprend cette notion au même niveau ?',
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

function action(text,label,click) {
  const input=node('input')
  input.type='button'
  input.value=text
  input.setAttribute('aria-label',label)
  input.onclick=click
  return input
}

function card(pick,choose,delay) {
  const box=node('article',null,'idea '+pick.kind)
  const label=pick.review?'À revoir':pick.kind==='discover'?'Découverte':'Pour continuer'
  const info=pick.evidence
  const reminder=info && info.gap>=intervals[info.phase].otherSessions ?
    'Après d’autres activités, on y revient ? ' : 'On y revient après une pause ? '
  const why=info?.phase==='close' && pick.reason==='continue' ?
    'Tu as rencontré plusieurs fois cette difficulté. On essaie ensemble ?' :
    pick.review && pick.reason==='continue'?'':reasons[pick.reason]
  box.append(node('span',label),node('h3',pick.label),
    node('b',pick.grade+' · '+subjects[pick.subject]+' · '+difficulties[pick.level]),
    node('p',(pick.review?reminder+'Ce rappel ne change pas tes acquis. ':'')+why))
  const name=pick.label+' · '+pick.grade+' · '+difficulties[pick.level]
  box.append(action('Choisir cette idée','Choisir cette idée · '+name,()=>choose(pick)))
  if (delay && info) {
    const later=action('Plus tard','Plus tard · '+name,()=>delay(pick))
    later.className='later'
    box.append(later)
  }
  return box
}

// Les idées n'existent qu'à la demande, avant de démarrer une séance.
export function initSuggestions(db,form,refreshTopics,onDelay) {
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
  const intro=form.querySelector('#review-intro')
  const delays=details.querySelector('#review-delays')
  let profile,version=0,reviewing=false
  function empty(keepToggle=false) {
    list.replaceChildren()
    delays.replaceChildren()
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
    daily.hidden=reviewing
    if (reviewing) {
      const title='Mon petit atelier du jour'
      const open=action(title,title,()=>{
        if (!current()) return
        daily.hidden=false
        open.hidden=true
        daily.querySelector('input').focus()
        daily.scrollIntoView({block:'center'})
      })
      open.setAttribute('aria-controls','daily')
      delays.append(open,node('p','5, 10 ou 15 minutes, sans chronomètre. À toi de choisir !'))
    }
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
  function reset(child,review=false) {
    clear()
    profile=child
    reviewing=review
    details.hidden=!child || child.suggestions===false
    intro.hidden=!review
    intro.querySelector('p').textContent=!child?'En mode invité, choisis librement tes exercices. Aucun historique ne sera conservé.':
      details.hidden?'Les idées personnalisées sont désactivées. Choisis les notions qui te plaisent.':
        'Choisis une idée ou prépare ta révision toi-même. Tu peux changer d’avis à tout moment.'
    details.querySelector('summary').textContent=review?'Mes idées de révision':'Des idées pour ma séance'
    const open=review && !details.hidden
    if (open && details.open) refresh()
    details.open=open
  }
  async function refresh() {
    version++
    empty(document.activeElement===bridge)
    chosen.textContent=''
    if (details.hidden || !details.open || form.hidden) return
    const token=version
    const current=()=>token===version && details.open && !form.hidden && location.hash===(reviewing?'#revisions':'#entrainement')
    status.textContent='Je consulte ton cahier…'
    try {
      const data=await readProgress(db.forProfile(profile.id),profile.revision)
      if (!current()) return
      const mode=form.elements.mode.value
      const now=new Date()
      const period=grade.value===profile.grade ? schoolPeriod(profile,now) : null
      transition.hidden=!profile.previousGrade || grade.value!==profile.grade
      const prior=!transition.hidden && bridge.checked ? profile.previousGrade : null
      const {picks,skipped}=plan(data,{grade:grade.value,subject:subject.value,mode,now:now.getTime(),period,audioAvailable:hasLocalFrenchVoice()},prior)
      const held=activeDelays(data,now.getTime())
      const paused=held.some(e=>e.grade===grade.value || e.grade===prior)
      const message=prior?'De '+prior+' vers '+grade.value+' · Choisis une activité à la fois. Ta classe ne change pas. ':
        'Une idée te plaît ? Tu peux la choisir, la modifier ou préparer ta séance toi-même.'
      const summary=prior || !reviewing ? message :
        paused?'Tu peux reprendre une idée mise de côté quand tu en as envie.':
        !data.rows.some(row=>row.sequence && row.sequence>(data.after ?? 0) && row.grade===grade.value)?
          'Pour commencer, découvre une activité. Tes idées évolueront avec tes séances.':
        picks.some(p=>p.review)?'Un petit rappel pour entretenir tes acquis ?':
          'Aucun rappel pour le moment. Tu peux continuer à ton rythme.'
      status.textContent=(period?'Période '+period+' · ':'')+summary+
        (skipped?' Certaines séances incompatibles ont été laissées de côté.':'')
      async function delay(item) {
        if (!current()) return
        const saved=profile
        status.tabIndex=-1
        status.focus({preventScroll:true})
        empty(true)
        status.textContent='Je prépare tes idées…'
        try {
          await changeDelay(db.forProfile(saved.id),saved.revision,data,item,Date.now())
          onDelay?.()
          if (current()) await refresh()
        } catch {
          if (current()) status.textContent='Modification impossible. Rouvre les idées pour les actualiser.'
        }
      }
      for (const pick of picks) list.append(card(pick,item=>{
        if (current()) choose([item])
      },reviewing?delay:null))
      if (reviewing) {
        if (picks.some(p=>p.evidence)) delays.append(node('p','« Plus tard » met une idée de côté pendant 24 h, sans changer tes acquis.'))
        for (const g of [grade.value,prior]) if (g && held.some(e=>e.grade===g)) {
          const undo='Reprendre les idées de '+g
          delays.append(action(undo,undo,()=>delay({grade:g})))
        }
        delays.append(action('Je choisis moi-même','Je choisis moi-même',()=>{
          if (!current()) return
          details.open=false
          form.querySelector('[name=notion]').focus()
        }))
      }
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
  return {
    reset,
    invalidate:()=>{clear(); details.open=false},
    reports:()=>{if (details.open) refresh()},
  }
}
