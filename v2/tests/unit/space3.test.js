import { expect, test } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { isCorrect } from '../../src/engine/answers.js'
import { spaceWorkshops3 } from '../../src/content/space-workshops.js'

function example(grade,id,model,filter=()=>true) {
  const t=catalogue(grade).find(t=>t.id===id)
  const q=[0,1,2].flatMap(level=>bank(t,level)).find(q=>q.data.model===model&&filter(q))
  expect(q).toBeDefined()
  return q
}

test('13C.2 · les conversions distinguent dimensions, symbole et unité écrite en lettres',()=>{
  const area=example('CM2','airescycle3','areaUnits',q=>q.data.unit==='m²')
  expect(isCorrect(area,area.answer+' m^2')).toBe(true)
  expect(isCorrect(area,area.answer+' mètres carrés')).toBe(true)
  expect(isCorrect(area,area.answer+' m')).toBe(false)
  const volume=example('6e','solidescycle3','stacks',q=>q.data.unit==='cm³')
  expect(isCorrect(volume,volume.answer+' cm3')).toBe(true)
  expect(isCorrect(volume,volume.answer+' cm²')).toBe(false)
})

test('13C.2 · l’heure avec secondes reste exacte et les ateliers ne deviennent pas des séances notées',()=>{
  const item=example('CM2','tempscycle3','readDial',q=>q.data.format==='time')
  const [h,m,s]=item.data.args
  expect(isCorrect(item,[h,m,s].join(':'))).toBe(true)
  expect(isCorrect(item,[h,m,(s+1)%60].join(':'))).toBe(false)
  expect(isCorrect(item,[h,m].join(':'))).toBe(false)
  for (const grade of ['CM1','CM2','6e']) {
    expect(spaceWorkshops3(grade)).toHaveLength(3)
    expect(spaceWorkshops3(grade).every(t=>t.physical&&t.refs.length&&t.review.length)).toBe(true)
  }
})
