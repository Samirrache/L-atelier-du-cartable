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

for (const mode of ['learning','practice','assessment']) {
  test(mode+' conserve une saisie sans réponse, point, nouvelle présentation ni fuite du corrigé',async()=>{
    const initial = await client.start({...options,mode})
    const before = await profile.read('interactive-v1')
    const fields = ['  ébauche <b>  ']
    await client.saveDraft(initial,fields,100)
    fields[0] = 'altéré'
    db.close()
    db = await openStorage()
    const restored = profileSessions(db,id)
    const current = await restored.resume()
    expect(current).toEqual({...initial,draft:{updated:100,fields:['  ébauche <b>  ']}})
    expect(await db.forProfile(id).read('interactive-v1')).toEqual(before)
    await restored.saveDraft(current,['3'],101)
    const step = await restored.answer(await restored.resume(),'3')
    expect(step.answered).toBe(1)
    expect(step.draft).toBeUndefined()
    expect(await db.forProfile(id).read('interactive-draft-v1')).toBeUndefined()
    const next = mode==='learning' ? await restored.next(step) : step
    await expect(restored.saveDraft(initial,['texte en retard'],102)).rejects.toMatchObject(conflict)
    await restored.saveDraft(next,['8'],103)
    const end = await restored.answer(await restored.resume(),'8')
    expect(end.score).toEqual(mode==='assessment'?{earned:2,maximum:2,outOf20:20}:{earned:2,maximum:2})
    const rows = await snapshots()
    expect(rows).toHaveLength(2)
    for (const row of rows) expect(row.value).not.toHaveProperty('draft')
    expect(JSON.stringify(rows)).not.toContain('ébauche')
  })
}

test('séance 5A sans brouillon, division partielle, effacement et abandon',async()=>{
  const question = await client.start({...options,grade:'CM2',notions:['division']})
  expect(await client.resume()).toEqual(question)
  for (const fields of [['42'],['x'.repeat(13),''],['2',null],['4','\u202e']]) {
    await expect(client.saveDraft(question,fields,10)).rejects.toThrow(TypeError)
  }
  await client.saveDraft(question,['','0'],11)
  expect((await client.resume()).draft.fields).toEqual(['','0'])
  await client.saveDraft(question,['',''],12)
  const empty = await client.resume()
  expect(empty.draft.fields).toEqual(['',''])
  await client.abandon(empty)
  expect(await snapshots()).toHaveLength(1)
  expect((await client.resume()).status).toBe('abandoned')
  const fresh = await client.start(options)
  await expect(client.saveDraft(question,['5',''],13)).rejects.toMatchObject(conflict)
  expect(await client.resume()).toEqual(fresh)
})

test('brouillon et suppression strictement limités au profil d’origine',async()=>{
  const first = await client.start(options)
  await client.saveDraft(first,['alpha'],10)
  const {active,children:[child]} = await db.change({...create,name:'Lune'})
  const other = profileSessions(db,active)
  expect(await other.resume()).toBeNull()
  const second = await other.start(options)
  await expect(other.saveDraft(first,['autre séance'],11)).rejects.toMatchObject(conflict)
  await expect(client.saveDraft(first,['profil inactif'],11)).rejects.toMatchObject(conflict)
  await other.saveDraft(second,['beta'],12)
  await db.change({type:'select',id})
  expect((await client.resume()).draft.fields).toEqual(['alpha'])
  await db.change({...child,type:'delete'})
  await expect(client.saveDraft(first,['en retard'],13)).rejects.toMatchObject(conflict)
  expect((await snapshots()).every(row=>row.profileId===active)).toBe(true)
  await db.change({type:'select',id:active})
  expect((await other.resume()).draft.fields).toEqual(['beta'])
})

test('un autre onglet interdit une validation, un abandon ou une écriture périmés',async()=>{
  const other = profileSessions(await openStorage(),id)
  const start = await client.start(options)
  await client.saveDraft(start,['5'],100)
  const stale = await client.resume()
  await other.saveDraft(start,['3'],200)
  await expect(client.saveDraft(stale,['5'],150)).rejects.toMatchObject(conflict)
  await expect(client.answer(stale,'5')).rejects.toMatchObject(conflict)
  await expect(client.abandon(stale)).rejects.toMatchObject(conflict)
  const current = await other.resume()
  expect(current.draft.fields).toEqual(['3'])
  expect(current.answered).toBe(0)
  expect((await other.answer(current,'3')).answered).toBe(1)
})

test('un brouillon arrivé entre la lecture et le commit protège la dernière saisie',async()=>{
  const other = profileSessions(await openStorage(),id)
  const last = await client.start({...options,count:1})
  const adapter = profileSessions({forProfile:()=>profile},id)
  const finish = profile.finishActive
  vi.spyOn(profile,'finishActive').mockImplementationOnce(async(...args)=>{
    await other.saveDraft(last,['3'],100)
    return finish(...args)
  })
  await expect(adapter.answer(last,'0')).rejects.toMatchObject(conflict)
  expect((await other.resume()).draft.fields).toEqual(['3'])
  expect(await profile.read('session-'+last.id)).toBeUndefined()
})

test('livraison en double idempotente et annulation de la purge si l’archive échoue',async()=>{
  const last = await client.start({...options,count:1})
  await client.saveDraft(last,['3'],100)
  const draft = await profile.read('interactive-draft-v1')
  await client.saveDraft(last,['3'],100)
  expect(await profile.read('interactive-draft-v1')).toEqual(draft)
  await profile.commit('session-'+last.id,0,'collision')
  await expect(client.answer(await client.resume(),'3')).rejects.toMatchObject({name:'ConstraintError'})
  expect(await profile.read('interactive-draft-v1')).toEqual(draft)
})

test('choix invité en mémoire seulement et sans validation implicite',async()=>{
  const guest = guestSessions()
  const start = await guest.start({...options,notions:['comparaison']})
  await expect(guest.saveDraft(start,['='],1)).rejects.toThrow(TypeError)
  await guest.saveDraft(start,['<'],2)
  const saved = await guest.resume()
  saved.draft.fields[0] = '>'
  expect((await guest.resume()).draft.fields).toEqual(['<'])
  expect((await guest.resume()).answered).toBe(0)
  expect(await guestSessions().resume()).toBeNull()
  expect(await snapshots()).toEqual([])
})
