import { scopedConnection,transfer } from './transfer.js'
import { homework,finishHomework } from './homework.js'
import { validStoredDraft } from './drafts.js'
import { applyChange, conflict } from '../domain/family.js'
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
      const connection=request.result
      if (blocked) return connection.close()
      const initial=connection.transaction('family').objectStore('family').get('generation')
      initial.onerror=()=>{ connection.close(); reject(initial.error) }
      initial.onsuccess=()=>bind(connection,initial.result)
    }
    function bind(connection,generation) {
      const db=scopedConnection(connection,generation)
      connection.onversionchange = () => {
        db.close()
        onChange()
      }
      connection.onclose = onChange
      resolve({
        generation,
        transfer: (protection,action,options)=>transfer(db,protection,action,options),
        close: () => db.close(),
        family: () => family(db),
        change: command => family(db, structuredClone(command)),
        forProfile(profileId) {
          if (!validKey(profileId)) throw new TypeError('Identifiant invalide')
          return {
            // Le curseur ne lit jamais les brouillons, jeux, fiches ou séances en cours.
            homework: (access,command) => homework(db,profileId,access,command),
            archives: (project,revision,book) => archives(db,profileId,project,revision,book),
            saveDelays: (schedule,value,profileRevision) => {
              if (schedule.profileId!==profileId || schedule.profileRevision!==profileRevision) conflict()
              const {revision,sessionRevision}=schedule
              return snapshot(db,profileId,'review-delays-v1',{revision,value,delay:{profileRevision,sessionRevision}},true)
            },
            original: (key,revision) => snapshot(db,profileId,key,null,true,undefined,revision),
            read: key => snapshot(db, profileId, key),
            readActive: (key, draftKey) => snapshot(db, profileId, key, null, true, draftKey),
            saveDraft: (key, draftKey, draft) => snapshot(db, profileId, key, { draft }, true, draftKey),
            commitActive: (key, revision, value, clear) =>
              snapshot(db, profileId, key, { revision, value, clear }, true, clear?.key),
            finishActive: (key, revision, value, archiveKey, archive, clear) =>
              snapshot(db, profileId, key, { revision, value, archiveKey, archive, clear }, true, clear?.key),
            commit: (key, revision, value) => snapshot(db, profileId, key, { revision, value }),
          }
        },
      })
    }
  })
}

// Une lecture cohérente par profil, sans charger les corrigés complets en mémoire.
function archives(db,profileId,project,suggestionRevision,book) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['family',storeName])
    const rows=[], attempts=[]
    let blocked, schedule
    let failure, after, skipped=0
    tx.onabort=()=>reject(failure ?? tx.error ?? new DOMException('Données remplacées','ConflictError'))
    tx.oncomplete=()=>resolve({rows,after,skipped,...(book && {attempts,blocked}),...(schedule && {schedule})})
    const selection=tx.objectStore('family').get('local')
    selection.onsuccess=()=>{
      const state=selection.result
      const child=state?.children.find(c=>c.id===profileId)
      const forbidden=suggestionRevision!==undefined &&
        (child?.revision!==suggestionRevision || child?.suggestions===false)
      if (!child || state.active!==profileId || forbidden || (book && child.revision!==book.revision)) {
        failure=new DOMException('Profil changé','ConflictError')
        tx.abort()
        return
      }
      // Vérifier la séance active dans la transaction de lecture des suggestions.
      if (suggestionRevision!==undefined) {
        schedule={profileId,profileRevision:suggestionRevision,revision:0,sessionRevision:0}
        const saved=tx.objectStore(storeName).get([profileId,'review-delays-v1'])
        saved.onsuccess=()=>{
          if (saved.result) Object.assign(schedule,{value:saved.result.value,revision:saved.result.revision})
        }
      }
      if (suggestionRevision!==undefined || (book && !book.collection)) {
        const active=tx.objectStore(storeName).get([profileId,'interactive-v1'])
        active.onsuccess=()=>{
          if (schedule) schedule.sessionRevision=active.result?.revision ?? 0
          if (['question','feedback'].includes(active.result?.value?.status)) {
            if (book) {
              blocked=active.result.value.mode
              return
            }
            failure=new DOMException('Séance déjà démarrée','ConflictError')
            tx.abort()
          }
          if (book) readRows()
        }
      }
      after=child.progressAfter
      // La collection n'expose aucun énoncé, indice ou corrigé.
      if (!book || book.collection) readRows()
    }
    function readRows() {
      if (book) {
        const range=IDBKeyRange.bound([profileId,'retry-'],[profileId,'retry.'],false,true)
        const cursor=tx.objectStore(storeName).openCursor(range)
        cursor.onsuccess=()=>{
          if (!cursor.result) return
          const {value}=cursor.result.value
          attempts.push(value)
          cursor.result.continue()
        }
      }
      const range=IDBKeyRange.bound([profileId,'session-'],[profileId,'session.'],false,true)
      const request=tx.objectStore(storeName).openCursor(range)
      request.onsuccess=()=>{
        const cursor=request.result
        if (!cursor) return
        try {
          const {key,value}=cursor.value
          const row=project(value,key)
          if (row) rows.push(row)
          else skipped++
          cursor.continue()
        } catch(error) {
          failure=error
          tx.abort()
        }
      }
    }
  })
}

// Une seule enveloppe par agrégat pour enregistrer état et effets ensemble.
// La révision attendue est obligatoire, y compris à la création (0).
function snapshot(db, profileId, key, change, active = false, draftKey, originalRevision) {
  return new Promise((resolve, reject) => {
    if (!validKey(key)) throw new TypeError('Clé invalide')
    if (draftKey!==undefined && (!validKey(draftKey) || draftKey===key)) throw new TypeError('Clé de brouillon invalide')
    if (change) change = structuredClone(change)
    const tx = db.transaction(['family', storeName], change ? 'readwrite' : 'readonly')
    const store = tx.objectStore(storeName)
    let result, failure, progressAfter
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(failure ?? tx.error ?? new DOMException('Écriture annulée', 'AbortError'))
    // Seuls les identifiants réellement supprimés sont interdits, sans
    // réserver rétroactivement de préfixe dans les données du schéma 2.
    const deleted = tx.objectStore('family').get(['deleted', profileId])
    deleted.onsuccess = () => {
      if (deleted.result) {
        failure = new DOMException('Profil supprimé', 'ConflictError')
        tx.abort()
      }
    }
    if (active) {
      const selection = tx.objectStore('family').get('local')
      selection.onsuccess = () => {
        const revision=originalRevision ?? change?.clear?.profileRevision ?? change?.delay?.profileRevision
        if (originalRevision!==undefined) {
          progressAfter=selection.result?.children.find(c=>c.id===profileId)?.progressAfter
        }
        const child=selection.result?.children.find(c=>c.id===profileId)
        if (selection.result?.active !== profileId || (revision!==undefined && child?.revision!==revision) ||
            (change?.delay && (!child || revision===undefined || child.suggestions===false))) {
          failure = new DOMException('Profil changé', 'ConflictError')
          tx.abort()
        }
      }
    }
    // Le journal peut rester consultable, mais un ancien corrigé peut
    // contenir la question en cours. Contrôler dans la même transaction.
    const journal=active && !change && originalRevision===undefined && key.startsWith('session-')
    if (journal || originalRevision!==undefined || change?.delay) {
      const session=store.get([profileId,'interactive-v1'])
      session.onsuccess=()=>{
        const live=session.result?.value
        if (journal) {
          if (live?.mode==='assessment' && ['question','feedback'].includes(live.status)) {
            failure=new DOMException('Corrigé indisponible pendant l’évaluation','AssessmentError')
            tx.abort()
          }
          return
        }
        if (['question','feedback'].includes(live?.status) ||
            (change?.delay && (session.result?.revision ?? 0)!==change.delay.sessionRevision)) {
          failure=new DOMException('Séance en cours','ConflictError')
          tx.abort()
        }
      }
    }
    // Lire l’éventuel brouillon et la séance dans la même transaction.
    const saved = draftKey ? store.get([profileId,draftKey]) : null
    const request = store.get([profileId, key])
    request.onsuccess = () => {
      try {
        const previous = request.result
        const revision = previous ? previous.revision : 0
        if (previous && (!Number.isSafeInteger(revision) || revision < 1 || !Object.hasOwn(previous, 'value'))) {
          throw new TypeError('Version de données invalide')
        }
        const draft = saved?.result?.value
        const current = draft && previous?.value?.status==='question' &&
          draft.id===previous.value.id && draft.revision===revision
        if (!change) {
          if (originalRevision!==undefined && progressAfter!==undefined &&
              (previous?.value?.sequence ?? 0)<=progressAfter) conflict()
          result = previous && { revision, value: previous.value }
          if (current) result.draft = draft
          return
        }
        if (change.draft) {
          const next = change.draft
          if (previous?.value?.version!==1 || previous.value.status!=='question' ||
              next.id!==previous.value.id || next.revision!==revision) conflict()
          if (!validStoredDraft(previous,next)) throw new TypeError('Brouillon incompatible avec la séance')
          if (current && previous.value.mode==='game' && next.writer!==draft.writer &&
              next.base!==draft.updated) conflict()
          // Un retardateur dans un autre onglet ne doit pas écraser une saisie plus récente.
          // Une autre vue ne peut effacer les aides déjà consultées.
          if (current && ((draft.hints ?? 0)>(next.hints ?? 0) || (draft.work?.length && !next.work?.length))) conflict()
          if (current && next.updated<=draft.updated) {
            if (next.updated===draft.updated && next.hints===draft.hints &&
                JSON.stringify(next.work)===JSON.stringify(draft.work) && JSON.stringify(next.fields)===JSON.stringify(draft.fields)) return
            conflict()
          }
          store.put({profileId,key:draftKey,revision:(saved.result?.revision ?? 0)+1,value:next})
          return
        }
        if (change.clear && (current ? draft.updated : undefined)!==change.clear.updated) conflict()
        if (revision !== change.revision) throw new DOMException('Conflit', 'ConflictError')
        if (!Number.isSafeInteger(revision + 1) || change.value === undefined) throw new TypeError('Données invalides')
        result = revision + 1
        // Un échec de l’archivage annule aussi la dernière réponse.
        if (Object.hasOwn(change, 'archiveKey')) {
          if (!validKey(change.archiveKey) || change.archiveKey===key || change.archive===undefined) {
            throw new TypeError('Archive invalide')
          }
          if (change.archive.homework) {
            finishHomework(store,profileId,change.archive,error=>{failure=error;tx.abort()})
          }
          store.add({profileId, key:change.archiveKey, revision:1, value:change.archive})
        }
        // Même transaction que la validation, l’archive ou l’abandon.
        if (draftKey) store.delete([profileId,draftKey])
        store.put({ profileId, key, revision: result, value: change.value })
      } catch (error) {
        failure = error
        tx.abort()
      }
    }
  })
}

// La suppression du profil et de toutes ses données forme une opération indivisible.
function family(db, command) {
  return new Promise((resolve, reject) => {
    const removing = command?.type === 'delete'
    const restarting = command?.type === 'restartProgress'
    const tx = db.transaction(removing || restarting ? ['family', storeName] : 'family', command ? 'readwrite' : 'readonly')
    const registry = tx.objectStore('family')
    let result, failure
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(failure ?? tx.error ?? new DOMException('Données remplacées','ConflictError'))
    const request = registry.get('local')
    request.onsuccess = () => {
      try {
        result = request.result ?? { children: [], active: null, lock: null }
        if (!command) return
        applyChange(result, command)
        if (restarting) {
          // Le marqueur est lu et enregistré sous le même verrou que la fin d’une séance.
          const last = tx.objectStore(storeName).get([command.id,'interactive-v1'])
          last.onsuccess = () => {
            const child = result.children.find(item=>item.id===command.id)
            // Conserver les coupures entre périodes sans recopier les résultats.
            const boundary=last.result?.revision ?? 0
            if (child.progressAfter>0 && child.progressAfter<boundary) {
              child.previousStarts=[...(Array.isArray(child.previousStarts)?child.previousStarts:[]),child.progressAfter]
            }
            child.progressAfter = boundary
            registry.put(result,'local')
          }
          return
        }
        if (removing) {
          registry.put(true, ['deleted', command.id])
          const range = IDBKeyRange.bound([command.id], [command.id, []], false, true)
          tx.objectStore(storeName).delete(range)
        }
        registry.put(result, 'local')
      } catch (error) {
        failure = error
        tx.abort()
      }
    }
  })
}
