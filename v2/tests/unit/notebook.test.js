import { requiresListening } from '../../src/content/literacy.js'
import { test,expect,vi } from 'vitest'
import { IDBFactory,IDBKeyRange } from 'fake-indexeddb'
import { grades } from '../../src/domain/family.js'
import { seeded } from '../../src/engine/sheet.js'
import { interactiveCatalogue } from '../../src/content/activities.js'
import { category,notebook,hasVariant,validAttempt } from '../../src/engine/notebook.js'
import { projectArchive,progress } from '../../src/engine/progress.js'
import { modes,startSession,startRetry,transition,sessionView } from '../../src/engine/session.js'
import { recommend } from '../../src/engine/adaptive.js'
import { openStorage } from '../../src/storage/database.js'
import { profileSessions,guestSessions } from '../../src/storage/sessions.js'
import { readProgress } from '../../src/storage/progress.js'
import { readNotebook,readMistake } from '../../src/storage/notebook.js'

const config={grade:'CP',mode:'practice',count:1,level:0,notions:['addition']}
const child={type:'create',name:'Pivoine',avatar:'fox',grade:'CP'}
const conflict={name:'ConflictError'}
function row(n,marks='0',patch={}) {
  return {id:'q'+n,sequence:n,completedAt:100+n,grade:'CP',level:0,mode:'practice',
    answers:[...marks].map((m,index)=>({subject:'maths',skill:'calculate',notion:'addition',
      index,signature:n+'-'+index,correct:m!=='0',hints:m==='h'?1:0,guided:m==='g'})),...patch}
}
const book=(...rows)=>notebook({rows}).items
async function setup() {
  vi.stubGlobal('indexedDB',new IDBFactory())
  vi.stubGlobal('IDBKeyRange',IDBKeyRange)
  const db=await openStorage()
  const {active:id}=await db.change(child)
  const profile=db.forProfile(id)
  const client=profileSessions(db,id,seeded(849))
  return {db,id,profile,client}
}
async function miss(client,profile,mode='practice') {
  const view=await client.start({...config,mode})
  await client.answer(view,'4444')
  return (await readNotebook(profile,1)).items[0]
}

test('aucune erreur sur profil vierge, exercice aidé réussi ou archive dupliquée déjà comptée',()=>{
  expect(book()).toEqual([])
  expect(book(row(1,'1hg'))).toEqual([])
  const a=row(2,'001')
  const items=book(a,structuredClone(a))
  expect(items.map(i=>i.index)).toEqual([1,0])
  expect(items[0].group.recurring).toBe(false)
})

test('récurrence sur deux signatures et séances distinctes au même niveau, jamais par répétition seule',()=>{
  const a=row(1),b=row(2)
  expect(book(a,b)[0].group.recurring).toBe(true)
  expect(book(a,{...b,level:1})[0].group.recurring).toBe(false)
  expect(book(a,{...b,grade:'CE1'})[0].group.recurring).toBe(false)
  b.answers[0].signature=a.answers[0].signature
  expect(book(a,b)[0].group.recurring).toBe(false)
})

test('32 répartitions de réussites postérieures, retrait selon un oracle indépendant',()=>{
  for (let mask=0;mask<32;mask++) {
    const bits=mask.toString(2).padStart(5,'0')
    const a=row(1),b=row(2,bits.slice(0,2)),c=row(3,bits.slice(2))
    const expected=bits.split('1').length-1>=4
    const errors=book(a,b,c)
    expect(errors.find(e=>e.id===a.id).resolved).toBe(expected)
    expect(errors.filter(e=>e.id!==a.id).every(e=>!e.resolved)).toBe(true)
  }
})

test('aucune résolution sur une seule série, des aides, des répétitions ou des changements de palier',()=>{
  const repeated=row(3,'111')
  repeated.answers[0].signature='2-0'
  for (const rows of [[row(2,'111111')],[row(2,'11h'),row(3,'11g')],
    [row(2,'11'),repeated],[row(2,'11'),row(3,'1',{level:1}),row(4,'111')]]) {
    expect(book(row(1),...rows)[0].resolved).toBe(false)
  }
  const items=book(row(1),row(2,'11'),row(3,'111'),row(4,'00000'))
  expect(items.at(-1).resolved).toBe(true)
  expect(items[0].resolved).toBe(false)
})

test('sans date, aucun ordre pédagogique supposé. Nouveau départ et conflits sans effet rétroactif',()=>{
  const old=row(1,'0',{sequence:undefined,completedAt:undefined})
  const rows=[old,row(2,'11'),row(3,'111'),row(4),{...row(4),id:'copie'}]
  expect(notebook({rows})).toMatchObject({skipped:2,items:[{resolved:false,completedAt:undefined}]})
  expect(notebook({rows,after:3}).items).toEqual([])
})

test('catégorie observable et prudence quand la cause est inconnue',()=>{
  expect(category({notion:'addition',submitted:'18'})).toBe('calculation')
  expect(category({notion:'somme',submitted:'3/'})).toBe('incomplete')
  for (const notion of ['trajet','accord','associer','conjugaison','graphie','somme','addition']) {
    expect(category({notion,submitted:'?'})).toBeNull()
  }
})

test('1071 banques · reprise exacte et variante de même classe, notion et difficulté sans divulgation',()=>{
  let total=0
  for (const grade of grades) for (const topic of interactiveCatalogue(grade).filter(t=>t.status==='disponible')) {
    for (let level=0;level<3;level++) {
      const opts={...config,grade,level,mode:modes[total%3],notions:[topic.id]}
      const s=startSession(null,opts,'original',seeded(++total))
      const q=s.questions[0]
      const archive=transition(s,'answer',q.choices?.find(c=>c!==q.answer) ?? '?',undefined,requiresListening(q.notion))
      const copy=structuredClone(archive)
      const ref=book(projectArchive(archive,'session-original'))[0]
      expect(hasVariant(ref)).toBe(true)
      const exact=startRetry(archive,archive,0,'same','r1',seeded(1))
      expect(exact.questions[0]).toEqual({...q,repeated:true})
      expect(exact.fresh).toBe(0)
      const variant=startRetry(archive,archive,0,'similar','r2',seeded(1))
      const other=variant.questions[0]
      expect(other.signature).not.toBe(q.signature)
      expect(other).toMatchObject({grade,notion:q.notion,difficulty:q.difficulty})
      for (const r of [exact,variant]) {
        expect(sessionView(r).question).not.toHaveProperty('answer')
        const done=transition(r,'answer',r.questions[0].answer,undefined,requiresListening(q.notion))
        expect(done.score.earned).toBe(1)
        expect(projectArchive(done,'session-'+r.id)).toBeNull()
      }
      expect(archive).toEqual(copy)
    }
  }
  expect(total).toBe(1071)
},30000)

test('trois modes · échec validé archivé, correction disponible et référence exacte',async()=>{
  const {client,profile}=await setup()
  for (const mode of modes) {
    const ref=await miss(client,profile,mode)
    expect(ref.mode).toBe(mode)
    expect(await readMistake(profile,ref,1)).toMatchObject({submitted:'4444',correct:false})
  }
  expect((await readNotebook(profile,1)).items).toHaveLength(3)
})

test('une évaluation active ferme le carnet et les accès directs. Un abandon ne crée aucune entrée',async()=>{
  const {client,profile}=await setup()
  const item=await miss(client,profile)
  let view=await client.start({...config,count:2,mode:'assessment'})
  view=await client.answer(view,'999')
  await client.saveDraft(view,['22'],1)
  expect(await readNotebook(profile,1)).toEqual({blocked:'assessment'})
  await expect(readMistake(profile,item,1)).rejects.toMatchObject(conflict)
  await expect(client.retry(item,'same',1)).rejects.toMatchObject(conflict)
  await client.abandon(await client.resume())
  expect((await readNotebook(profile,1)).items).toHaveLength(1)
})

test('aucun changement du cahier, des idées ou des notes après essais aidés et non aidés',async()=>{
  const {client,profile}=await setup()
  const item=await miss(client,profile,'assessment')
  const before=await readProgress(profile)
  const ideas={...config,subject:'maths',now:Date.now()}
  const original=await profile.read('session-'+item.id)
  for (const kind of ['same','similar']) {
    let view=await client.retry(item,kind,1)
    const [a,b]=view.question.prompt.match(/\d+/g).map(Number)
    if (kind==='similar') {
      await client.saveDraft(view,[''],4,{hints:1})
      view=await client.resume()
    }
    await client.answer(view,String(a+b))
  }
  const after=await readProgress(profile)
  expect(after).toEqual(before)
  expect(recommend(after,ideas)).toEqual(recommend(before,ideas))
  expect(progress(after).stats.correct).toBe(0)
  expect(await profile.read('session-'+item.id)).toEqual(original)
  const result=(await readNotebook(profile,1)).items[0]
  expect(result.resolved).toBe(false)
  expect(result.attempts).toMatchObject([{kind:'similar',correct:true,helped:true},{kind:'same',correct:true,helped:false}])
})

test('interruption puis conflit de validation, conservation d’un seul essai et purge du brouillon',async()=>{
  const {client,profile,db,id}=await setup()
  const item=await miss(client,profile)
  const view=await client.retry(item,'same',1)
  await client.saveDraft(view,['1'],9)
  db.close()
  const reopened=await openStorage()
  const p=reopened.forProfile(id)
  const c=profileSessions(reopened,id)
  const restored=await c.resume()
  expect(restored.draft.fields).toEqual(['1'])
  const replies=await Promise.allSettled([c.answer(restored,'999'),c.answer(restored,'999')])
  expect(replies.filter(r=>r.status==='fulfilled')).toHaveLength(1)
  expect((await readNotebook(p,1)).items[0].attempts).toHaveLength(1)
  expect(await p.read('interactive-draft-v1')).toBeUndefined()
})

test('changement de classe, de profil, réinitialisation et suppression · contrôle de révision',async()=>{
  const {client,profile,db,id}=await setup()
  const item=await miss(client,profile)
  await db.change({...child,type:'edit',id,grade:'CE1',revision:1})
  await expect(client.retry(item,'same',1)).rejects.toMatchObject(conflict)
  expect((await readNotebook(profile,2)).items[0].grade).toBe('CP')
  const other=await db.change({...child,name:'Lilas'})
  await expect(readNotebook(profile,2)).rejects.toMatchObject(conflict)
  expect((await readNotebook(db.forProfile(other.active),1)).items).toEqual([])
  await db.change({type:'select',id})
  await db.change({type:'restartProgress',id,revision:2})
  expect((await readNotebook(profile,3)).items).toEqual([])
  await expect(client.retry(item,'same',3)).rejects.toMatchObject(conflict)
  expect((await readProgress(profile)).rows).toHaveLength(1)
  await db.change({type:'delete',id,revision:3})
  await expect(client.retry(item,'same',3)).rejects.toMatchObject(conflict)
  expect(await profile.read('session-'+item.id).catch(e=>e.name)).toBe('ConflictError')
})

test('invité, empreintes de tentative invalides et données incompatibles',async()=>{
  await expect(guestSessions().retry({},'same',1)).rejects.toMatchObject(conflict)
  for (const value of [null,{},'x',{origin:'s',version:2}, {version:1,index:-1}]) expect(validAttempt(value)).toBe(false)
  const {profile}=await setup()
  await profile.commit('session-cassee',0,{status:'completed',responses:null})
  await profile.commit('retry-casse',0,{version:42})
  expect(await readNotebook(profile,1)).toMatchObject({items:[],skipped:2})
})

test('historique de 2 000 séances, cinquante mille erreurs, sans mutation des archives',()=>{
  const rows=Array.from({length:2000},(_,i)=>row(i+1,'0'.repeat(25)))
  const report=notebook({rows})
  expect(report.items).toHaveLength(50000)
  expect(report.groups[0].failed).toBe(50000)
  expect(report.items[0].id).toBe('q2000')
  expect(rows[0].answers[0]).not.toHaveProperty('group')
})

test('support altéré · aucun démarrage même si le texte du corrigé reste consultable',async()=>{
  const {profile,client}=await setup()
  const mutations={horloge:{tick:0},objets:{n:1000},pose:{},ordre:{items:null},associer:{terms:0}}
  for (const [notion,visual] of Object.entries(mutations)) {
    const s=startSession(null,{...config,notions:[notion]},notion,seeded(7))
    const a=transition(s,'answer','?')
    a.questions[0].visual=visual
    await profile.commit('session-'+notion,0,a)
    const ref={id:notion,index:0}
    expect((await readMistake(profile,ref,1)).replayable).toBe(false)
    await expect(client.retry(ref,'same',1)).rejects.toThrow()
    expect(await client.resume()).toBeNull()
  }
})

test('essais contradictoires ou orphelins écartés ensemble, priorité aux archives scolaires',async()=>{
  const {client,profile}=await setup()
  const item=await miss(client,profile)
  const trial={version:1,origin:item.id,index:0,sequence:item.sequence+1,completedAt:1,kind:'same',correct:true,helped:false}
  const bad=[trial,{...trial,correct:false},{...trial,sequence:item.sequence},{...trial,origin:'absent',sequence:item.sequence+2}]
  for (const [index,value] of bad.entries()) await profile.commit('retry-'+index,0,value)
  expect(await readNotebook(profile,1)).toMatchObject({skipped:4,items:[{id:item.id,attempts:[]}]})
  expect(progress(await readProgress(profile)).stats.count).toBe(1)
})

test('un nouveau départ pendant un essai ne réintroduit ni erreur ni alerte artificielle',async()=>{
  const {client,profile,db,id}=await setup()
  const item=await miss(client,profile)
  const retry=await client.retry(item,'same',1)
  await db.change({type:'restartProgress',id,revision:1})
  await client.answer(retry,'99')
  expect(await readNotebook(profile,2)).toMatchObject({items:[],skipped:0})
  expect((await readProgress(profile)).rows).toHaveLength(1)
})
