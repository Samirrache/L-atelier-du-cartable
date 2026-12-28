import { test,expect } from 'vitest'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { catalogue } from '../../src/content/catalogue.js'
import { spaceBank } from '../../src/engine/space.js'
import { bank } from '../../src/engine/sheet.js'
import { drawing } from '../../src/engine/figures.js'
import { isCorrect } from '../../src/engine/answers.js'
import { replayable } from '../../src/engine/replay.js'
import { startSession } from '../../src/engine/session.js'
import { paginate } from '../../src/print/pages.js'

const grades=['CP','CE1','CE2']
const topics=grades.flatMap(catalogue).filter(t=>t.spaceIds)
const all=topics.flatMap(t=>[0,1,2].flatMap(level=>bank(t,level)))
test('13B.2 · matrice et banques archivées reproductibles',()=>{
  execFileSync(process.execPath,['scripts/space.mjs','--check'])
  expect(topics).toHaveLength(43)
  expect(grades.map(g=>new Set(topics.filter(t=>t.grade===g).flatMap(t=>t.spaceIds)).size)).toEqual([37,42,42])
  expect(all).toHaveLength(1554)
  for(const t of topics) for(const level of [0,1,2]) {
    const rows=spaceBank(t.id,t.grade,level)
    assert.equal(rows.length,bank(t,level).length)
    assert(rows.length>=5)
  }
})
test('13B.2 · unités incompatibles, minutes, centimes et saisies parasites',()=>{
  for(const q of all) {
    assert(!isCorrect(q,q.answer+' kg²'))
    if (q.data.time) {
      assert(isCorrect(q,q.answer.replace(' h ',':')))
      assert(!isCorrect(q,q.data.time[0]+':60'))
    } else {
      const value=q.answer.split(' ')[0]
      assert(isCorrect(q,value))
      assert(!isCorrect(q,value+(q.answer.endsWith(' cm')?' kg':' cm')))
      if (q.answer.endsWith(' €')) assert(isCorrect(q,q.answer.replace(',','.')))
    }
    if (q.notion==='achats' && q.grade==='CP') assert(/^\d+ €$/.test(q.answer))
    if (q.notion==='intervalles') assert(q.data.stop>q.data.start && q.data.stop<1440)
  }
})
test('13B.2 · schémas bornés, échelles et aiguilles exactes',()=>{
  const near=(x,y)=>assert(Math.abs(x-y)<1e-7)
  for(const q of all.filter(q=>q.data.figure)) {
    const {items,alt}=drawing(q.data.figure)
    const [kind,a,b,c]=q.data.figure
    assert(items.length && alt.length>5)
    for(const {x,y,x2=x,y2=y} of items) {
      assert([x,x2].every(x=>x>=0 && x<=300))
      assert([y,y2].every(y=>y>=0 && y<=134))
    }
    if (kind==='rect') near((items[0].x2-items[0].x)/(items[1].y2-items[1].y),a/b)
    if (kind==='dial') {
      const angle=({x2,y2})=>(Math.atan2(x2-150,66-y2)*180/Math.PI+360)%360
      near(angle(items.at(-2)),((a%12)*60+b)/2)
      near(angle(items.at(-1)),6*b)
    }
    if (kind==='bars') {
      const tops=items.filter(t=>t.x2-t.x===36 && t.weight===1.5)
      near((106-tops[0].y)*c/15,a)
      near((106-tops[1].y)*c/15,b)
    }
    if (kind==='rule' && b!==null) near(items.at(-2).x2-items.at(-2).x,(b-a)*17)
  }
  expect(drawing(['bars',1,5,0]).items).toEqual([])
})
test('13B.2 · la reprise refuse un dessin absent ou modifié',()=>{
  const q=startSession(null,{grade:'CE2',notions:['tour'],count:1,mode:'practice',level:2},'test',()=>0).questions[0]
  expect(replayable(q,2)).toBe(true)
  expect(replayable({...q,visual:null},2)).toBe(false)
  expect(replayable({...q,visual:{figure:['rect',4,4,'cm']}},2)).toBe(false)
})
test('13B.2 · pagination A4 avec illustrations, corrigés et grands caractères',()=>{
  for(const t of topics)for(const l of [0,1,2]) {
    const pages=paginate(bank(t,l),{title:'Atelier',mode:'both',roomy:true,dyslexic:true,scoring:true,mono:true},
      (text,size)=>text.length*size*0.65)
    for(const {items} of pages) for(const {x,y,x2=x,y2=y} of items) {
      assert(Math.max(y,y2)<=803 && Math.min(x,x2)>=0 && Math.max(x,x2)<595)
    }
  }
})
