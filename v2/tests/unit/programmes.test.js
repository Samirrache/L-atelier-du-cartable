import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { asCsv } from '../../scripts/catalogue.mjs'
import { grades } from '../../src/domain/family.js'
import { catalogue } from '../../src/content/catalogue.js'
import { documents } from '../../src/content/references.js'
import { bank } from '../../src/engine/sheet.js'

const rows = grades.flatMap(catalogue)
const active = rows.filter(t=>t.status==='disponible')
const levels = [0,1,2]
const pool = (grade,id,level) => bank(active.find(t=>t.grade===grade && t.id===id),level)
const all = (grade,id) => levels.flatMap(l=>pool(grade,id,l))

test('370 contrôles documentaires, 20 pistes distinctes et catalogue publié reproductible',()=>{
  expect(new Set(active.map(t=>t.grade+'-'+t.id)).size).toBe(370)
  expect(grades.map(g=>active.filter(t=>t.grade===g).length)).toEqual([65,77,77,34,34,34,13,18,18])
  expect(rows.filter(t=>!t.document && !t.pages && t.status!=='disponible')).toHaveLength(20)
  expect(active.filter(t=>t.position==='Acquisition')).toHaveLength(287)
  expect(active.filter(t=>t.scope==='Révision')).toHaveLength(33)
  expect(active.filter(t=>t.verification.includes('année à confirmer'))).toHaveLength(32)
  expect(active.filter(t=>t.document==='calendar')).toHaveLength(12)
  for(const t of active) {
    expect(documents[t.document]).toBeTruthy()
    expect(t.objective.length).toBeGreaterThan(15)
    expect(t.progression.length).toBeGreaterThan(20)
    expect(t.review).toBe('Relecture enseignante requise')
    if(t.subject==='culture'){
      expect(t.position).toBe('Culture générale')
      expect(t.document).toBe(['5e','4e','3e'].includes(t.grade)?'old':'calendar')
    } else {
      expect(t.document).not.toBe('calendar')
      if(['4e','3e'].includes(t.grade)) expect(['old','m3']).toContain(t.document)
    }
  }
  expect(asCsv()).toBe(readFileSync('../docs/lot-4/catalogue-2026-2027.csv','utf8'))
})

test('les trois paliers sont disjoints et une signature garde sa réponse entre les classes',()=>{
  const answers=new Map()
  for (const t of active) {
    const questions=levels.flatMap(level=>bank(t,level))
    const local=new Set()
    for(const q of questions) {
      if(answers.has(q.signature)) expect(q.answer).toBe(answers.get(q.signature))
      answers.set(q.signature,q.answer)
      local.add(q.signature)
    }
    expect(local.size,t.grade+' '+t.id).toBe(questions.length)
  }
})

test('cycle 2, limites de numération, décompositions, compléments et doubles usuels',()=>{
  for (const [grade,limit] of [['CP',100],['CE1',1000],['CE2',10000]]) {
    for(const id of ['addition','soustraction']){
      const totals=all(grade,id).map(({data:d})=>d.n??d.a+d.b)
      expect(Math.max(...totals)).toBeLessThanOrEqual(limit)
      expect(Math.max(...totals)).toBeGreaterThan(0.9*limit)
    }
    if(grade==='CP') continue
    for(const {data:{number},answer} of all(grade,'decomposition')){
      expect(number).toBeLessThan(limit)
      const parts=answer.split(' + ').reverse().map(Number)
      expect(parts.every((v,i)=>v===Math.floor(number/10**i)%10*10**i)).toBe(true)
    }
    const extra = grade==='CE1' ? [20,25,30,35,40,45,50,100,150,200,250,300,500] :
      [25,30,35,40,45,50,60,75,100,150,200,250,300,400,500,600]
    const values=Array.from({length:grade==='CE1'?15:20},(_,i)=>i+1).concat(extra)
    for(const half of [true,false]){
      expect(all(grade,'double').filter(q=>q.data.half===half).map(q=>q.data.value)).toEqual(values)
    }
  }
  expect(pool('CP','complement',2).every(q=>q.data.start>10)).toBe(true)
  expect(all('CP','suite').every(q=>[1,2,10].includes(q.data.step) && +q.answer<=100)).toBe(true)
  expect(all('CE1','produit').every(q=>!q.explanation.includes('÷'))).toBe(true)
})

test('cycle 3, bornes des calculs et méthodes autorisées au cours moyen',()=>{
  for(const grade of ['CM1','CM2']){
    expect(all(grade,'produit').every(({data:d})=>d.p>=10 && d.p<100 && d.q<10)).toBe(true)
    expect(all(grade,'division').every(q=>q.data.divisor<10)).toBe(true)
    expect(all(grade,'proportion').every(q=>q.data.target%q.data.quantity===0 && !q.explanation.includes('÷'))).toBe(true)
    expect(all(grade,'duree').every(q=>q.answer.endsWith('min'))).toBe(true)
    expect(all(grade,'decimaux').every(q=>q.data.scale<=(grade==='CM1'?100:1000))).toBe(true)
  }
  expect(all('CM1','fraction').every(q=>q.data.num===1 && q.data.d<=20)).toBe(true)
  expect(all('CM2','fraction').some(q=>q.data.num>1)).toBe(true)
  expect(all('CM1','echelle').every(q=>q.data.power===10 || q.data.value%10===0)).toBe(true)
  expect(all('CM1','rectangle').every(q=>!q.data.area || q.prompt.includes('carreaux'))).toBe(true)
  expect(pool('6e','division',2).every(q=>q.data.divisor>=10 && q.data.divisor<100)).toBe(true)
  expect(pool('6e','duree',2).every(q=>q.answer.endsWith(' h'))).toBe(true)
  expect(all('6e','priorites').every(q=>q.prompt.includes('('))).toBe(true)
})

test('cycle 4, priorités et relatifs en 5e, puissances justifiées à partir de la 4e',()=>{
  expect(pool('5e','priorites',0).every(q=>!q.prompt.includes('('))).toBe(true)
  expect(all('5e','relatifs').every(q=>!q.data.multiply)).toBe(true)
  expect(all('4e','relatifs').some(q=>q.data.multiply)).toBe(true)
  expect(all('4e','puissances').every(q=>/facteurs|lui-même/.test(q.explanation))).toBe(true)
  expect(all('5e','sciences').every(q=>!/volumique|formule chimique/.test(q.answer+q.prompt))).toBe(true)
  expect(all('5e','reperes').every(q=>!/1789|Guerre mondiale|Berlin/.test(q.answer+q.prompt))).toBe(true)
  expect(all('4e','sciences').some(q=>q.answer==='La masse volumique')).toBe(true)
})

test('français, accords réguliers, groupes verbaux, variantes et passé simple',()=>{
  for(const l of levels){
    expect(pool('CE1','accord',l).every(q=>q.answer===q.data.adjective+['s','e','es'][l])).toBe(true)
    expect(pool('CE2','conjugaison',l).some(q=>q.data.verb==='finir')).toBe(false)
    expect(pool('CM1','conjugaison',l).some(q=>q.data.verb==='finir')).toBe(true)
  }
  const can=pool('CE2','conjugaison',0).find(q=>q.data.verb==='pouvoir' && q.data.subject==='je')
  expect(can.answer).toBe('peux')
  expect(can.explanation).toContain('Je puis')
  expect(pool('CM2','conjugaison',2).filter(q=>q.data.verb==='vouloir').map(q=>q.answer))
    .toEqual(['voulus','voulus','voulut','voulûmes','voulûtes','voulurent'])
  expect(pool('6e','conjugaison',1).every(q=>q.data.tense==='conditionnel')).toBe(true)
})

test('les anciennes signatures de graphie et de priorité conservent leur sens',()=>{
  const fish=pool('CP','graphie',1).find(q=>q.data.masked==='p…sson')
  expect(fish.data.options).toEqual(['eu','oi'])
  expect(fish.signature).toBe(JSON.stringify(['graphie','Complète « p…sson » avec « ai » ou « oi ».']))
  for(const l of levels){
    expect(pool('6e','priorites',l).map(q=>q.signature)).toEqual(pool('5e','priorites',l).map(q=>q.signature))
  }
})

test('les 450 formes verbales suivent les radicaux, désinences et exceptions attendus',()=>{
  // Présent, radical de l’imparfait, radical du futur et base du passé simple.
  // Les formes sont reconstruites sans importer le dictionnaire du générateur.
  const patterns = {
    chanter:['chante chantes chante chantons chantez chantent','chant','chanter','chant','a'],
    jouer:['joue joues joue jouons jouez jouent','jou','jouer','jou','a'],
    manger:['mange manges mange mangeons mangez mangent','mang','manger','mang','a'],
    lancer:['lance lances lance lançons lancez lancent','lanc','lancer','lanc','a'],
    finir:['finis finis finit finissons finissez finissent','finiss','finir','fin','i'],
    être:['suis es est sommes êtes sont','ét','ser','f','u'],
    avoir:['ai as a avons avez ont','av','aur','e','u'],
    aller:['vais vas va allons allez vont','all','ir','all','a'],
    faire:['fais fais fait faisons faites font','fais','fer','f','i'],
    dire:['dis dis dit disons dites disent','dis','dir','d','i'],
    prendre:['prends prends prend prenons prenez prennent','pren','prendr','pr','i'],
    venir:['viens viens vient venons venez viennent','ven','viendr','v','in'],
    voir:['vois vois voit voyons voyez voient','voy','verr','v','i'],
    pouvoir:['peux peux peut pouvons pouvez peuvent','pouv','pourr','p','u'],
    vouloir:['veux veux veut voulons voulez veulent','voul','voudr','voul','u'],
  }
  const suffix = {a:'ai as a âmes âtes èrent',i:'is is it îmes îtes irent',
    u:'us us ut ûmes ûtes urent',in:'ins ins int înmes întes inrent'}
  const join = (stem,endings)=>endings.split(' ').map(end=>{
    const root=/^[aâ]/.test(end) ? stem.replace(/c$/,'ç').replace(/g$/,'ge') : stem
    return root+end
  })
  const imperfect='ais ais ait ions iez aient'
  const forms=all('CM1','conjugaison').concat(all('6e','conjugaison').filter(q=>q.data.tense!=='imparfait'))
  expect(forms).toHaveLength(450)
  for(const [verb,[present,imp,future,past,group]] of Object.entries(patterns)){
    const expected={present:present.split(' '),imparfait:join(imp,imperfect),
      futur:join(future,'ai as a ons ez ont'),conditionnel:join(future,imperfect),
      passe_simple:join(past,suffix[group])}
    for(const [tense,values] of Object.entries(expected)){
      expect(forms.filter(q=>q.data.verb===verb && q.data.tense===tense).map(q=>q.answer),verb+' '+tense).toEqual(values)
    }
  }
})
