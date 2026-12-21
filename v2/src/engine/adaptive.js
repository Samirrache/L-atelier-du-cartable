import { interactiveCatalogue } from '../content/activities.js'
import { difficulties } from '../content/catalogue.js'
import { skillOf } from '../content/skills.js'
import { progress, windowsFor } from './progress.js'

// Propositions de recette 6B. La date est fournie par l'appelant, jamais lue
// dans le calcul. Les séances sont toujours ordonnées par leur révision.
export const rotation=Object.freeze({days:21,otherSessions:3})

function candidate(topic,groups,positions,now) {
  const [latest,other]=groups
  const {level}=latest
  // Ne pas réactiver un ancien palier après un aller-retour volontaire.
  const since=other?.answers[0].sequence ?? 0
  const answers=latest.answers.filter(a=>a.sequence>since)
  const {sequence,completedAt,id}=answers[0]
  const {recent,delta}=since ? windowsFor(answers) : latest
  const gap=positions.get(id)
  const due=gap>=rotation.otherSessions || now-completedAt>=rotation.days*86400000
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
  return {topic,level:target,reason,priority,sequence,due,
    evidence:{from:level,distinct:recent.count,sessions:recent.sessions,correct:recent.correct,
      delta,helped:helped.length,gap}}
}

// Deux archives différentes ne peuvent pas avoir la même révision de clôture.
// En cas de conflit, ne pas départager selon l'UUID, l'horloge ou le curseur.
function chronology({rows,after,skipped=0}) {
  const ids=new Set(), sequences=new Map()
  for (const row of rows) {
    if (!row?.sequence || row.completedAt===undefined || ids.has(row.id)) continue
    ids.add(row.id)
    if (sequences.has(row.sequence)) {
      skipped+=sequences.get(row.sequence) ? 2 : 1
      sequences.set(row.sequence,null)
    } else sequences.set(row.sequence,row)
  }
  return {rows:[...sequences.values()].filter(Boolean),after,skipped}
}

// Sortie sans réponse, signature, date ou identifiant d'enfant. Un seul choix
// par notion. Aucun tirage, aucune écriture, aucune mutation du parcours.
export function recommend(source,{grade,subject,mode,now}) {
  if (!['learning','practice'].includes(mode)) return {picks:[],skipped:0}
  const pool=interactiveCatalogue(grade).filter(t=>t.status==='disponible' &&
    (subject==='all' || subject===t.subject))
  if (!pool.length) return {picks:[],skipped:0}
  const report=progress(chronology(source),
    {grade,subject:subject==='all'?undefined:subject})
  const positions=new Map(report.history.map((row,i)=>[row.id,i]))
  const practiced=[], unseen=[], usedSkills=new Set()
  for (const topic of pool) {
    // progress émet les groupes dans l'ordre de dernière pratique.
    const groups=report.groups.filter(g=>g.notion===topic.id && g.subject===topic.subject)
    if (groups.length) {
      usedSkills.add(skillOf(topic.id))
      practiced.push(candidate(topic,groups,positions,now))
    } else unseen.push({topic,level:0,reason:'discover'})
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
    const entry=choices.find(p=>picks.every(s=>s.subject!==p.topic.subject)) ?? choices[0]
    add(entry,'discover')
    usedSkills.add(skillOf(entry.topic.id))
    unseen.splice(unseen.indexOf(entry),1)
  }
  return {picks,skipped:report.skipped}
}
