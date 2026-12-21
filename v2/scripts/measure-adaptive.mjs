// Depuis v2, donner le dossier v2 extrait de 26f8ae3. Données fictives en mémoire.
import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { openStorage } from '../src/storage/database.js'
import { readProgress } from '../src/storage/progress.js'
import { recommend } from '../src/engine/adaptive.js'
import { grades } from '../src/domain/family.js'

if (!process.argv[2]) throw new Error('Dossier v2 de référence manquant')
const from6A=path=>import(pathToFileURL(resolve(process.argv[2],'src',path+'.js')))
const {startSession,transition,modes}=await from6A('engine/session')
const {seeded}=await from6A('engine/sheet')
const old=await (await from6A('storage/database')).openStorage()
const {active:id}=await old.change({type:'create',name:'Lune',avatar:'fox',grade:'CP'})
const snapshots=old.forProfile(id)
const options={mode:'practice',grade:'CP',subject:'maths',now:Date.UTC(2026,11,1)}
const bytes=data=>Buffer.byteLength(JSON.stringify(data))
const records=[]
for (let i=0;i<1000;i++) {
  const grade=grades[Math.floor(i/3)] ?? 'CP'
  const mode=modes[i%3]
  const notion=grades.indexOf(grade)<5?'addition':'priorites'
  let s=startSession(null,{mode,grade,notions:[notion],count:5,level:i%3},'m-'+i,seeded(i))
  while (s.status!=='completed') {
    s=transition(s,'answer',s.questions[s.index].answer)
    if (s.status==='feedback') s=transition(s,'next')
  }
  const {history,...archive}=s
  const value={...archive,sequence:1+i*12,completedAt:options.now-(1000-i)*60000}
  const key='session-'+s.id
  await snapshots.commit(key,0,value)
  records.push([key,value])
}
old.close()
const db=await openStorage()
const profile=db.forProfile(id)
const family=await db.family()
const reads=[],compute=[]
let expected
for (let i=0;i<7;i++) {
  const start=performance.now()
  const source=await readProgress(profile,1)
  const middle=performance.now()
  const result=recommend(source,options)
  const end=performance.now()
  assert.equal(source.rows.length,1000)
  assert.equal(result.skipped,0)
  assert.equal(result.picks[0].level,0)
  expected ??=result
  assert.deepEqual(result,expected)
  reads.push(middle-start)
  compute.push(end-middle)
}
for (const [key,value] of records) assert.deepEqual(await profile.read(key),{revision:1,value})
assert.deepEqual(family,await db.family())
const disabled=await db.change({type:'personalization',id,revision:1,enabled:false})
const restored=await db.change({type:'personalization',id,revision:2,enabled:true})
const median=values=>Number(values.sort((a,b)=>a-b)[3].toFixed(2))
console.log({archives:records.length,bytes:records.reduce((sum,[,v])=>sum+bytes(v),0),
  readMs:median(reads),computeMs:median(compute),off:bytes(disabled)-bytes(family),on:bytes(restored)-bytes(family)})
db.close()
