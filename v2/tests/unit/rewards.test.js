import { test,expect,vi,beforeEach } from 'vitest'
import { IDBFactory,IDBKeyRange } from 'fake-indexeddb'
import { rewards,rewardRow } from '../../src/engine/rewards.js'
import { awards } from '../../src/content/rewards.js'
import { grades } from '../../src/domain/family.js'
import { rewardCollection } from '../../src/storage/rewards.js'
import { openStorage } from '../../src/storage/database.js'
import { profileSessions,guestSessions } from '../../src/storage/sessions.js'
import { startSession,transition } from '../../src/engine/session.js'

const base=Date.UTC(2026,8,4,12)
function row(n,marks='1',extras={}) {
  return {id:'s'+n,grade:'CP',level:0,mode:'practice',sequence:n,completedAt:base+n,
    answers:[...marks].map((mark,index)=>({index,subject:'maths',notion:'addition',
      signature:n+'-'+index,correct:mark!=='0',hints:mark==='h'?1:0,guided:mark==='g'})),...extras}
}
const ids=(rows,after)=>rewards({rows,after}).map(r=>r.id)
const cp={grade:'CP',mode:'practice',level:0,count:1,notions:['addition']}
const create={type:'create',grade:'CP',avatar:'fox',name:'Plume'}
const conflict={name:'ConflictError'}

beforeEach(()=>{
  vi.stubGlobal('indexedDB',new IDBFactory())
  vi.stubGlobal('IDBKeyRange',IDBKeyRange)
})

test('chaque classe, choix des notions et première révision, même sans réponse juste',()=>{
  for (const grade of grades) {
    const first=row(1,'00',{grade,review:true})
    first.answers[1].notion='soustraction'
    expect(ids([first,first])).toEqual(['start','review','explore'])
  }
})

test('effort distinct du progrès, même exercice, aides, changement de niveau et de classe',()=>{
  const miss=row(1,'0'),same=row(2)
  same.answers[0].signature=miss.answers[0].signature
  expect(ids([miss,same,row(3,'hg')])).toEqual(['effort','start'])
  expect(ids([miss,row(2,'1',{grade:'CE1'})])).toEqual(['start'])
  expect(ids([miss,row(2,'1',{level:1}),row(3)])).not.toContain('step')
  expect(ids([miss,row(2)])).toContain('step')
  expect(ids([miss,row(2,'01')])).toContain('step')
  const replay=row(2)
  replay.answers[0].repeated=true
  expect(ids([miss,replay])).not.toContain('step')
  expect(ids([row(1,'01')])).toEqual(['start'])
})

test('32 combinaisons de cinq observations autonomes, quatre réussites dont une dans chaque séance',()=>{
  for (let mask=0;mask<32;mask++) {
    const marks=mask.toString(2).padStart(5,'0')
    const won=marks.replaceAll('0','').length>=4
    expect(ids([row(2,marks.slice(2)),row(1,marks.slice(0,2))]).includes('roots')).toBe(won)
    expect(ids([row(1,marks.slice(0,4)),row(2,marks[4])]).includes('roots')).toBe(won && marks[4]==='1')
  }
  expect(ids([row(1,'111111111')])).not.toContain('roots')
  expect(ids([row(1,'11'),row(2,'hgg1')])).not.toContain('roots')
  const repeated=row(2,'111')
  repeated.answers[0].signature='1-0'
  expect(ids([row(1,'11'),repeated])).not.toContain('roots')
  expect(ids([row(1,'11'),row(2,'111',{level:1})])).not.toContain('roots')
  expect(ids([row(1,'11'),row(2,'111')],1)).not.toContain('roots')
})

test('aucune perte après erreur, baisse de palier, absence, changement de classe ou nouveau départ',()=>{
  const rows=[row(1,'11'),row(2,'111'),row(3,'00000'),row(4,'0',{level:1}),row(5,'0',{grade:'3e'})]
  const record=rewards({rows,after:2}).find(r=>r.id==='roots')
  expect(record).toEqual({id:'roots',sequence:2,completedAt:base+2})
  expect(rewards({rows:rows.reverse(),after:5},[2])).toContainEqual(record)
})

test('régularité sans série, jour civil de Paris et date de la troisième journée conservée',()=>{
  const rows=[row(1),row(2,'1',{completedAt:Date.UTC(2026,8,4,21,59)}),row(3,'1',{completedAt:Date.UTC(2026,8,4,22)})]
  expect(ids(rows)).not.toContain('rhythm')
  const later=row(4,'1',{completedAt:Date.UTC(2028,4,3)})
  expect(rewards({rows:[...rows,later,row(5)]})).toContainEqual({id:'rhythm',sequence:4,completedAt:later.completedAt})
})

test('essais du carnet, seulement les corrections réussies et reliées à une erreur réelle',()=>{
  const rows=[row(1,'0')]
  const trial={version:1,origin:'s1',index:0,kind:'same',sequence:2,completedAt:base,correct:true,helped:true}
  for (const variant of [{correct:false},{origin:'autre'},{index:1},{sequence:1},{helped:'oui'}]) {
    expect(rewards({rows,attempts:[{...trial,...variant}]})).toHaveLength(1)
  }
  expect(rewards({rows,attempts:[trial,{...trial,sequence:3}]}).map(r=>r.id)).toEqual(['repair','start'])
})

test('ancienne séance sans date, abandon, incohérences et conflits de séquence',()=>{
  const q=startSession(null,cp,'old',()=>0)
  const s=transition(q,'answer','3')
  for (const bad of [q,transition(q,'abandon'),{...s,score:{}},{...s,mode:'game'},{...s,sequence:3}]) {
    expect(rewardRow(bad,'session-old')).toBeNull()
  }
  const old=rewardRow(s,'session-old')
  expect(rewards({rows:[row(2),old]})).toEqual([{id:'start',sequence:undefined,completedAt:undefined}])
  expect(ids([row(1),row(1,'1',{id:'other'})])).toEqual([])
})

test('charger toutes les récompenses une seule fois sur un historique volumineux non trié',()=>{
  const rows=Array.from({length:2000},(_,i)=>row(i+1,i?'11111':'00000',{review:true,completedAt:base+i*86400000}))
  rows[1].answers[0].notion='soustraction'
  const attempts=[{version:1,origin:'s1',index:0,kind:'similar',sequence:2001,completedAt:base,correct:true,helped:false}]
  const collection=rewards({rows,attempts})
  expect(collection.map(a=>a.id).sort()).toEqual(Object.keys(awards).sort())
  expect(rewards({rows:rows.reverse(),attempts})).toEqual(collection)
})

test('deux onglets, reprise et deux nouveaux départs, aucune confusion de périodes',async()=>{
  const db=await openStorage()
  const {active:id,children:[child]}=await db.change(create)
  const profile=db.forProfile(id)
  const book=rewardCollection(profile,child)
  const c=profileSessions(db,id,()=>0)
  const question=await c.start(cp)
  const other=profileSessions(await openStorage(),id)
  expect(await book.list()).toEqual([])
  const done=await Promise.allSettled([c.answer(question,'999'),other.answer(question,'999')])
  expect(done.filter(r=>r.status==='fulfilled')).toHaveLength(1)
  const first=await book.list()
  expect(first.map(a=>a.id)).toEqual(['start'])
  for (const revision of [1,2]) {
    const state=await db.change({type:'restartProgress',id,revision})
    await c.answer(await c.start(cp),'3')
    expect(await rewardCollection(profile,state.children[0]).list()).toEqual(first)
  }
  await expect(book.list()).rejects.toMatchObject(conflict)
})

test('réglages concurrents, profil inactif ou supprimé et version future préservée',async()=>{
  const db=await openStorage()
  const {active:id,children:[child]}=await db.change(create)
  const profile=db.forProfile(id)
  const book=rewardCollection(profile,child)
  const prefs=await book.preferences()
  const saved=await book.change(prefs,'notifications',false)
  await expect(book.change(prefs,'animation',false)).rejects.toMatchObject(conflict)
  const {active:second}=await db.change({...create,name:'Lune'})
  await expect(book.change(saved,'animation',false)).rejects.toMatchObject(conflict)
  await expect(book.list()).rejects.toMatchObject(conflict)
  const next=db.forProfile(second)
  await next.commitActive('reward-settings-v1',0,{version:2})
  await expect(rewardCollection(next).preferences()).rejects.toMatchObject({name:'VersionError'})
  await db.change({type:'delete',id,revision:child.revision})
  await expect(profile.read('reward-settings-v1')).rejects.toMatchObject(conflict)
})

test('invité sans aucune base, aucune trace après une nouvelle entrée',async()=>{
  const book=rewardCollection()
  const c=guestSessions(()=>0,book.remember)
  await c.abandon(await c.start(cp))
  expect(await book.list()).toEqual([])
  await c.answer(await c.start(cp),'3')
  expect(await book.list()).toHaveLength(1)
  await book.change(await book.preferences(),'animation',false)
  expect(await rewardCollection().list()).toEqual([])
  expect(await indexedDB.databases()).toEqual([])
})

test('une question revue après épuisement de la banque et des abandons ne prouve pas un progrès inédit',async()=>{
  const book=rewardCollection()
  const client=guestSessions(()=>0,book.remember)
  const first=await client.start(cp)
  await client.abandon(first)
  await client.answer(await client.start(cp),'999')
  for (let i=0;i<16;i++) await client.abandon(await client.start(cp))
  const repeat=await client.start(cp)
  expect(repeat.question.prompt).toBe(first.question.prompt)
  expect(repeat.repeated).toBe(1)
  const result=await client.answer(repeat,'3')
  expect(result.score.earned).toBe(1)
  expect((await book.list()).map(r=>r.id)).toEqual(['effort','start'])
})
