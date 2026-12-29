import { literacyTopic } from '../content/literacy.js'
import { frenchStudy } from '../content/french-cycle.js'
import { isFrenchChoice } from '../content/choices.js'
import { spaceTopic } from '../content/space.js'
import { cycleTopic } from '../content/numbers2.js'
import { numberTopic } from '../content/numbers3.js'
import { spaceTopic3 } from '../content/space3.js'
import { dataTopic } from '../content/data-cycle.js'
import { journeys } from '../content/pilot.js'
import { illustrate } from './activities.js'
import { isCorrect } from './answers.js'
import { interactiveCatalogue } from '../content/activities.js'
import { bank } from './sheet.js'

// L’archive reste consultable même si le support n’est plus jouable.
// Vérifier les dimensions et les données AVANT de créer une séance active.
export function outsideRange(q) {
  return q.notion==='trajet' && q.grade==='CP' && q.data?.start>30
}

export function replayable(q,level,cache) {
  try {
    const topic=interactiveCatalogue(q.grade).find(t=>t.id===q.notion &&
      t.subject===q.subject && t.status==='disponible')
    if (!topic || !isCorrect(q,q.answer)) return false
    if (q.notion==='trajet' && q.version===1 && q.grade==='CP') {
      return !q.visual && journeys('CP',level,true).some(row=>row.prompt===q.prompt &&
        row.answer===q.answer && row.explanation===q.explanation &&
        JSON.stringify(row.data)===JSON.stringify(q.data) && q.signature===JSON.stringify(['trajet',row.key]))
    }
    if (['analyse','audio'].includes(q.notion) &&
        (!Array.isArray(q.choices) || q.choices.length!==3 || !q.data.options.every(c=>q.choices.includes(c)))) return false
    // En 6C les douze réglages directs du CP ont été regroupés au palier 0.
    const oldClock=q.notion==='horloge' && q.grade==='CP' && q.version===1
    const tier=oldClock?0:level
    const id=[q.grade,q.notion,tier].join('/')
    let source
    if (cache) {
      let pool=cache.get(id)
      if (!pool) {
        pool=new Map(bank(topic,tier).map(item=>[item.signature,item]))
        cache.set(id,pool)
      }
      source=pool.get(q.signature)
    } else source=bank(topic,tier).find(item=>item.signature===q.signature)
    if (!source || source.answer!==q.answer || source.explanation!==q.explanation ||
        JSON.stringify(source.data)!==JSON.stringify(q.data)) return false
    if (isFrenchChoice(source) && (!Array.isArray(q.choices) ||
        q.choices.length!==source.data.options.length || new Set(q.choices).size!==q.choices.length ||
        !q.choices.every(choice=>source.data.options.includes(choice)))) return false
    const visual=illustrate(source,()=>0)
    if (q.notion==='ordre') {
      if (source.prompt+' '+q.visual.items.join(' ; ')+'.'!==q.prompt) return false
    } else if (source.prompt!==q.prompt) return false
    if (!q.visual) return (!(cycleTopic(q.notion) || spaceTopic(q.notion) || numberTopic(q.notion) || spaceTopic3(q.notion) || dataTopic(q.notion) || frenchStudy(q.notion) || literacyTopic(q.notion)) || !visual) && (!topic.activity || q.notion==='trajet')
    if (!visual) return false
    // La permutation des étiquettes et des choix a été figée à la création.
    const actual={...q.visual}
    const key=q.notion==='ordre'?'items':q.notion==='associer'?'options':null
    if (key) {
      if (!Array.isArray(actual[key]) || actual[key].length!==visual[key].length) return false
      actual[key]=actual[key].toSorted()
      visual[key]=visual[key].toSorted()
    }
    return JSON.stringify(actual)===JSON.stringify(visual)
  } catch { return false }
}
