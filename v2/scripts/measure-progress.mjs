// Depuis v2, donner comme argument le dossier v2 extrait du commit ced2959.
import 'fake-indexeddb/auto'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { openStorage } from '../src/storage/database.js'
import { profileSessions } from '../src/storage/sessions.js'
import { readProgress,readCorrections } from '../src/storage/progress.js'
import { progress } from '../src/engine/progress.js'
import { grades } from '../src/domain/family.js'
import { modes,startSession,transition } from '../src/engine/session.js'
import { seeded } from '../src/engine/sheet.js'

if (!process.argv[2]) throw new Error('Dossier v2 de référence manquant')
const from5C=file=>import(pathToFileURL(resolve(process.argv[2],'src/storage',file+'.js')))
const old=await (await from5C('database')).openStorage()
const {active:id}=await old.change({type:'create',name:'Plume',grade:'CP',avatar:'fox'})
const earlier=(await from5C('sessions')).profileSessions(old,id,seeded(6))
const options={mode:'practice',grade:'CP',count:1,notions:['addition'],level:0}
const archiveKeys=[]
for (const grade of grades) for (const mode of modes) {
  const v=await earlier.start({...options,grade,mode,notions:[grades.indexOf(grade)<5?'addition':'priorites']})
  const q=(await old.forProfile(id).read('interactive-v1')).value.questions[0]
  await earlier.answer(v,q.answer)
  const key='session-'+v.id
  archiveKeys.push([key,await old.forProfile(id).read(key)])
}
const pending=await earlier.start(options)
await earlier.saveDraft(pending,['42'],142,{hints:1})
const untouched=await earlier.resume()
old.close()
const db=await openStorage()
const profile=db.forProfile(id)
const client=profileSessions(db,id)
assert.deepEqual(await client.resume(),untouched)
const before=progress(await readProgress(profile))
assert.equal(before.stats.correct,27)
assert.equal(before.history.filter(s=>s.completedAt!==undefined).length,0)
for (const [key,record] of archiveKeys) {
  assert.deepEqual(await profile.read(key),record)
  assert.equal((await readCorrections(profile,record.value.id)).corrections.length,1)
}
const done=await client.answer(untouched,'42')
const current=(await profile.read('session-'+done.id)).value
const {sequence,completedAt,...equivalent}=current
const bytes=o=>Buffer.byteLength(JSON.stringify(o))
console.log('Reprise 5C', {archives:archiveKeys.length,mode:done.mode,score:done.score,
  bytesWithoutMetadata:bytes(equivalent),bytesWithMetadata:bytes(current)})

const state=await db.change({type:'create',name:'Brume',grade:'CP',avatar:'lion'})
const large=db.forProfile(state.active)
let stored=0,overhead=0
for (let i=1;i<=1000;i++) {
  let s=startSession(null,{...options,count:10},'example-'+i,seeded(i))
  for (let j=0;j<10;j++) s=transition(s,'answer',j<7?s.questions[j].answer:'9999')
  const {history,...core}=s
  const record={...core,sequence:11*i,completedAt:Date.UTC(2026,8,1,0,i)}
  await large.commit('session-'+s.id,0,record)
  stored+=bytes(record)
  overhead+=bytes(record)-bytes(core)
}
const reads=[],calculations=[]
for (let i=0;i<5;i++) {
  const start=performance.now()
  const rows=await readProgress(large)
  const middle=performance.now()
  const report=progress(rows)
  const end=performance.now()
  assert.equal(report.stats.count,10000)
  assert.equal(report.stats.correct,7000)
  reads.push(middle-start)
  calculations.push(end-middle)
}
const median=list=>Number(list.sort((a,b)=>a-b)[2].toFixed(2))
console.log('1 000 archives fictives, JSON UTF-8, médianes en ms sur cinq passages',
  {stored,overhead,read:median(reads),calculate:median(calculations)})
db.close()
