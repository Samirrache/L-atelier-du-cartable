import { expect,test } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { languageWorkshops } from '../../src/content/language-workshops.js'
import { bank } from '../../src/engine/sheet.js'
import { isCorrect } from '../../src/engine/answers.js'

function question(grade,id,find){
  const topic=catalogue(grade).find(t=>t.id===id)
  const q=[0,1,2].flatMap(level=>bank(topic,level)).find(find)
  expect(q).toBeDefined()
  return q
}

test('13C.4 · variantes admises, graphie et accents significatifs conservés',()=>{
  const questionVariants=question('CM1','phrasescycle',q=>q.answer==='Est-ce que Lina ferme la porte ?')
  expect(isCorrect(questionVariants,'Lina ferme-t-elle la porte?')).toBe(true)
  expect(isCorrect(questionVariants,'Lina ferme‑t‑elle la porte ?')).toBe(true)
  expect(isCorrect(questionVariants,'Lina ferme la porte\u202f?')).toBe(true)
  expect(isCorrect(questionVariants,'Lina ferme la porte.')).toBe(false)
  expect(isCorrect(questionVariants,'lina ferme la porte ?')).toBe(false)
  const negative=question('CM2','verbescycle',q=>q.answer==='La guide n’était jamais partie.')
  expect(isCorrect(negative,"La guide n'e\u0301tait jamais partie.")).toBe(true)
  expect(isCorrect(negative,"La guide n'etait jamais partie.")).toBe(false)
  expect(isCorrect(negative,"La guide n'était partie jamais.")).toBe(false)
  const compose=question('6e','lexiquecycle',q=>q.answer==='porte-manteau')
  expect(isCorrect(compose,'portemanteau')).toBe(true)
  const payer=question('CM1','verbescycle',q=>q.answer==='paie')
  expect(isCorrect(payer,'paye')).toBe(true)
  const past=question('CM2','verbescycle',q=>q.answer==='fûtes')
  expect(isCorrect(past,'futes')).toBe(false)
})

test('13C.4 · accords du participe bornés au programme et ateliers sans note',()=>{
  const at=(grade,word)=>question(grade,'accordscycle',q=>q.data.model==='participle' && q.answer===word)
  expect(isCorrect(at('6e','ramassées'),'ramassé')).toBe(false)
  expect(isCorrect(at('6e','ouvert'),'ouverts')).toBe(false)
  expect(isCorrect(at('CM1','sorties'),'sorti')).toBe(false)
  expect(['CM1','CM2','6e'].flatMap(languageWorkshops)).toHaveLength(9)
  for(const task of ['CM1','CM2','6e'].flatMap(languageWorkshops)){
    expect(task).toMatchObject({physical:true})
    expect(task).not.toHaveProperty('answer')
    expect(task.review.length).toBeGreaterThanOrEqual(3)
  }
})
