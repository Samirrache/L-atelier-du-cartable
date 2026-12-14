import { beforeEach, expect, it, vi } from 'vitest'
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb'
import { openStorage } from '../../src/storage/database.js'
import { databaseName, storeName } from '../../src/storage/schema.js'
import { grades, identity } from '../../src/domain/family.js'
import { makeLock, attempt } from '../../src/domain/pin.js'

const create = { type: 'create', name: 'Plume', grade: 'CP', avatar: 'fox' }
beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.stubGlobal('IDBKeyRange', IDBKeyRange)
})

it('ajoute le registre au schéma 2 sans toucher aux instantanés', async () => {
  await new Promise((resolve, reject) => {
    const req = indexedDB.open(databaseName, 2)
    req.onupgradeneeded = () => req.result.createObjectStore(storeName, { keyPath: ['profileId','key'] })
      .add({ profileId:'child-legacy', key:'work', value:[2], revision:7 })
    req.onsuccess = () => { req.result.close(); resolve() }
    req.onerror = () => reject(req.error)
  })
  const db = await openStorage()
  expect((await db.family()).children).toEqual([])
  expect(await db.forProfile('child-legacy').read('work')).toEqual({ value:[2], revision:7 })
})

it('valide les neuf classes et les limites des champs', () => {
  expect(grades).toEqual(['CP','CE1','CE2','CM1','CM2','6e','5e','4e','3e'])
  for (const grade of grades) expect(identity({ ...create, grade }).grade).toBe(grade)
  for (const fields of [{ name:'   ' }, { name:'a'.repeat(33) }, { name:'a\u202eb' },
    { grade:'MS' }, { avatar:'constructor' }, { avatar:'https://example.invalid' }]) {
    expect(() => identity({ ...create, ...fields })).toThrow()
  }
})

it('deux connexions créent simultanément sans écrasement ni plafond artificiel', async () => {
  const a = await openStorage()
  const b = await openStorage()
  await Promise.all(Array.from({ length: 25 }, (_, i) => (i % 2 ? a : b).change(create)))
  const { children } = await a.family()
  expect(new Set(children.map(c => c.id)).size).toBe(25)
})

it('préserve les données à travers la classe et supprime uniquement le profil confirmé', async () => {
  const a = await openStorage()
  await a.change(create)
  const { children: [one, two] } = await a.change(create)
  const first = a.forProfile(one.id)
  const second = a.forProfile(two.id)
  await first.commit('work', 0, 'alpha')
  await first.commit('other', 0, 'beta')
  await second.commit('work', 0, 'gamma')
  const updated = await a.change({ ...one, type:'edit', grade:'3e' })
  expect(updated.children[0].id).toBe(one.id)
  expect((await first.read('work')).value).toBe('alpha')
  await a.change({ ...updated.children[0], type:'delete' })
  await expect(first.commit('other', 0, 'stale')).rejects.toMatchObject({name:'ConflictError'})
  expect((await second.read('work')).value).toBe('gamma')
  const rows = await new Promise(resolve => {
    const req = indexedDB.open(databaseName)
    req.onsuccess = () => {
      const read = req.result.transaction(storeName).objectStore(storeName).getAll()
      read.onsuccess = () => resolve(read.result)
    }
  })
  expect(rows).toEqual([{ profileId:two.id, key:'work', value:'gamma', revision:1 }])
})

it('refuse la deuxième édition et la suppression non reconfirmée après modification', async () => {
  const a = await openStorage()
  const b = await openStorage()
  const { children:[child] } = await a.change(create)
  const edit = { ...child, type:'edit' }
  const results = await Promise.allSettled([a.change(edit), b.change({...edit, name:'Lune'})])
  expect(results.filter(x => x.status === 'fulfilled')).toHaveLength(1)
  await expect(b.change({...child, type:'delete'})).rejects.toMatchObject({name:'ConflictError'})
})

it('ne ressuscite pas un profil supprimé dans un autre onglet', async () => {
  const a = await openStorage()
  const b = await openStorage()
  const { children:[child] } = await a.change(create)
  const results = await Promise.allSettled([
    a.change({...child, type:'delete'}), b.change({...child, type:'edit'}),
    b.change({...child, type:'delete'}), b.change({...child, type:'select'}),
  ])
  expect(results.map(x => x.status)).toEqual(['fulfilled','rejected','rejected','rejected'])
  expect(await b.family()).toMatchObject({ active:null, children:[] })
})

it('sale chaque PIN, limite les tentatives et rejette une ancienne autorisation', async () => {
  const db = await openStorage()
  const { lock, key } = await makeLock('0234')
  expect((await makeLock('0234')).lock.digest).not.toBe(lock.digest)
  await expect(makeLock('123')).rejects.toThrow()
  await db.change({ type:'lock', lock })
  await expect(db.change(create)).rejects.toMatchObject({ name:'ConflictError' })
  const now = vi.spyOn(Date, 'now').mockReturnValue(10000)
  try {
    const wrong = await attempt(lock, '0000')
    const one = (await db.change(wrong)).lock
    expect(one.until).toBe(11000)
    await expect(attempt(one, '0234')).rejects.toMatchObject({ name:'TimeoutError' })
    now.mockReturnValue(11000)
    await expect(db.change(wrong)).rejects.toMatchObject({ name:'ConflictError' })
    const two = (await db.change(await attempt(one, '1111'))).lock
    expect(two.until).toBe(13000)
    now.mockReturnValue(13000)
    const reset = (await db.change(await attempt(two, '0234'))).lock
    expect(reset.failures).toBe(0)
    expect((await db.change(await attempt(reset, key, true))).lock).toBeNull()
  } finally { now.mockRestore() }
})
