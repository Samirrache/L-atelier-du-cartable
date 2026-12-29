import { test,expect } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { isCorrect } from '../../src/engine/answers.js'

const questions=(grade,id,level,model)=>bank(catalogue(grade).find(topic=>topic.id===id),level)
  .filter(q=>q.data.model===model)

test('13D.2 · unités compatibles et rapports exacts',()=>{
  const length=questions('4e','theoremescycle4',0,'rightSide')[0]
  expect(isCorrect(length,'4 cm')).toBe(true)
  expect(isCorrect(length,'4,00')).toBe(true)
  expect(isCorrect(length,'4 cm²')).toBe(false)
  const ratio=questions('3e','theoremescycle4',0,'ratio')[0]
  expect(isCorrect(ratio,'3/5')).toBe(true)
  expect(isCorrect(ratio,'6/10')).toBe(true)
  expect(isCorrect(ratio,'0,60')).toBe(true)
  expect(isCorrect(ratio,'3/0')).toBe(false)
  const volume=questions('5e','volumescycle4',0,'volume')[0]
  for(const unit of ['cm³','cm^3','centimètres cubes']) expect(isCorrect(volume,volume.answer+' '+unit)).toBe(true)
  expect(isCorrect(volume,volume.answer+' cm²')).toBe(false)
  const speed=questions('4e','volumescycle4',0,'convert')[0]
  expect(isCorrect(speed,speed.answer+' kilomètres par heure')).toBe(true)
  expect(isCorrect(speed,speed.answer+' m/s')).toBe(false)
})

test('13D.2 · triangle aplati, alignements et limites de classe',()=>{
  const triangles=questions('4e','theoremescycle4',0,'construction')
  expect(triangles.some(q=>q.data.input[2]===q.data.input[0]+q.data.input[1] && q.answer==='non')).toBe(true)
  for(const level of [0,1,2]){
    expect(questions('4e','theoremescycle4',level,'intercept').every(q=>q.data.input.at(-1)===false)).toBe(true)
    expect(questions('4e','theoremescycle4',level,'ratio').every(q=>q.data.input.at(-1)==='cosinus')).toBe(true)
    expect(questions('4e','theoremescycle4',level,'trigAngle').every(q=>q.data.input.at(-1)==='cosinus')).toBe(true)
  }
  expect(questions('3e','theoremescycle4',2,'intercept').every(q=>q.data.input.at(-1)===true)).toBe(true)
  expect(questions('3e','theoremescycle4',2,'ratio').some(q=>q.data.input.at(-1)==='tangente')).toBe(true)
})
