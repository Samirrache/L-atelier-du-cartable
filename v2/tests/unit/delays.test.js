import { test,expect,vi } from 'vitest'
import { IDBFactory,IDBKeyRange } from 'fake-indexeddb'
import { openStorage } from '../../src/storage/database.js'
import { readProgress } from '../../src/storage/progress.js'
import { profileSessions } from '../../src/storage/sessions.js'
import { changeDelay } from '../../src/storage/reviews.js'
import { activeDelays,day } from '../../src/engine/reviews.js'
import { recommend } from '../../src/engine/adaptive.js'

const item={grade:'CP',notion:'addition'}
const options={grade:'CP',mode:'practice',notions:['addition'],subject:'maths',level:1,count:1}
const child={type:'create',grade:'CP',name:'Olive',avatar:'fox'}
const now=Date.UTC(2027,2,28)
const conflict={name:'ConflictError'}
async function setup() {
  vi.stubGlobal('indexedDB',new IDBFactory())
  vi.stubGlobal('IDBKeyRange',IDBKeyRange)
  const db=await openStorage()
  const {active:id}=await db.change(child)
  const p=db.forProfile(id)
  const c=profileSessions(db,id)
  await c.answer(await c.start(options),'9999')
  return {db,id,p,c,source:await readProgress(p,1)}
}

test('report de 24 heures puis retour, sans écriture de consultation ni changement du cahier',async()=>{
  const {db,id,p,source}=await setup()
  const school=await readProgress(p)
  expect(await p.read('review-delays-v1')).toBeUndefined()
  await changeDelay(p,1,source,item,now)
  db.close()
  const reopened=await openStorage()
  const other=reopened.forProfile(id)
  const data=await readProgress(other,1)
  for (const t of [-1,0,day-1,day,100*day]) {
    const {picks}=recommend(data,{...options,now:now+t})
    expect(picks.some(i=>i.notion==='addition')).toBe(t<0 || t>=day)
  }
  expect(await readProgress(other)).toEqual(school)
  expect((await other.read('review-delays-v1')).revision).toBe(1)
  await changeDelay(other,1,data,{grade:'CP'},now)
  expect(activeDelays(await readProgress(other,1),now)).toEqual([])
  reopened.close()
})

test('un seul report concurrent, refus pendant et après une évaluation sur un état périmé',async()=>{
  const {p,c,source}=await setup()
  const changes=await Promise.allSettled([1,2].map(()=>changeDelay(p,1,source,item,now)))
  expect(changes.filter(r=>r.status==='fulfilled')).toHaveLength(1)
  const data=await readProgress(p,1)
  const token=await c.start({...options,mode:'assessment'})
  await expect(changeDelay(p,1,data,item,now)).rejects.toMatchObject(conflict)
  await expect(readProgress(p,1)).rejects.toMatchObject(conflict)
  await c.abandon(token)
  await expect(changeDelay(p,1,data,item,now)).rejects.toMatchObject(conflict)
})

test('isolation des classes et profils, désactivation parentale et nouveau départ',async()=>{
  const {db,id,p,source}=await setup()
  await changeDelay(p,1,source,item,now)
  await changeDelay(p,1,await readProgress(p,1),{...item,grade:'CE1'},now)
  await changeDelay(p,1,await readProgress(p,1),{grade:'CP'},now)
  const last=await readProgress(p,1)
  expect(activeDelays(last,now).map(e=>e.grade)).toEqual(['CE1'])
  const other=await db.change({...child,name:'Lilas'})
  await expect(changeDelay(p,1,last,item,now)).rejects.toMatchObject(conflict)
  expect(activeDelays(await readProgress(db.forProfile(other.active),1),now)).toEqual([])
  await db.change({type:'select',id})
  await db.change({type:'personalization',id,revision:1,enabled:false})
  await expect(changeDelay(p,2,last,item,now)).rejects.toMatchObject(conflict)
  await db.change({type:'personalization',id,revision:2,enabled:true})
  await db.change({type:'restartProgress',id,revision:3})
  expect(activeDelays(await readProgress(p,4),now)).toEqual([])
})

test('dates et formats incompatibles ignorés, version inconnue préservée',async()=>{
  const {p}=await setup()
  const data={version:2,entries:[{...item,at:now}]}
  await p.commit('review-delays-v1',0,data)
  const source=await readProgress(p,1)
  expect(activeDelays(source,now)).toEqual([])
  await expect(changeDelay(p,1,source,item,now)).rejects.toMatchObject({name:'VersionError'})
  expect((await p.read('review-delays-v1')).value).toEqual(data)
  data.version=1
  data.entries=[null,{}, {...item,at:-1}, {...item,at:Infinity}, {...item,at:now+1}]
  expect(activeDelays({schedule:{value:data}},now)).toEqual([])
})

test('deux clichés de mêmes révisions ne sont pas interchangeables entre enfants ni après édition',async()=>{
  const {p,db,source}=await setup()
  await changeDelay(p,1,source,item,now)
  const a=await readProgress(p,1)
  const {active:id}=await db.change({...child,name:'Rose'})
  const b=db.forProfile(id)
  const c=profileSessions(db,id)
  await c.answer(await c.start(options),'777')
  await changeDelay(b,1,await readProgress(b,1),{...item,notion:'soustraction'},now)
  const original=await readProgress(b,1)
  await expect(changeDelay(b,1,a,item,now)).rejects.toMatchObject(conflict)
  expect(await readProgress(b,1)).toEqual(original)
  await db.change({...child,type:'edit',id,revision:1,grade:'CE1'})
  await expect(changeDelay(b,2,original,item,now)).rejects.toMatchObject(conflict)
})
