import { beforeEach, expect, it, vi } from 'vitest'
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { openStorage, storageMessage } from '../../src/storage/database.js'
import { databaseName, storeName } from '../../src/storage/schema.js'

beforeEach(() => {
  vi.stubGlobal('indexedDB', new IDBFactory())
})

function legacy(rows = [], version = 1) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(databaseName, version)
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore(storeName, { keyPath: ['profileId', 'key'] })
      for (const row of rows) store.add(row)
    }
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
  })
}

const first = { profileId: 'fixture-a', key: 'state', value: { step: 7 } }

it('isole la même clé pour plusieurs profils après réouverture', async () => {
  const db = await openStorage()
  for (const id of ['a','b','c']) await db.forProfile(id).commit('state', 0, { id })
  await db.forProfile('a').commit('state', 1, { id: 'a2' })
  db.close()
  const fresh = await openStorage()
  expect(await fresh.forProfile('a').read('state')).toEqual({ revision: 2, value: { id: 'a2' } })
  expect(await fresh.forProfile('b').read('state')).toEqual({ revision: 1, value: { id: 'b' } })
  expect(await fresh.forProfile('guest-test').read('state')).toBeUndefined()
})

it('rejette une double validation entre deux connexions', async () => {
  const clients = await Promise.all([openStorage(), openStorage()])
  const results = await Promise.allSettled(clients.map(db =>
    db.forProfile('a').commit('state', 0, { step: 1, points: 2 })))
  expect(results.filter(x => x.status === 'fulfilled')).toHaveLength(1)
  expect(results.find(x => x.status === 'rejected').reason.name).toBe('ConflictError')
  expect((await clients[0].forProfile('a').read('state')).revision).toBe(1)
})

it('migre sans réinitialiser les valeurs', async () => {
  ;(await legacy([first])).close()
  const db = await openStorage()
  expect(await db.forProfile(first.profileId).read('state')).toEqual({ value: first.value, revision: 1 })
})

it('annule toute la migration si une ligne est incompatible', async () => {
  ;(await legacy([first, { ...first, profileId: 'z', revision: 9 }])).close()
  await expect(openStorage()).rejects.toMatchObject({ name: 'AbortError' })
  const original = await legacy()
  const req = original.transaction(storeName).objectStore(storeName).getAll()
  const rows = await new Promise(resolve => { req.onsuccess = () => resolve(req.result) })
  expect(rows[0]).toEqual(first)
  expect(rows[1].revision).toBe(9)
})

it('refuse le retour à un schéma plus ancien', async () => {
  ;(await legacy([first], 3)).close()
  await expect(openStorage()).rejects.toMatchObject({ name: 'VersionError' })
  expect((await indexedDB.databases())[0].version).toBe(3)
})

it('signale un autre onglet bloquant', async () => {
  const old = await legacy()
  await expect(openStorage()).rejects.toMatchObject({ name: 'BlockedError' })
  old.close()
})

it('préserve la dernière écriture après quota et échec de clonage', async () => {
  const profile = (await openStorage()).forProfile('x')
  await profile.commit('state', 0, [1])
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementationOnce(() => {
    throw new DOMException('secret-fixture', 'QuotaExceededError')
  })
  await expect(profile.commit('state', 1, [2])).rejects.toMatchObject({ name: 'QuotaExceededError' })
  vi.restoreAllMocks()
  await expect(profile.commit('state', 1, () => {})).rejects.toMatchObject({ name: 'DataCloneError' })
  expect(await profile.read('state')).toEqual({ revision: 1, value: [1] })
  expect(storageMessage(new Error('secret-fixture'))).not.toContain('secret-fixture')
})

it('rejette les clés absentes, ambiguës ou surdimensionnées', async () => {
  const db = await openStorage()
  for (const key of [null, [], '', '../', 'x'.repeat(97), '<body>']) {
    expect(() => db.forProfile(key)).toThrow()
    await expect(db.forProfile('x').read(key)).rejects.toThrow()
  }
})

it('fige la valeur avant toute mutation par un autre écran', async () => {
  const profile = (await openStorage()).forProfile('a')
  const state = { nested: { step: 1 } }
  const pending = profile.commit('state', 0, state)
  state.nested.step = 2
  await pending
  expect((await profile.read('state')).value.nested.step).toBe(1)
})
