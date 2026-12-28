import { requiresListening } from '../content/literacy.js'
import { hasChoices,isFrenchChoice } from '../content/choices.js'
import { grades } from '../domain/family.js'
import { subjects, difficulties } from '../content/catalogue.js'
import { skillOf } from '../content/skills.js'
import { guided,validWork } from './work.js'
import { isCorrect } from './answers.js'
import { modes } from './session.js'

// Les familles à choix sont enregistrées avec leurs propositions depuis 5A.
function validChoices(question,submitted) {
  const {choices,answer}=question
  if (!hasChoices(question)) return choices===undefined
  if (isFrenchChoice(question) && (!Array.isArray(choices) || choices.length!==question.data.options.length ||
      !choices.every(choice=>question.data.options.includes(choice)))) return false
  return Array.isArray(choices) && choices.length>=2 && choices.length<=3 &&
    [...choices].every(c=>typeof c==='string' && c.trim()) && new Set(choices).size===choices.length &&
    choices.includes(answer) && choices.includes(submitted)
}

// Une archive par séance, une observation par position. Le calcul n’utilise
// jamais la durée, les préférences d’affichage, ni le contenu des textes libres.
export function projectArchive(s,key) {
  if (!s || s.retry!==undefined || s.status!=='completed' || s.version!==1 || !modes.includes(s.mode) ||
      !grades.includes(s.grade) || !Number.isInteger(s.level) || !difficulties[s.level] ||
      typeof s.id!=='string' || !s.id || key!=='session-'+s.id ||
      !Array.isArray(s.questions) || !s.questions.length || !Array.isArray(s.responses) ||
      s.questions.length!==s.responses.length) return null
  const {id,grade,mode,level,score,completedAt,sequence}=s
  const dated=completedAt!==undefined || sequence!==undefined
  if (dated && (!Number.isSafeInteger(sequence) || sequence<1 || !Number.isSafeInteger(completedAt) ||
      completedAt<0 || completedAt>8640000000000000)) return null
  const answers=[]
  let earned=0,maximum=0
  for (const [index,q] of s.questions.entries()) {
    const r=s.responses[index]
    if (!q || !r || q.grade!==grade || typeof q.subject!=='string' || !Object.hasOwn(subjects,q.subject) ||
        q.difficulty!==difficulties[level] || typeof q.notion!=='string' || q.generator!==q.subject+'.'+q.notion ||
        !validChoices(q,r.answer) || (requiresListening(q.notion) && r.heard!==true) ||
        !q.notion || typeof q.signature!=='string' || !q.signature ||
        !Number.isFinite(q.points) || q.points<=0 || typeof r.correct!=='boolean' ||
        r.earned!==(r.correct?q.points:0) || typeof r.answer!=='string' ||
        ![q.prompt,q.answer,q.explanation].every(text=>typeof text==='string') ||
        (r.hints!==undefined && (!Number.isInteger(r.hints) || r.hints<0 || r.hints>3)) ||
        (r.steps!==undefined && (!guided({mode,question:q}) || !validWork({mode,question:q},r.steps))) ||
        (mode==='assessment' && (r.hints || r.steps))) return null
    // Contrôle de cohérence sur la question figée du lot 5, sans réécriture
    // ni nouvelle note. Isoler une archive incohérente, conserver la ligne.
    try {
      if (isCorrect(q,r.answer)!==r.correct) return null
    } catch { return null }
    earned+=r.earned
    maximum+=q.points
    answers.push({index,subject:q.subject,skill:skillOf(q.notion),notion:q.notion,
      signature:q.signature,correct:r.correct,hints:r.hints ?? 0,guided:Boolean(r.steps?.some(t=>t.trim()))})
  }
  if (score?.earned!==earned || score.maximum!==maximum ||
      (mode==='assessment' && score.outOf20!==Math.round(200*earned/maximum)/10)) return null
  return {id,grade,level,mode,score,completedAt,sequence,answers}
}

// Repères 6A provisoires partagés avec les suggestions, sans effet sur les notes.
export const proposal=Object.freeze({sample:5,sessions:2,consolidated:4,support:2})
export function sample(rows) {
  const signatures=new Set(), sessions=new Map(), wins=new Set(), misses=new Set()
  let correct=0,last
  for (const row of rows) {
    if (!row.sequence || row.hints || row.guided || signatures.has(row.signature)) continue
    // Réserver au moins une place à une autre séance, même après une série longue.
    const used=sessions.get(row.id) ?? 0
    if (used>=proposal.sample-1) continue
    signatures.add(row.signature)
    sessions.set(row.id,used+1)
    if (row.correct) { correct++; wins.add(row.id) }
    else misses.add(row.id)
    last=row.sequence
    if (signatures.size===proposal.sample) break
  }
  const count=signatures.size
  const sufficient=count===proposal.sample && sessions.size>=proposal.sessions
  let state='insufficient'
  if (sufficient) {
    state='learning'
    if (correct>=proposal.consolidated && wins.size>=proposal.sessions) state='consolidated'
    if (correct<=proposal.support && misses.size>=proposal.sessions) state='support'
  }
  return {count,correct,sessions:sessions.size,last,sufficient,state}
}

export function windowsFor(answers) {
  const recent=sample(answers)
  // Deux fenêtres disjointes. Ne pas couper une séance entre deux périodes.
  const earlier=recent.sufficient ? sample(answers.filter(a=>a.sequence<recent.last)) : null
  const delta=earlier?.sufficient ? recent.correct-earlier.correct : null
  return {recent,earlier,delta}
}

function totals() {
  return {count:0,correct:0,assisted:0,assistedCorrect:0}
}

function add(stats,a) {
  stats.count++
  if (a.correct) stats.correct++
  if (a.hints || a.guided) {
    stats.assisted++
    if (a.correct) stats.assistedCorrect++
  }
}

// Entrée sérialisable pour les futurs modules. Seul ce calcul décide quelles
// observations sont comparables. Les jeux n’empruntent pas ce contrat.
// Deux archives différentes ne peuvent pas avoir la même révision de clôture.
// En cas de conflit, ne pas départager selon l'UUID, l'horloge ou le curseur.
export function chronology({rows,after,skipped=0}) {
  const ids=new Set(), sequences=new Map(), undated=[]
  for (const row of rows) {
    if (!row || ids.has(row.id)) continue
    ids.add(row.id)
    if (!row.sequence || row.completedAt===undefined) {
      undated.push(row)
      continue
    }
    if (sequences.has(row.sequence)) {
      skipped+=sequences.get(row.sequence) ? 2 : 1
      sequences.set(row.sequence,null)
    } else sequences.set(row.sequence,row)
  }
  return {rows:[...sequences.values()].filter(Boolean).concat(undated),after,skipped}
}

export function progress(source,filter={}) {
  const {rows,after,skipped}=chronology(source)
  // Les filtres d’affichage ne doivent pas effacer un changement de palier.
  const ranges=new Map()
  const history=[], groups=new Map(), skills=new Map()
  const stats=totals()
  const byMode=Object.fromEntries(modes.map(m=>[m,totals()]))
  const sorted=[...rows].sort((a,b)=>(b.sequence ?? 0)-(a.sequence ?? 0))
  for (const row of sorted) {
    if (row.sequence && row.sequence>(after ?? 0)) {
      for (const a of row.answers) {
        const key=JSON.stringify([row.grade,a.subject,a.notion])
        const range=ranges.get(key)
        if (!range) ranges.set(key,{level:row.level,since:0})
        else if (!range.since && range.level!==row.level) range.since=row.sequence
      }
    }
    if ((filter.grade && row.grade!==filter.grade) || (filter.mode && row.mode!==filter.mode) ||
        (filter.level!==undefined && row.level!==filter.level)) continue
    const selected=row.answers.filter(a=>(!filter.subject || a.subject===filter.subject) &&
      (!filter.skill || a.skill===filter.skill) && (!filter.notion || a.notion===filter.notion))
    if (!selected.length) continue
    const previous=after!==undefined && (row.sequence ?? 0)<=after
    const {answers,...header}=row
    history.push({...header,previous,matched:selected.length,count:answers.length})
    if (previous) continue
    // Index décroissants pour retenir le dernier essai d’une signature.
    for (const a of selected.reverse()) {
      add(stats,a)
      add(byMode[row.mode],a)
      const {grade,level,mode,sequence,id,completedAt}=row
      const {skill,subject,notion}=a
      const skillKey=JSON.stringify([grade,subject,skill])
      if (!skills.has(skillKey)) skills.set(skillKey,{grade,subject,skill,...totals()})
      add(skills.get(skillKey),a)
      const key=JSON.stringify([grade,subject,skill,notion,level])
      if (!groups.has(key)) groups.set(key,{grade,subject,skill,notion,level,answers:[],...totals()})
      const group=groups.get(key)
      add(group,a)
      group.answers.push({...a,id,sequence,completedAt,mode})
    }
  }
  for (const group of groups.values()) {
    const range=ranges.get(JSON.stringify([group.grade,group.subject,group.notion]))
    group.historical=Boolean(range && range.level!==group.level)
    group.since=range?.since ?? 0
    const active=group.historical?[]:group.answers.filter(a=>a.sequence>group.since)
    Object.assign(group,windowsFor(active))
  }
  return {stats,byMode,history,skills:[...skills.values()],groups:[...groups.values()],skipped,after}
}

// Accès en lecture différée pour les futurs consommateurs du cahier.
// L’index désigne la question dans readCorrections(profile,id). Le profil
// reste celui de la transaction de lecture, sans copie des réponses saisies.
export function* observations(report) {
  for (const {grade,level,answers} of report.groups) {
    for (const answer of answers) yield {grade,level,...answer}
  }
}
