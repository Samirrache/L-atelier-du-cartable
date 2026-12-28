import { requiresListening } from '../../src/content/literacy.js'
import assert from 'node:assert/strict'
import { expect, test, vi } from 'vitest'
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb'
import { grades } from '../../src/domain/family.js'
import { interactiveCatalogue } from '../../src/content/activities.js'
import { hintsFor } from '../../src/content/hints.js'
import { bank, seeded } from '../../src/engine/sheet.js'
import { modes, startSession, transition, sessionView } from '../../src/engine/session.js'
import { isCorrect } from '../../src/engine/answers.js'
import { composed, guided } from '../../src/engine/work.js'
import { openStorage } from '../../src/storage/database.js'
import { guestSessions, profileSessions } from '../../src/storage/sessions.js'

const topics = grades.flatMap(interactiveCatalogue).filter(t=>t.status==='disponible')
const additions = topics.filter(t=>t.activity)
const levels = [0,1,2]
const options = {mode:'practice',grade:'CP',count:1,level:0,notions:['trajet']}
const numbers = s=>(s.match(/-?\d+(?:,\d+)?/g) ?? []).map(n=>Number(n.replace(',','.')))

// Oracle limité aux expressions réellement proposées. Aucun code évalué.
function calculate(expression) {
  const [a,b,c,d] = numbers(expression)
  if (d!==undefined) {
    assert.equal(d,c)
    return a*(b+c)-d
  }
  if (c!==undefined) return expression.startsWith('(')?(a+b)*c:a+b*c
  if (expression.includes('×')) return a*b
  return expression.includes('−')?a-b:a+b
}

test('recalcul indépendant des 5 464 entrées ajoutées, unités et bornes',()=>{
  const answers = new Map(), counts = {}
  for (const topic of additions) for (const level of levels) {
    assert(topic.pages.length && topic.reference && topic.review)
    for (const q of bank(topic,level)) {
      counts[q.notion] = (counts[q.notion] ?? 0)+1
      const {prompt,answer} = q
      const [x,y,z] = numbers(prompt.replace('un enfant descend','1 enfant descend')) ?? []
      if (answers.has(q.signature)) assert.equal(answer,answers.get(q.signature))
      answers.set(q.signature,answer)
      assert(isCorrect(q,answer))
      assert(!isCorrect(q,answer+' !'))
      switch(q.notion) {
        case 'trajet':
          assert(x>y && [x,y,z,x-y,x-y+z].every(n=>n>0 && n<=(q.grade==='CP'?30:100)))
          assert.equal(answer,(x-y+z)+' enfants')
          assert(!isCorrect(q,(x-y+z)+' €'))
          break
        case 'objets':
          assert(y>0 && y<x && x<=20)
          assert(isCorrect(q,(x-y)+' billes'))
          assert(!isCorrect(q,(x-y)+' cm'))
          break
        case 'pose':
          assert.equal(Number(answer)-z-y,x)
          assert.equal(answer.length,String(x).length)
          assert(Number(answer)<=[100,1000,10000,10000,10000][grades.indexOf(q.grade)])
          break
        case 'droite':
          assert(x>y && z>x)
          assert.equal(Math.round((x-y)*4000),'ABCDE'.indexOf(answer)*Math.round((z-y)*1000))
          break
        case 'ordre': {
          const values = numbers(answer)
          assert.deepEqual(values,values.toSorted((a,b)=>a-b))
          assert.equal(new Set(values).size,3+level)
          break
        }
        case 'horloge': {
          const [hour,minute] = numbers(answer)
          const event=prompt.match(/« (.+) »/)
          const target=event ? numbers(prompt.split(event[1]+' à ')[1])[0] : x
          assert.equal(hour%12,target%12)
          assert.equal(event?0:y,minute)
          assert(minute>=0 && minute<60 && hour>=1 && hour<=12)
          if (q.grade==='CP') assert.equal(minute,0)
          if (q.grade==='CE1') assert.equal(minute%15,0)
          break
        }
        case 'associer': {
          const results = prompt.split('résultat. ')[1].slice(0,-1).split(' ; ').map(calculate)
          assert.deepEqual(results,numbers(answer))
          assert.equal(new Set(results).size,3)
          break
        }
      }
    }
  }
  expect(counts).toEqual({associer:1378,ordre:792,droite:792,horloge:1044,pose:747,objets:279,trajet:432})
  expect(answers.size).toBe(2891)
})

test('1233 banques, trois modes, projection, trois indices distincts ou aucune aide', {timeout:30000},()=>{
  let total = 0
  for (const {grade,id} of topics) for (const level of levels) {
    let baseline
    for (const mode of modes) {
      const session = startSession(null,{...options,mode,grade,level,notions:[id]},'a',seeded(235))
      const q = session.questions[0]
      baseline ??= q
      assert.deepEqual(q,baseline)
      const view = sessionView(session)
      const hints = hintsFor(view)
      assert.equal(new Set(hints).size,mode==='assessment'?0:3)
      if (mode==='assessment') assert(!guided(view))
      assert(!Object.keys(view.question).some(k=>['answer','explanation','data','signature','hints','steps'].includes(k)))
      if (id==='associer') assert.deepEqual(view.question.visual.options.toSorted(),q.answer.split(' ; ').toSorted())
      if (id==='ordre') assert.notEqual(view.question.visual.items.join(' ; '),q.answer)
      if (id==='fraction') assert.equal(q.visual.filled*q.data.total,q.visual.parts*Number(q.answer))
      const final = sessionView(transition(session,'answer',q.answer,undefined,requiresListening(id)))
      assert.equal(final.score.earned,1)
      if (mode==='assessment') assert.equal(final.score.outOf20,20)
      total++
    }
  }
  expect(total).toBe(3699)
})

test('épuisement borné, reprise après sérialisation des nouveaux supports',()=>{
  const session = startSession(null,{...options,count:100,notions:['horloge']},'a',()=>0)
  expect(session.questions.filter(q=>!q.repeated)).toHaveLength(12)
  const copy = JSON.parse(JSON.stringify(session))
  expect(sessionView(copy)).toEqual(sessionView(session))
  for (const id of ['ordre','droite','horloge','pose','objets','associer','trajet']) {
    const current = startSession(null,{...options,notions:[id]},'b',seeded(99))
    expect(transition(current,'answer','erreur').score.earned).toBe(0)
  }
})

test('les réponses composées partielles restent incomplètes, les zéros sont significatifs',()=>{
  expect(composed('pose',['1','2',''])).toBe('')
  expect(composed('pose',['1','2','0'])).toBe('20')
  expect(composed('horloge',['12',''])).toBe('')
  expect(composed('horloge',['12','0'])).toBe('12 h 00')
  expect(composed('associer',['15','','4'])).toBe('')
})

async function clients() {
  vi.stubGlobal('indexedDB',new IDBFactory())
  vi.stubGlobal('IDBKeyRange',IDBKeyRange)
  const db = await openStorage()
  const {active:id} = await db.change({type:'create',name:'Flocon',grade:'CP',avatar:'fox'})
  return {db,id,client:profileSessions(db,id,()=>0)}
}

test('le véritable mode stocké interdit tout guidage forgé, y compris en invité',async()=>{
  const {client} = await clients()
  for (const c of [client,guestSessions()]) {
    const view = await c.start({...options,mode:'assessment'})
    await expect(c.saveDraft({...view,mode:'practice'},['4'],10,{hints:1,work:['x','y','','','']})).rejects.toThrow(TypeError)
    await expect(c.saveDraft(view,['4'],11,{hints:1})).rejects.toThrow(TypeError)
    expect(await c.resume()).toEqual(view)
    expect((await c.abandon(view)).status).toBe('abandoned')
  }
})

test('aides et étapes isolées, conflits et conservation après bilan sans pénalité',async()=>{
  const {db,id,client} = await clients()
  const view = await client.start(options)
  const second = profileSessions(await openStorage(),id)
  const work = ['nombre final','5 enfants','− puis +','5 − 1 = 4','4 + 2 = 6']
  await client.saveDraft(view,['6'],20,{work,hints:2})
  const restored = await second.resume()
  expect(restored.draft).toEqual({updated:20,fields:['6'],work,hints:2})
  expect(restored.answered).toBe(0)
  await expect(second.saveDraft(view,['0'],21)).rejects.toMatchObject({name:'ConflictError'})
  await expect(second.saveDraft(view,['6'],20,{work,hints:3})).rejects.toMatchObject({name:'ConflictError'})
  const {active:next} = await db.change({type:'create',name:'Nuage',grade:'CE1',avatar:'lion'})
  expect(await profileSessions(db,next).resume()).toBeNull()
  await db.change({type:'select',id})
  const final = await second.answer(restored,'6')
  expect(final.corrections[0]).toMatchObject({hints:2,steps:work,earned:1})
  expect((await db.forProfile(id).read('session-'+view.id)).value.responses[0].steps).toEqual(work)
  expect(await db.forProfile(id).read('interactive-draft-v1')).toBeUndefined()
})

test('contrôles des limites, pas de brouillon guidé invalide ou de choix présélectionné',async()=>{
  const client = guestSessions()
  let view = await client.start(options)
  for (const patch of [{hints:-1},{hints:4},{hints:1.5},{work:['a']},{work:['x'.repeat(121),'','','','']}]) {
    await expect(client.saveDraft(view,[''],50,patch)).rejects.toThrow(TypeError)
  }
  await client.abandon(view)
  view = await client.start({...options,notions:['comparaison']})
  await client.saveDraft(view,[''],60,{hints:1})
  const resumed = await client.resume()
  expect(resumed.draft.fields).toEqual([''])
  await expect(client.answer(resumed,'')).rejects.toThrow(TypeError)
  await client.abandon(resumed)
  view = await client.start({...options,notions:['horloge']})
  await expect(client.saveDraft(view,[''],70,{work:['13','60']})).rejects.toThrow(TypeError)
})

test('ancien format 5A bis sans visual ni aides conservé, y compris le brouillon',async()=>{
  const {client,id,db} = await clients()
  const session = startSession(null,{...options,grade:'CM2',notions:['alphabet']},'ancienne',()=>0)
  const question = session.questions[0]
  delete question.visual
  const profile = db.forProfile(id)
  await profile.commit('interactive-v1',0,session)
  await profile.commit('interactive-draft-v1',0,{id:'ancienne',revision:1,updated:20,fields:['mot']})
  const view = await client.resume()
  expect(view.draft).toEqual({fields:['mot'],updated:20})
  expect(view.question).not.toHaveProperty('visual')
  expect((await client.answer(view,question.answer)).score.earned).toBe(1)
})
