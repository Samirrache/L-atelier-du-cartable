import { requiresListening } from '../../src/content/literacy.js'
import { test,expect,vi } from 'vitest'
import { IDBFactory,IDBKeyRange } from 'fake-indexeddb'
import { grades } from '../../src/domain/family.js'
import { interactiveCatalogue } from '../../src/content/activities.js'
import { skills,skillOf } from '../../src/content/skills.js'
import { projectArchive,progress } from '../../src/engine/progress.js'
import { startSession,transition } from '../../src/engine/session.js'
import { seeded } from '../../src/engine/sheet.js'
import { openStorage } from '../../src/storage/database.js'
import { profileSessions } from '../../src/storage/sessions.js'
import { gameClient } from '../../src/storage/games.js'
import { readProgress,readCorrections } from '../../src/storage/progress.js'

const config={grade:'CP',level:0,mode:'practice',notions:['addition'],count:1}
const create={type:'create',name:'Plume',grade:'CP',avatar:'fox'}
const conflict={name:'ConflictError'}
function archive(sequence,pattern,patch={}) {
  let session=startSession(null,{...config,...patch,count:pattern.length},'test-'+sequence,seeded(sequence))
  for (const mark of pattern) {
    const q=session.questions[session.index]
    session=transition(session,'answer',mark==='+'?q.answer:(q.choices?.find(text=>text!==q.answer) ?? '99999'))
    if (session.status==='feedback') session=transition(session,'next')
  }
  const {history,...result}=session
  return {...result,sequence,completedAt:1700000000000+sequence}
}
const project=s=>projectArchive(s,'session-'+s.id)
function row(n,marks,patch) {
  const r=project(archive(n,marks,patch))
  r.answers.forEach((a,i)=>a.signature='s'+n+'-'+i)
  return r
}
const only=(...rows)=>progress({rows}).groups[0]
async function setup() {
  vi.stubGlobal('indexedDB',new IDBFactory())
  vi.stubGlobal('IDBKeyRange',IDBKeyRange)
  const db=await openStorage()
  const state=await db.change(create)
  const id=state.active
  return {db,id,profile:db.forProfile(id),client:profileSessions(db,id,()=>0),child:state.children[0]}
}

test('les 475 rattachements ont une compétence explicite et unique',()=>{
  const topics=grades.flatMap(interactiveCatalogue).filter(t=>t.status==='disponible')
  const keys=Object.values(skills).flatMap(([, ...ids])=>ids)
  expect(topics).toHaveLength(475)
  expect(new Set(keys)).toEqual(new Set(topics.map(t=>t.id)))
  expect(keys).toHaveLength(153)
  for (const topic of topics) expect(skillOf(topic.id)).not.toBe('other')
})

test('absence de données, réponse isolée, même exercice et séance unique ne concluent pas',()=>{
  expect(progress({rows:[]}).groups).toEqual([])
  expect(only(row(1,'+')).recent.state).toBe('insufficient')
  expect(only(row(2,'++++++')).recent.state).toBe('insufficient')
  const repeated=Array.from({length:12},(_,i)=>row(i+1,'+'))
  repeated.forEach(r=>r.answers[0].signature='unique')
  expect(only(...repeated).recent).toMatchObject({count:1,state:'insufficient'})
  expect(only(...repeated).correct).toBe(12)
})

test('les 32 répartitions sur deux séances sont comparées à une table de vérité indépendante',()=>{
  for (let mask=0;mask<32;mask++) {
    const bits=mask.toString(2).padStart(5,'0')
    const first=bits.slice(0,2),second=bits.slice(2)
    const marks=bits.replaceAll('1','+')
    const x=only(row(1,marks.slice(0,2)),row(2,marks.slice(2))).recent
    const count=bits.split('1').length-1
    const high=count>=4 && first.includes('1') && second.includes('1')
    const low=count<=2 && first.includes('0') && second.includes('0')
    expect(x.correct).toBe(count)
    expect(x.state).toBe(high?'consolidated':low?'support':'learning')
  }
})

test('une erreur isolée après cinq réussites, une nouvelle tentative et un doublon d’archive',()=>{
  const a=row(1,'++'), b=row(2,'+++'), c=row(3,'-')
  c.answers[0].signature=b.answers[0].signature
  const result=only(c,b,a,structuredClone(c))
  expect(result).toMatchObject({count:6,correct:5,recent:{count:5,correct:4,state:'consolidated'}})
})

test('séances longues successives, les repères prennent en compte plusieurs séances',()=>{
  expect(only(row(1,'+++++'),row(2,'+++++')).recent.state).toBe('consolidated')
})

test('évolution comparable sur deux fenêtres disjointes, sans dépendre de l’horloge',()=>{
  for (const [last,delta] of [['+++',2],['+--',0],['---',-1]]) {
    const rows=[row(1,'+-'),row(2,'+--'),row(3,'+-'),row(4,last)]
    rows[3].completedAt=1
    const a=only(...rows.reverse())
    expect(a.earlier.correct).toBe(2)
    expect(a.delta).toBe(delta)
  }
  expect(only(row(1,'+++'),row(2,'++++'),row(3,'+++')).delta).toBeNull()
})

test('aucun mélange de classe, notion, matière ou difficulté et filtres par mode',()=>{
  const rows=[row(1,'++'),row(2,'++',{mode:'learning'}),row(3,'+',{mode:'assessment'}),
    row(4,'+', {level:1}),row(5,'+',{grade:'CE1'}),row(6,'+',{notions:['soustraction']}),
    row(7,'-',{notions:['alphabet']})]
  const report=progress({rows})
  expect(report.groups).toHaveLength(5)
  expect(report.skills).toHaveLength(3)
  expect(report.stats).toMatchObject({count:9,correct:8})
  expect(report.byMode.assessment.count).toBe(1)
  expect(progress({rows},{subject:'francais'}).stats.correct).toBe(0)
  expect(progress({rows},{grade:'CP',skill:'calculate',level:0,notion:'addition'}).stats.count).toBe(5)
  expect(progress({rows},{mode:'learning'}).history).toHaveLength(1)
  expect(progress({rows},{level:2}).stats.count).toBe(0)
})

test('une séance mixte filtrée conserve sa note globale et seulement les observations choisies',()=>{
  const mixed=project(archive(1,'+-',{mode:'assessment',notions:['addition','graphie']}))
  const filtered=progress({rows:[mixed]},{notion:'graphie'})
  expect(filtered.stats.count).toBe(1)
  expect(filtered.history[0]).toMatchObject({matched:1,count:2,score:{outOf20:10}})
})

test('aides et étapes renseignées restent dans les totaux sans fausser le relevé autonome',()=>{
  const s=archive(1,'+++',{notions:['trajet']})
  s.responses[0].hints=2
  s.responses[1].steps=['but','1','+','','']
  s.responses[2].steps=['','','','','']
  const group=only(project(s))
  expect(group).toMatchObject({assisted:2,assistedCorrect:2,correct:3,recent:{count:1}})
  expect(JSON.stringify(group)).not.toContain('but')
})

test('archives incomplètes ou incompatibles écartées, sans inventer de score',()=>{
  const s=archive(1,'+')
  for (const patch of [{version:3},{mode:'game'},{level:5},{status:'question'},{status:'abandoned'},
    {sequence:0},{completedAt:NaN},{questions:[]},{score:{}},{responses:[null]},{responses:[]}]) {
    expect(project({...s,...patch})).toBeNull()
  }
  expect(projectArchive(s,'session-autre')).toBeNull()
})

test('archive ancienne non datée retrouvée après réouverture et corrigé figé',async()=>{
  const {db,id,profile}=await setup()
  const {sequence,completedAt,...s}=archive(2,'+-',{mode:'assessment'})
  await profile.commit('session-'+s.id,0,s)
  await profile.commit('session-invalide',0,'autre format')
  db.close()
  const restored=(await openStorage()).forProfile(id)
  const report=progress(await readProgress(restored))
  expect(report).toMatchObject({skipped:1,stats:{correct:1,count:2}})
  expect(report.groups[0].recent.count).toBe(0)
  expect(report.history[0].completedAt).toBeUndefined()
  const view=await readCorrections(restored,s.id)
  expect(view.score.outOf20).toBe(10)
  expect(view.corrections[0].expected).toBe(s.questions[0].answer)
  expect((await restored.read('session-'+s.id)).value).toEqual(s)
})

test('abandon, brouillon, fiche et jeu exclus, clôture concurrente comptée une seule fois',async()=>{
  const {db,id,profile,client}=await setup()
  await profile.commit('paper-v1',0,{total:100})
  const play=gameClient(profile,seeded(2))
  await play.finish(await play.start({grade:'CP',kind:'logic',level:0}))
  const second=profileSessions(await openStorage(),id)
  const paused=await client.answer(await client.start({...config,count:2}),'3')
  await client.saveDraft(paused,['9'],10)
  expect((await readProgress(profile)).rows).toEqual([])
  await second.abandon(await second.resume())
  expect((await readProgress(profile)).rows).toEqual([])
  const view=await client.start(config)
  const results=await Promise.allSettled([client.answer(view,'4'),second.answer(view,'4')])
  expect(results.filter(r=>r.status==='fulfilled')).toHaveLength(1)
  expect(progress(await readProgress(profile)).stats.count).toBe(1)
  expect(await client.resume()).toEqual(await profileSessions(db,id).resume())
})

test('changement de profil et de classe, suppression, refus des anciennes vues',async()=>{
  const {db,id,child,profile,client}=await setup()
  const done=await client.answer(await client.start(config),'3')
  const {active:second}=await db.change({...create,name:'Ours'})
  await expect(readProgress(profile)).rejects.toMatchObject(conflict)
  await expect(readCorrections(profile,done.id)).rejects.toMatchObject(conflict)
  expect((await readProgress(db.forProfile(second))).rows).toEqual([])
  await db.change({type:'select',id})
  const changed=await db.change({...child,type:'edit',grade:'CE2'})
  expect(progress(await readProgress(profile),{grade:'CP'}).stats.correct).toBe(1)
  await db.change({...changed.children[0],type:'delete'})
  await expect(readProgress(profile)).rejects.toMatchObject(conflict)
})

test('nouveau départ protégé et limité au profil, corrigés et séance en cours conservés',async()=>{
  const {db,child,profile,client}=await setup()
  const old=await client.answer(await client.start(config),'3')
  const active=await client.start(config)
  await db.change({type:'lock',lock:{id:'test-pin'}})
  const cmd={...child,type:'restartProgress'}
  await expect(db.change(cmd)).rejects.toMatchObject(conflict)
  await db.change({...cmd,protection:'test-pin'})
  await expect(db.change({...cmd,protection:'test-pin'})).rejects.toMatchObject(conflict)
  expect(progress(await readProgress(profile)).stats.count).toBe(0)
  expect((await readCorrections(profile,old.id)).score.earned).toBe(1)
  await client.answer(active,'8')
  const result=progress(await readProgress(profile))
  expect(result.stats.count).toBe(1)
  expect(result.history.map(r=>r.previous)).toEqual([false,true])
})

test('2 000 séances en ordre inverse, 20 000 réponses, totaux et modes exacts',()=>{
  const template=row(1,'+++--+++--')
  const rows=Array.from({length:2000},(_,i)=>({...template,id:'s-'+i,sequence:i+1,
    mode:i%2?'learning':'practice'})).reverse()
  const report=progress({rows})
  expect(report.history.length).toBe(2000)
  expect(report.stats).toMatchObject({count:20000,correct:12000})
  expect(report.byMode.learning).toMatchObject({count:10000,correct:6000})
})

test('une archive altérée ne bloque ni la lecture ni la réouverture des autres corrigés',async()=>{
  const {profile}=await setup()
  const mutations=[
    s=>s.questions[0].subject={toString:1},
    s=>s.questions[0].notion={toString:1},
    s=>s.questions[0].difficulty='Difficile',
    s=>s.responses[0].steps=['x'],
    s=>s.responses[0].answer='faux',
  ]
  for (const [i,mutate] of mutations.entries()) {
    const s=archive(i+1,'+')
    mutate(s)
    await profile.commit('session-'+s.id,0,s)
    await expect(readCorrections(profile,s.id)).rejects.toMatchObject({name:'VersionError'})
  }
  const good=archive(20,'+')
  await profile.commit('session-'+good.id,0,good)
  expect(progress(await readProgress(profile))).toMatchObject({stats:{correct:1},skipped:mutations.length})
  expect((await readCorrections(profile,good.id)).corrections).toHaveLength(1)
})

test('quatre séries de cinq sur les 1425 banques, aucun acquis sur banque trop courte',()=>{
  const small=[]
  for (const grade of grades) for (const t of interactiveCatalogue(grade).filter(t=>t.status==='disponible')) {
    for (let level=0;level<3;level++) {
      const rows=[]
      let session
      for (let i=1;i<=4;i++) {
        session=startSession(session,{...config,grade,notions:[t.id],level,count:5},'s'+i,seeded(i))
        for (let j=0;j<5;j++) session=transition(session,'answer',session.questions[j].answer,undefined,requiresListening(t.id))
        expect(project(session)).not.toBeNull()
        rows.push(project({...session,sequence:i,completedAt:i}))
      }
      const stats=only(...rows)
      expect(stats.correct).toBe(20)
      if (stats.recent.state!=='consolidated' || stats.delta!==0) small.push([grade,t.id,level])
    }
  }
  expect(small).toEqual([])
},30000)

test('ancien corrigé verrouillé pendant une évaluation même suspendue, rétabli après abandon',async()=>{
  const {profile,client}=await setup()
  const old=await client.answer(await client.start(config),'3')
  const active=await client.start({...config,mode:'assessment'})
  await client.saveDraft(active,['4'],10)
  await expect(readCorrections(profile,old.id)).rejects.toMatchObject({name:'AssessmentError'})
  expect(progress(await readProgress(profile)).stats.count).toBe(1)
  await client.abandon(await client.resume())
  expect((await readCorrections(profile,old.id)).score.earned).toBe(1)
})
