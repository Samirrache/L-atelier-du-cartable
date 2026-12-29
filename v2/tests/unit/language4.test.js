import { test,expect } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { isCorrect } from '../../src/engine/answers.js'

function items(grade,id,level){
  return bank(catalogue(grade).find(t=>t.id===id),level)
}
test('13D.4 · graphies admises, accents nécessaires et citation directe',()=>{
  const spelling=items('4e','motsencontexte',1).find(q=>q.answer==='événement')
  expect(isCorrect(spelling,'évènement')).toBe(true)
  expect(isCorrect(spelling,'ÉVÉNEMENT')).toBe(true)
  expect(isCorrect(spelling,'evenement')).toBe(false)
  const citation=items('5e','parolesetphrases',2).find(q=>q.answer==='« La navette arrive. »')
  expect(isCorrect(citation,'«\u202fLa navette arrive.\u202f»')).toBe(true)
  expect(isCorrect(citation,'"La navette arrive."')).toBe(true)
  expect(isCorrect(citation,'La navette arrive.')).toBe(false)
})
test('13D.4 · distinction COD et COI, subjonctif littéraire propre à la 3e',()=>{
  const accord=items('5e','accordscomplexes',2)
  expect(accord.some(q=>q.answer==='écrite'&&q.prompt.includes('l’a'))).toBe(true)
  expect(accord.some(q=>q.answer==='ajouté'&&q.prompt.includes('leur a'))).toBe(true)
  const rare=items('3e','tempsetdiscours',2).find(q=>q.data.input?.[0]==='falloir'&&q.data.input[1]==='subjunctivePluperfect')
  expect(rare.answer).toBe('eût fallu')
  expect(isCorrect(rare,'eut fallu')).toBe(false)
  expect(isCorrect(rare,'eût fallu')).toBe(true)
  expect(items('4e','tempsetdiscours',2).some(q=>q.data.input?.[1]==='subjunctivePluperfect')).toBe(false)
})
