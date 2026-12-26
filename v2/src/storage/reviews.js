import { grades,conflict } from '../domain/family.js'
import { interactiveCatalogue } from '../content/activities.js'
import { activeDelays,validTime } from '../engine/reviews.js'

const topics=new Map(grades.map(grade=>[grade,new Set(interactiveCatalogue(grade)
  .filter(t=>t.status==='disponible').map(t=>t.id))]))

// L'appelant passe le cliché ayant servi à présenter les propositions.
// Un autre onglet peut avoir lancé une séance ou modifié les reports depuis.
export async function changeDelay(profile,revision,source,{grade,notion},now) {
  const {schedule,after}=source
  if (!schedule || !validTime(now) || !topics.has(grade)) conflict()
  if (schedule.value!==undefined && schedule.value?.version!==1) {
    throw new DOMException('Version des reports inconnue','VersionError')
  }
  const next=new Map()
  for (const e of activeDelays(source,now)) {
    if (topics.get(e.grade)?.has(e.notion) && (e.grade!==grade || notion)) {
      next.set(e.grade+'/'+e.notion,{grade:e.grade,notion:e.notion,at:e.at})
    }
  }
  if (notion!==undefined) {
    if (!topics.get(grade).has(notion)) conflict()
    next.set(grade+'/'+notion,{grade,notion,at:now})
  }
  const value={version:1,after,entries:[...next.values()]}
  await profile.saveDelays(schedule.revision,value,revision,schedule.sessionRevision)
}
