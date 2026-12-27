import { migrations } from './schema.js'
import { validateFamilyData } from './backup-validation.js'

const format='atelier-du-cartable-v2'
const version=1
export const maxBytes=32*1024*1024
const encoder=new TextEncoder()
const tooLarge=()=>new RangeError('Fichier trop volumineux (32 Mio maximum).')
const incompatible=()=>new DOMException('Format ou version de sauvegarde non pris en charge.','NotSupportedError')

// Empreinte de transport, sans secret. Elle détecte une détérioration,
// mais ne prouve ni la provenance du fichier ni son authenticité.
async function digest(payload) {
  const hash=await crypto.subtle.digest('SHA-256',encoder.encode(JSON.stringify(payload)))
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
}

export async function encodeBackup(data,now=new Date()) {
  const payload={format,version,schema:migrations.length,created:now.toISOString(),data}
  const bytes=encoder.encode(JSON.stringify({payload,sha256:await digest(payload)}))
  if (bytes.length>maxBytes) throw tooLarge()
  // Ne jamais proposer comme sauvegarde une copie impossible à réimporter.
  await decodeBackup(bytes)
  return {bytes,created:payload.created}
}

// Limiter dès avant JSON.parse le coût des tableaux, de l'imbrication et des
// objets hostiles. Le format v1 est exclusivement le JSON compact de l'application.
function bound(text) {
  let depth=0,tokens=0,quoted=false
  for (let i=0;i<text.length;i++) {
    const c=text[i]
    if (quoted && c==='\\') { i++; continue }
    if (c==='"') quoted=!quoted
    else if (!quoted) {
      if (c==='{' || c==='[') depth++
      if (c==='}' || c===']') depth--
      if (c===',' || c==='[' || c==='{') tokens++
      if (depth>24 || tokens>1500000) throw tooLarge()
    }
  }
}

export async function decodeBackup(bytes) {
  if (bytes.byteLength>maxBytes) throw tooLarge()
  const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
  bound(text)
  const envelope=JSON.parse(text)
  const p=envelope?.payload
  if (p?.format!==format || p.version!==version || p.schema!==migrations.length) throw incompatible()
  if (JSON.stringify(envelope)!==text || Object.keys(envelope).length!==2 ||
      Object.keys(p).length!==5 || typeof p.created!=='string' ||
      new Date(p.created).toISOString()!==p.created || envelope.sha256!==await digest(p)) {
    throw new DOMException('Fichier incomplet ou modifié.','DataError')
  }
  validateFamilyData(p.data)
  return p
}

export async function previewBackup(db,protection,file) {
  if (file.size>maxBytes) throw tooLarge()
  const {data,created}=await decodeBackup(await file.arrayBuffer())
  const current=await db.transfer(protection,'read')
  const before=JSON.stringify(current)
  return {
    created,children:data.family.children.map(({name,grade})=>({name,grade})),
    current:current.family.children.length,
    sessions:data.rows.filter(r=>r.key.startsWith('session-')).length,
    tasks:data.rows.filter(r=>r.key.startsWith('task-')).length,
    drafts:data.rows.filter(r=>r.key.endsWith('-draft-v1') || r.value.draft).length,
    ongoing:data.rows.filter(r=>r.key==='interactive-v1' && ['question','feedback'].includes(r.value.status)).length,
    confirm:authorized=>db.transfer(protection,'replace',{before,data,authorized}),
  }
}
