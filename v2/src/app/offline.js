export async function registerOffline(report) {
  try {
    const api = navigator.serviceWorker
    const script = new URL('/sw-v2.js', location.origin).href
    const existing = await api.getRegistration('/')
    if ([existing?.active, existing?.waiting, existing?.installing].some(worker => worker && worker.scriptURL !== script)) {
      report('Un autre service worker occupe cette origine. Installation annulée.')
      return
    }
    const registration = await api.register(script, { scope: '/', updateViaCache: 'none' })
    const refresh = () => {
      if (registration.waiting) report('Mise à jour prête. Fermez tous les onglets V2 après votre séance.')
      else if (registration.active?.state === 'activated') report('Mode hors connexion prêt.')
      else if (!registration.installing && !registration.active) report('Installation incomplète. Réessayez en ligne.')
    }
    function watch() {
      registration.installing?.addEventListener('statechange', refresh)
      refresh()
    }
    registration.addEventListener('updatefound', watch)
    watch()
    navigator.serviceWorker.ready.then(refresh)
    window.addEventListener('online', () => registration.update().catch(() => {
      report('Mise à jour indisponible. La version installée reste utilisable.')
    }))
  } catch {
    report('Mode hors connexion indisponible. Vérifiez les autorisations et l’espace libre.')
  }
}
