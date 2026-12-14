import { databaseName, migrations, storeName, validKey } from './schema.js'

export function storageMessage(error) {
  switch (error?.name) {
    case 'QuotaExceededError': return 'Espace insuffisant. Libérez de la place sans effacer les données du site, puis réessayez.'
    case 'VersionError': return 'Données plus récentes. Ouvrez la dernière version de l’application.'
    case 'BlockedError': return 'Fermez les autres onglets de la V2 puis réessayez.'
    case 'ConflictError': return 'Modification concurrente. Relisez la version enregistrée avant de continuer.'
    default: return 'Stockage indisponible. Vérifiez les autorisations du navigateur. Ne supprimez pas les données.'
  }
}

export function openStorage(onChange = () => {}) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, migrations.length)
    let blocked = false
    request.onblocked = () => {
      blocked = true
      reject(new DOMException('Migration bloquée', 'BlockedError'))
    }
    request.onupgradeneeded = ({ oldVersion }) => {
      if (blocked) return request.transaction.abort()
      for (const migrate of migrations.slice(oldVersion)) {
        migrate(request.result, request.transaction)
      }
    }
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      if (blocked) return db.close()
      db.onversionchange = () => {
        db.close()
        onChange()
      }
      db.onclose = onChange
      resolve({
        close: () => db.close(),
        forProfile(profileId) {
          if (!validKey(profileId)) throw new TypeError('Identifiant invalide')
          return {
            read: key => snapshot(db, profileId, key),
            commit: (key, revision, value) => snapshot(db, profileId, key, { revision, value }),
          }
        },
      })
    }
  })
}

// Une seule enveloppe par agrégat pour enregistrer état et effets ensemble.
// La révision attendue est obligatoire, y compris à la création (0).
function snapshot(db, profileId, key, change) {
  return new Promise((resolve, reject) => {
    if (!validKey(key)) throw new TypeError('Clé invalide')
    if (change) change.value = structuredClone(change.value)
    const tx = db.transaction(storeName, change ? 'readwrite' : 'readonly')
    const store = tx.objectStore(storeName)
    let result, failure
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(failure ?? tx.error ?? new DOMException('Écriture annulée', 'AbortError'))
    const request = store.get([profileId, key])
    request.onsuccess = () => {
      try {
        const previous = request.result
        const revision = previous ? previous.revision : 0
        if (previous && (!Number.isSafeInteger(revision) || revision < 1 || !Object.hasOwn(previous, 'value'))) {
          throw new TypeError('Version de données invalide')
        }
        if (!change) {
          result = previous && { revision, value: previous.value }
          return
        }
        if (revision !== change.revision) throw new DOMException('Conflit', 'ConflictError')
        if (!Number.isSafeInteger(revision + 1) || change.value === undefined) throw new TypeError('Données invalides')
        result = revision + 1
        store.put({ profileId, key, revision: result, value: change.value })
      } catch (error) {
        failure = error
        tx.abort()
      }
    }
  })
}
