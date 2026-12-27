import { test,expect,vi,beforeEach,afterEach } from 'vitest'
import { IDBFactory,IDBKeyRange,IDBObjectStore } from 'fake-indexeddb'
import { openStorage } from '../../src/storage/database.js'
import { encodeBackup,decodeBackup,previewBackup,maxBytes } from '../../src/storage/backup.js'
import { displayStore } from '../../src/storage/accessibility.js'
import { profileSessions } from '../../src/storage/sessions.js'
import { gameClient } from '../../src/storage/games.js'
import { sheetStore } from '../../src/storage/sheets.js'
import { prepareHomework,available } from '../../src/engine/homework.js'
import { games,solution } from '../../src/engine/games.js'
import { grades } from '../../src/domain/family.js'
import { seeded } from '../../src/engine/sheet.js'
import { readProgress } from '../../src/storage/progress.js'
import { rewardCollection } from '../../src/storage/rewards.js'
import { readNotebook } from '../../src/storage/notebook.js'

const create={type:'create',name:'Lune',avatar:'panda',grade:'CP'}
const plan={mode:'practice',grade:'CP',count:1,level:0,notions:['addition']}
const read=(db,pin)=>db.transfer(pin,'read')
const file=async db=>new Blob([(await encodeBackup(await read(db))).bytes])
const yes=()=>true
let db,child,p,c
async function fresh() {
  vi.stubGlobal('indexedDB',new IDBFactory())
  vi.stubGlobal('IDBKeyRange',IDBKeyRange)
  return openStorage()
}
beforeEach(async()=>{
  db=await fresh()
  child=(await db.change(create)).children[0]
  p=db.forProfile(child.id)
  c=profileSessions(db,child.id,seeded(17))
})
afterEach(()=>{vi.restoreAllMocks(); vi.unstubAllGlobals()})

async function task(mode) {
  const access={activeId:child.id,revision:1,parent:true}
  const cmd=prepareHomework({...plan,mode,count:2})
  await p.homework(access,cmd)
  return {key:cmd.key,revision:1}
}
test('transfert complet, deux profils, résultats, carnet, reports, devoirs, partie et brouillons',async()=>{
  await displayStore(p).save({theme:'soft',dyslexic:true})
  await p.commitActive('reward-settings-v1',0,{version:1,notifications:false,animation:true})
  await p.commitActive('speech-v1',0,{version:1,rate:0.8,voice:'locale'})
  await p.commitActive('review-delays-v1',0,{version:1,entries:[{grade:'CP',notion:'addition',at:Date.now()}]})
  await sheetStore(db)(child.id,plan)
  const wrong=await c.answer(await c.start(plan),'999')
  const retry=await c.retry({id:wrong.id,index:0},'same',1)
  await c.answer(retry,wrong.corrections[0].expected)
  const paused=await task('learning')
  await task('practice')
  const pending=await c.beginHomework(child,paused)
  await c.saveDraft(pending,['12'],100)
  await c.pauseHomework(child,await c.resume())
  const done=await c.beginHomework(child,await task('assessment'))
  await c.answer(await c.answer(done,'0'),'0')
  const work=await c.beginHomework(child,await task('practice'))
  await c.saveDraft(work,['7'],101,{hints:1})
  const gamer=gameClient(p)
  const game=await gamer.start({kind:'paint',grade:'CP',level:0})
  await gamer.saveDraft(game,game.question.initial,102)
  const {active}=await db.change({...create,name:'Brume',grade:'3e'})
  const other=profileSessions(db,active)
  await other.answer(await other.start({...plan,mode:'assessment'}),'8')
  await db.change({type:'select',id:child.id})
  const original=await read(db)
  const source=await file(db)
  const next=await fresh()
  const preview=await previewBackup(next,undefined,source)
  expect(preview).toMatchObject({drafts:3,current:0,ongoing:1,sessions:3,tasks:4})
  await preview.confirm(yes)
  const restored=await openStorage()
  expect(await read(restored)).toEqual(JSON.parse(JSON.stringify(original)))
  const target=restored.forProfile(child.id)
  expect(await readProgress(target)).toEqual(await readProgress(p))
  expect(await readNotebook(target,1)).toEqual(await readNotebook(p,1))
  expect(await rewardCollection(target,child).list()).toEqual(await rewardCollection(p,child).list())
  const client=profileSessions(restored,child.id)
  expect(await client.resume()).toMatchObject({draft:{fields:['7'],hints:1}})
  expect((await gameClient(target).resume()).draft.fields).toEqual(game.question.initial)
  vi.spyOn(Date,'now').mockReturnValue(Date.now())
  await client.answer(await client.answer(await client.resume(),'7'),'9')
  await c.answer(await c.answer(await c.resume(),'7'),'9')
  expect(await readNotebook(target,1)).toEqual(await readNotebook(p,1))
  expect((await client.beginHomework(child,{...paused,revision:3})).draft.fields).toEqual(['12'])
})

test('toutes les classes et les difficultés, séances ouvertes, huit familles de jeux',async()=>{
  for (const grade of grades) for (const level of [0,1,2]) {
    const notions=available(grade).map(t=>t.id)
    const view=await c.start({...plan,grade,level,count:notions.length,notions})
    await file(db)
    await c.abandon(view)
  }
  const player=gameClient(p,seeded(4))
  for (const kind of Object.keys(games)) {
    const g=await player.start({kind,grade:'3e',level:2},await player.resume())
    await player.saveDraft(g,solution(g.question),33)
    await file(db)
    await player.finish(await player.resume())
    await file(db)
  }
},30000)

test('annulation, PIN local et modification entre aperçu et remplacement',async()=>{
  const source=await file(db)
  const lock={id:'secret-local',failures:0,until:0}
  await db.change({type:'lock',lock})
  await expect(previewBackup(db,undefined,source)).rejects.toMatchObject({name:'ConflictError'})
  const snapshot=await read(db,lock.id)
  expect(JSON.stringify(snapshot)).not.toContain('secret-local')
  const preview=await previewBackup(db,lock.id,source)
  await expect(preview.confirm(()=>false)).rejects.toMatchObject({name:'ConflictError'})
  expect(await read(db,lock.id)).toEqual(snapshot)
  await c.start(plan)
  await expect(preview.confirm(yes)).rejects.toMatchObject({name:'ConflictError'})
  expect((await c.resume()).status).toBe('question')
  await (await previewBackup(db,lock.id,source)).confirm(yes)
  expect((await (await openStorage()).family()).lock).toEqual(lock)
})

test('après restauration, un onglet périmé ne peut réécrire même à révision égale',async()=>{
  const client=await openStorage()
  const view=await c.start(plan)
  const source=await file(db)
  await (await previewBackup(db,undefined,source)).confirm(yes)
  await expect(client.change(create)).rejects.toMatchObject({name:'ConflictError'})
  await expect(c.saveDraft(view,['8'],12)).rejects.toBeDefined()
  const updated=await openStorage()
  expect((await updated.family()).children).toHaveLength(1)
  expect((await profileSessions(updated,child.id).resume()).draft).toBeUndefined()
})

for (const cause of ['QuotaExceededError','AbortError']) test('annulation après une première insertion · '+cause,async()=>{
  await c.answer(await c.start(plan),'0')
  const source=await file(db)
  await db.change({...create,name:'Autre'})
  const original=await read(db)
  const preview=await previewBackup(db,undefined,source)
  const add=IDBObjectStore.prototype.add
  let writes=0
  vi.spyOn(IDBObjectStore.prototype,'add').mockImplementation(function(row){
    if (++writes===2) throw new DOMException('test',cause)
    return add.call(this,row)
  })
  await expect(preview.confirm(yes)).rejects.toMatchObject({name:cause})
  expect(writes).toBe(2)
  expect(await read(await openStorage())).toEqual(original)
})

test('format futur, empreinte altérée, fichier tronqué, profondeur et taille excessive',async()=>{
  const source=await file(db)
  const contents=await source.text()
  const original=await read(db)
  for(const text of [contents.replace('Lune','Mars'),contents.slice(0,-1),'['.repeat(50),contents.replace('"version":1','"version":2'),contents.replace('"schema":3','"schema":2'),'null']) {
    await expect(previewBackup(db,undefined,new Blob([text]))).rejects.toThrow()
  }
  const large={size:maxBytes+1,arrayBuffer:vi.fn()}
  await expect(previewBackup(db,undefined,large)).rejects.toThrow(/32 Mio/)
  expect(large.arrayBuffer).not.toHaveBeenCalled()
  expect(await read(db)).toEqual(original)
})

test('contenus incohérents refusés même avec empreinte recalculée',async()=>{
  const done=await c.answer(await c.start(plan),'0')
  await c.start({...plan,mode:'assessment'})
  const snapshot=await read(db)
  for(const damage of [
    s=>s.family.children.push(child),s=>s.family.children[0].avatar='../test',
    s=>s.rows.push(s.rows[0]),s=>s.rows[0].profileId='autre',
    s=>s.rows[0].key='inconnu-v2',s=>s.rows[0].value.id=done.id,
    s=>s.rows[0].value.id='a'.repeat(96),s=>s.rows[0].value.questions[0].choices=['1','1'],
    s=>s.rows[0].value.questions[0].difficulty='Difficile',s=>s.rows[1].value.score.earned=1,
    s=>s.rows[1].value.questions[0].visual={parts:1e10},s=>s.rows[0].value.constructor='invalide',
  ]) {
    const copy=structuredClone(snapshot)
    damage(copy)
    await expect(encodeBackup(copy)).rejects.toThrow()
  }
  expect(await read(db)).toEqual(snapshot)
})

test('ancienne séance sans date, aucune date ni récompense inventée',async()=>{
  await c.answer(await c.start(plan),'0')
  const snapshot=await read(db)
  const archive=snapshot.rows.find(r=>r.key.startsWith('session-')).value
  delete archive.completedAt
  delete archive.sequence
  const {bytes}=await encodeBackup(snapshot)
  expect((await decodeBackup(bytes)).data).toEqual(JSON.parse(JSON.stringify(snapshot)))
})

test('aucun mélange entre enfants, aucun jeu Mémoire impossible',async()=>{
  await c.answer(await c.start(plan),'5')
  const {active}=await db.change({...create,name:'Brume'})
  const data=await read(db)
  for (const row of [...data.rows]) data.rows.push({...row,profileId:active})
  await expect(encodeBackup(data)).rejects.toThrow()
  await gameClient(db.forProfile(active)).start({kind:'memory',grade:'CP',level:0})
  const invalid=await read(db)
  const cards=invalid.rows.find(r=>r.key==='game-v1').value.questions[0].cards
  cards[0].pair=(cards[0].pair+1)%3
  await expect(encodeBackup(invalid)).rejects.toThrow()
})

test('une reprise du carnet reste rattachée à sa seule erreur, sans nouvelle note',async()=>{
  const wrong=await c.answer(await c.start(plan),'999')
  const retry=await c.retry({id:wrong.id,index:0},'same',1)
  await c.answer(retry,wrong.corrections[0].expected)
  const source=await file(db)
  const data=await read(db)
  const saved=data.rows.find(r=>r.key.startsWith('retry-')).value
  saved.correct=false
  await expect(encodeBackup(data)).rejects.toThrow()
  const target=await fresh()
  await (await previewBackup(target,undefined,source)).confirm(yes)
  const restored=(await openStorage()).forProfile(child.id)
  expect(await readNotebook(restored,1)).toEqual(await readNotebook(p,1))
  expect(await readProgress(restored)).toEqual(await readProgress(p))
})

test('migration ciblée en algèbre · copie ancienne, réponse déjà notée puis nouvelle réponse équivalente',async()=>{
  const view=await c.start({...plan,grade:'4e',notions:['developper'],mode:'assessment',count:2})
  const reversed=q=>{
    const [a,b]=q.answer.match(/\d+/g)
    return '-'+b+' + '+a+'x'
  }
  const data=await read(db)
  const s=data.rows.find(r=>r.key==='interactive-v1').value
  expect(s.id).toBe(view.id)
  s.questions.forEach(q=>{q.version=3})
  s.responses.push({answer:reversed(s.questions[0]),earned:0,correct:false})
  s.index=1
  s.history[s.questions[1].signature]=1
  s.fresh=2
  const saved=new Blob([(await encodeBackup(data)).bytes])
  const target=await fresh()
  await (await previewBackup(target,undefined,saved)).confirm(yes)
  const restored=await openStorage()
  const client=profileSessions(restored,child.id)
  const done=await client.answer(await client.resume(),reversed(s.questions[1]))
  expect(done.score.outOf20).toBe(10)
  const archive=(await read(restored)).rows.find(r=>r.key==='session-'+s.id).value
  expect(archive.questions.map(q=>q.version)).toEqual([3,4])
  expect(archive.responses.map(r=>r.correct)).toEqual([false,true])
  await file(restored)
})

test('pilote · transfert en cours d’écoute avec brouillon, puis bilan sans double comptage',async()=>{
  const first=await c.start({...plan,notions:['audio'],count:2})
  c.listening(first).finish()
  const next=await c.answer(first,first.question.choices[0])
  c.listening(next).finish()
  const draft=next.question.choices[1]
  await c.saveDraft(next,[draft],101)
  const source=await file(db)
  const target=await fresh()
  await (await previewBackup(target,undefined,source)).confirm(yes)
  const restored=await openStorage()
  const client=profileSessions(restored,child.id)
  const q=await client.resume()
  expect(q.draft.fields).toEqual([draft])
  expect(q.answered).toBe(1)
  await expect(client.answer(q,draft)).rejects.toThrow('Écoute')
  client.listening(q).finish()
  expect((await client.answer(q,draft)).corrections).toHaveLength(2)
  expect((await previewBackup(await fresh(),undefined,await file(restored))).sessions).toBe(1)
})

test('cycle 2 · transfert des brouillons de calcul et du devoir, corrigé antérieur inchangé',async()=>{
  const previous=await c.answer(await c.start(plan),'999')
  const cmd=prepareHomework({...plan,grade:'CE1',notions:['lirepart','calculpart'],count:2})
  await p.homework({activeId:child.id,revision:1,parent:true},cmd)
  const view=await c.start({...plan,grade:'CE2',mode:'assessment',notions:['multipose'],level:2})
  await c.saveDraft(view,['10'],101,{work:['18','250']})
  const original=await read(db)
  const source=await file(db)
  const next=await fresh()
  await (await previewBackup(next,undefined,source)).confirm(yes)
  const restored=await openStorage()
  expect(await read(restored)).toEqual(JSON.parse(JSON.stringify(original)))
  const client=profileSessions(restored,child.id)
  const resumed=await client.resume()
  expect(resumed.draft).toMatchObject({fields:['10'],work:['18','250']})
  expect(resumed.corrections).toBeUndefined()
  const done=await client.answer(resumed,'0')
  expect(done.score.outOf20).toBe(0)
  const rows=(await read(restored)).rows
  expect(rows.find(r=>r.key==='session-'+previous.id)).toEqual(original.rows.find(r=>r.key==='session-'+previous.id))
  const task=await client.beginHomework(child,{key:cmd.key,revision:1})
  expect(task.grade).toBe('CE1')
})
