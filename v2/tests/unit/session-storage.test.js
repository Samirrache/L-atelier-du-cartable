import { beforeEach, expect, test, vi } from 'vitest'
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb'
import { openStorage } from '../../src/storage/database.js'
import { databaseName, storeName } from '../../src/storage/schema.js'
import { guestSessions, profileSessions } from '../../src/storage/sessions.js'
import { sessionView } from '../../src/engine/session.js'

const create = {type:'create',name:'Plume',grade:'CP',avatar:'fox'}
const options = {grade:'CP',mode:'assessment',notions:['addition'],level:0,count:2}
const conflict = {name:'ConflictError'}
let db, id, client, profile

beforeEach(async () => {
  vi.stubGlobal('indexedDB',new IDBFactory())
  vi.stubGlobal('IDBKeyRange',IDBKeyRange)
  db = await openStorage()
  id = (await db.change(create)).active
  profile = db.forProfile(id)
  client = profileSessions(db,id,()=>0)
})

async function snapshots() {
  const connection = await new Promise((resolve,reject)=>{
    const req = indexedDB.open(databaseName)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  const rows = connection.transaction(storeName).objectStore(storeName).getAll()
  connection.close()
  return new Promise((resolve,reject)=>{
    rows.onsuccess = () => resolve(rows.result)
    rows.onerror = () => reject(rows.error)
  })
}

test('reprise de l’explication après fermeture, changement de classe et de profil',async()=>{
  const first = await client.start({...options,mode:'learning'})
  const feedback = await client.answer(first,'3')
  db.close()
  db = await openStorage()
  const restored = profileSessions(db,id)
  expect(await restored.resume()).toEqual(feedback)
  const {children:[child],active:otherId} = await db.change({...create,name:'Lune'})
  const other = profileSessions(db,otherId,()=>0)
  expect(await other.resume()).toBeNull()
  const second = await other.start(options)
  expect(second.fresh).toBe(1)
  await expect(restored.resume()).rejects.toMatchObject(conflict)
  await expect(restored.next(feedback)).rejects.toMatchObject(conflict)
  await db.change({type:'edit',...child,grade:'3e'})
  await db.change({type:'select',id})
  expect(await restored.resume()).toEqual(feedback)
  expect(await restored.next(feedback)).toMatchObject({grade:'CP',answered:1,presented:2})
  await expect(other.answer(second,'3')).rejects.toMatchObject(conflict)
})

test('deux connexions, une seule validation par étape et un seul bilan figé',async()=>{
  const other = profileSessions(await openStorage(),id)
  let view = await client.start(options)
  for (const answer of ['3','8']) {
    const results = await Promise.allSettled([client.answer(view,answer),other.answer(view,answer)])
    expect(results.filter(r=>r.status==='fulfilled')).toHaveLength(1)
    expect(results.find(r=>r.status==='rejected').reason).toMatchObject(conflict)
    view = await other.resume()
  }
  expect(view.score).toEqual({earned:2,maximum:2,outOf20:20})
  expect(await snapshots()).toHaveLength(2)
  const archiveKey = 'session-'+view.id
  const archive = await profile.read(archiveKey)
  expect(archive.value.history).toBeUndefined()
  expect(sessionView(archive.value)).toEqual({...view,revision:undefined})
  const fresh = await client.start(options)
  await expect(other.answer(view,'0')).rejects.toMatchObject(conflict)
  await client.abandon(fresh)
  expect(await profile.read(archiveKey)).toEqual(archive)
  expect(await profile.read('session-'+fresh.id)).toBeUndefined()
  expect((await profile.read('interactive-v1')).value.responses).toBeUndefined()
})

test('une collision d’archive annule la dernière réponse dans la même transaction',async()=>{
  const last = await client.start({...options,count:1})
  const key = 'session-'+last.id
  await profile.commit(key,0,'déjà enregistré')
  await expect(client.answer(last,'3')).rejects.toMatchObject({name:'ConstraintError'})
  expect(await client.resume()).toEqual(last)
  expect((await profile.read(key)).value).toBe('déjà enregistré')
})

test('quota simulé, reprise à la même question puis nouvel essai sans double compte',async()=>{
  const adapter = profileSessions({forProfile:()=>profile},id,()=>0)
  const view = await adapter.start(options)
  vi.spyOn(profile,'commitActive').mockRejectedValueOnce(new DOMException('Quota','QuotaExceededError'))
  await expect(adapter.answer(view,'3')).rejects.toMatchObject({name:'QuotaExceededError'})
  expect(await adapter.resume()).toEqual(view)
  expect(await adapter.answer(view,'3')).toMatchObject({answered:1,fresh:2,revision:2})
})

test('suppression dans un autre onglet, purge de la séance et des archives sans réapparition',async()=>{
  const finished = await client.start({...options,count:1})
  await client.answer(finished,'3')
  const current = await client.start(options)
  const other = await openStorage()
  const {children:[child]} = await other.family()
  await other.change({type:'delete',...child})
  await expect(client.answer(current,'8')).rejects.toMatchObject(conflict)
  await expect(client.start(options)).rejects.toMatchObject(conflict)
  expect(await snapshots()).toEqual([])
})

test('aucune écriture invitée, aucune altération des fiches ni des séances futures',async()=>{
  await profile.commit('paper-v1',0,{fictif:1})
  await profile.commit('interactive-v1',0,{version:2})
  const before = await snapshots()
  const guest = guestSessions(()=>0)
  const view = await guest.start({...options,count:1})
  expect((await guest.answer(view,'3')).score.outOf20).toBe(20)
  await expect(client.resume()).rejects.toMatchObject({name:'VersionError'})
  await expect(client.start(options)).rejects.toMatchObject({name:'VersionError'})
  expect(await snapshots()).toEqual(before)
})
