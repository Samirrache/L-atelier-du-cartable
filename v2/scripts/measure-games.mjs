// Depuis v2, après le build. Arguments facultatifs : build puis sources v2 de 5B.
import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { readFileSync,readdirSync } from 'node:fs'
import { join,resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { openStorage } from '../src/storage/database.js'
import { databaseName, storeName } from '../src/storage/schema.js'
import { profileSessions } from '../src/storage/sessions.js'
import { gameClient } from '../src/storage/games.js'
import { games,solution } from '../src/engine/games.js'
import { seeded } from '../src/engine/sheet.js'
import { grades } from '../src/domain/family.js'

function inventory(root) {
  const worker = readFileSync(join(root,'sw-v2.js'),'utf8')
  const manifest = JSON.parse(worker.split('\n')[0].slice('const assets = '.length))
  let bytes=0, gzip=0, cache=0, count=0
  for (const path of readdirSync(root,{withFileTypes:true,recursive:true})) {
    if (!path.isFile()) continue
    const name = join(path.parentPath,path.name)
    const file = readFileSync(name)
    bytes+=file.length
    gzip+=gzipSync(file,{level:9}).length
    if (path.name==='sw-v2.js') continue
    const url = name.slice(root.length).replaceAll('\\','/')
    assert(!url.includes('docs/') && !url.endsWith('.pdf'))
    assert.equal(manifest[url],'sha256-'+createHash('sha256').update(file).digest('base64'))
    count++
    cache+=file.length
  }
  assert.equal(count,Object.keys(manifest).length)
  console.log(root,{bytes,gzip,cache,count})
}
if (process.argv[2]) inventory(resolve(process.argv[2]))
inventory(resolve('dist'))

// Taille logique, sans dépendre du format de fichier interne du navigateur.
const bytes = row=>Buffer.byteLength(JSON.stringify(row))
const stats = list=>({min:Math.min(...list),mean:Math.round(list.reduce((a,b)=>a+b,0)/list.length),max:Math.max(...list)})
const sources = process.argv[3] ?? '.'
const from = file=>import(pathToFileURL(resolve(sources,'src/storage',file+'.js')))
const before = await (await from('database')).openStorage()
const {active:id} = await before.change({type:'create',name:'Pluie',grade:'CP',avatar:'fox'})
const school = (await from('sessions')).profileSessions(before,id,()=>0)
const options = {mode:'practice',notions:['trajet'],grade:'CP',level:0,count:1}
const question = await school.start(options)
await school.saveDraft(question,['6'],20,{hints:2,work:['nombre final','5 enfants','− puis +','5 − 1 = 3','4 + 2 = 6']})
const original = await school.resume()
before.close()
const db = await openStorage()
const connection = await new Promise((resolve,reject)=>{
  const req=indexedDB.open(databaseName)
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
})
const records = ()=>new Promise((resolve,reject)=>{
  const req=connection.transaction(storeName).objectStore(storeName).getAll()
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
})
const baseline = await records()
assert.equal(baseline.length,2)
const gameRows = async()=>{
  const all=await records()
  assert.deepEqual(all.filter(r=>r.key.startsWith('interactive')),baseline)
  return all.filter(r=>r.key.startsWith('game'))
}
const current = profileSessions(db,id)
assert.deepEqual(await current.resume(),original)
const client = gameClient(db.forProfile(id),seeded(748))
let token
const playing=[],finished=[]
for (const kind of Object.keys(games)) for (const grade of grades) for (let level=0;level<3;level++) {
  const start = await client.start({kind,grade,level},token)
  await client.saveDraft(start,solution(start.question),1770000000000000)
  const rows = await gameRows()
  assert.equal(rows.length,2)
  playing.push(rows.reduce((n,row)=>n+bytes(row),0))
  token=await client.finish(await client.resume())
  assert.equal(token.result.solved,true)
  const results = await gameRows()
  assert.equal(results.length,1)
  finished.push(bytes(results[0]))
}
assert.deepEqual(await current.resume(),original)
const result=await current.answer(original,'6')
assert.equal(result.corrections[0].earned,1)
assert.deepEqual(result.corrections[0].steps,original.draft.work)
console.log({sources,school:baseline.reduce((n,row)=>n+bytes(row),0),games:playing.length,
  playing:stats(playing),finished:stats(finished)})
connection.close()
db.close()
