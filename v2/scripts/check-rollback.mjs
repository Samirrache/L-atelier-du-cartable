// Dossier de sources V2 de repli, puis "incompatible" ou "compatible" selon le résultat attendu.
import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { openStorage } from '../src/storage/database.js'
import { profileSessions } from '../src/storage/sessions.js'
import { encodeBackup } from '../src/storage/backup.js'
import { seeded } from '../src/engine/sheet.js'

const {decodeBackup}=await import(pathToFileURL(resolve(process.argv[2],'src/storage/backup.js')))
const db=await openStorage()
const {active}=await db.change({type:'create',name:'Lune',grade:'4e',avatar:'fox'})
const c=profileSessions(db,active,seeded(12))
const q=await c.start({grade:'4e',mode:'assessment',level:0,notions:['developper'],count:1})
const [k,a,b]=q.question.prompt.match(/\d+/g).map(Number)
const r=await c.answer(q,'-'+k*b+' + '+k*a+'x')
assert.equal(r.score.outOf20,20)
const {bytes}=await encodeBackup(await db.transfer(undefined,'read'))
if (process.argv[3]==='compatible') {
  const saved=await decodeBackup(bytes)
  assert.equal(saved.data.rows.find(r=>r.key.startsWith('session-')).value.score.outOf20,20)
  console.log('Copie acceptée, note intacte')
} else {
  assert.equal(process.argv[3],'incompatible')
  await assert.rejects(decodeBackup(bytes),{name:'DataError'})
  console.log('Repli incompatible confirmé, ne pas déployer cette version')
}
db.close()
