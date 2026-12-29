import assert from 'node:assert/strict'
import { test,expect } from 'vitest'
import { topics2 } from '../../src/content/numbers2.js'
import { catalogue } from '../../src/content/catalogue.js'
import { bank,generate,seeded } from '../../src/engine/sheet.js'
import { isCorrect } from '../../src/engine/answers.js'
import { prepareHomework } from '../../src/engine/homework.js'
import { replayable } from '../../src/engine/replay.js'
import { recommend } from '../../src/engine/adaptive.js'
import { startSession,transition } from '../../src/engine/session.js'
import { projectArchive } from '../../src/engine/progress.js'

const grades=['CP','CE1','CE2']
const levels=[0,1,2]
const topics=grades.flatMap(catalogue).filter(t=>t.objectives)
const all=(grade,id)=>levels.flatMap(level=>bank(topics.find(t=>t.grade===grade && t.id===id),level))

test('108 lignes documentaires distinctes et 62 couples notion-classe',()=>{
  expect(topics2).toHaveLength(26)
  expect(topics).toHaveLength(62)
  expect(new Set(topics.flatMap(t=>t.objectives)).size).toBe(108)
  for (const t of topics) {
    expect(t.document).toBe('m2')
    expect(t.objectives.every(key=>t.pages.includes(Number(key.slice(3,5))))).toBe(true)
  }
})

test('champs numériques des trois classes et de chaque structure de problème',()=>{
  for (const {id,grade} of topics) {
    const cap={CP:100,CE1:1000,CE2:10000}[grade]
    for (const q of all(grade,id)) {
      const {a,b,c,d,kind,n,spell}=q.data
      const text=[q.prompt,q.answer,q.explanation].join(' ')
      const limit=grade==='CP' && ['etapes','lots'].includes(id)?30:
        grade==='CE2' && (id==='combinaisons'||id==='mixte' && kind==='both')?99:cap
      assert(!/undefined|NaN|Infinity|−\d/.test(text),text)
      assert(text.match(/\d+/g)?.every(x=>Number(x)<=limit) ?? true,text)
      if (grade==='CP') {
        assert(!/[×÷]/.test(text))
        if (spell) assert(n<=50)
        if (id==='etapes') assert(a+b<=30 && a+b-c>0)
      }
      if (id==='mixte') assert(a*b>=c || kind!=='remove')
      if (id==='ordinal') assert(q.data.rank<=(grade==='CP'?20:100))
      if (id==='distribuer' && (grade==='CE1' || q.difficulty==='Difficile')) {
        assert(a>=11 && a<=(grade==='CE1'?19:99) && b<10)
      }
      if (id==='multipose') assert(a>=10 && a<=999 && b<100)
      if (id==='echelons' && grade==='CE1') assert(a<100 && b===10)
      if (id==='calculpart') {
        assert(d%b===0 && q.data.left<=d && q.data.m<=b)
        assert(parseInt(q.answer)>0 && parseInt(q.answer)<=d)
      }
    }
  }
})

test('fractions, mêmes unités, dénominateurs autorisés, fractions équivalentes et décimaux exacts',()=>{
  expect(topics.filter(t=>t.grade==='CP' && t.id.endsWith('part'))).toEqual([])
  for (const grade of ['CE1','CE2']) {
    const seen=new Set()
    for (const id of ['lirepart','calculpart','comparerpart']) for (const q of all(grade,id)) {
      const {n,m,b,d,small,times}=q.data
      for (const v of [d,b,small,small*times].filter(Boolean)) seen.add(v)
      if (id==='comparerpart') {
        assert(n<d && m<b)
        assert(b===d || (grade==='CE1'?n===1 && m===1:n===m || d%b===0))
      }
      if (grade==='CE1' && id==='calculpart') assert(b===d)
      if (!q.answer.includes('/')) continue
      const [x,y]=q.answer.split('/').map(Number)
      assert(isCorrect(q,2*x+' / '+2*y))
      for (const wrong of ['1/0','0/0','1/2/3',x+'/'+(y+1)]) assert(!isCorrect(q,wrong))
      if (100*x%y===0) assert(isCorrect(q,(x/y).toFixed(2).replace('.',',')))
      else assert(!isCorrect(q,(x/y).toFixed(2)))
    }
    expect([...seen].sort((a,b)=>a-b)).toEqual(grade==='CE1'?[2,3,4,5,6,8,10]:[2,3,4,5,6,7,8,9,10,11,12])
  }
})

test('les deux sens de comparaison, les tables et les procédures attendues sont effectivement tirables',()=>{
  for (const grade of grades) {
    const signs=all(grade,'bornes').filter(t=>t.data.kind==='sign').map(q=>q.answer)
    expect(new Set(signs)).toEqual(new Set(['<','>','=']))
    for (const id of grade==='CP'?['balance']:['balance','facteurs']) {
      const rows=all(grade,id)
      for (const q of rows) if (id==='facteurs' && q.data.blank!=='result') assert(q.data.a!==0)
      expect(rows.filter(q=>q.data.blank==='result')).toHaveLength(121)
    }
    const values=all(grade,'numeration').map(q=>q.data.n)
    expect(Math.max(...values)).toBe({CP:100,CE1:1000,CE2:10000}[grade])
    expect(Math.min(...values)).toBe(0)
  }
  const shifts=all('CE2','dizaine').map(q=>q.data.b*(q.data.minus?-1:1))
  expect(new Set(shifts)).toEqual(new Set([-39,-29,-19,-9,8,9,18,19,28,29,38,39]))
  expect(all('CE2','partagerdeux').filter(q=>q.data.n===60).map(q=>q.data.known)).toEqual([1,2,3,4,5,6])
  const euro=all('CE1','tout').find(q=>q.data.unit==='€')
  expect(isCorrect(euro,euro.answer.replace(',','.').replace('€','euros'))).toBe(true)
  expect(isCorrect(euro,euro.answer.replace('€','centimes'))).toBe(false)
  const word=all('CP','numeration').find(q=>q.answer==='vingt-et-un')
  expect(isCorrect(word,'vingt et un')).toBe(true)
  expect(isCorrect(word,'vingt-un')).toBe(false)
})

test('186 banques, épuisement, devoirs rejouables et protection des supports',()=>{
  for (const t of topics) for (const level of levels) {
    const size=bank(t,level).length
    assert(size>=9)
    const plan={grade:t.grade,notions:[t.id],level,mode:'assessment',count:Math.min(100,size+1)}
    const first=generate(plan,{},seeded(113))
    assert.equal(first.fresh,Math.min(size,100))
    const second=generate({...plan,count:1},first.history,seeded(114))
    assert.equal(second.fresh,Number(size>100))
    const {session}=prepareHomework({...plan,count:3},null,seeded(33)).prepare({})
    const cache=new Map()
    for (const q of session.questions) {
      assert(replayable(q,level,cache),q.prompt)
      if (q.visual) assert(!replayable({...q,visual:undefined},level,cache))
    }
  }
})

test('62 rattachements · le moteur adaptatif reste progressif et exclut les évaluations',()=>{
  for (const {grade,id:notion} of topics) {
    const rows=[]
    let s
    for (const sequence of [1,2]) {
      s=startSession(s,{grade,mode:'practice',level:0,count:3,notions:[notion]},'s'+sequence,seeded(sequence))
      for (const q of s.questions) s=transition(s,'answer',q.answer)
      rows.push(projectArchive({...s,sequence,completedAt:sequence},'session-'+s.id))
    }
    const options={grade,subject:s.questions[0].subject,now:3,mode:'practice'}
    expect(recommend({rows},options).picks.find(p=>p.notion===notion).level).toBe(1)
    expect(recommend({rows},{...options,mode:'assessment'}).picks).toEqual([])
  }
})
