import { requiresListening } from '../content/literacy.js'
import { interactiveCatalogue } from '../content/activities.js'
import { difficulties } from '../content/catalogue.js'
import { skillOf } from '../content/skills.js'
import { progress } from './progress.js'

import { notebook } from './notebook.js'
import { activeDelays,cadence,rotation,timeline } from './reviews.js'
export { rotation }

function candidate(topic,latest,errors,positions,now,rule) {
  const {level,recent,delta,since}=latest
  const answers=latest.answers.filter(a=>a.sequence>since)
  const {sequence,id}=answers[0]
  const position=positions.get(id)
  const {gap}=position
  const {phase,returning,repeated,due}=cadence(answers,errors,position,now,rule)
  const last=answers.filter(a=>a.id===id)
  const helped=last.filter(a=>a.hints || a.guided)
  let target=level, reason='continue', priority=4
  // Une séance accompagnée reste précieuse. Ne pas réexploiter d'anciens
  // résultats autonomes pour imposer une nouvelle marche après cette séance.
  if (helped.length===last.length) {
    reason=helped.some(a=>a.correct)?'assistedWin':'assisted'
    priority=1
  } else if (recent.state==='support') {
    target=Math.max(0,level-1)
    reason=target===level?'together':'simplify'
    priority=0
  } else if (recent.state==='consolidated') {
    target=Math.min(difficulties.length-1,level+1)
    reason=target===level?'maintain':'challenge'
    priority=3
  } else if (recent.sufficient) {
    reason=delta>0?'improving':'practice'
    priority=2
  } else if (answers.length>new Set(answers.map(a=>a.signature)).size) {
    reason='variety'
  }
  if (phase==='close') {
    priority=0
    if (reason==='challenge' || reason==='maintain') {
      target=level
      reason='revisit'
    }
  }
  else if (phase==='building') priority=Math.min(priority,2)
  return {topic,level:target,reason,priority,sequence,due,
    evidence:{from:level,distinct:recent.count,sessions:recent.sessions,correct:recent.correct,
      delta,helped:helped.length,gap,phase,returning,repeated}}
}

// Sortie sans réponse, signature, date ou identifiant d'enfant. Un seul choix
// par notion. Aucun tirage, aucune écriture, aucune mutation du parcours.
export function recommend(source,{grade,subject,mode,now,period,audioAvailable=true},rule=rotation) {
  if (!['learning','practice'].includes(mode)) return {picks:[],skipped:0}
  const pool=interactiveCatalogue(grade).filter(t=>t.status==='disponible' &&
    (subject==='all' || subject===t.subject) && (audioAvailable || !requiresListening(t.id)))
  if (!pool.length) return {picks:[],skipped:0}
  if (![rule.days,rule.otherSessions].every(n=>Number.isSafeInteger(n) && n>0)) throw new RangeError('Fréquence invalide')
  const report=progress(source,
    {grade,subject:subject==='all'?undefined:subject})
  const postponed=new Set(activeDelays(source,now).filter(e=>e.grade===grade).map(e=>e.notion))
  const positions=timeline(report.history,now)
  const errors=new Map()
  for (const item of notebook(source,report).items) {
    if (!item.sequence) continue
    if (!errors.has(item.notion)) errors.set(item.notion,[])
    errors.get(item.notion).push(item)
  }
  const practiced=[], unseen=[], usedSkills=new Set()
  for (const topic of pool) {
    // progress émet les groupes dans l'ordre de dernière pratique.
    const latest=report.groups.find(g=>!g.historical && g.answers[0].sequence &&
      g.notion===topic.id && g.subject===topic.subject)
    if (latest) {
      usedSkills.add(skillOf(topic.id))
      if (postponed.has(topic.id)) continue
      const comparable=(errors.get(topic.id) ?? []).filter(e=>e.subject===topic.subject && e.level===latest.level && e.sequence>latest.since)
      practiced.push(candidate(topic,latest,comparable,positions,now,rule))
    } else {
      // Programme de mathématiques cycle 2, p. 5. Une découverte seulement,
      // jamais de restriction des choix ni des activités déjà pratiquées.
      const column=grade==='CP' && ['pose','colonne'].includes(topic.id) && period
      if (column && period<4) continue
      unseen.push({topic,level:0,reason:'discover',seasonal:column && topic.id==='pose'})
    }
  }
  const picks=[]
  function add(entry,kind) {
    const {topic,level,reason,evidence,due}=entry
    picks.push({grade,subject:topic.subject,notion:topic.id,label:topic.label,skill:skillOf(topic.id),
      level,kind,reason,review:Boolean(due),evidence})
  }
  if (practiced.length) {
    // Garder une place pour un retour, même si une autre notion demande du soutien.
    practiced.sort((a,b)=>a.priority-b.priority || a.sequence-b.sequence)
    const focus=practiced.shift()
    add(focus,focus.due?'review':'focus')
    const revisit=practiced.filter(p=>p.due).sort((a,b)=>a.sequence-b.sequence)[0]
    if (revisit) add(revisit,'review')
  }
  // Une compétence encore peu explorée, puis l'ordre stable du catalogue.
  // Sans historique, offrir deux points de départ différents.
  const openings=picks.length ? 1 : 2
  for (let i=0;i<openings && unseen.length;i++) {
    const fresh=unseen.filter(p=>!usedSkills.has(skillOf(p.topic.id)))
    const choices=fresh.length ? fresh : unseen
    const entry=unseen.find(p=>p.seasonal) ?? choices.find(p=>picks.every(s=>s.subject!==p.topic.subject)) ?? choices[0]
    add(entry,'discover')
    usedSkills.add(skillOf(entry.topic.id))
    unseen.splice(unseen.indexOf(entry),1)
  }
  return {picks,skipped:report.skipped}
}

// Deux choix de classe distincts. Aucune séance ne mélange les classes.
export function plan(source,options,previousGrade) {
  const result=recommend(source,options)
  if (!previousGrade || previousGrade===options.grade || !result.picks.length) return result
  const prior=recommend(source,{...options,grade:previousGrade,period:null})
  const revisit=prior.picks.find(p=>p.evidence?.phase==='close' || ['simplify','together','practice','assisted','assistedWin'].includes(p.reason))
  const current=result.picks.find(p=>p.kind==='discover') ?? result.picks[0]
  return {...result,picks:revisit?[revisit,current]:[current]}
}

// Durées indicatives. Sélection éditable sur un seul palier du moteur commun.
export function workshop(picks,minutes) {
  if (!picks.length || ![5,10,15].includes(minutes)) return null
  const focus=picks[0]
  const compatible=picks.filter(p=>p.grade===focus.grade && p.level===focus.level)
  return {items:compatible,count:minutes/5*3}
}
