// Exécuter depuis v2. Argument facultatif : chemin des sources v2 de 6C.
// Les deux versions partagent ici une IndexedDB simulée en mémoire.
import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { openStorage } from '../src/storage/database.js'
import { readProgress } from '../src/storage/progress.js'
import { readNotebook } from '../src/storage/notebook.js'
import { profileSessions } from '../src/storage/sessions.js'
import { notebook } from '../src/engine/notebook.js'
import { seeded } from '../src/engine/sheet.js'

const old=file=>import(pathToFileURL(resolve(process.argv[2] ?? '.','src',file+'.js')))
const before=await (await old('storage/database')).openStorage()
const {active:id}=await before.change({type:'create',name:'Pivoine',grade:'CP',avatar:'fox'})
const config={grade:'CP',notions:['addition'],mode:'assessment',count:1,level:0}
const client=(await old('storage/sessions')).profileSessions(before,id,seeded(12))
const first=await client.start(config)
await client.answer(first,'99')
const key='session-'+first.id
const original=await before.forProfile(id).read(key)
before.close()

const db=await openStorage()
const p=db.forProfile(id)
const school=await readProgress(p)
const item=(await readNotebook(p,1)).items[0]
const sessions=profileSessions(db,id,seeded(88))
const bytes=value=>Buffer.byteLength(JSON.stringify(value))
const sizes=[]
for (const kind of ['same','similar']) {
  const view=await sessions.retry(item,kind,1)
  await sessions.answer(view,'99')
  const {value}=await p.read('retry-'+view.id)
  sizes.push(bytes(value))
}
assert.deepEqual(await p.read(key),original)
assert.deepEqual(await readProgress(p),school)
assert.equal((await readNotebook(p,1)).items[0].attempts.length,2)
console.log({original:bytes(original.value),attempts:sizes})

const {active:bulk}=await db.change({type:'create',name:'Olive',grade:'CP',avatar:'fox'})
const large=db.forProfile(bulk)
const {startSession,transition}=await old('engine/session')
const draw=seeded(7921)
let total=0
for (let i=1;i<=1000;i++) {
  let s=startSession(null,{...config,count:5},'historique-'+i,draw)
  for (let j=0;j<5;j++) s=transition(s,'answer','99')
  const {history,...value}=s
  Object.assign(value,{sequence:6*i,completedAt:Date.UTC(2026,8,1)+i*60000})
  total+=bytes(value)
  await large.commit('session-'+s.id,0,value)
}
const source=await readProgress(large)
async function measure(operation) {
  const times=[]
  for (let i=0;i<5;i++) {
    const start=performance.now()
    const result=await operation()
    times.push(Math.round((performance.now()-start)*10)/10)
    assert.equal(result.items.length,5000)
    assert.equal(result.skipped,0)
  }
  return times.sort((a,b)=>a-b)
}
const compute=await measure(()=>notebook(source))
const withStorage=await measure(()=>readNotebook(large,1))
console.log({total,compute,withStorage})
db.close()
