// Depuis v2 : node scripts/numbers3.mjs [--check | --oracle]
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { modelRefs, numberClasses, numberTopic } from '../src/content/numbers3.js'
import { catalogue } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { library } from '../src/content/lessons.js'
import { hintsFor } from '../src/content/hints.js'
import { skillOf } from '../src/content/skills.js'
import { isCorrect } from '../src/engine/answers.js'
import { illustrate } from '../src/engine/activities.js'
import { drawing } from '../src/engine/figures.js'
import { available } from '../src/engine/homework.js'
import { replayable } from '../src/engine/replay.js'
import { bank } from '../src/engine/sheet.js'

const dir='../docs/lot-13c1/'
const check=process.argv.includes('--check')
const oracle=process.argv.includes('--oracle')
const [headers,...source]=readFileSync('../docs/lot-13c0/Objectifs-cycle3.csv','utf8').trim().split(/\r?\n/).map(line=>
  line.slice(1,-1).split('";"').map(field=>field.replaceAll('""','"')))
const matrix=source.map(cells=>Object.fromEntries(headers.map((key,i)=>[key,cells[i]])))
assert.equal(matrix.length,666)
const rows=matrix.filter(row=>row['Lot proposé']==='13C.1')
assert.equal(rows.length,198)
const index=new Map(rows.map(row=>[row['ID ligne'],row]))
const linked=new Map()
const inventory=[['Classe','Clé','Leçon','Facile','Intermédiaire','Difficile','Signatures distinctes','Modèles','Pages de l’annexe M3']]
const signatures=new Map(), examples=new Map(), allModels=new Set(), cache=new Map()
let total=0
const sample={
  CM1: ['decimalAdd','lineFraction','scaleLots'],
  CM2: ['writtenDivision','decimalSwitch','scaleLots'],
  '6e': ['quotientFraction','mapScale','ratioTable'],
}
for(const grade of numberClasses) {
  const curriculum=new Map(interactiveCatalogue(grade).map(t=>[t.id,t]))
  const lessons=new Set(library(grade).map(t=>t.id))
  const homework=new Set(available(grade).map(t=>t.id))
  for(const t of catalogue(grade).filter(t=>t.numberIds)) {
    assert(curriculum.has(t.id) && lessons.has(t.id) && homework.has(t.id) && skillOf(t.id)!=='other',t.id)
    assert.equal(t.effectiveFrom,grade==='CM2'?2026:2025)
    const counts=[], local=new Set(), present=new Set()
    for(const level of [0,1,2]) {
      const bankRows=bank(t,level)
      counts.push(bankRows.length)
      for(const q of bankRows) {
        const model=q.data.model
        if (oracle) console.log(JSON.stringify({grade, level, model, input:q.data.values, prompt:q.prompt, answer:q.answer, figure:q.data.figure}))
        assert(!local.has(q.signature),q.signature)
        local.add(q.signature)
        present.add(model)
        allModels.add(model)
        total++
        if(signatures.has(q.signature)) assert.equal(signatures.get(q.signature),q.answer,q.signature)
        signatures.set(q.signature,q.answer)
        assert(isCorrect(q,q.answer) && !isCorrect(q,q.answer+' !'),q.prompt)
        const visual=illustrate(q,()=>0)
        assert(replayable({...q,visual},level,cache),q.prompt)
        if(q.data.figure) assert(drawing(visual.figure).alt,q.prompt)
        for(const mode of ['learning','practice','assessment']) {
          assert.equal(new Set(hintsFor({mode,question:q})).size,mode==='assessment'?0:3,q.prompt)
        }
        const exampleKey=grade+'/'+model
        if(sample[grade].includes(model) && level===1 && !examples.has(exampleKey) &&
            (model!=='scaleLots' || grade!=='CM1' || q.data.values[3]==='multiply') &&
            (model!=='quotientFraction' || q.data.values[2]==='quotient' && q.data.values[0]%q.data.values[1]!==0)) {
          examples.set(exampleKey,q)
        }
      }
    }
    const declared=new Set()
    for(const [model,refs] of modelRefs(numberTopic(t.id),grade)) {
      assert(present.has(model),grade+'/'+model)
      for(const ref of refs) {
        const id=grade+'-M3-'+ref.replace('*',''), row=index.get(id)
        assert(row && row.Annexe==='M3' && t.pages.includes(Number(row['Page PDF'])),id)
        declared.add(row['ID source'])
        const items=linked.get(id)??[]
        items.push({key:t.id,model,partial:ref.endsWith('*')})
        linked.set(id,items)
      }
    }
    assert.deepEqual(declared,new Set(t.numberIds))
    inventory.push([grade,t.id,t.label,...counts,local.size,[...present].join(' / '),t.pages.join(', ')])
  }
}
assert.equal(linked.size,196)
assert(!linked.has('6e-M3-14.12') && !linked.has('6e-M3-16.10'))
const rounding=catalogue('6e').find(t=>t.id==='arrondi')
assert(rounding && [0,1,2].every(level=>bank(rounding,level).length>0))
const coverage=[['ID ligne','Classe','Domaine','Rubrique','Nature','Objectif','Rentrée','Page','Annexe officielle',
  'Potentiel en 13C.0','Couverture effective','Notions','Modèles','Limite ou vérification attendue','Visa']]
const summary=new Map()
for(const row of rows) {
  const id=row['ID ligne'], task=linked.get(id)??[]
  const narrow=task.length && task.every(item=>item.partial)
  const guided=row.Potentiel==='Partiellement outillable'
  let status='Direct'
  let reason='Consigne fermée et réponse vérifiable sur la ou les tâches ci-contre.'
  if(narrow || guided) {
    status='Partiel'
    const objective=row['Objectif ou connaissance']
    if (/Poser|colonnes/.test(objective)) reason='Le résultat et une vérification sont travaillés. Examiner séparément la mise en colonnes, les étapes et la trace manuscrite.'
    else if (/suite orale|formuler/.test(objective)) reason='Des réponses écrites ou la poursuite d’une suite sont vérifiables. Faire verbaliser le nombre ou la règle.'
    else if (/Résoudre|résoudre|raisonnement|Estimer|Contrôler/.test(objective)) reason='Le corrigé traite une famille de situations ou une étape guidée. Vérifier le choix de méthode, la justification et le transfert.'
    else reason='La banque vérifie une composante de l’attendu. Observer les autres représentations, cas ou réalisations en classe.'
  }
  if(row.Nature==='Automatisme') reason+=' Disponibilité et exactitude contrôlées. Le caractère automatique reste à observer.'
  if (id==='6e-M3-14.12') {
    task.push({key:'arrondi',model:'Arrondi à trois rangs',partial:false})
    reason='Banque historique 6e vérifiée à l’unité, au dixième et au centième.'
  }
  if (id==='6e-M3-14.04') reason='Lecture et rangs jusqu’à neuf chiffres. L’introduction du milliard reste à accompagner.'
  if (id==='6e-M3-16.10') {
    status='Non outillé'
    reason='Inventer un problème original de fractions relève d’une production ouverte. La fiche adulte fournit une consigne et des critères, sans note automatique.'
  }
  assert((status==='Non outillé')===!task.length,id)
  coverage.push([id,row.Classe,row.Domaine,row.Rubrique,row.Nature,row['Objectif ou connaissance'],row['Rentrée applicable'],row['Page PDF'],
    row.Source,row.Potentiel,status,[...new Set(task.map(t=>t.key))].join(' / '),task.map(t=>t.model).join(' / '),reason,'À relire'])
  const key=row.Classe+'/'+row.Domaine
  const count=summary.get(key)??[row.Classe,row.Domaine,0,0,0,0,0]
  count[2]++
  count[['Direct','Partiel','Non outillé'].indexOf(status)+3]++
  count[6]+=Number(row.Nature==='Automatisme')
  summary.set(key,count)
}
const bilan=[['Classe','Domaine','Total','Directs','Partiels','Non outillés','Dont automatismes'],...summary.values()]
function file(name,contents) {
  if(check) assert.equal(readFileSync(dir+name,'utf8'),contents,name)
  else writeFileSync(dir+name,contents)
}
function csv(name,table) {
  const quote=s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  file(name,'\uFEFF'+table.map(row=>row.map(quote).join(';')).join('\n')+'\n')
}
const examplesDoc=['# Exemples de fiches et corrigés · 13C.1',
  'Ces extraits proviennent des banques intégrées. Pour la fiche A4, sélectionner la classe et les notions dans Mes fiches, puis choisir « Fiche + corrigé » pour obtenir des pages séparées.',
  ...numberClasses.flatMap(grade=>{
    const questions=sample[grade].map(model=>examples.get(grade+'/'+model))
    assert(questions.every(Boolean),grade)
    return [
      '## '+grade+' · Fiche',
      questions.map((q,i)=> (i+1)+'. '+q.prompt+(q.data.figure?' '+drawing(q.data.figure).alt:'' )).join('\n'),
      '## '+grade+' · Corrigé',
      questions.map((q,i)=>(i+1)+'. **'+q.answer+(q.data.unit?' '+q.data.unit:'')+'**. '+q.explanation).join('\n'),
    ]
  }),
  '## Activité à faire relire en 6e',
  'Inventer un problème dans lequel on retire un quart d’une quantité, puis on calcule ce qui reste. Choisir les données et rédiger un corrigé. Le lecteur vérifie que le tout est identifié, que le quart porte sur la bonne quantité, que les données suffisent et que la réponse donne une unité adaptée.',
  'Exemple de production possible. La classe a 48 cartes. Elle en donne un quart. Combien de cartes lui reste-t-il ? Un quart de 48 cartes vaut 12 cartes. Il en reste 48 − 12 = 36.',
].join('\n\n')+'\n'
if(!oracle) {
  csv('Objectifs-13C1.csv',coverage)
  csv('Bilan-13C1.csv',bilan)
  csv('Banques-13C1.csv',inventory)
  file('Exemples.md',examplesDoc)
  console.log({models:allModels.size,notions:new Set(inventory.slice(1).map(row=>row[1])).size,
    banks:(inventory.length-1)*3,entries:total,signatures:signatures.size,bilan:bilan.slice(1)})
}
