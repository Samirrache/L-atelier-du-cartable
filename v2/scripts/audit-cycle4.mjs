import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { grades } from '../src/domain/family.js'
import { catalogue,chapters,subjects } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { library,lessonFor } from '../src/content/lessons.js'
import { numberWorkshops4 } from '../src/content/number-workshops.js'
import { spaceWorkshops4 } from '../src/content/space-workshops4.js'
import { dataWorkshops4 } from '../src/content/data-workshops4.js'
import { languageWorkshops4 } from '../src/content/language-workshops4.js'
import { readingWorkshops4 } from '../src/content/reading-workshops4.js'
import { skillOf } from '../src/content/skills.js'
import { hintsFor } from '../src/content/hints.js'
import { bank } from '../src/engine/sheet.js'
import { isCorrect } from '../src/engine/answers.js'
import { available,prepareHomework,resumeHomework,printable } from '../src/engine/homework.js'
import { modes,startRetry,transition,sessionView } from '../src/engine/session.js'
import { projectArchive,progress } from '../src/engine/progress.js'
import { notebook } from '../src/engine/notebook.js'
import { recommend } from '../src/engine/adaptive.js'
import { day } from '../src/engine/reviews.js'

// Audit dynamique indépendant des CSV. Parcours par classe, niveau, mode et notion.
const cache=new Map(), signatures=new Map(), campaign=new Set(), models=new Set()
const inventory=[],workshops=[],hash=createHash('sha256')
let runs=0,variants=0,entries=0,pools=0,added=0
function trace(topic,level,mode){
  const {grade,id,subject}=topic
  const {plan,session}=prepareHomework({grade,mode,level,notions:[id],count:1},null,()=>.31).prepare({})
  const resumed=resumeHomework(structuredClone(session),{},true,plan,cache)
  const q=resumed.questions[0],view=sessionView(resumed)
  assert.equal(view.question.notion,id)
  for(const field of ['answer','expected','explanation','evidence','data']) assert(!(field in view.question),id)
  assert(printable(q).prompt)
  const wrong=mode==='practice'
  const input=wrong?(q.choices?.find(c=>c!==q.answer)??'inconnu'):q.answer
  const done=transition(resumed,'answer',input)
  const result=sessionView(done)
  assert.equal(result.corrections[0].expected,q.answer)
  assert.equal(result.corrections[0].correct,!wrong)
  if(mode==='assessment') assert.equal(result.score.outOf20,20)
  const row=projectArchive({...done,sequence:1,completedAt:day},'session-'+done.id)
  assert(row && row.answers[0].notion===id)
  const source={rows:[row]}
  assert.equal(progress(source).groups[0].notion,id)
  const errors=notebook(source).items
  assert.equal(errors.length,Number(wrong))
  if(wrong){
    assert.equal(errors[0].notion,id)
    const retry=startRetry(done,done,0,'same','essai')
    assert.equal(retry.questions[0].signature,q.signature)
    assert.equal(transition(retry,'answer',q.answer).score.earned,1)
    assert.equal(done.score.earned,0)
    const pick=recommend(source,{grade,subject,mode,now:30*day,audioAvailable:false}).picks[0]
    assert(pick.review && pick.notion===id && pick.grade===grade,id)
  }
  runs++
}

const types=['numberIds4','measureIds4','dataIds4','languageIds4','readingIds4']
for(const grade of grades){
  const audit=['5e','4e','3e'].includes(grade)
  const active=get=>new Set(get(grade).filter(t=>t.status==='disponible').map(t=>t.id))
  const paper=active(catalogue), lessons=new Set(library(grade).map(t=>t.id)),tasks=new Set(available(grade).map(t=>t.id))
  for(const t of interactiveCatalogue(grade)){
    if(t.status!=='disponible') continue
    const lesson=lessonFor(t),school=t.subject!=='culture'
    hash.update(JSON.stringify([t,lesson]))
    const counts=[],local=new Set(),present=new Set()
    const n=types.findIndex(k=>t[k])+1,refs=t[types[n-1]]??[]
    assert.equal(types.filter(k=>t[k]).length,Number(n>0))
    if(audit && school){
      assert(tasks.has(t.id) && lessons.has(t.id) && skillOf(t.id)!=='other',t.id)
      assert(lesson.rule && lesson.example && lesson.caution && lesson.summary && lesson.steps.length,t.id)
    }
    if(n){
      assert(audit && paper.has(t.id) && refs.length)
      assert.equal(t.effectiveFrom,grade==='5e'?2026:2020)
      assert.equal(t.document,grade!=='5e'?'old':n<=3?'m4':'f4')
      assert.equal(refs.length,new Set(refs).size)
      for(const ref of refs) assert(t.pages.includes(+ref.split('-')[1].split('.')[0]),ref)
    }
    for(const level of [0,1,2]){
      const questions=bank(t,level)
      hash.update(JSON.stringify(questions))
      entries+=questions.length
      pools++
      if(!audit) continue
      assert(questions.length)
      counts.push(questions.length)
      for(const q of questions){
        assert(q.signature && q.prompt && q.explanation && isCorrect(q,q.answer),q.prompt)
        if(signatures.has(q.signature)) assert.equal(signatures.get(q.signature),q.answer,t.id)
        signatures.set(q.signature,q.answer)
        local.add(q.signature)
        for(const mode of modes){
          const hints=hintsFor({question:q,grade,mode})
          assert.equal(new Set(hints).size,mode==='assessment'?0:3,t.id)
          assert(hints.every(h=>h.trim()))
        }
        if(n){
          added++
          campaign.add(q.signature)
          present.add(q.data.model)
          models.add(n+'/'+q.data.model)
          for(const variant of q.data.variants??[]){
            assert(isCorrect(q,variant),q.prompt)
            variants++
          }
        }
      }
      if(school) for(const mode of modes) trace(t,level,mode)
    }
    if(audit) inventory.push({grade,id:t.id,subject:subjects[t.subject],chapter:chapters[t.chapter],label:t.label,
      n,counts,distinct:local.size,models:[...present],refs,paper:paper.has(t.id),lesson:lessons.has(t.id),
      doc:t.document,pages:t.pages})
  }
  if(!audit) continue
  for(const [i,get] of [numberWorkshops4,spaceWorkshops4,dataWorkshops4,languageWorkshops4,readingWorkshops4].entries()){
    for(const w of get(grade)){
      assert(w.physical && w.splitSupport && w.studentGuide.length && w.model.length && w.review.length && w.refs.length)
      assert(!['score','answer','expected'].some(k=>k in w))
      const prefix=grade!=='5e'?'O-':i<3?'M4-':'F4-'
      const refs=w.refs.map(ref=>ref.includes('-')?ref:prefix+ref)
      workshops.push({...w,refs,grade,n:i+1})
    }
  }
}
const digest=hash.digest('hex')
assert.equal(digest,'14069892a45f71e6bde530d9ea5504770a997dd4e06bb76b4582b5719ae807db')
assert.deepEqual([entries,pools,added,inventory.filter(t=>t.n).length*3,models.size,workshops.length],
  [71646,1488,6738,180,108,66])
assert.deepEqual([runs,variants,campaign.size,signatures.size],[1008,180,4052,9150])
const notices=grades.flatMap(catalogue).filter(t=>t.status==='disponible')
const annual=notices.filter(t=>grades.slice(0,7).includes(t.grade) && t.subject!=='culture')
const scope=['maths','francais','culture'].map(sub=>new Set(notices.filter(t=>t.subject===sub).map(t=>t.id)).size)
const counts=['Acquisition','Révision'].map(position=>annual.filter(t=>t.position===position).length)
assert.deepEqual([notices.length,scope,annual.length,counts],[455,[109,43,2],365,[332,33]])
console.log(JSON.stringify({inventory,workshops,stats:{digest,entries,pools,added,models:models.size,workshops:workshops.length,
  signatures13D:campaign.size,signaturesCycle4:signatures.size,runs,variants,notices:notices.length,scope,counts}}))
