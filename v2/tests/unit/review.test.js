import { test, expect } from 'vitest'
import { grades } from '../../src/domain/family.js'
import { catalogue } from '../../src/content/catalogue.js'
import { sources } from '../../src/content/references.js'
import { bank, generate, maxQuestions } from '../../src/engine/sheet.js'
import verbs from '../../src/content/verbs.json' with { type:'json' }

const pool = (grade,id,level) => bank(catalogue(grade).find(t=>t.id===id),level)

test('calendrier proposé pour les neuf classes, sans certification de programme',()=>{
  const annual = ['c2','c2','c2','c3','c3','c3','c4','cycles','cycles']
  const starts = [2025,2025,2025,2025,2026,2025,2026,2020,2020]
  const science = ['science','cycles','cycles','science','science3','science3','cycles','cycles','cycles']
  const ids = new Set()
  grades.forEach((grade,index)=>{
    for (const t of catalogue(grade)) {
      expect(t.year).toBe('2026-2027')
      if(t.status==='disponible') expect(t.verification).toMatch(/^P1 /)
      else expect(t.verification).toBe('Texte officiel à contrôler')
      expect(t.review).toContain('requise')
      expect(t.url).toBe(sources[t.source].url)
      if (t.status==='disponible') ids.add(t.id)
      if(t.subject==='culture'){
        expect(t.scope).toContain('hors progression')
        expect(t.source).toBe(t.id==='sciences'?science[index]:[0,3].includes(index)?'history':'cycles')
        expect(t.effectiveFrom).toBe([0,3].includes(index)?2026:t.source==='science3'?2023:2020)
      } else {
        expect(t.source).toBe(annual[index])
        expect(t.effectiveFrom).toBe(starts[index])
      }
    }
  })
  expect(ids.size).toBe(127)
  expect(maxQuestions).toBe(100)
})

test('élision, accents, conditionnels et irrégularités des quinze verbes',()=>{
  const stems = ['chanter','jouer','manger','lancer','finir','ser','aur','ir','fer','dir','prendr','viendr','verr','pourr','voudr']
  expect(Object.keys(verbs)).toHaveLength(stems.length)
  Object.values(verbs).forEach((row,i)=>{
    expect(row.conditionnel).toEqual(['ais','ais','ait','ions','iez','aient'].map(s=>stems[i]+s))
    for (const forms of Object.values(row)) expect(forms).toHaveLength(6)
  })
  expect(verbs.dire.passe_simple[4]).toBe('dîtes')
  expect(verbs.dire.present[4]).toBe('dites')
  expect(verbs.lancer.imparfait[0]).toBe('lançais')
  expect(verbs.manger.imparfait[3]).toBe('mangions')
  expect(verbs.voir.imparfait[4]).toBe('voyiez')
  for(const grade of grades.slice(1)) for(const level of [0,1,2]) {
    for(const q of pool(grade,'conjugaison',level)) {
      expect(q.prompt).toContain(q.data.tense==='imparfait'?'à l’imparfait':' au ')
      if(q.data.subject==='je' && q.data.verb==='être' && q.data.tense==='imparfait')
        expect(q.explanation).toContain('j’étais')
    }
  }
})

test('une correction typographique ne réinitialise pas la mémoire des questions',()=>{
  const history=Object.fromEntries(pool('CE1','conjugaison',2).map(q=>
    [JSON.stringify(['conjugaison',q.prompt.replace('à l’imparfait','au imparfait')]),1]))
  const next=generate({grade:'CE1',notions:['conjugaison'],level:2,count:24},history)
  expect(next.fresh).toBe(0)
  expect(next.unique).toBe(24)
})

test('diversité des banques et difficulté des exercices de français',()=>{
  for (const l of [0,1,2]) {
    expect(pool('CP','graphie',l)).toHaveLength(10)
    expect(pool('CP','alphabet',l)).toHaveLength(56)
    expect(pool('CM2','proportion',l)).toHaveLength(32)
    for (const grade of grades) for(const id of ['sciences','reperes']) {
      const rows=pool(grade,id,l)
      expect(new Set(rows.map(q=>q.prompt)).size).toBe(6)
    }
    const tense=['imparfait','conditionnel','passe_simple'][l]
    expect(pool('5e','conjugaison',l).every(q=>q.data.tense===tense)).toBe(true)
  }
})
