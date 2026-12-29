// Exécuter depuis v2. Le JSON alimente le contrôle Python indépendant.
import assert from 'node:assert/strict'
import { catalogue } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { grades4, models4, numberTopic4 } from '../src/content/numbers4.js'
import { numberWorkshops4 } from '../src/content/number-workshops.js'
import { library } from '../src/content/lessons.js'
import { skillOf } from '../src/content/skills.js'
import { hintsFor } from '../src/content/hints.js'
import { isCorrect } from '../src/engine/answers.js'
import { drawing } from '../src/engine/figures.js'
import { illustrate } from '../src/engine/activities.js'
import { replayable } from '../src/engine/replay.js'
import { bank } from '../src/engine/sheet.js'
import { available, prepareHomework, resumeHomework } from '../src/engine/homework.js'
import { modes, sessionView, transition } from '../src/engine/session.js'

const inventory=[], items=[], links=[], workshops=[], signatures=new Map(), cache=new Map()
let testedSessions=0
for(const grade of grades4) {
  const ordinary=catalogue(grade)
  const keys=new Set(interactiveCatalogue(grade).map(topic=>topic.id))
  const lessons=new Set(library(grade).map(topic=>topic.id))
  const tasks=new Set(available(grade).map(topic=>topic.id))
  for(const task of numberWorkshops4(grade)) {
    assert(task.physical && task.splitSupport && task.refs.length && task.review.length && !('answer' in task),task.key)
    workshops.push({grade,...task})
  }
  for(const topic of ordinary.filter(topic=>topic.numberIds4)) {
    assert(lessons.has(topic.id) && tasks.has(topic.id) && keys.has(topic.id) && skillOf(topic.id)!=='other',topic.id)
    assert.equal(topic.effectiveFrom,grade==='5e'?2026:2020)
    const counts=[], local=new Set(), present=new Set()
    const prefix=grade==='5e'?'M4-':'O-'
    for(const [model,refs] of models4(numberTopic4(topic.id),grade))
      for(const ref of refs) links.push({grade,topic:topic.id,model,ref:prefix+ref.replace('*',''),partial:ref.endsWith('*')})
    for(const level of [0,1,2]) {
      const questions=bank(topic,level)
      counts.push(questions.length)
      assert(questions.length>=12)
      for(const q of questions) {
        const {model,values,figure,format}=q.data
        const alt=figure?drawing(figure).alt:undefined
        if(figure) assert(alt.includes('quatre intervalles égaux') && alt.includes('A vaut') && alt.includes('E vaut'))
        present.add(model)
        assert(!local.has(q.signature),q.prompt)
        local.add(q.signature)
        if(signatures.has(q.signature)) assert.equal(signatures.get(q.signature),q.answer,q.prompt)
        signatures.set(q.signature,q.answer)
        assert(isCorrect(q,q.answer) && !isCorrect(q,q.answer+' ?'),q.prompt)
        const visual=illustrate(q,()=>0)
        assert(replayable({...q,visual},level,cache),q.prompt)
        for(const mode of modes) assert.equal(new Set(hintsFor({question:q,mode})).size,mode==='assessment'?0:3)
        items.push({grade,level,topic:topic.id,model,input:values,format,prompt:q.prompt,answer:q.answer,figure,alt})
      }
      for(const mode of modes) {
        const plan={grade,level,mode,count:1,notions:[topic.id]}
        const {session}=prepareHomework(plan,null,()=>.23).prepare({})
        const resumed=resumeHomework(structuredClone(session),{},true,plan,cache)
        assert(!('answer' in sessionView(resumed).question))
        const assessed=transition(resumed,'answer',resumed.questions[0].answer)
        assert.equal(assessed.score.earned,1)
        testedSessions++
      }
    }
    inventory.push({grade,topic:topic.id,label:topic.label,counts,distinct:local.size,models:[...present]})
  }
}
for(const {grade,topic,model} of links)
  assert(inventory.find(i=>i.grade===grade&&i.topic===topic)?.models.includes(model))
console.log(JSON.stringify({inventory,links,workshops,items,testedSessions,distinct:signatures.size}))
