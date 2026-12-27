import { openStorage } from '../src/storage/database.js'
import { sessionKey, draftKey, gameKey, gameDraftKey, validDraft, contextOf } from '../src/storage/drafts.js'

// assets et version sont injectés à la compilation.
const nameV2 = 'atelier-cartable-v2-shell-' + version
const owned = /^atelier-cartable-v2-shell-[0-9a-f]{64}$/

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    if (self.location.origin !== 'http://127.0.0.1:4174') throw new Error('Origine non prévue')
    const cache = await caches.open(nameV2)
    // addAll est atomique. Chaque réponse doit correspondre au build attendu.
    await cache.addAll(Object.entries(assets).map(([path, integrity]) =>
      new Request(path, { integrity, cache: 'no-store', credentials: 'omit', redirect: 'error' })
    ))
  })())
})

// Pas de skipWaiting ni rechargement forcé. Le navigateur attend
// la fermeture de tous les clients contrôlés par la version précédente.
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.allSettled(
    keys.filter(key => owned.test(key) && key !== nameV2).map(key => caches.delete(key))
  )).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.search ||
      !(url.pathname === '/' || Object.hasOwn(assets, url.pathname))) {
    event.respondWith(Response.error())
    return
  }
  const path = url.pathname === '/' ? '/index.html' : url.pathname
  event.respondWith((async () => {
    const cache = await caches.open(nameV2)
    const hit = await cache.match(path)
    if (hit) return hit
    const response = await fetch(path, {
      integrity: assets[path], cache: 'no-store', credentials: 'omit', redirect: 'error',
    })
    if (response.ok) await cache.put(path, response.clone()).catch(() => {})
    return response
  })())
})

// Lors de la fermeture d’un onglet, la page peut disparaître avant que ses
// callbacks IndexedDB aient été exécutés. Prolonger la vie du worker uniquement
// pour le brouillon en attente, sans réseau ni passage par Cache Storage.
async function finishDraft({profileId,generation,draft}) {
  const db = await openStorage()
  try {
    if (db.generation!==generation) return
    const profile = db.forProfile(profileId)
    const game = typeof draft.id==='string' && draft.id.startsWith('game-')
    const key = game ? gameKey : sessionKey
    const record = await profile.readActive(key)
    const session = record?.value
    if (session?.version!==1 || session.status!=='question') return
    const question = session.questions[session.index]
    if (!validDraft({id:session.id,mode:session.mode,revision:record.revision,question},draft)) return
    const values = {id:draft.id,revision:draft.revision,updated:draft.updated,fields:[...draft.fields]}
    if (game) await profile.saveDraft(key,gameDraftKey,{...values,writer:draft.writer,base:draft.base})
    else await profile.saveDraft(key,draftKey,{...values,...contextOf(draft)})
  } finally { db.close() }
}

self.addEventListener('message',event=>{
  if (event.origin!==self.location.origin || event.source?.type!=='window' ||
      event.data?.type!=='save-interactive-draft-v1') return
  const {profileId,draft} = event.data
  if (!draft || typeof profileId!=='string') return
  const {id,revision,updated,fields,hints,work,writer,base} = draft
  // La page reste responsable de l’indicateur de sauvegarde. Un relais
  // arrivé après validation ou suppression est rejeté sans rien recréer.
  event.waitUntil(finishDraft({profileId,generation:event.data.generation,draft:{id,revision,updated,fields,hints,work,writer,base}}).catch(()=>{}))
})
