import './about.js'
import { startFamily } from './parents.js'
import { openStorage, storageMessage } from '../storage/database.js'
import { registerOffline } from './offline.js'

const storage = document.querySelector('#storage')
const persist = document.querySelector('#persist')
const offline = document.querySelector('#offline')

async function diagnose() {
  try {
    const db = await openStorage(() => {
      persist.hidden = true
      storage.textContent = 'Stockage fermé. Rouvrez l’application avant de continuer.'
    })
    storage.textContent = 'Stockage local disponible. Sa conservation dépend du navigateur.'
    persist.hidden = !navigator.storage?.persist
    await startFamily(db)
  } catch (error) {
    storage.textContent = storageMessage(error)
    startFamily(null)
  }
}

persist.onclick = async () => {
  try {
    const granted = await navigator.storage.persist()
    storage.textContent = granted ? 'Persistance accordée.' : 'Persistance refusée. Le navigateur peut libérer cet espace.'
    persist.hidden = granted
  } catch {
    storage.textContent = 'Demande de persistance indisponible.'
  }
}

if (import.meta.env.DEV) {
  offline.textContent = 'Développement sans service worker.'
  diagnose()
} else if (location.origin === 'http://127.0.0.1:4174') {
  diagnose()
  registerOffline(message => { offline.textContent = message })
} else {
  offline.textContent = 'Origine non autorisée. Utilisez le serveur de prévisualisation V2.'
  storage.textContent = 'Stockage désactivé.'
  startFamily(null)
}
