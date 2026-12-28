import { initTransfers } from './transfers.js'
import { draftGeneration } from './drafts.js'
import { initDisplay } from './accessibility.js'
import { initHomework } from './homework.js'
import { speechProfile } from './speech.js'
import { schoolPeriod } from '../domain/periods.js'
import { initNotebook } from './notebook.js'
import { initProgress } from './progress.js'
import { initGames } from './games.js'
import { avatars, grades } from '../domain/family.js'
import { makeLock, attempt } from '../domain/pin.js'
import { storageMessage } from '../storage/database.js'
import { initInteractive } from './interactive.js'
import { initSheets } from './sheets.js'
import { parcours } from './parcours.js'
import { navigate } from './navigation.js'

const el = selector => document.querySelector(selector)
const feedback = el('#feedback')
const editor = el('#editor')
const remove = el('#remove')
const pin = el('#pin')
const unlock = el('#unlock')
const key = el('#key')
const animals = el('#animals')
const avatarPath = avatar => '/icons/' + avatar + '.svg'

function node(tag, text, className) {
  const item = document.createElement(tag)
  if (text) item.textContent = text
  if (className) item.className = className
  return item
}

function image(avatar) {
  const img = node('img')
  img.src = avatarPath(avatar)
  img.alt = ''
  return img
}

function setupFields() {
  for (const grade of grades) el('#grade').add(new Option(grade, grade))
  for (const [value, label] of Object.entries(avatars)) {
    const wrapper = node('label')
    const radio = node('input')
    Object.assign(radio, { type: 'radio', name: 'avatar', value, required: true })
    radio.setAttribute('aria-label', label)
    wrapper.append(radio, image(value))
    animals.append(wrapper)
  }
  for (const dialog of document.querySelectorAll('main dialog')) {
    dialog.querySelector('.cancel').onclick = () => dialog.close()
    dialog.onclose = () => {
      dialog.querySelector('form')?.reset()
      const alert = dialog.querySelector('[role=alert]')
      if (alert) alert.textContent = ''
      if (dialog.id==='progress-confirm') {
        delete dialog.dataset.profile
        el('#progress-title').textContent=''
        dialog.querySelector('.danger').onclick=null
      }
      if (dialog === key) {
        key.querySelector('code').textContent = ''
        el('#accept-key').onclick = null
      }
    }
  }
}

export async function startFamily(db) {
  let state = db ? await db.family() : { children: [], active: null }
  let guest = false
  let unlockedId = null
  let epoch = 0
  let pending = false
  const channel = db && 'BroadcastChannel' in window ? new BroadcastChannel('cartable-v2-family') : null
  draftGeneration(db?.generation)
  const transfers=initTransfers(db,()=>channel?.postMessage('restored'))
  const syncDisplay = initDisplay(db,()=>channel?.postMessage('display'))
  const syncSheets = initSheets(db,()=>syncInteractive.resume())
  const syncInteractive = initInteractive(db,()=>{
    syncProgress.refresh()
    channel?.postMessage('progress')
  },()=>channel?.postMessage('started'),()=>channel?.postMessage('delays'),()=>channel?.postMessage('reward-settings'))
  const syncTasks=initHomework(db,syncInteractive.homework,()=>channel?.postMessage('homework'))
  const syncProgress = initProgress(db,syncInteractive.requestIdeas)
  const syncBook = initNotebook(db,syncInteractive.requestIdeas)
  const syncGames = initGames(db)
  const syncParcours=parcours(syncInteractive.requestLesson,syncInteractive.requestTopic,syncSheets.selectTopic)
  setupFields()

  function render() {
    const current = !guest && state.children.find(item => item.id === state.active)
    syncDisplay(current || null)
    speechProfile(db,current || null)
    syncInteractive(current || null)
    syncSheets(current || null)
    syncParcours(current || null)
    syncGames(current || null)
    syncProgress(current || null)
    syncBook(current || null)
    el('#hello').textContent = current ? 'Bonjour ' + current.name + ' !' : 'Bonjour !'
    el('#level').textContent = current ? current.grade + ' · Mon espace' : 'Mode invité'
    el('.avatar').src = avatarPath(current ? current.avatar : 'backpack')
    el('.avatar').alt = current ? 'Avatar ' + avatars[current.avatar].toLowerCase() : 'Mode invité'
    el('#choices').replaceChildren()
    el('#children').replaceChildren()
    const locked = Boolean(state.lock && state.lock.id !== unlockedId)
    unlock.hidden = !locked
    el('#settings').hidden = locked || el('#parents').hidden
    transfers(!el('#settings').hidden,guest,unlockedId ?? undefined)
    syncTasks(current || null,state.children,!el('#settings').hidden,unlockedId ?? undefined)
    const progress = el('#family-progress')
    progress.hidden = !current || el('#settings').hidden
    progress.querySelector('p').textContent = progress.hidden ? '' : 'Profil actif · '+current.name
    el('#see-progress').onclick = ()=>location.hash='progression'
    const toggle=el('#toggle-ideas')
    const enabled=current?.suggestions!==false
    toggle.textContent=progress.hidden?'':(enabled?'Désactiver':'Activer')+' les suggestions'
    const protection=unlockedId ?? undefined
    toggle.onclick=progress.hidden?null:()=>run(async stillHere=>{
      if (!stillHere() || progress.hidden) return
      await save({type:'personalization',id:current.id,revision:current.revision,enabled:!enabled,protection})
      if (stillHere()) feedback.textContent=enabled?'Suggestions désactivées.':'Suggestions disponibles sur demande.'
    })
    const calendar=el('#calendar')
    const zone=el('#zone'), period=el('#period')
    const hint=calendar.querySelector('[role=status]')
    if (progress.hidden || calendar.dataset.owner!==current.id) calendar.open=false
    calendar.dataset.owner=progress.hidden?'':current.id
    zone.value=progress.hidden?'':current.zone ?? ''
    period.value=progress.hidden?'0':String(current.period ?? 0)
    function preview() {
      const term=schoolPeriod({zone:zone.value,period:Number(period.value)},new Date())
      hint.textContent=progress.hidden?'':term?'Période '+term+(period.value==='0'?' · automatique':' · choix manuel'):
        zone.value?'Vacances ou date hors calendrier. Aucun repère automatique.':'Aucun repère sélectionné.'
    }
    zone.onchange=period.onchange=preview
    preview()
    el('#save-calendar').onclick=progress.hidden?null:()=>run(async stillHere=>{
      if (!stillHere() || progress.hidden) return
      await save({type:'calendar',id:current.id,revision:current.revision,protection,
        zone:zone.value,period:Number(period.value)})
      if (stillHere()) hint.textContent='Calendrier enregistré. '+hint.textContent
    })
    const confirmation=el('#progress-confirm')
    if (confirmation.open && confirmation.dataset.profile!==current?.id) confirmation.close()
    el('#restart-progress').onclick = progress.hidden ? null : ()=>{
      if (progress.hidden) return
      const dialog = el('#progress-confirm')
      const protection=state.lock?.id
      dialog.dataset.profile=current.id
      el('#progress-title').textContent='Recommencer le suivi de '+current.name+' ?'
      dialog.querySelector('.danger').onclick = ()=>{
        if (!dialog.open || progress.hidden) return
        dialog.close()
        run(async stillHere=>{
          await save({type:'restartProgress',id:current.id,revision:current.revision,protection})
          if (stillHere()) feedback.textContent='Nouveau départ enregistré. Les corrigés restent disponibles.'
        })
      }
      dialog.showModal()
    }
    el('#add').disabled = !db
    el('#configure').disabled = !db
    if (!db) feedback.textContent = 'Stockage indisponible. Seul le mode invité est disponible.'
    el('#disable').hidden = !state.lock
    el('#protection').textContent = state.lock ? 'PIN activé. L’espace se verrouille à chaque sortie.' : 'Le code PIN à quatre chiffres est facultatif.'
    el('#configure').textContent = state.lock ? 'Modifier le PIN' : 'Activer le PIN'
    if (!state.children.length) el('#children').textContent = 'Aucun profil sur cet appareil.'
    for (const child of state.children) {
      const choice = node('button', '', 'choice')
      choice.append(image(child.avatar), node('strong', child.name), node('span', child.grade))
      choice.setAttribute('aria-pressed', String(current?.id === child.id))
      choice.onclick = () => run(async () => {
        await save({ type: 'select', id: child.id })
        guest = false
        location.hash = 'accueil'
      })
      el('#choices').append(choice)
      if (el('#settings').hidden) continue
      const row = node('div', '', 'row')
      const detail = node('span')
      detail.append(node('strong', child.name), document.createTextNode(child.grade))
      const edit = node('button', 'Modifier', 'cancel')
      const del = node('button', 'Supprimer', 'danger')
      edit.setAttribute('aria-label', 'Modifier ' + child.name)
      del.setAttribute('aria-label', 'Supprimer ' + child.name)
      edit.onclick = () => editProfile(child)
      del.onclick = () => confirmRemoval(child)
      row.append(image(child.avatar), detail, edit, del)
      el('#children').append(row)
    }
  }

  function leave() {
    epoch++
    unlockedId = null
    unlock.reset()
    feedback.textContent = ''
    el('#choice-status').textContent = ''
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close()
    render()
  }

  async function refresh() {
    if (!db) return
    const next = await db.family()
    if (state.lock?.id !== next.lock?.id) {
      state = next
      leave()
    } else {
      state = next
      render()
    }
  }

  async function save(command) {
    state = await db.change(command)
    if (!state.lock) unlockedId = null
    channel?.postMessage('refresh')
    render()
  }

  function report(message) {
    const output = el('dialog[open] [role=alert]') ?? (location.hash === '#profils' ? el('#choice-status') : feedback)
    output.textContent = message
  }

  async function run(operation) {
    if (pending) return
    pending = true
    const version = epoch
    report('')
    try {
      await operation(() => version === epoch && location.hash === '#parents')
    } catch (error) {
      if (error.name === 'ConflictError') {
        document.querySelector('dialog[open]')?.close()
        await refresh().catch(() => leave())
      }
      report(error.name === 'TimeoutError' ? 'Patientez avant de réessayer.' :
        error instanceof TypeError ? 'Vérifiez les informations saisies.' : storageMessage(error))
    } finally {
      pending = false
    }
  }

  function editProfile(child) {
    feedback.textContent = ''
    const protection = unlockedId ?? undefined
    el('#edit-title').textContent = child ? 'Modifier le profil' : 'Créer un profil'
    el('#nickname').value = child?.name ?? ''
    el('#grade').value = child?.grade ?? grades[0]
    editor.querySelector('form').elements.avatar.value = child?.avatar ?? 'lion'
    editor.onsubmit = event => {
      event.preventDefault()
      run(async stillHere => {
        if (!stillHere()) return
        await save({
          type: child ? 'edit' : 'create', id: child?.id, revision: child?.revision, protection,
          name: el('#nickname').value, grade: el('#grade').value,
          avatar: editor.querySelector('input:checked').value,
        })
        if (!child) guest = false
        editor.close()
        render()
        feedback.textContent = child ? 'Profil mis à jour.' : 'Profil créé et sélectionné.'
      })
    }
    editor.showModal()
  }

  function confirmRemoval(child) {
    const protection = unlockedId ?? undefined
    el('#warning').textContent = 'Le profil de ' + child.name + ' (' + child.grade + ') et toutes ses données seront supprimés définitivement de cet appareil.'
    remove.onsubmit = event => {
      event.preventDefault()
      run(async stillHere => {
        if (!stillHere()) return
        await save({ type: 'delete', id: child.id, revision: child.revision, protection })
        remove.close()
        feedback.textContent = 'Profil supprimé.'
      })
    }
    remove.showModal()
  }

  async function verify(input, stillHere, recovery = false) {
    const lock = state.lock
    if (!lock) return false
    const command = await attempt(lock, input, recovery)
    if (!stillHere()) return false
    await save(command)
    if (!command.success) {
      const seconds = Math.max(1, Math.ceil((state.lock.until - Date.now()) / 1000))
      report('Code incorrect. Réessayez dans ' + seconds + ' s.')
    }
    return command.success && stillHere() && (recovery || state.lock?.id === lock.id)
  }

  function configure(mode) {
    if (pending) return
    const recovery = mode === 'recover'
    const disable = mode === 'disable'
    const current = !!state.lock && !recovery
    const protection = unlockedId ?? undefined
    const title = recovery ? 'Utiliser la clé de secours' : disable ? 'Désactiver le PIN' :
      current ? 'Modifier le PIN' : 'Activer le PIN'
    el('#pin-title').textContent = title
    el('#pin .action').textContent = recovery ? 'Désactiver le PIN avec la clé' : title
    el('#recovery-info').hidden = !recovery
    const fields = {}
    for (const [name, visible] of Object.entries({
      current, new: !disable && !recovery, confirm: !disable && !recovery, rescue: recovery,
    })) {
      const label = el('#' + name + '-label')
      label.hidden = !visible
      fields[name] = label.querySelector('input')
      fields[name].disabled = !visible
    }
    pin.onsubmit = event => {
      event.preventDefault()
      run(async stillHere => {
        const open = () => stillHere() && pin.open
        if (recovery) {
          if (!await verify(fields.rescue.value.trim(), open, true)) return
        } else {
          const value = fields.new.value
          if (!disable && value !== fields.confirm.value) return report('Les deux codes doivent être identiques.')
          if (current && !await verify(fields.current.value, open)) return
          const next = disable ? null : await makeLock(value)
          if (!open()) return
          if (next) {
            key.querySelector('code').textContent = next.key
            pin.close()
            el('#accept-key').onclick = () => run(async active => {
              if (!active() || !key.open) return
              await save({ type: 'lock', protection, lock: next.lock })
              if (!active()) return
              unlockedId = state.lock.id
              key.close()
              render()
              feedback.textContent = 'PIN activé. Conservez la clé de secours.'
            })
            key.showModal()
            return
          }
          await save({ type: 'lock', protection, lock: null })
          if (!open()) return
        }
        pin.close()
        feedback.textContent = 'PIN désactivé. Les profils sont conservés.'
      })
    }
    pin.showModal()
  }

  unlock.onsubmit = event => {
    event.preventDefault()
    const input = el('#code').value
    unlock.reset()
    run(async stillHere => {
      if (await verify(input, stillHere)) {
        unlockedId = state.lock.id
        render()
        el('#parents h2').focus()
      }
    })
  }
  el('#guest').onclick = () => {
    guest = true
    syncDisplay(null,true)
    syncSheets(null,true)
    syncInteractive(null,true)
    syncGames(null,true)
    location.hash = 'accueil'
  }
  el('#add').onclick = () => editProfile()
  el('#forgot').onclick = () => configure('recover')
  el('#configure').onclick = () => configure('configure')
  el('#disable').onclick = () => configure('disable')
  const sync = () => refresh().catch(() => {
    leave()
    report('Stockage indisponible. Rouvrez l’application.')
  })
  if (channel) channel.onmessage = event=>{
    if (event.data==='restored') {
      if (!guest) location.reload()
      else {
        const warning=node('p','Restauration dans un autre onglet. Terminez votre activité invitée, puis rechargez cette page pour accéder aux profils.','panel')
        warning.setAttribute('role','alert')
        el('main').prepend(warning)
      }
      return
    }
    if (event.data==='display') return syncDisplay.refresh()
    if (event.data==='homework') return syncTasks.refresh()
    if (event.data==='delays') return syncInteractive.reports()
    if (event.data==='reward-settings') return syncInteractive.rewards()
    if (event.data==='progress') syncInteractive.rewards()
    if (event.data==='progress' || event.data==='started') {
      syncProgress.refresh()
      syncSheets.refresh()
      syncTasks.refresh()
      syncInteractive.invalidate()
      syncBook.refresh()
    }
    else sync()
  }
  window.addEventListener('focus', ()=>{
    if (!channel) {
      syncDisplay.refresh()
      syncSheets.refresh()
      syncProgress.refresh()
      syncInteractive.rewards()
      syncBook.refresh()
      syncTasks.refresh()
      syncInteractive.checkActive()
    }
    sync()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && location.hash === '#parents') leave()
    else if (!document.hidden) {
      if (!channel) {
        syncProgress.refresh()
        syncSheets.refresh()
        syncInteractive.checkActive()
      }
      sync()
    }
  })
  window.addEventListener('pagehide', leave)
  window.addEventListener('pageshow', sync)
  navigate(leave)
}
