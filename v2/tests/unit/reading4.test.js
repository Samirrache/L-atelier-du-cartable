import { test,expect } from 'vitest'
import { catalogue } from '../../src/content/catalogue.js'
import { bank } from '../../src/engine/sheet.js'
import { isCorrect } from '../../src/engine/answers.js'
import { readingWorkshops4 } from '../../src/content/reading-workshops4.js'

function items(grade,id,level){
  return bank(catalogue(grade).find(t=>t.id===id),level)
}
test('13D.5 · réponses équivalentes, fait vérifiable et inférence bornée',()=>{
  const direct=items('5e','lecturescollege',0).find(q=>q.answer==='sur le banc')
  expect(isCorrect(direct,'Sur un banc')).toBe(true)
  expect(isCorrect(direct,'sur la table')).toBe(false)
  const quote=items('4e','lecturescollege',1).find(q=>q.data.textId==='presse-passerelle'&&q.data.model==='sources')
  expect(isCorrect(quote,'les cyclistes peuvent traverser')).toBe(false)
  expect(isCorrect(quote,'des piétons peuvent traverser')).toBe(true)
  const edit=items('5e','ecritscollege',1).find(q=>q.answer==='parce qu’')
  expect(isCorrect(edit,"parce qu'")).toBe(true)
  expect(isCorrect(edit,'parce que')).toBe(false)
})
test('13D.5 · script adulte séparé et productions ouvertes hors banque',()=>{
  for(const grade of ['5e','4e','3e']){
    const workshop=readingWorkshops4(grade).find(task=>task.title.startsWith('Écouter')||task.title.startsWith('Distinguer le fait'))
    expect(workshop).toMatchObject({physical:true,splitSupport:true})
    expect(workshop).not.toHaveProperty('answer')
    expect(workshop.studentGuide.join(' ')).not.toContain(workshop.model[0])
    expect(catalogue(grade).filter(t=>t.readingIds4).map(t=>t.id)).toEqual(['lecturescollege','ecritscollege'])
  }
})
