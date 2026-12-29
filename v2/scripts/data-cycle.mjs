// Depuis v2 : node scripts/data-cycle.mjs [--check | --oracle]
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync,writeFileSync } from 'node:fs'
import { dataClasses,dataModels,dataTopic } from '../src/content/data-cycle.js'
import { dataWorkshops } from '../src/content/data-workshops.js'
import { catalogue } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { lessonFor,library } from '../src/content/lessons.js'
import { hintsFor } from '../src/content/hints.js'
import { skillOf } from '../src/content/skills.js'
import { grades } from '../src/domain/family.js'
import { illustrate } from '../src/engine/activities.js'
import { isCorrect } from '../src/engine/answers.js'
import { drawing } from '../src/engine/figures.js'
import { available } from '../src/engine/homework.js'
import { replayable } from '../src/engine/replay.js'
import { bank } from '../src/engine/sheet.js'

const dir='../docs/lot-13c3/',oracle=process.argv.includes('--oracle'),check=process.argv.includes('--check')
const [cols,...source]=readFileSync('../docs/lot-13c0/Objectifs-cycle3.csv','utf8').trim().split(/\r?\n/).map(line=>
  line.slice(1,-1).split('";"').map(cell=>cell.replaceAll('""','"')))
const matrix=source.map(cells=>Object.fromEntries(cols.map((key,i)=>[key,cells[i]])))
const rows=matrix.filter(row=>row['Lot proposé']==='13C.3')
assert.equal(matrix.length,666)
assert.equal(rows.length,38)
const byId=new Map(rows.map(row=>[row['ID ligne'],row]))
assert.equal(byId.size,38)

const hash=createHash('sha256')
let legacyEntries=0,legacyBanks=0
for(const grade of grades)for(const topic of interactiveCatalogue(grade).filter(t=>t.status==='disponible'&&!t.dataIds && !t.languageIds && !t.readingIds && !t.numberIds4 && !t.measureIds4 && !t.dataIds4 && !t.languageIds4 && !t.readingIds4)){
  hash.update(JSON.stringify([topic,lessonFor(topic)]))
  for(const level of [0,1,2]){
    const questions=bank(topic,level)
    hash.update(JSON.stringify(questions))
    legacyEntries+=questions.length
    legacyBanks++
  }
}
const baseline=hash.digest('hex')
assert.equal(baseline,'ebdfd12400467fad0b963104fee654bda81b2369b217aa04ceeabc51d6b5c6d1')
assert.equal(legacyEntries,62699)
assert.equal(legacyBanks,1233)

const cross={
  'CM1-M3-28.04':['solidescycle3','route','CM1-M3-21.29','Le parcours sur grille prépare le codage. Le trajet sur plan élargi ou avec robot se vérifie en atelier.'],
  'CM1-M3-28.07':['suitesetegalites','sequence','CM1-M3-09.18 / CM1-M3-09.19','La banque fait poursuivre des suites. La recherche d’un terme éloigné est complétée en atelier.'],
  'CM1-M3-28.09':['suitesetegalites','program','CM1-M3-09.17','Le programme de calcul est exécuté étape par étape.'],
  'CM1-M3-28.17':['geometriecycle3','instruments','CM1-M3-20.48 / CM1-M3-20.50','Choisir l’instrument prépare la construction réelle, vérifiée en atelier.'],
  'CM2-M3-28.23':['solidescycle3','route','CM2-M3-22.30','Le parcours sur grille prépare les trajets codés sur plan et l’exécution éventuelle avec un robot.'],
  'CM2-M3-28.26':['suitesetegalites','sequence','CM2-M3-13.10 / CM2-M3-13.12','La banque donne un terme éloigné de motif. Un tableur local peut prolonger l’atelier.'],
  'CM2-M3-28.49':['suitesetegalites','program','CM2-M3-13.09','La banque fait exécuter des programmes de deux ou trois instructions.'],
  'CM2-M3-28.57':['geometriecycle3','instruments','CM2-M3-22.04 / CM2-M3-22.05','Le choix d’instruments est préparé en séance. La rédaction et le tracé sont observés en atelier.'],
}
const directCross=new Set(['CM1-M3-28.09','CM2-M3-28.49'])
for(const [id,[key,model,origin]] of Object.entries(cross)){
  const row=byId.get(id)
  const topic=catalogue(row.Classe).find(t=>t.id===key)
  const declared=topic.numberIds??topic.measureIds
  for(const ref of origin.split(' / ')){
    const base=matrix.find(r=>r['ID ligne']===ref)
    assert(declared.includes(base['ID source'])&&base.Classe===row.Classe&&['13C.1','13C.2'].includes(base['Lot proposé']),ref)
  }
  assert([0,1,2].some(level=>bank(topic,level).some(q=>q.data.model===model)),id)
}

const inventory=[['Classe','Clé','Notion','Facile','Intermédiaire','Difficile','Signatures distinctes','Modèles','Pages']]
const linked=new Map(),workshops=new Map(),cache=new Map(),signatures=new Map(),models=new Set(),examples=new Map()
let entries=0,figures=0
for(const grade of dataClasses){
  const lessons=new Set(library(grade).map(t=>t.id)),homework=new Set(available(grade).map(t=>t.id))
  const live=new Set(interactiveCatalogue(grade).map(t=>t.id))
  for(const workshop of dataWorkshops(grade))for(const ref of workshop.refs){
    const id=grade+'-M3-'+ref
    assert(byId.has(id),id)
    const list=workshops.get(id)??[]
    list.push(workshop.title)
    workshops.set(id,list)
  }
  for(const t of catalogue(grade).filter(x=>x.dataIds)){
    assert(lessons.has(t.id)&&homework.has(t.id)&&live.has(t.id)&&skillOf(t.id)!=='other',t.id)
    assert.equal(t.effectiveFrom,grade==='CM2'?2026:2025)
    const counts=[],present=new Set(),local=new Set()
    for(const level of [0,1,2]){
      const questions=bank(t,level)
      counts.push(questions.length)
      for(const q of questions){
        entries++
        const model=q.data.model
        present.add(model);models.add(model)
        assert(!local.has(q.signature),q.signature)
        local.add(q.signature)
        if(signatures.has(q.signature)) assert.equal(signatures.get(q.signature),q.answer,q.prompt)
        signatures.set(q.signature,q.answer)
        assert(isCorrect(q,q.answer)&&!isCorrect(q,q.answer+' !'),q.prompt)
        const visual=illustrate(q,()=>0)
        assert(replayable({...q,visual},level,cache),q.prompt)
        const image=visual?drawing(visual.figure):undefined
        if(visual){
          figures++
          assert(image?.alt&&image.items.length,q.prompt)
          for(const item of image.items) for(const [coordinates,max] of [[[item.x,item.x2],300],[[item.y,item.y2],134]]){
            assert(coordinates.every(v=>v===undefined||v>=0&&v<=max),q.prompt)
          }
        }
        for(const mode of ['learning','practice','assessment']){
          assert.equal(new Set(hintsFor({mode,question:q})).size,mode==='assessment'?0:3,q.prompt)
        }
        const sample=grade+'/'+model
        if(level===1&&!examples.has(sample)) examples.set(sample,q)
        if(oracle) console.log(JSON.stringify({grade,level,model,input:q.data.input,answer:q.answer,prompt:q.prompt,figure:q.data.figure,image}))
      }
    }
    const declared=new Set()
    for(const [model,refs] of dataModels(dataTopic(t.id),grade)){
      assert(present.has(model),grade+'/'+model)
      for(const ref of refs){
        const id=grade+'-M3-'+ref.replace('*',''),row=byId.get(id)
        assert(row?.Annexe==='M3'&&t.pages.includes(Number(row['Page PDF'])),id)
        declared.add(row['ID source'])
        const list=linked.get(id)??[]
        list.push({key:t.id,model,partial:ref.endsWith('*')})
        linked.set(id,list)
      }
    }
    assert.deepEqual(declared,new Set(t.dataIds))
    inventory.push([grade,t.id,t.label,...counts,local.size,[...present].join(' / '),t.pages.join(', ')])
  }
}

const coverage=[['ID ligne','Classe','Domaine','Rubrique','Nature','Objectif','Rentrée','Page','Source officielle',
  'Couverture effective','Notions','Modèles','Objectifs déjà rattachés','Ateliers','Vérification ou limite','Visa']]
const totals=new Map()
for(const row of rows){
  const id=row['ID ligne'],support=cross[id],tasks=linked.get(id)??[],adult=workshops.get(id)??[]
  assert(Boolean(support)!==Boolean(tasks.length),id)
  const partial=support?!directCross.has(id):tasks.every(t=>t.partial)
  const status=tasks.length||support?(partial?'Partiel':'Direct'):'Non outillé'
  const note=support?support[3]:partial?'La banque entraîne la lecture, le choix ou la saisie guidée. L’enquête, la mesure ou la construction complète se vérifie en atelier.':
    'Une tâche fermée vérifie la lecture, le raisonnement ou l’exécution sur ce support.'
  if(partial) assert(adult.length,id)
  coverage.push([id,row.Classe,row.Domaine,row.Rubrique,row.Nature,row['Objectif ou connaissance'],row['Rentrée applicable'],row['Page PDF'],row.Source,
    status,support?.[0]??[...new Set(tasks.map(t=>t.key))].join(' / '),support?.[1]??tasks.map(t=>t.model).join(' / '),
    support?.[2]??'',adult.join(' / '),note,'À relire'])
  const key=row.Classe+'/'+row.Domaine
  const summary=totals.get(key)??[row.Classe,row.Domaine,0,0,0,0,0]
  summary[2]++
  summary[3+['Direct','Partiel','Non outillé'].indexOf(status)]++
  summary[6]+=Number(Boolean(support))
  totals.set(key,summary)
}

function write(name,contents){
  if(check) assert.equal(readFileSync(dir+name,'utf8'),contents,name)
  else writeFileSync(dir+name,contents)
}
function csv(name,table){
  const quote=s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  write(name,'\uFEFF'+table.map(row=>row.map(quote).join(';')).join('\n')+'\n')
}
const workshopDoc=['# Ateliers · 13C.3','Ouvrir Mes leçons, puis choisir la classe et les mathématiques. Les relevés réels restent sur papier.',
  ...dataClasses.flatMap(grade=>dataWorkshops(grade).flatMap(task=>[
    '## '+grade+' · '+task.title,task.model.join('\n\n'),
    'Critères à observer\n\n'+task.review.map(s=>'- '+s).join('\n'),
  ]))].join('\n\n')+'\n'
const exampleDoc=['# Fiches et corrigés · 13C.3',
  ...[['CM1',['chart','likelihood']],['CM2',['pie','twice']],['6e',['filter','frequency','path']]].flatMap(([grade,keys])=>{
    const qs=keys.map(key=>examples.get(grade+'/'+key))
    assert(qs.every(Boolean),grade)
    return ['## '+grade+' · Fiche',qs.map((q,i)=>(i+1)+'. '+q.prompt+(q.data.figure?' '+drawing(q.data.figure).alt:'')).join('\n'),
      '## '+grade+' · Corrigé',qs.map((q,i)=>(i+1)+'. **'+q.answer+'**. '+q.explanation).join('\n')]
  })].join('\n\n')+'\n'
if(!oracle){
  csv('Objectifs-13C3.csv',coverage)
  csv('Bilan-13C3.csv',[['Classe','Domaine','Total','Directs','Partiels','Non outillés','Dont rattachements croisés'],...totals.values()])
  csv('Banques-13C3.csv',inventory)
  write('Ateliers.md',workshopDoc)
  write('Exemples.md',exampleDoc)
  console.log({legacyEntries,legacyBanks,baseline,entries,figures,models:models.size,banks:(inventory.length-1)*3,
    signatures:signatures.size,bilan:[...totals.values()]})
}
