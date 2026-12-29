import { test,expect } from 'vitest'
import { exportLiteracy } from '../../scripts/literacy.mjs'
import { catalogue } from '../../src/content/catalogue.js'
import { literacyWorkshops } from '../../src/content/literacy-workshops.js'
import { isCorrect } from '../../src/engine/answers.js'
import { bank } from '../../src/engine/sheet.js'
import { projectArchive } from '../../src/engine/progress.js'
import { replayable } from '../../src/engine/replay.js'
import { sessionView,startSession,transition } from '../../src/engine/session.js'
import { guestSessions } from '../../src/storage/sessions.js'
import { paperPrompt } from '../../src/content/choices.js'

const grades=['CP','CE1','CE2']
const pool=(grade,id,level)=>bank(catalogue(grade).find(t=>t.id===id),level)
test('13B.4 · périmètre, exports reproductibles, modèles et ateliers',()=>{
  exportLiteracy({check:true})
  const topics=grades.flatMap(catalogue).filter(t=>t.literacyIds)
  const rows=topics.flatMap(t=>[0,1,2].flatMap(l=>bank(t,l)))
  expect(topics).toHaveLength(30)
  expect(rows).toHaveLength(718)
  expect(new Set(rows.map(q=>q.signature)).size).toBe(494)
  expect(grades.flatMap(literacyWorkshops)).toHaveLength(24)
  expect(grades.flatMap(literacyWorkshops).every(row=>row.review.length>=3 && !Object.hasOwn(row,'answer'))).toBe(true)
})

test('13B.4 · correction de copie et de dictée et variantes typographiques',()=>{
  const q=pool('CE2','dicteescycle',0).find(row=>row.answer==='aujourd’hui')
  expect(isCorrect(q,"aujourd'hui")).toBe(true)
  expect(isCorrect(q,'aujourdhui')).toBe(false)
  const accent=pool('CP','dicteescycle',1).find(row=>row.answer==='vélo')
  expect(isCorrect(accent,'ve\u0301lo')).toBe(true)
  expect(isCorrect(accent,'velo')).toBe(false)
  const copy=pool('CP','copierelecture',1)[0]
  expect(isCorrect(copy,'Mila  lit.')).toBe(true)
  expect(isCorrect(copy,'mila lit.')).toBe(false)
  expect(isCorrect(copy,'Mila lit')).toBe(false)
})

test('13B.4 · écoute privée, reprise et confirmation attachée à une vue',async()=>{
  const opts={grade:'CP',mode:'assessment',level:0,count:1,notions:['dicteescycle']}
  const client=guestSessions(()=>0)
  const current=await client.start(opts)
  expect(current.question).not.toHaveProperty('data')
  expect(current.question).not.toHaveProperty('answer')
  expect(current.question).not.toHaveProperty('choices')
  const script=client.listening(current)
  await expect(client.answer(current,script.passage)).rejects.toThrow('Écoute nécessaire')
  script.finish()
  const reopened=await client.resume()
  await expect(client.answer(reopened,script.passage)).rejects.toThrow('Écoute nécessaire')
  client.listening(reopened).finish()
  expect((await client.answer(reopened,script.passage)).score.earned).toBe(1)
  const waiting=startSession(null,opts,'test',()=>0)
  const dictation=waiting.questions[0]
  expect(paperPrompt(dictation)).not.toContain('« '+dictation.answer+' »')
  expect(dictation.explanation).toContain('« '+dictation.answer+' »')
  expect(replayable(dictation,0)).toBe(true)
  expect(replayable({...dictation,data:{...dictation.data,passage:'texte modifié'}},0)).toBe(false)
  const finished=transition(waiting,'answer',dictation.answer,undefined,true)
  expect(projectArchive(finished,'session-test').score.earned).toBe(1)
  expect(projectArchive({...finished,responses:[{...finished.responses[0],heard:false}]},'session-test')).toBeNull()
  expect(sessionView(waiting).question).not.toHaveProperty('signature')
})
