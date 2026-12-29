import { expect, test } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { isCorrect } from '../../src/engine/answers.js'
import { bank } from '../../src/engine/sheet.js'

const find = (grade,id,model,predicate=()=>true) => {
  const topic=catalogue(grade).find(t=>t.id===id)
  const entry=[0,1,2].flatMap(level=>bank(topic,level)).find(q=>q.data.model===model && predicate(q))
  expect(entry).toBeDefined()
  return entry
}

test('13C.1 · le quotient exact accepte une fraction équivalente et rejette son arrondi',()=>{
  const q=find('6e','fractionsecritures','quotientFraction',item=>item.answer.endsWith('/3'))
  const n=Number(q.answer.split('/')[0])
  expect(n%3).not.toBe(0)
  expect(isCorrect(q,2*n+' / 6')).toBe(true)
  expect(isCorrect(q,Math.floor(n/3)+' + '+n%3+'/3')).toBe(true)
  expect(isCorrect(q,(n/3).toFixed(6).replace('.',','))).toBe(false)
  expect(isCorrect(q,n+'/0')).toBe(false)
})

test('13C.1 · forme demandée, unité et conventions décimales',()=>{
  const percent=find('6e','proportionnalitecycle3','percent',item=>item.answer==='25/100')
  expect(isCorrect(percent,'25 / 100')).toBe(true)
  expect(isCorrect(percent,'1/4')).toBe(false)
  expect(isCorrect(percent,'0,25')).toBe(false)
  const scale=find('6e','proportionnalitecycle3','mapScale',item=>item.data.unit==='m')
  expect(isCorrect(scale,scale.answer+' m')).toBe(true)
  expect(isCorrect(scale,scale.answer+' cm')).toBe(false)
  const addition=find('CM1','operationscycle3','decimalAdd',item=>item.answer.includes(','))
  const variant=addition.answer.replace(',','.')+'0'
  expect(isCorrect(addition,variant)).toBe(true)
})
