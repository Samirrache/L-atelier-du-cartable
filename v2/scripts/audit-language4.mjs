// Exécuter depuis v2. Le JSON alimente le contrôle Python indépendant.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { grades } from '../src/domain/family.js'
import { lessonFor } from '../src/content/lessons.js'
import { catalogue } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { languageGrades4, languageModels4, languageTopic4 } from '../src/content/language4.js'
import { languageWorkshops4 } from '../src/content/language-workshops4.js'
import { library } from '../src/content/lessons.js'
import { skillOf } from '../src/content/skills.js'
import { hintsFor } from '../src/content/hints.js'
import { choicesFor } from '../src/content/choices.js'
import { isCorrect } from '../src/engine/answers.js'
import { illustrate } from '../src/engine/activities.js'
import { replayable } from '../src/engine/replay.js'
import { bank } from '../src/engine/sheet.js'
import { available, prepareHomework, resumeHomework } from '../src/engine/homework.js'
import { modes, sessionView, transition } from '../src/engine/session.js'

const inventory=[], items=[], links=[], workshops=[], signatures=new Map(), cache=new Map()
let testedSessions=0
for(const grade of languageGrades4) {
  const ordinary=catalogue(grade)
  const keys=new Set(interactiveCatalogue(grade).map(topic=>topic.id))
  const lessons=new Set(library(grade).map(topic=>topic.id))
  const tasks=new Set(available(grade).map(topic=>topic.id))
  for(const task of languageWorkshops4(grade)) {
    assert(task.physical && task.splitSupport && task.refs.length && task.studentGuide.length && task.model.length && task.review.length && !('answer' in task),task.key)
    workshops.push({grade,...task})
  }
  for(const topic of ordinary.filter(topic=>topic.languageIds4)) {
    assert(lessons.has(topic.id) && tasks.has(topic.id) && keys.has(topic.id) && skillOf(topic.id)!=='other',topic.id)
    assert.equal(topic.effectiveFrom,grade==='5e'?2026:2020)
    assert(lessonFor(topic)?.steps.length>=2,topic.id)
    const counts=[], local=new Set(), present=new Set()
    const prefix=grade==='5e'?'F4-':'O-'
    for(const [model,refs] of languageModels4(languageTopic4(topic.id),grade))
      for(const ref of refs) links.push({grade,topic:topic.id,model,ref:prefix+ref.replace('*',''),partial:ref.endsWith('*')})
    for(const level of [0,1,2]) {
      const questions=bank(topic,level)
      counts.push(questions.length)
      assert(questions.length>=6)
      for(const q of questions) {
        const {model,input,options,variants}=q.data
        assert(input?.length,q.prompt)
        if(options) {
          assert.equal(new Set(options).size,options.length,q.prompt)
          assert.deepEqual(options.filter(option=>isCorrect(q,option)),[q.answer],q.prompt)
        }
        for(const variant of variants??[]) assert(isCorrect(q,variant),q.prompt)
        present.add(model)
        assert(!local.has(q.signature),q.prompt)
        local.add(q.signature)
        if(signatures.has(q.signature)) assert.equal(signatures.get(q.signature),q.answer,q.prompt)
        signatures.set(q.signature,q.answer)
        assert(isCorrect(q,q.answer) && !isCorrect(q,q.answer+' ?'),q.prompt)
        const visual=illustrate(q,()=>0)
        assert(replayable({...q,visual,choices:choicesFor(q,()=>0)},level,cache),q.prompt)
        for(const mode of modes) assert.equal(new Set(hintsFor({question:q,mode})).size,mode==='assessment'?0:3)
        items.push({grade,level,topic:topic.id,model,input,prompt:q.prompt,answer:q.answer,options,variants})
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
const digest=createHash('sha256')
let previousEntries=0,previousBanks=0
for(const grade of grades) for(const topic of interactiveCatalogue(grade)){
  if(topic.status!=='disponible' || topic.languageIds4 || topic.readingIds4) continue
  digest.update(JSON.stringify([topic,lessonFor(topic)]))
  for(const level of [0,1,2]){
    const rows=bank(topic,level)
    digest.update(JSON.stringify(rows))
    previousEntries+=rows.length
    previousBanks++
  }
}
const hash=digest.digest('hex')
assert.equal(previousEntries,70791)
assert.equal(previousBanks,1425)
assert.equal(hash,'28cce68b4c4f6aa3fd79d2e006c109548eda0a6784397e96445e94cda35e4a60')
console.log(JSON.stringify({inventory,links,workshops,items,testedSessions,distinct:signatures.size,
  previousEntries,previousBanks,hash}))
