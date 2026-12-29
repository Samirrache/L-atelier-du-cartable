import { test,expect,vi,beforeEach } from 'vitest'
import { IDBFactory,IDBKeyRange } from 'fake-indexeddb'
import { grades } from '../../src/domain/family.js'
import { assignment,available,prepareHomework,printable,resumeHomework } from '../../src/engine/homework.js'
import { seeded } from '../../src/engine/sheet.js'
import { projectArchive } from '../../src/engine/progress.js'
import { readProgress } from '../../src/storage/progress.js'
import { openStorage } from '../../src/storage/database.js'
import { profileSessions,guestSessions } from '../../src/storage/sessions.js'
import { rewardCollection } from '../../src/storage/rewards.js'
import { readNotebook } from '../../src/storage/notebook.js'

const create={type:'create',name:'Plume',grade:'CP',avatar:'fox'}
const plan={grade:'CP',mode:'practice',count:2,notions:['addition'],level:0,date:'2024-02-29'}
const conflict={name:'ConflictError'}
let db,child,p,client,parent,access
const call=command=>p.homework(parent,command)
const list=async()=>(await call({action:'list'})).tasks
async function add(options={}) {
  const cmd=prepareHomework({...plan,...options},null,seeded(43))
  await call(cmd)
  return (await list()).find(t=>t.key===cmd.key)
}

beforeEach(async()=>{
  vi.stubGlobal('indexedDB',new IDBFactory())
  vi.stubGlobal('IDBKeyRange',IDBKeyRange)
  db=await openStorage()
  child=(await db.change(create)).children[0]
  p=db.forProfile(child.id)
  client=profileSessions(db,child.id)
  access={activeId:child.id,revision:1}
  parent={...access,parent:true}
})

test('neuf classes, trois difficultés, tous les supports, même sujet figé pour le papier',()=>{
  for (const grade of grades) for (const level of [0,1,2]) {
    const notions=available(grade).map(t=>t.id)
    const task=prepareHomework({...plan,grade,level,notions,count:notions.length},null,seeded(6))
    const {session}=task.prepare({})
    expect(session.questions.map(q=>q.notion)).toEqual(notions)
    expect(resumeHomework(session,{},true,{...plan,grade,level,notions,count:notions.length}).fresh).toBe(1)
    for (const q of session.questions) {
      const paper=printable(q)
      expect(paper.answer).toBe(q.answer)
      expect(paper.prompt).toContain(q.prompt)
      for (const choice of q.choices ?? q.visual?.options ?? []) expect(paper.prompt).toContain(choice)
      if (q.notion==='droite') expect(paper.prompt).toContain('A, B, C, D et E')
    }
  }
})

test('validation des dates civiles, notions, quantités, niveaux et modes',()=>{
  for (const bad of [{grade:'PS'},{mode:'game'},{count:101},{count:0},{count:1.5},{level:3},
    {date:'2025-02-29'},{date:'2026-13-01'},{date:'hier'},{notions:[]},{notions:['absente']},
    {notions:['addition','addition']},{notions:['addition','soustraction'],count:1}]) {
    expect(()=>assignment({...plan,...bad})).toThrow(RangeError)
  }
  expect(assignment({...plan,date:''}).date).toBe('')
})

test('édition optimiste avant démarrage, date seule et suppression concurrente',async()=>{
  const task=await add()
  const questions=await call({...task,action:'paper'})
  const edit=prepareHomework({...plan,date:''},task)
  await call(edit)
  await expect(call(edit)).rejects.toMatchObject(conflict)
  await expect(client.beginHomework(child,task)).rejects.toMatchObject(conflict)
  const [fresh]=await list()
  expect(await call({...fresh,action:'paper'})).toEqual(questions)
  const race=await Promise.allSettled([client.beginHomework(child,fresh),call({...fresh,action:'remove'})])
  expect(race.filter(r=>r.status==='fulfilled')).toHaveLength(1)
  expect((await list()).length).toBe((await client.resume())?1:0)
})

test.each(['assessment','practice','learning'])('%s · pause avec brouillon, activité libre, reprise et une seule archive',async mode=>{
  const task=await add({mode})
  const paper=await call({...task,action:'paper'})
  let view=await client.beginHomework(child,task)
  expect(view.question.prompt).toBe(paper[0].prompt)
  expect(view.question).not.toHaveProperty('answer')
  expect((await list())[0].status).toBe('active')
  const [active]=await list()
  await expect(call(prepareHomework(plan,active))).rejects.toMatchObject(conflict)
  await expect(call({...active,action:'remove'})).rejects.toMatchObject(conflict)
  await expect(call({...active,action:'paper'})).rejects.toMatchObject(conflict)
  await expect(call({...active,action:'result'})).rejects.toMatchObject(conflict)
  await expect(client.abandon(view)).rejects.toMatchObject(conflict)
  view=await client.answer(view,'9999')
  if (mode==='learning') view=await client.next(view)
  await client.saveDraft(view,['15'],123)
  await expect(client.pauseHomework(child,view)).rejects.toMatchObject(conflict)
  const typed=await client.resume()
  const second=profileSessions(await openStorage(),child.id)
  if (mode==='assessment') {
    await expect(client.pauseHomework(child,typed)).rejects.toMatchObject(conflict)
    await expect(client.start(plan)).rejects.toMatchObject(conflict)
    expect(await second.beginHomework(child,active)).toEqual(typed)
  } else {
    await client.pauseHomework(child,typed)
    expect((await readProgress(p)).rows).toHaveLength(0)
    const [paused]=await list()
    expect(paused.status).toBe('paused')
    await expect(call({...paused,action:'paper'})).rejects.toMatchObject(conflict)
    const free=await client.start({...plan,count:1})
    await expect(client.beginHomework(child,paused)).rejects.toMatchObject(conflict)
    await client.answer(free,'9999')
    const race=await Promise.allSettled([second.beginHomework(child,paused),client.beginHomework(child,paused)])
    expect(race.filter(r=>r.status==='fulfilled')).toHaveLength(1)
    await expect(client.answer(typed,'9999')).rejects.toMatchObject(conflict)
  }
  const back=await second.resume()
  expect(back.draft).toEqual(typed.draft)
  expect(back.question).toEqual(typed.question)
  const results=await Promise.allSettled([client.answer(back,paper[1].answer),second.answer(back,paper[1].answer)])
  expect(results.filter(r=>r.status==='fulfilled')).toHaveLength(1)
  const [done]=await list()
  expect(done.status).toBe('done')
  const archive=await call({...done,action:'result'})
  expect(projectArchive(archive,'session-'+view.id).score.earned).toBe(1)
  if (mode==='assessment') expect(archive.score.outOf20).toBe(10)
  await expect(client.beginHomework(child,done)).rejects.toMatchObject(conflict)
  expect((await readProgress(p)).rows).toHaveLength(mode==='assessment'?1:2)
  expect((await readNotebook(p,1)).items).toHaveLength(mode==='assessment'?1:2)
  expect((await rewardCollection(p,child).list()).filter(r=>r.id==='start')).toHaveLength(1)
})

test('PIN changé, sélection parentale sans bascule, invité et suppression de profil',async()=>{
  const task=await add()
  const {active:id}=await db.change({...create,name:'Lune'})
  await expect(call({action:'list'})).rejects.toMatchObject(conflict)
  await expect(guestSessions().beginHomework(child,task)).rejects.toMatchObject(conflict)
  parent.activeId=id
  await expect(p.homework({...parent,parent:false},{action:'list'})).rejects.toMatchObject(conflict)
  await expect(p.homework({...access,activeId:id},{action:'paper',...task})).rejects.toMatchObject(conflict)
  expect((await list()).length).toBe(1)
  expect((await db.family()).active).toBe(id)
  await db.change({type:'lock',lock:{id:'new'}})
  await expect(call({...task,action:'paper'})).rejects.toMatchObject(conflict)
  await expect(call({...task,action:'remove'})).rejects.toMatchObject(conflict)
  parent.protection='new'
  expect(await list()).toHaveLength(1)
  await db.change({...child,type:'delete',protection:'new'})
  await expect(call(prepareHomework(plan))).rejects.toMatchObject(conflict)
  await expect(p.read(task.key)).rejects.toMatchObject(conflict)
})

test('une collision à la clôture laisse le devoir intact et en cours',async()=>{
  const task=await add({count:1})
  const view=await client.beginHomework(child,task)
  await p.commit('session-'+view.id,0,'collision')
  await expect(client.answer(view,'0')).rejects.toMatchObject({name:'ConstraintError'})
  expect((await list())[0].status).toBe('active')
  expect(await client.resume()).toEqual(view)
})

test('ancien devoir après changement de classe, lecture bloquée pendant une autre évaluation',async()=>{
  const task=await add({count:1})
  const edited=await db.change({...child,type:'edit',grade:'3e'})
  await expect(client.beginHomework(child,task)).rejects.toMatchObject(conflict)
  parent.revision=2
  const start=await client.beginHomework(edited.children[0],task)
  expect(start.grade).toBe('CP')
  await client.answer(start,'3')
  const [done]=await list()
  const exam=await client.start({...plan,mode:'assessment'})
  await expect(call({...done,action:'result'})).rejects.toMatchObject(conflict)
  await expect(call({...done,action:'paper'})).rejects.toMatchObject(conflict)
  await client.abandon(exam)
  expect((await call({...done,action:'result'})).grade).toBe('CP')
})

test('évaluation en pause, aucun corrigé même pour un autre devoir et sortie sans note',async()=>{
  const task=await add({mode:'assessment'})
  const other=await add({mode:'assessment'})
  const view=await client.beginHomework(child,task)
  await client.saveDraft(view,['98'],123)
  await expect(client.pauseHomework(child,await client.resume())).rejects.toMatchObject(conflict)
  await expect(call({...other,action:'paper'})).rejects.toMatchObject(conflict)
  await expect(client.releaseHomework(child,view)).rejects.toMatchObject(conflict)
  await client.releaseHomework(child,await client.resume())
  const restart=(await list()).find(t=>t.key===task.key)
  expect(restart.status).toBe('restart')
  await expect(call({...restart,action:'remove'})).rejects.toMatchObject(conflict)
  expect((await readProgress(p)).rows).toHaveLength(0)
  const again=await client.beginHomework(child,restart)
  expect(again.draft).toBeUndefined()
  expect(again.id).not.toBe(view.id)
  expect(again.answered).toBe(0)
})

test('un devoir restauré incomplet ne doit pas bloquer les autres activités',async()=>{
  const task=await add()
  const {value}=await p.readActive(task.key)
  value.session.questions[1]=null
  const revision=await p.commitActive(task.key,task.revision,value)
  await expect(client.beginHomework(child,{...task,revision})).rejects.toMatchObject({name:'VersionError'})
  expect(await client.resume()).toBeNull()
  value.plan.date=12345
  await p.commitActive(task.key,revision,value)
  const next=await add()
  expect(await call({action:'list'})).toMatchObject({skipped:1,tasks:[next]})
  expect((await client.beginHomework(child,next)).status).toBe('question')
})

test('évaluation du profil actif, le sélecteur parental ne rouvre pas les corrigés',async()=>{
  const task=await add()
  const {active:id}=await db.change({...create,name:'Lune'})
  parent.activeId=id
  const second=profileSessions(db,id)
  const exam=await second.start({...plan,mode:'assessment'})
  expect((await call({action:'list'})).exam).toBe(true)
  await expect(call({...task,action:'paper'})).rejects.toMatchObject(conflict)
  await second.abandon(exam)
  expect(await call({...task,action:'paper'})).toHaveLength(2)
})
