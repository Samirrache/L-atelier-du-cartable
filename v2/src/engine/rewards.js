import { chronology, projectArchive } from './progress.js'
import { milestones, notebook } from './notebook.js'

// Le jour civil de référence reste le même après un changement de fuseau.
export const rewardDate=new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeZone:'Europe/Paris'})

export function rewardRow(session,key) {
  const row=projectArchive(session,key)
  for (const a of row?.answers ?? []) a.repeated=session.questions[a.index].repeated!==false
  if (row && session.review===true && row.mode!=='assessment') row.review=true
  return row
}

// La preuve est l'archive immuable de clôture dans IndexedDB. Ne jamais
// recalculer la date depuis l'heure de consultation, ni incrémenter un compteur.
export function rewards(source,previousStarts=[]) {
  const {rows,after}=chronology(source)
  rows.sort((a,b)=>(a.sequence ?? 0)-(b.sequence ?? 0))
  const awarded=new Map()
  function grant(id,{sequence,completedAt}) {
    if (!awarded.has(id)) awarded.set(id,{id,sequence,completedAt})
  }
  const topics=new Set(),days=new Set()
  const resets=[...(Array.isArray(previousStarts)?previousStarts:[]),after]
    .filter(n=>Number.isSafeInteger(n) && n>=0).sort((a,b)=>b-a)
  const practice=new Map()
  let evidence=[]
  function finishPeriod() {
    if (!awarded.has('roots')) {
      // Même fenêtre d'observation que le carnet. Retenir la première
      // consolidation, même si la notion a ensuite été retravaillée.
      const dates=milestones(evidence.reverse())
      let first=Infinity
      for (const list of dates.values()) first=Math.min(first,list[0].at)
      if (first!==Infinity) grant('roots',evidence.find(a=>a.sequence===first))
    }
    evidence=[]
    practice.clear()
  }
  for (const row of rows) {
    grant('start',row)
    if (row.review) grant('review',row)
    if (row.sequence) {
      while (resets.length && row.sequence>resets.at(-1)) {
        finishPeriod()
        resets.pop()
      }
      if (days.size<3) {
        days.add(rewardDate.format(row.completedAt))
        if (days.size===3) grant('rhythm',row)
      }
    }
    const {grade,level,id,sequence,completedAt}=row
    for (const a of row.answers) {
      const topic=JSON.stringify([a.subject,a.notion])
      topics.add(topic)
      if (topics.size>=2) grant('explore',row)
      if (!sequence) continue
      const key=JSON.stringify([grade,topic])
      if (!practice.has(key)) practice.set(key,{first:id,level,seen:new Set()})
      const track=practice.get(key)
      if (track.first!==id) grant('effort',row)
      if (track.level!==level) {
        track.level=level
        track.miss=undefined
      }
      if (!a.correct) track.miss ??= id
      else if (track.miss && track.miss!==id && !a.hints && !a.guided && !a.repeated && !track.seen.has(a.signature)) {
        grant('step',row)
      }
      track.seen.add(a.signature)
      if (a.subject!=='culture' && !awarded.has('roots')) evidence.push({...a,grade,level,id,sequence,completedAt})
    }
  }
  finishPeriod()
  // Un essai du carnet peut témoigner d'une correction, jamais d'une maîtrise.
  if (source.attempts?.length) {
    let first
    for (const item of notebook({...source,after:undefined}).items) {
      for (const trial of item.attempts) {
        if (trial.correct && (!first || trial.sequence<first.sequence)) first=trial
      }
    }
    if (first) grant('repair',first)
  }
  return [...awarded.values()].sort((a,b)=>(b.sequence ?? 0)-(a.sequence ?? 0))
}
