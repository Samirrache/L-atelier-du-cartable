import { test,expect } from 'vitest'
import { grades } from '../../src/domain/family.js'
import { interactiveCatalogue } from '../../src/content/activities.js'
import { documents } from '../../src/content/references.js'
import { lessonFor,library } from '../../src/content/lessons.js'
import { language } from '../../src/content/language.js'
import { startSession } from '../../src/engine/session.js'

const all=grades.flatMap(library)
const at=(grade,id)=>lessonFor(library(grade).find(t=>t.id===id))

test('225 rattachements versionnés avec ancrage local, sans attribution aux pistes non vérifiées',()=>{
  expect(grades.map(g=>library(g).length)).toEqual([59,71,71,19,19,18,14,19,19])
  expect(all).toEqual(grades.flatMap(interactiveCatalogue).filter(t=>t.status==='disponible' && t.subject!=='culture'))
  expect(new Set(all.map(t=>t.id)).size).toBe(100)
  for(const topic of all) {
    const {grade,subject,document,pages,review}=topic
    expect(documents[document]).toBeTruthy()
    expect(pages.length).toBeGreaterThan(0)
    expect(subject==='francais'?['f2','f3','f4','old']:['m2','m3','m4','old']).toContain(document)
    expect(review).toContain('requise')
    const card=lessonFor(topic)
    expect(card.version).toBe(1)
    expect(card.steps.length).toBeGreaterThanOrEqual(2)
    for(const part of [card.rule,card.example,...card.steps,card.summary,card.caution]) {
      expect(part.length).toBeGreaterThan(10)
      expect(part).not.toMatch(/undefined|NaN|au imparfait/)
    }
    expect(card).toEqual(at(grade,topic.id))
  }
})

test('chaque lien mène réellement à un exercice de la notion et de la classe',()=>{
  for(const {id,grade,subject} of all) {
    const {questions}=startSession(null,{grade,mode:'learning',notions:[id],level:0,count:1},'demo',()=>0)
    expect(questions[0]).toMatchObject({grade,subject,notion:id})
  }
})

test('contrôle indépendant des colonnes, graduations, parts, paires et géométrie',()=>{
  for(const topic of all) {
    const {diagram:d,steps}=lessonFor(topic)
    if(d.column) {
      const values=d.column.map(s=>Math.round(Number(s.replace('−','-').replace(',','.'))*100))
      expect(values.slice(0,-1).reduce((a,b)=>a+b)).toBe(values.at(-1))
    }
    if(d.line) {
      const points=d.line.map(s=>Math.round(Number(s.replace('−','-').replace(',','.'))*10))
      expect(new Set(points.slice(1).map((x,i)=>x-points[i])).size).toBe(1)
      expect(points[4]).toBeGreaterThan(points[0])
      expect(steps[1]).toContain(d.line[2])
    }
    if(topic.id==='fraction') expect(steps[1]).toContain(20*d.filled/d.parts+' billes')
    if(d.a) expect(steps[1]).toContain('BC mesure '+Math.hypot(d.a,d.b)+' cm')
    if(d.width) {
      expect(steps[0]).toContain(2*(d.width+d.length)+' cm')
      expect(steps[1]).toContain(d.length*d.width+' cm²')
    }
    if(topic.id==='associer') for(const line of d) {
      const [a,b,c,result]=line.match(/−?\d+/g).map(n=>Number(n.replace('−','-')))
      if(result!==undefined) expect(result).toBe(line.startsWith('(')?(a+b)*c:a*(b+c))
      else expect(c).toBe(line.includes('×')?a*b:a+b)
    }
  }
  expect(at('CM1','fraction').diagram.filled).toBe(1)
  expect(at('6e','priorites').diagram[0]).toContain('(')
  expect(at('CP','horloge').diagram.minutes).toBe(0)
})

test('exemples de français confrontés aux formes attendues et au référentiel des exercices',()=>{
  const forms=['chantons','aurons','finissons','chantâmes','chanterions','chanterions','chanterions','chanterions']
  grades.slice(1).forEach((grade,i)=>{
    const {diagram,steps}=at(grade,'conjugaison')
    expect(diagram[1]+diagram[3]).toBe(forms[i])
    expect(steps[1]).toContain('nous '+forms[i])
    const rows=[0,1,2].flatMap(level=>language('conjugaison',grade,level))
    expect(rows.some(r=>r.data.subject==='nous' && r.answer===forms[i])).toBe(true)
    const adj=at(grade,'accord')
    expect(adj.diagram.at(-1)).toBe(i===0?'noires':'attentives')
    expect(language('accord',grade,2).some(r=>adj.steps[1].includes(r.data.noun+' '+r.answer))).toBe(true)
  })
  for(const grade of grades.slice(0,5)) {
    const words=at(grade,'alphabet').diagram.map(s=>s.split(' · ').at(-1).replace(' + ',''))
    expect(words).toEqual(words.toSorted((a,b)=>a.localeCompare(b,'fr')))
  }
  expect(at('CP','graphie').diagram.join('')).toBe('mouton')
})
