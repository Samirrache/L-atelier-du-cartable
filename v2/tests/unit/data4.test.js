import { test,expect } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { isCorrect } from '../../src/engine/answers.js'

function questions(grade,id,level,model) {
  return bank(catalogue(grade).find(t=>t.id===id),level).filter(q=>q.data.model===model)
}
test('13D.3 · fréquences exactes, bornes du hasard et valeur signée',()=>{
  const pool=questions('5e','hasardcycle4',0,'chance')
  const certain=pool.find(q=>q.data.input[0]===q.data.input[1])
  const impossible=pool.find(q=>q.data.input[1]===0)
  expect(isCorrect(certain,'100 %')).toBe(true)
  expect(isCorrect(certain,'6/6')).toBe(true)
  expect(isCorrect(certain,'100,1 %')).toBe(false)
  expect(isCorrect(impossible,'0,0')).toBe(true)
  expect(isCorrect(impossible,'0/0')).toBe(false)
  const half=questions('5e','hasardcycle4',1,'chance').find(q=>q.data.input[0]===2*q.data.input[1])
  expect(isCorrect(half,'50 %')).toBe(true)
  expect(isCorrect(half,'0,5')).toBe(true)
  const negative=questions('3e','dependancescycle4',2,'affine').find(q=>Number(q.answer)<0)
  expect(isCorrect(negative,Number(negative.answer)*2+'/2')).toBe(true)
})
test('13D.3 · deux parcours équivalents, contrôle de chaque étape et boucle vide',()=>{
  const q=questions('5e','algorithmescycle4',2,'route').find(item=>item.data.input[3].length===0)
  const [horizontal,vertical]=[q.answer.split(' ; ').slice(0,2),q.answer.split(' ; ').slice(2)]
  expect(isCorrect(q,[...vertical,...horizontal].join(';'))).toBe(true)
  expect(isCorrect(q,[...vertical,...horizontal,'E'].join(';'))).toBe(false)
  const forbidden=questions('5e','algorithmescycle4',2,'route').find(item=>item.data.input[3].length>0)
  const moves=forbidden.answer.split(' ; ')
  expect(isCorrect(forbidden,[...moves.slice(2),...moves.slice(0,2)].join(';'))).toBe(false)
  const empty=questions('3e','algorithmescycle4',2,'stop').find(q=>q.data.input[0]>=q.data.input[1]&&q.data.input[3])
  expect(isCorrect(empty,'0')).toBe(true)
  expect(isCorrect(empty,'1')).toBe(false)
})
