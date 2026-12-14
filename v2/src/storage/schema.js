export const databaseName = 'atelier-cartable-v2'
export const storeName = 'snapshots'

// Chaque étape s'exécute dans la transaction versionchange du navigateur.
// Ne jamais réordonner les étapes publiées.
export const migrations = [
  db => db.createObjectStore(storeName, { keyPath: ['profileId', 'key'] }),
  (db, transaction) => {
    const cursor = transaction.objectStore(storeName).openCursor()
    cursor.onsuccess = () => {
      const row = cursor.result
      if (!row) return
      if (!validKey(row.value.profileId) || !validKey(row.value.key) ||
          !Object.hasOwn(row.value, 'value') || Object.hasOwn(row.value, 'revision')) {
        transaction.abort()
        return
      }
      row.update({ ...row.value, revision: 1 })
      row.continue()
    }
  },
  db => db.createObjectStore('family'),
]

export function validKey(id) {
  return typeof id === 'string' && /^[a-z0-9][a-z0-9_-]{0,95}$/.test(id)
}
