import { storageMessage } from '../storage/database.js'

let generation
export function draftGeneration(value) { generation=value }

// Lier le brouillon au formulaire, au client et à la révision qui l’ont créé.
// Un changement de profil ne doit jamais rediriger une écriture en attente.
export function bindDraft(form, view, client, profileId, reload) {
  const guest = !profileId
  const inputs = [...form.querySelectorAll('[name=answer]')]
  const choice = inputs[0].type==='radio'
  const note = document.createElement('p')
  note.className = 'pause-note'
  note.setAttribute('role','status')
  form.append(note)
  const empty = guest ? 'Brouillon temporaire dans cet onglet.' : 'Ta saisie est enregistrée automatiquement sur cet appareil.'
  const saved = guest ? 'Brouillon gardé dans cet onglet.' : 'Brouillon enregistré sur cet appareil.'
  const draft = view.draft
  if (draft) {
    inputs.forEach((input,i)=>{
      if (choice) input.checked = draft.fields[0]===input.value
      else input.value = draft.fields[i]
    })
  }
  let hints = draft?.hints
  let work = draft?.work
  note.textContent = (draft?.fields.some(Boolean) || hints || work) ? 'Brouillon retrouvé. Tu peux continuer.' : empty

  let updated = draft?.updated ?? 0
  let fields = draft?.fields ?? (choice?['']:inputs.map(input=>input.value))
  let dirty = false, timer, writing, last = -Infinity, relayed
  const retry = document.createElement('button')
  retry.type = 'button'
  retry.className = 'cancel'
  retry.textContent = view.mode==='game'?'Relire la partie':'Relire la séance'
  retry.hidden = true
  retry.onclick = reload
  form.append(retry)
  function flush() {
    clearTimeout(timer)
    if (!dirty) return writing
    dirty = false
    last = performance.now()
    const stamp = updated
    writing = client.saveDraft(view,fields,stamp,{hints,work}).then(()=>{
      if (stamp===updated) {
        view.draft = {updated,fields,hints,work}
        note.textContent = (fields.some(Boolean) || hints || work) ? saved : 'Saisie effacée.'
        retry.hidden = true
      }
    },error=>{
      if (stamp===updated) {
        dirty = true
        retry.hidden = error.name!=='ConflictError'
        note.textContent = 'Brouillon non enregistré. '+(error instanceof TypeError
          ? 'Vérifie les caractères saisis.' : storageMessage(error))
      }
      return error
    })
    return writing
  }

  form.oninput = () => {
    const data = new FormData(form)
    const values = data.getAll('answer')
    if (choice && !values.length) values.push('')
    const level = Number(form.dataset.hints) || undefined
    const entries = data.getAll('work')
    const same = (a,b)=>a.length===b.length && a.every((value,i)=>value===b[i])
    if (level===hints && same(entries,work ?? []) && same(values,fields)) return
    const assisted = level!==hints
    hints = level
    work = entries.length ? entries : undefined
    fields = values
    updated = Math.max(updated+1,Math.trunc((performance.timeOrigin+performance.now())*1000))
    dirty = true
    note.textContent = 'Enregistrement…'
    // Première frappe immédiate. Regrouper la suite sans attendre la fin
    // d’une longue saisie, et vider la file avant de masquer le document.
    const delay = 300-(performance.now()-last)
    if (assisted || choice || guest || delay<=0) flush()
    else {
      clearTimeout(timer)
      timer = setTimeout(flush,delay)
    }
  }
  function leaving() {
    flush()
    if (guest || !updated || view.draft?.updated===updated || relayed===updated) return
    const worker = navigator.serviceWorker?.controller
    if (worker?.scriptURL!==location.origin+'/sw-v2.js') return
    const {id,revision} = view
    try {
      worker.postMessage({type:'save-interactive-draft-v1',generation,profileId,draft:{id,revision,updated,fields,hints,work,...view.lineage}})
      relayed = updated
    } catch { /* La transaction de la page a déjà été lancée. */ }
  }
  function hidden() {
    if (document.hidden) leaving()
  }
  document.addEventListener('visibilitychange',hidden)
  window.addEventListener('pagehide',leaving)
  window.addEventListener('blur',flush)
  return {
    flush,
    detach() {
      clearTimeout(timer)
      form.oninput = null
      document.removeEventListener('visibilitychange',hidden)
      window.removeEventListener('pagehide',leaving)
      window.removeEventListener('blur',flush)
    },
  }
}
