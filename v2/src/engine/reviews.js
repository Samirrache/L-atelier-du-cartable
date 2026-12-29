import { sample } from './progress.js'
import { recurring } from './notebook.js'

// Propositions 7B. La rotation 6B reste la borne supérieure, dans le
// périmètre sélectionné. L’horloge n’intervient jamais dans le palier.
export const recoveryWins=2
export const day=86400000
export const rotation=Object.freeze({days:21,otherSessions:3})
export const intervals=Object.freeze({
  close:Object.freeze({days:7,otherSessions:1}),
  building:Object.freeze({days:14,otherSessions:2}),
  maintenance:rotation,
})
export const validTime=n=>Number.isSafeInteger(n) && n>=0 && n<=8640000000000000

// Les dates ne remplacent jamais l'ordre des clôtures. Si une date recule,
// attendre que l'horloge rattrape le repère antérieur pour ce nouveau point.
export function timeline(history,now) {
  const positions=new Map()
  let high=0
  const dated=history.filter(s=>s.sequence && !s.previous)
  for (let i=dated.length-1;i>=0;i--) {
    const {id,completedAt}=dated[i]
    const reliable=validTime(completedAt) && completedAt<=now && completedAt>=high
    if (reliable) high=completedAt
    positions.set(id,{gap:i,reliable})
  }
  return positions
}

// Les observations et les erreurs sont triées de la plus récente à la plus
// ancienne. Seule la plage du palier actuel contribue à l'espacement.
export function cadence(answers,errors,position,now,limit=rotation) {
  const latest=answers[0]
  const active=errors.filter(e=>!e.resolved)
  const returning=active.length>0 && errors.some(e=>e.resolvedAt<active[0].sequence)
  const repeated=recurring(new Set(active.map(e=>e.id)),new Set(active.map(e=>e.signature)))
  const assisted=answers.some(a=>a.id===latest.id && (a.hints || a.guided))
  const recovering=active.length && sample(answers.filter(a=>a.sequence>active[0].sequence)).correct>=recoveryWins
  let phase='maintenance'
  if ((returning || repeated) && !recovering) phase='close'
  else if (active.length || assisted) phase='building'
  const interval=intervals[phase]
  const bySession=position.gap>=Math.min(limit.otherSessions,interval.otherSessions)
  const byDate=position.reliable && validTime(now) &&
    now-latest.completedAt>=Math.min(limit.days,interval.days)*day
  return {phase,returning,repeated,due:bySession || byDate,bySession}
}

// Un seul instant par couple classe-notion. La durée est écoulée, indépendante
// de l'heure civile. Une horloge passée en arrière n'allonge pas le report.
export const deferDuration=day
export function activeDelays(source,now) {
  const state=source.schedule?.value
  if (!validTime(now) || state?.version!==1 || state.after!==source.after ||
      !Array.isArray(state.entries)) return []
  return state.entries.filter(e=>typeof e?.grade==='string' && typeof e.notion==='string' &&
    validTime(e.at) && e.at<=now && now-e.at<deferDuration)
}
