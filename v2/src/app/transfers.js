import { encodeBackup,previewBackup } from '../storage/backup.js'
import { storageMessage } from '../storage/database.js'
import './transfers.css'

const el=id=>document.getElementById(id)
const dateText=stamp=>new Date(stamp).toLocaleString('fr-FR',{dateStyle:'long',timeStyle:'medium'})

function contact() {
  const reason=el('reason'),message=el('message'),version=el('include-version')
  const result=el('composed-message'),status=el('contact-status')
  function prepare() {
    el('contact-hint').textContent=[
      'Indiquez la classe, la matière, la notion et ce qui semble incorrect.',
      'Décrivez les étapes, le problème et le navigateur utilisé.',
      'Expliquez ce que vous aimeriez pouvoir faire.',
      'Précisez la rubrique concernée.',
      'Écrivez quelques mots à l’équipe.',
    ][reason.selectedIndex]
    result.value=[reason.value,version.checked?'L’Atelier du Cartable V2 · Lot 11':'',message.value.trim()].filter(Boolean).join('\n\n')
    status.textContent=''
  }
  reason.onchange=version.onchange=message.oninput=prepare
  el('copy-message').onclick=async()=>{
    try {
      await navigator.clipboard.writeText(result.value)
      status.textContent='Message copié. Aucun envoi effectué.'
    } catch {
      result.focus()
      result.select()
      status.textContent='Utilisez la commande Copier de votre appareil.'
    }
  }
  return ()=>{
    el('contact').open=false
    message.value=''
    version.checked=false
    reason.selectedIndex=0
    prepare()
  }
}

function errorText(error) {
  if (error?.name==='NotSupportedError') return error.message
  if (error instanceof RangeError && error.message.includes('Mio')) return error.message
  if (['ConflictError','QuotaExceededError','AbortError','InvalidStateError'].includes(error?.name)) return storageMessage(error)
  return 'Impossible de vérifier cette sauvegarde. Fichier incomplet, incompatible ou altéré. Aucune donnée remplacée.'
}

export function initTransfers(db,notify) {
  const resetContact=contact()
  const panel=el('backup'),picker=el('backup-file'),save=el('export-backup')
  const status=el('backup-status'),preview=el('backup-preview')
  const accept=el('accept-replace'),restore=el('restore-backup'),cancel=el('cancel-backup')
  const tools=el('backup-tools'),note=el('backup-unavailable')
  let current,copy
  const valid=scope=>scope && scope===current && location.hash==='#parents' && !tools.hidden
  function clear() {
    copy=null
    picker.value=''
    preview.hidden=true
    preview.querySelector('ul').replaceChildren()
    el('backup-summary').textContent=el('replace-warning').textContent=''
    accept.checked=false
    restore.disabled=true
  }
  function date(stamp) {
    el('backup-date').textContent=stamp?'Dernière sauvegarde générée ici le '+dateText(stamp)+'.':
      'Aucune sauvegarde générée ici depuis l’installation ou la restauration.'
  }
  function busy(value) {
    for (const control of [save,picker,cancel,accept]) control.disabled=value
    restore.disabled=value || !accept.checked
  }
  async function run(operation) {
    const scope=current
    if (!valid(scope) || save.disabled) return
    busy(true)
    status.textContent='Vérification en cours…'
    try { await operation(scope) }
    catch(error) {
      if (!valid(scope)) return
      clear()
      status.textContent=errorText(error)
      status.tabIndex=-1
      status.focus()
    } finally {
      if (valid(scope)) busy(false)
    }
  }
  save.onclick=()=>run(async scope=>{
    const data=await db.transfer(scope.pin,'read')
    const {bytes,created}=await encodeBackup(data)
    if (!valid(scope)) return
    // Recontrôler le verrou après le calcul asynchrone de l’empreinte.
    await db.transfer(scope.pin,'date')
    if (!valid(scope)) return
    const link=document.createElement('a')
    link.download='Cartable-V2-v1-'+created.replaceAll(':','-')+'.json'
    link.href=URL.createObjectURL(new Blob([bytes],{type:'application/json'}))
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    try {
      await db.transfer(scope.pin,'stamp',{date:created})
      if (!valid(scope)) return
      date(created)
      status.textContent='Fichier généré. Vérifiez le téléchargement avant de continuer.'
    } catch {
      if (valid(scope)) status.textContent='Téléchargement demandé. La date n’a pas pu être mémorisée.'
    }
  })
  picker.onchange=()=>{
    const file=picker.files[0]
    clear()
    if (!file) return
    run(async scope=>{
      const next=await previewBackup(db,scope.pin,file)
      if (!valid(scope)) return
      copy=next
      el('backup-summary').textContent='Copie du '+dateText(next.created)+' · Profils : '+next.children.length+
        ' · Séances terminées : '+next.sessions+' · En cours : '+next.ongoing+' · Brouillons : '+next.drafts+' · Devoirs : '+next.tasks
      for (const child of next.children) {
        const item=document.createElement('li')
        item.textContent=child.name+' · '+child.grade
        preview.querySelector('ul').append(item)
      }
      el('replace-warning').textContent='Profils actuellement sur cet appareil : '+next.current+
        '. Le remplacement est définitif, sans fusion. Toutes les activités absentes du fichier seront perdues.'
      status.textContent='Fichier vérifié. Rien n’a encore été remplacé.'
      preview.hidden=false
      preview.querySelector('h3').focus()
    })
  }
  accept.onchange=()=>{restore.disabled=!accept.checked}
  cancel.onclick=()=>{
    clear()
    status.textContent='Restauration annulée. Vos données sont inchangées.'
    picker.focus()
  }
  restore.onclick=()=>{
    if (!copy || !accept.checked) return
    const selected=copy
    run(async scope=>{
      await selected.confirm(()=>valid(scope) && selected===copy && accept.checked)
      notify()
      location.reload()
    })
  }
  panel.ontoggle=()=>{
    if (!panel.open && !save.disabled) { clear(); status.textContent='' }
    if (!panel.open || !valid(current)) return
    const scope=current
    db.transfer(scope.pin,'date').then(stamp=>{
      if (valid(scope)) date(stamp)
    }).catch(()=>{ if (valid(scope)) el('backup-date').textContent='Date indisponible.' })
  }
  return (visible,guest,pin)=>{
    if (!visible) resetContact()
    const available=visible && db && !guest
    if (available && current && current.pin===pin) return
    current=available?{pin}:null
    panel.open=false
    tools.hidden=!available
    note.hidden=!!available
    note.textContent=guest?'Quittez le mode invité pour gérer les sauvegardes.':'Stockage local indisponible.'
    status.textContent=el('backup-date').textContent=''
    clear()
    busy(false)
  }
}
