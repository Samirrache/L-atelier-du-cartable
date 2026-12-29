import { awards } from '../content/rewards.js'
import { rewardDate } from '../engine/rewards.js'
import { rewardCollection } from '../storage/rewards.js'
import { storageMessage } from '../storage/database.js'
import { node,button } from './elements.js'
import './rewards.css'

const page=document.querySelector('#rewards')
const type=award=>award.trophy?'Trophée':'Badge'

function medal(id) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 96 96')
  svg.setAttribute('aria-hidden','true')
  const image=document.createElementNS(svg.namespaceURI,'use')
  image.setAttribute('href','/icons/rewards.svg#'+id)
  svg.append(image)
  return svg
}

function gallery(items,child) {
  const intro=node('section',null,'reward-intro')
  intro.append(node('h3',child?'La collection de '+child.name:'Ma collection en mode invité'))
  if (!child) intro.append(node('p','Tes récompenses et tes réglages disparaissent quand tu quittes le mode invité ou recharges cet onglet.'))
  intro.append(node('p',items.length?'Chacune raconte un moment de ton parcours. Tu les gardes même après une longue pause.':
    'Ici, chaque effort compte. Ta première séance terminée te donnera un badge, quel que soit ton résultat.'))
  const grid=node('div',null,'medal-grid')
  for (const {id,completedAt} of items) {
    const award=awards[id]
    const card=node('article',null,'medal-card')
    const header=node('div')
    const text=node('div')
    text.append(node('span',type(award),'medal-kind'),node('h3',award.title))
    header.append(medal(id),text)
    const more=node('details')
    more.append(node('summary','Comment je l’ai obtenu'),node('p',award.condition))
    card.append(header,node('p',award.meaning),
      node('span',completedAt===undefined?'Date inconnue · ancienne séance':rewardDate.format(completedAt),'medal-date'),more)
    grid.append(card)
  }
  const guide=node('details',null,'panel reward-guide')
  guide.append(node('summary','Les badges et les trophées'),node('p',
    'Tu choisis ce que tu veux apprendre. Aucune date limite. Les récompenses ne changent pas tes notes.'))
  for (const [id,award] of Object.entries(awards)) {
    if (!child && id==='repair') continue
    const row=node('div'),description=node('div')
    description.append(node('strong',award.title),node('p',award.condition))
    row.append(medal(id),description)
    guide.append(row)
  }
  return [intro,grid,guide]
}

function settings(collection,record,changed) {
  const box=node('details',null,'panel reward-settings')
  box.append(node('summary','Mes réglages'))
  const status=node('p')
  status.setAttribute('role','status')
  for (const [key,label] of [['notifications','Afficher les félicitations à la fin des séances'],['animation','Animer les nouvelles récompenses']]) {
    const field=node('label')
    const input=node('input')
    input.type='checkbox'
    input.checked=record.value[key]
    field.append(input,node('span',label))
    input.onchange=async()=>{
      const controls=box.querySelectorAll('input')
      controls.forEach(c=>c.disabled=true)
      try {
        record=await collection.change(record,key,input.checked)
        status.textContent='Réglage enregistré.'
        changed()
      } catch (error) {
        input.checked=record.value[key]
        status.textContent=storageMessage(error)
        return
      } finally {
        controls.forEach(c=>c.disabled=false)
        if (box.isConnected && document.activeElement===document.body) input.focus()
      }
    }
    box.append(field)
  }
  box.append(node('p','La réduction des animations de ton appareil reste prioritaire.'),status)
  return box
}

export function initRewards(db,changed) {
  let collection,current,visible=false,version=0
  function sync(child,reset=false,refresh=false) {
    const replace=reset || !collection || current?.id!==child?.id || current?.revision!==child?.revision
    if (replace) {
      current=child
      collection=rewardCollection(child && db.forProfile(child.id),child)
    }
    if (!replace && !refresh && visible===!page.hidden) return collection
    const token=++version
    visible=!page.hidden
    page.replaceChildren()
    if (visible) {
      const back=node('a','Retour à l’accueil','cancel')
      back.href='#accueil'
      const prefs=collection.preferences()
      const options=node('div')
      const contents=node('div')
      function failure(box,error) {
        if (token===version) box.replaceChildren(node('p',storageMessage(error)),button('Réessayer',()=>sync(child,false,true)))
      }
      page.append(contents,options,back)
      collection.list().then(items=>{
        if (token===version) contents.replaceChildren(...gallery(items,child))
      }).catch(error=>failure(contents,error))
      prefs.then(record=>{
        if (token===version) options.append(settings(collection,record,changed))
      }).catch(error=>failure(options,error))
    }
    return collection
  }
  sync.refresh=()=>{if (visible && current) sync(current,false,true)}
  return sync
}

// Appel uniquement à la clôture réussie, jamais à la relecture d'un résultat.
// Le bilan et sa note sont utilisables sans attendre la lecture des archives.
export async function congratulate(panel,revision,grade,collection) {
  const live=node('div')
  live.setAttribute('role','status')
  panel.firstElementChild.after(live)
  try {
    const {value}=await collection.preferences()
    if (!value.notifications || !live.isConnected) return
    const fresh=(await collection.list()).filter(item=>item.sequence===revision)
    if (!live.isConnected || !fresh.length) return
    const {id}=fresh[0]
    const senior=['6e','5e','4e','3e'].includes(grade)
    const box=node('div',null,'reward-note'+(value.animation?' celebrate':''))
    const link=node('a','Mes récompenses')
    link.href='#reussites'
    const body=node('div')
    body.append(node('strong',awards[id].messages[Number(senior)]),
      node('span',fresh.map(({id})=>awards[id].title).join(' · ')),link)
    box.append(medal(id),body)
    live.append(box)
  } catch (error) {
    if (live.isConnected && error.name!=='ConflictError') live.textContent='Récompenses indisponibles. '+storageMessage(error)
  }
}
