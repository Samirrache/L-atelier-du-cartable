import { test,expect } from 'vitest'
import { grades,applyChange } from '../../src/domain/family.js'
import { schoolPeriod } from '../../src/domain/periods.js'
import { interactiveCatalogue } from '../../src/content/activities.js'
import { bank,seeded } from '../../src/engine/sheet.js'
import { startSession,transition,modes } from '../../src/engine/session.js'
import { progress,projectArchive,observations } from '../../src/engine/progress.js'
import { recommend,plan,workshop } from '../../src/engine/adaptive.js'

const options={grade:'CP',subject:'maths',mode:'practice',now:Date.UTC(2027,0,20)}
const pool=(id,level)=>bank(interactiveCatalogue('CP').find(t=>t.id===id),level)
function archive(n,level=0,grade='CP',mode='practice',right=true,notion='addition') {
  let s=startSession(null,{mode,grade,level,count:4,notions:[notion]},'s'+n,seeded(n))
  while (s.status!=='completed') {
    s=transition(s,'answer',right?s.questions[s.index].answer:'88888')
    if (s.status==='feedback') s=transition(s,'next')
  }
  return {...s,sequence:n,completedAt:options.now}
}
const project=s=>projectArchive(s,'session-'+s.id)
const row=(...args)=>project(archive(...args))

test('CP · les dix égalités positives jusqu’à cinq, relues depuis la consigne',()=>{
  const results=new Set()
  for (const q of pool('complement',0)) {
    const [,a,b]=q.prompt.match(/^Complète : ([1-4]) \+ … = ([2-5])\.$/)
    expect(Number(a)+Number(q.answer)).toBe(Number(b))
    expect(Number(q.answer)).toBeGreaterThan(0)
    expect(q.explanation).toContain(b+' − '+a+' = '+q.answer+'.')
    results.add(a+'+'+q.answer)
  }
  expect(results.size).toBe(10)
})

test('CP · 36 cadrans, heure déduite des seules consignes, aucun doublon de tâche',()=>{
  const unique=new Set()
  for (let level=0;level<3;level++) {
    const targets=new Set(), positions=new Set()
    for (const q of pool('horloge',level)) {
      const pairs=[...q.prompt.matchAll(/(Jeu|Dessin|Danse) à (\d+) h\./g)]
      const request=q.prompt.match(/« (.+) »/)
      expect(pairs.length).toBe(level?level+1:0)
      const hours=level?pairs.map(m=>Number(m[2])):[Number(q.prompt.match(/(\d+) h 00/)[1])]
      const index=level?pairs.findIndex(m=>m[1]===request[1]):0
      expect(new Set(hours).size).toBe(level+1)
      expect(hours.every(h=>h>=1 && h<=12)).toBe(true)
      const h=hours[index]
      expect(q.answer).toBe(h+' h 00')
      expect(q.explanation).toContain('pointe le '+h+'.')
      expect(q.explanation).toContain('sur le 12')
      targets.add(h)
      positions.add(index)
      unique.add(JSON.stringify([hours.slice().sort(),h]))
    }
    expect(targets.size).toBe(12)
    expect(positions.size).toBe(level+1)
  }
  expect(unique.size).toBe(36)
})

test('les trois modes et les neuf classes alimentent les mêmes observations sans toucher aux notes',()=>{
  for (const grade of grades) {
    const notion=interactiveCatalogue(grade).find(t=>t.status==='disponible').id
    const sessions=modes.map((mode,i)=>archive(i+1,0,grade,mode,true,notion))
    const source={rows:sessions.map(project)}
    const report=progress(source)
    expect(report.stats).toMatchObject({count:12,correct:12})
    expect(report.history[0].score.outOf20).toBe(20)
    const result=recommend(source,{...options,grade})
    expect(result.picks[0].evidence.correct).toBe(report.groups[0].recent.correct)
    expect(plan(source,{...options,grade,mode:'assessment'},'CP').picks).toEqual([])
    expect(source.rows[2].score.outOf20).toBe(20)
  }
})

test('archives incohérentes, non datées ou en conflit · même exclusion des fenêtres dans les deux vues',()=>{
  const old=archive(1)
  old.questions[0].choices={}
  expect(project(old)).toBeNull()
  const legacy={...row(2),completedAt:undefined,sequence:undefined}
  const source={rows:[legacy,row(3),{...row(4),sequence:3},row(5)]}
  const report=progress(source)
  expect(report.stats.count).toBe(8)
  expect(report.skipped).toBe(2)
  expect(report.groups[0].recent.count).toBe(4)
  expect(recommend(source,options)).toMatchObject({skipped:2,picks:[{evidence:{distinct:4}},{}]})
})

test('un QCM archivé doit proposer le corrigé et le choix réellement soumis, sans doublons',()=>{
  const s=archive(1,0,'CP','assessment',true,'comparaison')
  expect(project(s)).not.toBeNull()
  const q=s.questions[0]
  for (const choices of [undefined,[],[...q.choices,,],[q.answer,q.answer],['a','b'],[q.answer,'']]) {
    q.choices=choices
    expect(project(s)).toBeNull()
  }
  q.choices=[q.answer,'a']
  s.responses[0]={answer:'b',correct:false,earned:0}
  s.score={earned:3,maximum:4,outOf20:15}
  expect(project(s)).toBeNull()
})

test('retour au palier initial · même fenêtre après filtrage, toutes les réponses restent accessibles',()=>{
  const rows=[row(1),row(2),row(3,1,'CP','assessment'),row(4)]
  const {groups,stats}=progress({rows})
  expect(stats.count).toBe(16)
  expect(groups[1].historical).toBe(true)
  expect(groups[0].recent.count).toBe(4)
  expect(progress({rows},{mode:'practice',level:0}).groups[0].recent).toEqual(groups[0].recent)
  expect(recommend({rows},options).picks[0].evidence.distinct).toBe(4)
})

test('rappel paramétrable · changer la fréquence ne modifie ni résultats ni difficulté',()=>{
  const data={rows:[row(1),row(2)]}
  const config={...options,now:options.now+86400000}
  const pick=recommend(data,config).picks[0]
  expect(recommend(data,config,{days:1,otherSessions:3}).picks[0]).toEqual({...pick,kind:'review',review:true})
  expect(()=>recommend(data,config,{days:0})).toThrow()
})

test('zones A B C, bornes en date locale, vacances, dérogation et sortie de calendrier',()=>{
  for (const [zone,feb,mar,apr,back] of [['A',13,1,10,26],['B',20,8,17,33],['C',6,-6,3,19]]) {
    const starts=[[2026,8,1],[2026,10,2],[2027,0,4],[2027,2,mar],[2027,3,back]]
    const ends=[[2026,9,17],[2026,11,19],[2027,1,feb],[2027,3,apr],[2027,6,3]]
    for (const [i,start] of starts.entries()) for (const [args,left,right] of [[start,null,i+1],[ends[i],i+1,null]]) {
      const date=new Date(...args)
      expect(schoolPeriod({zone},date)).toBe(right)
      expect(schoolPeriod({zone},new Date(date-1))).toBe(left)
    }
    expect(schoolPeriod({zone},new Date(2027,4,7))).toBeNull()
    expect(schoolPeriod({zone,period:3},new Date(2027,4,7))).toBe(3)
    expect(schoolPeriod({zone},new Date(2027,8,8))).toBeNull()
  }
  expect(schoolPeriod({},new Date(2026,8,3))).toBeNull()
})

test('calendrier borné au profil actif, protection et révision, changement de classe confirmé',()=>{
  const state={children:[],lock:{id:'pin'}}
  const base={name:'Lune',grade:'CP',avatar:'fox',protection:'pin'}
  applyChange(state,{...base,type:'create'})
  const command={type:'calendar',id:state.active,zone:'C',period:3,protection:'pin',revision:1}
  for (const patch of [{protection:null},{zone:'D'},{period:6},{period:1.5},{id:'autre'}]) {
    expect(()=>applyChange(state,{...command,...patch})).toThrow()
  }
  applyChange(state,command)
  expect(()=>applyChange(state,command)).toThrow()
  applyChange(state,{...base,id:state.active,type:'edit',grade:'CE1',revision:2})
  expect(state.children[0]).toMatchObject({grade:'CE1',previousGrade:'CP',zone:'C'})
  expect(state.children[0].period).toBeUndefined()
})

test('découverte de la pose en fin de CP uniquement, activité déjà choisie toujours disponible',()=>{
  for (const period of [1,2,3,4,5]) {
    const config={...options,period}
    expect(recommend({rows:[]},config).picks.some(p=>p.notion==='pose')).toBe(period>=4)
    expect(recommend({rows:[row(1)]},config).picks.some(p=>p.notion==='pose')).toBe(period>=4)
    const practiced=row(1,0,'CP','practice',true,'pose')
    expect(recommend({rows:[practiced]},config).picks[0].notion).toBe('pose')
  }
})

test('rentrée · ancien besoin et nouvelle découverte séparés, aucun report après un nouveau départ',()=>{
  const data={rows:[1,2].map(n=>row(n,1,'CP','practice',false))}
  const config={...options,grade:'CE1'}
  expect(plan(data,config,'CP').picks).toMatchObject([{grade:'CP',reason:'simplify'},{grade:'CE1',level:0,reason:'discover'}])
  expect(plan({...data,after:2},config,'CP').picks.map(p=>p.grade)).toEqual(['CE1'])
})

test('atelier modifiable · consolider et entretenir au même palier, sans imposer de durée',()=>{
  const rows=[row(1,0,'CP','practice',true,'soustraction'),row(2),row(3),row(4)]
  rows[0].completedAt-=22*86400000
  const {picks}=recommend({rows},options)
  for (const minutes of [5,10,15]) {
    const {items,count}=workshop(picks,minutes)
    expect(count).toBe(minutes*3/5)
    expect(items.every(i=>i.level===picks[0].level && i.grade==='CP')).toBe(true)
  }
  const mixed=recommend({rows:[rows[0],row(2,0,'CP','practice',false),row(3,0,'CP','practice',false)]},options)
  expect(workshop(mixed.picks,10).items.map(p=>p.kind)).toEqual(['focus','review','discover'])
  expect(workshop([],5)).toBeNull()
})

test('références des observations · adresse exacte du corrigé après filtrage et nouveau départ',()=>{
  const past=row(1)
  const s=archive(2)
  const refs=[...observations(progress({rows:[past,project(s)],after:1}))]
  expect(refs).toHaveLength(4)
  for (const ref of refs) {
    expect(ref.id).toBe(s.id)
    expect(s.questions[ref.index].signature).toBe(ref.signature)
    expect(ref.correct).toBe(s.responses[ref.index].correct)
    expect(ref).not.toHaveProperty('answer')
  }
  expect([...observations(progress({rows:[project(s)]},{mode:'assessment'}))]).toEqual([])
})
