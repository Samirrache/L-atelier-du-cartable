import { displayStore, normalizeDisplay } from '../storage/accessibility.js'
import { stopReading } from './speech.js'
import './accessibility.css'

const trigger = document.querySelector('#display-options')
const dialog = document.querySelector('#accessibility')
const status = dialog.querySelector('[role=status]')
const defaults = normalizeDisplay()
const controls = [...dialog.querySelectorAll('[name]')]

function apply(settings) {
  const root = document.documentElement
  const paperChanged = ['contrast','paper','dyslexic'].some(name=>root.hasAttribute('data-'+name)!==settings[name])
  for (const input of controls) {
    const value = settings[input.name]
    if (input.type==='checkbox') input.checked=value
    else input.value=value
    if (value===defaults[input.name]) delete root.dataset[input.name]
    else root.dataset[input.name]=value
  }
  if (paperChanged) window.dispatchEvent(new Event('paperchange'))
}

export function initDisplay(db,notify) {
  let active
  function update(profile,patch) {
    const token = ++profile.token
    const request = patch ? profile.store.save(patch) : profile.store.load()
    request.then(settings=>{
      if (patch) notify()
      if (active!==profile || token!==profile.token) return
      apply(settings)
      status.textContent = 'Réglages enregistrés sur cet appareil.'
    }).catch(()=>{
      if (active===profile && token===profile.token)
        status.textContent = 'Enregistrement indisponible. Tes réglages sont temporaires.'
    })
  }
  function change(patch) {
    const settings = Object.fromEntries(controls.map(input=>[input.name,
      input.type==='checkbox' ? input.checked : input.value]))
    apply(normalizeDisplay({...settings,...patch}))
    if (active.store) {
      status.textContent='Enregistrement…'
      update(active,patch)
    }
  }
  dialog.querySelector('#display-dismiss').onclick=dialog.querySelector('#display-close').onclick=()=>dialog.close()
  trigger.onclick = () => {
    stopReading()
    dialog.showModal()
    dialog.scrollTop=0
  }
  for (const input of controls) {
    input.onchange=()=>change({[input.name]:input.type==='checkbox'?input.checked:input.value})
  }
  dialog.querySelector('#display-reset').onclick=()=>change(defaults)
  function sync(child,force=false) {
    if (!force && active && active.id===child?.id) return
    if (dialog.open) dialog.close()
    active={id:child?.id,token:0,store:child && displayStore(db.forProfile(child.id))}
    status.textContent=child ? 'Réglages pour ce profil.' : 'Mode invité · Réglages temporaires.'
    apply(defaults)
    if (child) update(active)
  }
  sync.refresh=()=>{ if (active?.store) update(active) }
  return sync
}
