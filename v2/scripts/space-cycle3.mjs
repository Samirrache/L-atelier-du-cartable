// Depuis v2 : node scripts/space-cycle3.mjs [--check | --oracle]
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { catalogue } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { lessonFor, library } from '../src/content/lessons.js'
import { spaceClasses, spaceModels, spaceTopic3 } from '../src/content/space3.js'
import { spaceWorkshops3 } from '../src/content/space-workshops.js'
import { hintsFor } from '../src/content/hints.js'
import { skillOf } from '../src/content/skills.js'
import { grades } from '../src/domain/family.js'
import { illustrate } from '../src/engine/activities.js'
import { isCorrect } from '../src/engine/answers.js'
import { drawing } from '../src/engine/figures.js'
import { available } from '../src/engine/homework.js'
import { replayable } from '../src/engine/replay.js'
import { bank } from '../src/engine/sheet.js'

const dir='../docs/lot-13c2/', check=process.argv.includes('--check'), oracle=process.argv.includes('--oracle')
const [columns,...records]=readFileSync('../docs/lot-13c0/Objectifs-cycle3.csv','utf8').trim().split(/\r?\n/).map(line=>
  line.slice(1,-1).split('";"').map(cell=>cell.replaceAll('""','"')))
const matrix=records.map(record=>Object.fromEntries(columns.map((key,i)=>[key,record[i]])))
assert.equal(matrix.length,666)
const rows=matrix.filter(r=>r['Lot proposé']==='13C.2')
const rowById=new Map(rows.map(r=>[r['ID ligne'],r]))
assert.equal(rowById.size,149)

const h=createHash('sha256')
let referenceEntries=0,referenceBanks=0
for(const grade of grades) for(const topic of interactiveCatalogue(grade).filter(t=>t.status==='disponible' && !t.measureIds && !t.dataIds && !t.languageIds && !t.readingIds && !t.numberIds4 && !t.measureIds4 && !t.dataIds4 && !t.languageIds4 && !t.readingIds4)){
  h.update(JSON.stringify([topic,lessonFor(topic)]))
  for(const level of [0,1,2]){
    const questions=bank(topic,level)
    referenceEntries+=questions.length
    referenceBanks++
    h.update(JSON.stringify(questions))
  }
}
const baseline=h.digest('hex')
assert.equal(referenceEntries,60328)
assert.equal(referenceBanks,1161)
assert.equal(baseline,'9b7f3b6cdb69d1c350a58fa41d0d8fe516eab5343d65c06f9f29a77561a30f3d')

const links=new Map(),adult=new Map(),signatures=new Map(),models=new Set(),cache=new Map(),examples=new Map()
const sheets=[
  ['CM1',['perimeter','gridArea','readDial']],
  ['CM2',['areaUnits','composeAngles','reflect']],
  ['6e',['diskPerimeter','protractor','stacks']],
]
const inventory=[['Classe','Clé','Notion','Facile','Intermédiaire','Difficile','Signatures distinctes','Modèles','Pages']]
let total=0
for(const grade of spaceClasses){
  const live=new Set(interactiveCatalogue(grade).map(t=>t.id)), lessons=new Set(library(grade).map(t=>t.id))
  const homework=new Set(available(grade).map(t=>t.id))
  for(const task of spaceWorkshops3(grade)) for(const ref of task.refs){
    const id=grade+'-M3-'+ref
    assert(rowById.has(id),id)
    const cards=adult.get(id)??[]
    cards.push(task.title)
    adult.set(id,cards)
  }
  for(const topic of catalogue(grade).filter(t=>t.measureIds)){
    assert(live.has(topic.id)&&lessons.has(topic.id)&&homework.has(topic.id)&&skillOf(topic.id)!=='other',topic.id)
    assert.equal(topic.effectiveFrom,grade==='CM2'?2026:2025)
    const present=new Set(),local=new Set(),counts=[]
    for(const level of [0,1,2]){
      const questions=bank(topic,level)
      counts.push(questions.length)
      for(const q of questions){
        total++
        const model=q.data.model
        present.add(model)
        models.add(model)
        assert(!local.has(q.signature),q.signature)
        local.add(q.signature)
        if(signatures.has(q.signature)) assert.equal(signatures.get(q.signature),q.answer,q.signature)
        signatures.set(q.signature,q.answer)
        assert(isCorrect(q,q.answer)&&!isCorrect(q,q.answer+' !'),q.prompt)
        const visual=illustrate(q,()=>0)
        assert(replayable({...q,visual},level,cache),q.prompt)
        const image=visual?drawing(visual.figure):undefined
        if(q.data.figure){
          assert(image?.alt && image.items.length,q.prompt)
          for(const item of image.items){
            for(const x of [item.x,item.x2].filter(v=>v!==undefined)) assert(x>=0&&x<=300,[q.prompt,item].join(' '))
            for(const y of [item.y,item.y2].filter(v=>v!==undefined)) assert(y>=0&&y<=134,[q.prompt,item].join(' '))
          }
        }
        for(const mode of ['learning','practice','assessment']){
          assert.equal(new Set(hintsFor({mode,question:q})).size,mode==='assessment'?0:3,q.prompt)
        }
        const key=grade+'/'+model
        if(level===1&&!examples.has(key)) examples.set(key,q)
        if(oracle) console.log(JSON.stringify({grade,level,model,args:q.data.args,answer:q.answer,prompt:q.prompt,figure:q.data.figure,image}))
      }
    }
    const declared=new Set()
    for(const [model,refs] of spaceModels(spaceTopic3(topic.id),grade)){
      assert(present.has(model),grade+'/'+model)
      for(const ref of refs){
        const id=grade+'-M3-'+ref.replace('*',''),row=rowById.get(id)
        assert(row?.Annexe==='M3'&&topic.pages.includes(Number(row['Page PDF'])),id)
        declared.add(row['ID source'])
        const items=links.get(id)??[]
        items.push({key:topic.id,model,partial:ref.endsWith('*')})
        links.set(id,items)
      }
    }
    assert.deepEqual(declared,new Set(topic.measureIds))
    inventory.push([grade,topic.id,topic.label,...counts,local.size,[...present].join(' / '),topic.pages.join(', ')])
  }
}

const coverage=[['ID ligne','Classe','Domaine','Rubrique','Nature','Objectif','Rentrée','Page','Source officielle',
  'Couverture effective','Notions','Modèles','Ateliers','Vérification ou limite','Visa']]
const summary=new Map()
for(const row of rows){
  const id=row['ID ligne'], tasks=links.get(id)??[], workshops=adult.get(id)??[]
  const guided=row.Potentiel==='Partiellement outillable'||tasks.every(t=>t.partial)
  let status=tasks.length?(guided?'Partiel':'Direct'):'Non outillé'
  let reason=guided?'La banque contrôle une lecture, un choix ou une étape. La réalisation ou la justification complète reste à observer.':
    'Une tâche fermée de reconnaissance, de lecture ou de calcul exerce directement l’objectif sur ce support.'
  if(id==='CM1-M3-18.03'){
    status='Direct'
    tasks.push({key:'horloge',model:'Réglage des aiguilles en heures et minutes'})
    reason='Réglage direct disponible dans l’activité historique. La nouvelle banque ajoute des lectures de cadran.'
  }
  if(id==='CM2-M3-18.48'||id==='6e-M3-20.09'){
    reason='La banque fait choisir un cadran. Placer soi-même les trois aiguilles demande une horloge manipulable.'
  }
  if(workshops.length) reason+=' Voir l’atelier associé, à faire observer par un adulte.'
  assert(tasks.length>0,id)
  coverage.push([id,row.Classe,row.Domaine,row.Rubrique,row.Nature,row['Objectif ou connaissance'],row['Rentrée applicable'],row['Page PDF'],
    row.Source,status,[...new Set(tasks.map(t=>t.key))].join(' / '),tasks.map(t=>t.model).join(' / '),workshops.join(' / '),reason,'À relire'])
  const k=row.Classe+'/'+row.Domaine
  const count=summary.get(k)??[row.Classe,row.Domaine,0,0,0,0,0]
  count[2]++
  count[3+['Direct','Partiel','Non outillé'].indexOf(status)]++
  count[6]+=Number(workshops.length>0)
  summary.set(k,count)
}
const bilan=[['Classe','Domaine','Total','Directs','Partiels','Non outillés','Dont en atelier'],...summary.values()]
function save(name,contents){
  if(check) assert.equal(readFileSync(dir+name,'utf8'),contents,name)
  else writeFileSync(dir+name,contents)
}
function csv(name,table){
  const quote=s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  save(name,'\uFEFF'+table.map(r=>r.map(quote).join(';')).join('\n')+'\n')
}
const atelier=['# Ateliers physiques · 13C.2','Les activités sont aussi accessibles depuis Mes leçons, en choisissant la classe et les mathématiques.',
  ...spaceClasses.flatMap(grade=>spaceWorkshops3(grade).flatMap(task=>[
    '## '+grade+' · '+task.title,task.model.join('\n\n'),
    'Critères à observer\n\n'+task.review.map(s=>'- '+s).join('\n'),
  ]))].join('\n\n')+'\n'
const exampleText=['# Fiches et corrigés · 13C.2',
  'Ces exemples utilisent des cotes ou graduations. Les schémas sont à lire avec leurs légendes.',
  ...sheets.flatMap(([grade,keys])=>{
    const qs=keys.map(key=>examples.get(grade+'/'+key))
    assert(qs.every(Boolean),grade)
    return ['## '+grade+' · Fiche',qs.map((q,i)=>(i+1)+'. '+q.prompt+(q.data.figure?' '+drawing(q.data.figure).alt:'')).join('\n'),
      '## '+grade+' · Corrigé',qs.map((q,i)=>(i+1)+'. **'+q.answer+(q.data.unit?' '+q.data.unit:'')+'**. '+q.explanation).join('\n')]
  })].join('\n\n')+'\n'
if(!oracle){
  csv('Objectifs-13C2.csv',coverage)
  csv('Bilan-13C2.csv',bilan)
  csv('Banques-13C2.csv',inventory)
  save('Ateliers.md',atelier)
  save('Exemples.md',exampleText)
  console.log({baseline,referenceEntries,referenceBanks,models:models.size,notions:new Set(inventory.slice(1).map(r=>r[1])).size,
    banks:(inventory.length-1)*3,entries:total,signatures:signatures.size,bilan:bilan.slice(1)})
}
