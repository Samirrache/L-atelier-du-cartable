import { test,expect } from 'vitest'
import { exportFrench } from '../../scripts/french-cycle.mjs'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { isCorrect } from '../../src/engine/answers.js'
import { replayable } from '../../src/engine/replay.js'
import { startSession } from '../../src/engine/session.js'
import { printable } from '../../src/engine/homework.js'
import { paperPrompt } from '../../src/content/choices.js'

const pool=(grade,id,level)=>bank(catalogue(grade).find(t=>t.id===id),level)
test('13B.3 · provenance, banques reproductibles et formats',()=>{
  exportFrench({check:true})
  const topics=['CP','CE1','CE2'].flatMap(catalogue).filter(t=>t.frenchIds)
  const banks=topics.flatMap(t=>[0,1,2].map(level=>bank(t,level)))
  const rows=banks.flat()
  expect(topics).toHaveLength(41)
  expect(banks).toHaveLength(123)
  expect(rows).toHaveLength(1774)
  expect(new Set(rows.map(q=>q.signature)).size).toBe(1058)
  expect([...new Set(rows.map(q=>q.type))].sort()).toEqual(['choice','correction','free','gap','matching','ordering'])
})

test('13B.3 · accents, accords, variantes et majuscules demandées',()=>{
  const accent=pool('CE1','motsecrits',0).find(q=>q.answer==='forêt')
  expect(isCorrect(accent,'fore\u0302t')).toBe(true)
  expect(isCorrect(accent,'foret')).toBe(false)
  const q=pool('CE2','formestypes',2).find(q=>q.answer==='Lina n’arrose pas les fleurs.')
  expect(isCorrect(q,"Lina n'arrose pas les fleurs\u202f.")).toBe(true)
  expect(isCorrect(q,"lina n'arrose pas les fleurs.")).toBe(false)
  expect(isCorrect(q,'Lina arrose pas les fleurs.')).toBe(false)
  const verb=pool('CE2','tempsverbes',0).find(q=>q.data.verb==='pouvoir' && q.data.person===0)
  expect(isCorrect(verb,'je puis')).toBe(true)
  expect(isCorrect(verb,'je peut')).toBe(false)
  const past=pool('CE2','tempsverbes',2).find(q=>q.answer==='est allée')
  expect(isCorrect(past,'elle est alle\u0301e')).toBe(true)
  expect(isCorrect(past,'est allé')).toBe(false)
  const noun=pool('CE2','accordsnom',1).find(q=>q.answer==='de beaux chevaux')
  expect(isCorrect(noun,'de beaux chevals')).toBe(false)
  const sequence=pool('CP','dictionnaire',0)[0]
  expect(isCorrect(sequence,sequence.answer.replaceAll(' ; ', ', '))).toBe(true)
  expect(isCorrect(sequence,sequence.answer.split(' ; ').reverse().join(' ; '))).toBe(false)
})
test('13B.3 · reprise des choix et de la manipulation, mêmes options sur le devoir papier',()=>{
  const context={grade:'CP',mode:'practice',level:0,count:1}
  const session=startSession(null,{...context,notions:['classemot']},'qcm',()=>0)
  const q=session.questions[0]
  expect(replayable(q,0)).toBe(true)
  expect(replayable({...q,choices:[q.answer,'mot inventé']},0)).toBe(false)
  const printed=paperPrompt(printable(q))
  expect(printed.match(/Choix :/g)).toHaveLength(1)
  for(const option of q.choices) expect(printed).toContain(option)
  const phrase=startSession(null,{...context,notions:['phraseordre']},'ordre',()=>0).questions[0]
  expect(replayable(phrase,0)).toBe(true)
  expect(replayable({...phrase,visual:undefined},0)).toBe(false)
  expect(replayable({...phrase,visual:{items:phrase.visual.items.toReversed()}},0)).toBe(false)
})
