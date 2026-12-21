import { test,expect,vi } from 'vitest'
import { IDBFactory,IDBKeyRange } from 'fake-indexeddb'
import { grades } from '../../src/domain/family.js'
import { interactiveCatalogue } from '../../src/content/activities.js'
import { skillOf } from '../../src/content/skills.js'
import { recommend } from '../../src/engine/adaptive.js'
import { startSession,transition } from '../../src/engine/session.js'
import { projectArchive } from '../../src/engine/progress.js'
import { seeded } from '../../src/engine/sheet.js'
import { openStorage } from '../../src/storage/database.js'
import { readProgress } from '../../src/storage/progress.js'
import { profileSessions } from '../../src/storage/sessions.js'

const day=86400000
const options={grade:'CP',subject:'maths',mode:'practice',now:100*day}
function row(sequence,marks,level=1,notion='addition',subject='maths') {
  return {sequence,completedAt:options.now,id:'s'+sequence,grade:'CP',mode:'practice',level,
    answers:[...marks].map((mark,index)=>({notion,subject,index,skill:skillOf(notion),
      signature:notion+'-'+sequence+'-'+index,correct:'1hg'.includes(mark),hints:mark==='h'?1:0,guided:mark==='g'}))}
}
const picks=(rows,patch={})=>recommend({rows},{...options,...patch}).picks
const first=(...rows)=>picks(rows)[0]

test('sans historique, découvertes de compétences variées pour toutes les classes et matières',()=>{
  for (const grade of grades) for (const subject of ['maths','francais','culture','all']) {
    const result=picks([],{grade,subject})
    expect(result.length).toBeGreaterThan(0)
    const pool=interactiveCatalogue(grade).filter(t=>t.status==='disponible' && (subject==='all'||subject===t.subject))
    expect(new Set(result.map(r=>r.skill)).size).toBe(Math.min(2,new Set(pool.map(t=>skillOf(t.id))).size))
    for (const pick of result) {
      expect(pick).toMatchObject({grade,level:0,reason:'discover'})
      expect(pool.some(t=>t.id===pick.notion && t.subject===pick.subject)).toBe(true)
    }
    if (subject==='all') expect(result[0].subject).not.toBe(result[1].subject)
  }
})

test('oracle indépendant, 384 cas de cinq exercices, tous les paliers et découpages en deux séances',()=>{
  for (let n=0;n<32;n++) for (let level=0;level<3;level++) for (let split=1;split<=4;split++) {
    const bits=n.toString(2).padStart(5,'0')
    const count=bits.replaceAll('0','').length
    const a=bits.slice(0,split),b=bits.slice(split)
    const up=count>=4 && a.includes('1') && b.includes('1')
    const down=count<=2 && a.includes('0') && b.includes('0')
    const expected=up?[1,2,2]:down?[0,0,1]:[0,1,2]
    const pick=first(row(1,a,level),row(2,b,level))
    expect(pick.level).toBe(expected[level])
    expect(pick.evidence.correct).toBe(count)
  }
})

test('une seule réponse, une longue séance ou une seule signature ne changent aucun palier',()=>{
  for (const marks of ['0','1','111111111','00000000']) {
    expect(first(row(1,marks)).level).toBe(1)
    const rows=Array.from({length:10},(_,i)=>row(i+1,marks))
    for (const r of rows) for (const a of r.answers) a.signature='unique'
    expect(first(...rows)).toMatchObject({level:1,reason:'variety',evidence:{distinct:1}})
  }
})

test('difficulté libre, retour au palier antérieur sans réactivation de vieux résultats',()=>{
  const rows=[row(1,'11'),row(2,'111')]
  expect(first(...rows).level).toBe(2)
  rows.push(row(3,'0',2))
  expect(first(...rows)).toMatchObject({level:2,evidence:{distinct:1}})
  rows.push(row(4,'1'))
  expect(first(...rows)).toMatchObject({level:1,evidence:{distinct:1}})
  rows.push(row(5,'1111'))
  expect(first(...rows).level).toBe(2)
})

test('après des obstacles répétés, une étape plus simple puis un retour possible',()=>{
  const rows=[row(1,'00',2),row(2,'001',2)]
  expect(first(...rows)).toMatchObject({level:1,reason:'simplify'})
  rows.push(row(3,'11',1))
  expect(first(...rows).level).toBe(1)
  rows.push(row(4,'111',1))
  expect(first(...rows)).toMatchObject({level:2,reason:'challenge'})
})

test('indices et étapes valorisés séparément, sans conclure ni réactiver une hausse ancienne',()=>{
  const aided=[row(1,'hh'),row(2,'ghg')]
  expect(first(...aided)).toMatchObject({level:1,reason:'assistedWin',evidence:{distinct:0,helped:3}})
  expect(first(row(1,'11'),row(2,'111'),row(3,'h'))).toMatchObject({level:1,reason:'assistedWin'})
  expect(first(row(1,'11'),row(2,'11h')).level).toBe(1)
  const miss=row(3,'000')
  miss.answers.forEach(a=>a.hints=3)
  expect(first(...aided,miss)).toMatchObject({level:1,reason:'assisted'})
})

test('évolution favorable et résultats irréguliers, maintien du niveau et justification',()=>{
  const rows=[row(1,'00'),row(2,'001'),row(3,'01'),row(4,'101')]
  expect(first(...rows)).toMatchObject({level:1,reason:'improving',evidence:{delta:2}})
  rows.push(row(5,'01'),row(6,'101'))
  expect(first(...rows)).toMatchObject({level:1,reason:'practice',evidence:{delta:0}})
})

test('21 jours sans activité, aucune pénalité et aucun effet du temps de réponse ou des options de lecture',()=>{
  const rows=[row(1,'11'),row(2,'111')]
  const pick=first(...rows)
  rows[1].duration=999999
  rows[1].accessible=true
  expect(picks(rows,{now:options.now+21*day-1})[0]).toEqual(pick)
  expect(picks(rows,{now:options.now+60*day})[0]).toEqual({...pick,review:true,kind:'review'})
  expect(picks(rows,{now:0})[0]).toEqual(pick)
})

test('obstacle ciblé, retour après trois autres séances et découverte sans doublon',()=>{
  const rows=[row(1,'11',1,'soustraction'),row(2,'11'),row(3,'00'),row(4,'000')]
  const result=picks(rows)
  expect(result.map(p=>p.kind)).toEqual(['focus','review','discover'])
  expect(result[0]).toMatchObject({notion:'addition',level:0})
  expect(result[1]).toMatchObject({notion:'soustraction',level:1,evidence:{gap:3}})
  expect(result[2].skill).not.toBe(result[1].skill)
  expect(picks(rows.slice(0,3)).some(p=>p.review)).toBe(false)
})

test('quatre signatures répétées dans chacune des anciennes banques courtes du CP ne déclenchent aucun changement par répétition',()=>{
  for (const [notion,level] of [['complement',0],['horloge',0],['horloge',1],['horloge',2]]) {
    const rows=[]
    let s
    for (let i=1;i<=6;i++) {
      s=startSession(null,{...options,notions:[notion],level,count:4},'demo'+i,seeded(1))
      while (s.status!=='completed') s=transition(s,'answer',s.questions[s.index].answer)
      rows.push(projectArchive({...s,sequence:i,completedAt:options.now},'session-'+s.id))
    }
    expect(first(...rows)).toMatchObject({level,notion,reason:'variety',evidence:{distinct:4}})
  }
})

test('seules les observations datées postérieures au départ et du périmètre choisi orientent la suite',()=>{
  const rows=[row(1,'11'),row(2,'111'),{...row(3,'111'),grade:'CM1'},
    {...row(4,'000'),sequence:undefined,completedAt:undefined},row(5,'000',2,'graphie','francais')]
  expect(first(...rows)).toMatchObject({reason:'challenge',level:2})
  expect(recommend({rows,after:2},options).picks).toEqual(picks([]))
  expect(picks(rows,{subject:'francais'})[0].notion).toBe('graphie')
  expect(picks(rows,{mode:'learning'})).toEqual(picks(rows))
  for (const mode of ['assessment','game','paper',undefined]) expect(picks(rows,{mode})).toEqual([])
})

test('2 000 séances, doublons, ordre inversé, déterminisme et sortie sans données brutes',()=>{
  const rows=Array.from({length:2000},(_,i)=>row(i+1,'1111101011'))
  const original=structuredClone(rows)
  const result=picks(rows)
  expect(result).toEqual(picks([...rows,...rows].reverse()))
  expect(rows).toEqual(original)
  expect(JSON.stringify(result)).not.toMatch(/signature|answers|s2000|completedAt|profileId/)
})

test('autorisation parentale atomique, conflit de révision, profil actif et exclusion en séance',async()=>{
  vi.stubGlobal('indexedDB',new IDBFactory())
  vi.stubGlobal('IDBKeyRange',IDBKeyRange)
  const db=await openStorage()
  const create={type:'create',name:'Lune',grade:'CP',avatar:'fox'}
  const {active:id}=await db.change(create)
  const profile=db.forProfile(id)
  const stale={name:'ConflictError'}
  const cmd={type:'personalization',id,enabled:false,revision:1}
  await db.change({type:'lock',lock:{id:'pin'}})
  await expect(db.change(cmd)).rejects.toMatchObject(stale)
  cmd.protection='pin'
  const replies=await Promise.allSettled([db.change(cmd),db.change(cmd)])
  expect(replies.filter(r=>r.status==='fulfilled')).toHaveLength(1)
  for (const rev of [1,2]) await expect(readProgress(profile,rev)).rejects.toMatchObject(stale)
  expect((await readProgress(profile)).rows).toEqual([])
  await db.change({...cmd,enabled:true,revision:2})
  await expect(readProgress(profile,1)).rejects.toMatchObject(stale)
  const client=profileSessions(db,id)
  const active=await client.start({...options,mode:'assessment',notions:['addition'],level:0,count:2})
  await expect(readProgress(profile,3)).rejects.toMatchObject(stale)
  await client.abandon(active)
  expect((await readProgress(profile,3)).rows).toEqual([])
  await db.change({...create,name:'Plume',protection:'pin'})
  await expect(readProgress(profile,3)).rejects.toMatchObject(stale)
  await expect(db.change({...cmd,revision:3})).rejects.toMatchObject(stale)
  db.close()
})

test('séquences en conflit écartées sans chronologie inventée et sans perte du reste du cahier',()=>{
  const valid=[row(1,'11'),row(2,'111')]
  const damaged=[row(3,'0'),{...row(3,'0',2),id:'copie'}]
  for (const rows of [[...valid,...damaged],[...damaged,...valid].reverse()]) {
    expect(recommend({rows},options)).toEqual({picks:picks(valid),skipped:2})
  }
})
