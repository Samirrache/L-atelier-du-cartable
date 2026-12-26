// Depuis v2, après compilation. Optionnel : sources v2 du socle validé.
import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { openStorage } from '../src/storage/database.js'
import { readProgress } from '../src/storage/progress.js'
import { changeDelay } from '../src/storage/reviews.js'
import { plan } from '../src/engine/adaptive.js'
import { activeDelays,day } from '../src/engine/reviews.js'

const old=path=>import(pathToFileURL(resolve(process.argv[2] ?? '.','src',path+'.js')))
const {startSession,transition}=await old('engine/session')
const {seeded}=await old('engine/sheet')
const {openStorage:openOld}=await old('storage/database')
const db=await openOld()
const {active:id}=await db.change({type:'create',name:'Pivoine',avatar:'fox',grade:'CP'})
const snapshots=db.forProfile(id)
const now=Date.UTC(2027,1,1)
const config={mode:'practice',grade:'CP',subject:'all',now}
const bytes=value=>Buffer.byteLength(JSON.stringify(value))
const draw=seeded(768)
let archiveBytes=0
for (let i=1;i<=1000;i++) {
  const notion=['addition','soustraction','complement','pose'][i%4]
  let s=startSession(null,{...config,level:0,notions:[notion],count:5},'m-'+i,draw)
  while (s.status!=='completed') {
    s=transition(s,'answer',i%3===0?'9999':s.questions[s.index].answer,i%5===0?{hints:1}:{})
  }
  const {history,...record}=s
  const value={...record,sequence:i*6,completedAt:now-(1000-i)*60000}
  await snapshots.commit('session-'+s.id,0,value)
  archiveBytes+=bytes(value)
}
db.close()

const current=await openStorage()
const p=current.forProfile(id)
const reads=[],compute=[]
let expected,source
for (let n=0;n<7;n++) {
  const start=performance.now()
  source=await readProgress(p,1)
  const middle=performance.now()
  const result=plan(source,config)
  const end=performance.now()
  assert.equal(source.rows.length,1000)
  assert.equal(result.skipped,0)
  assert.equal(result.picks.length,3)
  expected ??=result
  assert.deepEqual(result,expected)
  reads.push(middle-start)
  compute.push(end-middle)
}
const key='review-delays-v1'
assert.equal(await p.read(key),undefined)
const [first]=expected.picks
await changeDelay(p,1,source,first,now)
const report=await readProgress(p,1)
assert.deepEqual(report.rows,source.rows)
assert.equal(activeDelays(report,now).length,1)
assert.equal(plan(report,config).picks.some(pick=>pick.notion===first.notion),false)
assert.equal(activeDelays(report,now+day).length,0)
const median=values=>Number(values.sort((a,b)=>a-b)[3].toFixed(2))
console.log({archiveBytes,readMs:median(reads),computeMs:median(compute),
  delayBytes:bytes((await p.read(key)).value),notion:first.notion})
current.close()
