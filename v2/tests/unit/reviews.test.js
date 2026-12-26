import { test,expect } from 'vitest'
import { grades } from '../../src/domain/family.js'
import { recommend,plan,workshop } from '../../src/engine/adaptive.js'
import { notebook } from '../../src/engine/notebook.js'
import { day,intervals } from '../../src/engine/reviews.js'

const now=Date.UTC(2027,2,25,14)
const settings={grade:'CP',subject:'maths',mode:'practice',now}
function row(sequence,marks,notion='addition',patch={}) {
  return {...settings,level:1,id:'s'+sequence,sequence,completedAt:now,
    answers:[...marks].map((m,index)=>({index,subject:'maths',notion,skill:'calculate',
      signature:notion+'-'+sequence+'-'+index,correct:m!=='0',hints:m==='h'?1:0,guided:m==='g'})),...patch}
}
const ideas=(rows,options={},extra={})=>recommend({rows,...extra},{...settings,...options}).picks
const addition=(rows,time=now)=>ideas(rows,{now:time}).find(p=>p.notion==='addition')
const obstacles=[row(1,'0'),row(2,'0')]
const mastered=[...obstacles,row(3,'11'),row(4,'111')]

test('neuf classes, découverte facultative, aucune suggestion en évaluation',()=>{
  for (const grade of grades) {
    const picks=ideas([],{grade,subject:'all'})
    expect(picks.length).toBe(2)
    expect(picks.every(p=>p.grade===grade && p.kind==='discover' && !p.level)).toBe(true)
    expect(ideas(obstacles,{grade,mode:'assessment'})).toEqual([])
  }
})

test('oracle des intervalles, chaque borne temporelle et chaque nombre de séances',()=>{
  for (const [rows,phase,n] of [[obstacles,'close',1],[[row(1,'h')],'building',2],
    [[...obstacles,row(3,'11')],'building',2],[mastered,'maintenance',3]]) {
    for (let gap=0;gap<=3;gap++) for (const elapsed of [-1,0,7*day-1,7*day,14*day-1,14*day,21*day-1,21*day,800*day]) {
      const source=rows.concat(Array.from({length:gap},(_,i)=>row(10+i,'1','soustraction')))
      const expected=gap>=n || elapsed>=n*7*86400000
      const pick=addition(source,now+elapsed)
      expect(pick?.review ?? false).toBe(expected)
      if (pick) expect(pick.evidence.phase).toBe(phase)
    }
  }
})

test('après retrait, une nouvelle erreur revient sans rouvrir les anciennes ni effacer la note',()=>{
  const rows=[...mastered,row(5,'0')]
  rows[4].answers[0].signature=rows[0].answers[0].signature
  expect(notebook({rows}).items.map(e=>e.resolved)).toEqual([false,true,true])
  expect(addition(rows)).toMatchObject({evidence:{phase:'close',returning:true,repeated:false}})
  expect(addition(rows,now+7*day).review).toBe(true)
  expect(addition(rows).level).toBeGreaterThanOrEqual(1)
})

test('une réponse mémorisée, les aides et les essais du carnet ne suffisent pas',()=>{
  const copies=[row(3,'111'),row(4,'11')]
  for (const r of copies) for (const a of r.answers) a.signature='unique'
  const rows=[...obstacles,...copies,row(5,'hgg')]
  const attempt={version:1,origin:'s1',index:0,kind:'same',sequence:6,completedAt:now,correct:true,helped:false}
  expect(ideas(rows,{}, {attempts:[attempt]})).toEqual(ideas(rows))
  expect(addition(rows)).toMatchObject({reason:'assistedWin',level:1,evidence:{phase:'close'}})
})

test('changement de palier, retour, transition de classe et nouveau départ sans héritage de difficultés',()=>{
  const rows=[...obstacles,row(3,'1','addition',{level:2}),row(4,'1')]
  expect(addition(rows).evidence).toMatchObject({phase:'maintenance',repeated:false,distinct:1})
  expect(ideas(rows,{}, {after:4})).toEqual(ideas([]))
  const previous=[row(1,'000'),row(2,'00')]
  const picks=plan({rows:previous},{...settings,grade:'CE1'},'CP').picks
  expect(picks.map(p=>p.grade)).toEqual(['CP','CE1'])
  expect(workshop(picks,5).items).toHaveLength(1)
})

test('horloge incohérente, date inconnue, changement d’heure et longues vacances',()=>{
  const stale=row(2,'1','addition',{completedAt:now-365*day})
  const future=row(2,'1','addition',{completedAt:now+day})
  for (const time of [NaN,Infinity,now-1,now]) expect(addition([future],time).review).toBe(false)
  expect(addition([row(1,'1'),stale]).review).toBe(false)
  expect(ideas([{...stale,sequence:undefined,completedAt:undefined}])).toEqual(ideas([]))
  for (const t of [Date.parse('2027-03-27T18:00:00+01:00'),Date.parse('2027-10-30T18:00:00+02:00')]) {
    const rows=[row(1,'1','addition',{completedAt:t})]
    expect(addition(rows,t+21*day-3600000).review).toBe(false)
    expect(addition(rows,t+21*day).review).toBe(true)
    expect(addition(rows,t+300*day).level).toBe(1)
  }
})

test('plusieurs retours en même temps, trois cartes maximum et une ouverture vers une autre compétence',()=>{
  const rows=['addition','soustraction','complement','pose','droite'].map((n,i)=>row(i+1,'1',n))
  const picks=ideas(rows,{now:now+365*day})
  expect(picks.map(p=>p.kind)).toEqual(['review','review','discover'])
  expect(new Set(picks.map(p=>p.notion)).size).toBe(3)
  expect(ideas([...rows,...rows].reverse(),{now:now+365*day})).toEqual(picks)
  expect(intervals.maintenance).toEqual({days:21,otherSessions:3})
})

test('une erreur pendant la première consolidation ne constitue pas un retour ultérieur',()=>{
  const rows=[row(1,'0'),row(2,'11'),row(3,'110')]
  expect(notebook({rows}).items.map(e=>e.resolvedAt)).toEqual([undefined,3])
  expect(addition(rows).evidence.returning).toBe(false)
  const later=[row(1,'0'),row(2,'11'),row(3,'111'),row(4,'0')]
  expect(addition(later)).toMatchObject({reason:'revisit',level:1,evidence:{phase:'close',returning:true}})
})

test('transition avec deux obstacles distincts, sans exiger cinq observations ni diminuer le palier',()=>{
  const picks=plan({rows:obstacles},{...settings,grade:'CE1'},'CP').picks
  expect(picks).toMatchObject([{grade:'CP',level:1,evidence:{repeated:true}},{grade:'CE1',level:0}])
})

test('un ancien horodatage futur ne bloque pas les rappels ultérieurs cohérents',()=>{
  const rows=[row(1,'1','soustraction',{completedAt:now+300*day}),row(2,'1')]
  expect(addition(rows,now+21*day).review).toBe(true)
})

test('deux archives rangées dans une matière incohérente ne créent aucune récurrence en multi-matières',()=>{
  const invalid=structuredClone(obstacles)
  for (const r of invalid) r.answers[0].subject='culture'
  const pick=ideas([...invalid,row(3,'1')],{subject:'all'}).find(p=>p.notion==='addition')
  expect(pick.evidence).toMatchObject({phase:'maintenance',repeated:false,returning:false})
})
