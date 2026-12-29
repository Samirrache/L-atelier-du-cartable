import { expect,test } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { isCorrect } from '../../src/engine/answers.js'

function example(grade,id,model,predicate=()=>true){
  const topic=catalogue(grade).find(t=>t.id===id)
  const q=[0,1,2].flatMap(level=>bank(topic,level)).find(q=>q.data.model===model&&predicate(q))
  expect(q).toBeDefined()
  return q
}
test('13C.3 · probabilité exacte et chances exprimées en conservant toutes les issues',()=>{
  const half=example('6e','probabilitescycle3','chances',q=>q.answer==='2/4')
  expect(isCorrect(half,'1/2')).toBe(true)
  expect(isCorrect(half,'0,5')).toBe(true)
  expect(isCorrect(half,'50 %')).toBe(true)
  expect(isCorrect(half,'0,49')).toBe(false)
  const chances=example('CM2','probabilitescycle3','chances',q=>q.answer==='2 chances sur 4')
  expect(isCorrect(chances,'2 sur 4')).toBe(true)
  expect(isCorrect(chances,'1 sur 2')).toBe(false)
  const none=example('CM2','probabilitescycle3','outcomes',q=>q.answer==='aucun')
  expect(isCorrect(none,'aucun résultat')).toBe(true)
})
test('13C.3 · ordre libre pour une liste de relevés et réponses sans doublon',()=>{
  const q=example('6e','donneescycle3','filter',q=>q.answer.includes(';'))
  const entries=q.answer.split(' ; ')
  expect(isCorrect(q,entries.toReversed().join(', '))).toBe(true)
  expect(isCorrect(q,Array(entries.length).fill(entries[0]).join(';'))).toBe(false)
})
test('13C.3 · deux chemins valides, une case interdite et une grille bornée',()=>{
  const q=example('6e','instructionscycle3','path',q=>JSON.stringify(q.data.input)==='[1,11,4,[6]]')
  expect(isCorrect(q,'E ; E ; S ; S')).toBe(true)
  expect(isCorrect(q,'sud, sud, est, est')).toBe(true)
  expect(isCorrect(q,'E ; S ; E ; S')).toBe(false)
  expect(isCorrect(q,'N ; S ; E ; E')).toBe(false)
  expect(isCorrect(q,'E ; E ; S ; S ; E ; O')).toBe(false)
  expect(isCorrect(q,'répète 2 fois une action')).toBe(false)
})
