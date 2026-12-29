import { test,expect } from 'vitest'
import { bank } from '../../src/engine/sheet.js'
import { catalogue } from '../../src/content/catalogue.js'
import { isCorrect } from '../../src/engine/answers.js'

const pool=(grade,id,level)=>bank(catalogue(grade).find(t=>t.id===id),level)

test('13D.1 · fractions équivalentes signées, dénominateur nul et fraction irréductible',()=>{
  const question=pool('5e','rationnelscycle4',0).find(q=>q.data.model==='equivalence' && q.answer==='1/2')
  expect(question).toBeDefined()
  for(const answer of ['2/4','−2/−4','0,5','0.50','+1/2']) expect(isCorrect(question,answer),answer).toBe(true)
  for(const answer of ['1/0','1/-2','0,5001','--1/2','1/−0','1 / + 0']) expect(isCorrect(question,answer),answer).toBe(false)
  const irreducible=pool('3e','divisibilitecycle4',0).find(q=>q.data.model==='irreducible')
  expect(isCorrect(irreducible,irreducible.answer)).toBe(true)
  expect(isCorrect(irreducible,'4/6')).toBe(false)
})

test('13D.1 · solutions réelles sans ordre imposé, doublons refusés et cas limites',()=>{
  const [two,none,zero]=[0,1,2].map(level=>pool('3e','algebrecycle4',level).find(q=>q.data.model==='squares'))
  expect(two.answer).toBe('-2 ; 2')
  for(const answer of ['2 ; −2','x = -2 ; 4/2']) expect(isCorrect(two,answer)).toBe(true)
  for(const answer of ['2 ; 2','2','−2 ; 2 ; 2','−2 ; 2/0']) expect(isCorrect(two,answer)).toBe(false)
  expect(isCorrect(none,'∅')).toBe(true)
  expect(isCorrect(none,'0')).toBe(false)
  expect(isCorrect(zero,'-0')).toBe(true)
  expect(isCorrect(zero,'0 ; 0')).toBe(false)
  const repeated=pool('3e','algebrecycle4',2).find(q=>q.data.model==='product')
  expect(isCorrect(repeated,repeated.answer)).toBe(true)
  expect(isCorrect(repeated,repeated.answer+' ; '+repeated.answer)).toBe(false)
})
