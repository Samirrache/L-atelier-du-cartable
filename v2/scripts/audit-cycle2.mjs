// Auditer depuis v2. Le référentiel 13A et les exports 13B utilisent tous
// la même convention CSV, un enregistrement quoté par ligne.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync,readFileSync,writeFileSync,mkdirSync } from 'node:fs'
import { catalogue,chapters,subjects } from '../src/content/catalogue.js'
import { interactiveCatalogue } from '../src/content/activities.js'
import { library,lessonFor } from '../src/content/lessons.js'
import { literacyWorkshops } from '../src/content/literacy-workshops.js'
import { requiresListening } from '../src/content/literacy.js'
import { hintsFor } from '../src/content/hints.js'
import { skillOf } from '../src/content/skills.js'
import { available } from '../src/engine/homework.js'
import { isCorrect } from '../src/engine/answers.js'
import { bank } from '../src/engine/sheet.js'
import { displayedPrompt } from '../src/content/editorial.js'
import { grades } from '../src/domain/family.js'

const docs='../docs/'
const folder=docs+'lot-13b5/'
const classes=grades.slice(0,3)
const csvSource=docs+'lot-13a/Matrice-13A-actualisee.csv'
const corpusRef='b7e73769e967277279e7d19e75182347739e78c38a458637cc1b9f64f78fb00b'
const matrixRef='e800d443dcbc624041728048a63ad75b3ada59149fa3918c5cea5023cc8ecf04'
const digest=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
function read(path) {
  const [header,...rows]=readFileSync(path,'utf8').trim().split(/\r?\n/).map(row=>
    row.slice(1,-1).split('";"').map(field=>field.replaceAll('""','"')))
  assert(rows.every(r=>r.length===header.length),path)
  return rows.map(row=>Object.fromEntries(row.map((cell,i)=>[header[i],cell])))
}

assert.equal(digest(csvSource),matrixRef)
const matrix=read(csvSource)
assert.equal(matrix.length,1967)
const cycle=matrix.filter(row=>row.Cycle==='2')
const index=new Map(cycle.map(row=>[row['ID ligne'],row]))
assert.equal(index.size,411)
const audited={
  'CP-M2-06.06':'Repères contrôlés séparément dans les exemples de réussite, PDF p. 6, 9 calculs en 3 min et 8 égalités additives en 1 min.',
  'CE1-M2-14.26':'Repères contrôlés séparément, PDF p. 14, 12 calculs en 3 min, 12 égalités additives ou 8 multiplicatives en 1 min.',
  'CE2-M2-22.09':'Repères contrôlés séparément, PDF p. 22, 15 calculs en 3 min, 15 égalités additives ou 12 multiplicatives en 1 min.',
  'CP-M2-25.64':'Intitulé raccordé entre les deux pages, après retrait du texte de la colonne des exemples.',
  'CE1-M2-10.43':'Intitulé raccordé entre les deux pages, en retirant les rangées de croix d’un exemple.',
  'CE1-M2-34.83':'Intitulé raccordé entre les deux pages, après retrait du lexique des positions de la colonne des exemples.',
}
const pilot=new Map()
const primary=new Map()
function join(row,lot,key) {
  let code=row['ID ligne']
  if (lot===1) code=row.Classe+'-'+row['ID 13A']
  const source=index.get(code)
  assert(source && code===source.Classe+'-'+source['ID source'],code)
  if (lot===0) {
    assert.equal(row.Famille,source.Famille,code)
    pilot.set(code,row)
    return
  }
  for(const [column,base] of lot===1?[['Objectif 13A','Objectif ou connaissance'],['Référence','Référence officielle'],
    ['Page PDF','Page PDF'],['Source','Lien page'],['État RC1','État annuel'],['Famille 13A','Famille']]:
    ['Classe','Domaine','Objectif ou connaissance','Famille','ID source','Référence officielle','Annexe','Page PDF','Lien page']
      .map(key=>[key,key])) assert.equal(row[column],source[base],code+' / '+column)
  assert(!primary.has(code),code)
  primary.set(code,{lot,keys:row[key],status:row['État 13B.'+lot],why:
    row.Justification ?? row['Justification du rattachement'] ?? row['Leçons et activités'],
    follow:row['Observation complémentaire']??row['Validation complémentaire']??row['Limite ou tâche adulte'],
    adult:row['Ateliers avec un adulte']??''})
}
const parents=[
  ['lot-13a/Rattachements-13B0.csv','Clé 13B.0',9],
  ['lot-13b1/Objectifs-13B1.csv','Clés ajoutées',108],
  ['lot-13b2/Objectifs-13B2.csv','Clés 13B.2',121],
  ['lot-13b3/Objectifs-13B3.csv','Clés 13B.3',72],
  ['lot-13b4/Objectifs-13B4.csv','Clés 13B.4',110],
]
for(const [[path,key,count],lot] of parents.map((part,i)=>[part,i])) {
  const rows=read(docs+path)
  assert.equal(rows.length,count)
  for(const row of rows) join(row,lot,key)
}
assert.equal(pilot.size,9)
assert.equal(primary.size,411)
const sourceDoc=row=>row['Matière']==='Français'?'f2':'m2'
const sameClasses=new Set(cycle.map(r=>r.Classe+'\n'+r.Domaine+'\n'+r['Objectif ou connaissance']))
assert.equal(sameClasses.size,411)
const runtimeByGrade=new Map(classes.map(g=>[g,new Map(interactiveCatalogue(g).filter(t=>t.status==='disponible').map(t=>[t.id,t]))]))
function auditedKeys(row,lot,raw) {
  if (!raw || raw==='—') return []
  const keys=raw.split(/\s*(?:[\/•])\s*/)
  for(const key of keys) {
    const topic=runtimeByGrade.get(row.Classe).get(key)
    assert(topic && topic.subject===(row['Matière']==='Français'?'francais':'maths') &&
      topic.document===sourceDoc(row),[row['ID ligne'],key])
    const refs=lot===0?[topic.objectiveId]:lot===1?topic.objectives:lot===2?topic.spaceIds:
      lot===3?topic.frenchIds:topic.literacyIds
    assert(refs?.includes(row['ID source']),row['ID ligne']+' / '+key)
    assert(topic.pages.includes(parseInt(row['Page PDF'])),row['ID ligne']+' / page')
  }
  return keys
}

const coverage=[['ID ligne','Classe','Matière','Domaine de 13A','Rubrique','Objectif ou connaissance','Nature',
  'Référence','Annexe','Page PDF','Lien page','Contrôle BO','Lot principal','État 13B','Clés du lot','Complément pilote 13B.0',
  'Ateliers avec un adulte','Justification','Complément ou observation','Visa enseignant']]
const overview=new Map()
const expectedReverse=new Set()
for(const row of cycle) {
  const id=row['ID ligne']
  assert(classes.includes(row.Classe) && row.Annexe.toLowerCase()===sourceDoc(row) &&
    row['Rentrée du texte']==='2025' && row['Référence officielle'].includes('MENE2415135A'))
  assert(row['Lien page'].startsWith('https://www.education.gouv.fr/') &&
    row['Lien page'].endsWith('#page='+parseInt(row['Page PDF'])),id)
  const {lot,keys:raw,status,adult,why,follow}=primary.get(id)
  const keys=auditedKeys(row,lot,raw)
  assert(['Outillé','Partiel','Non outillable','Non outillable automatiquement'].includes(status),id)
  if (status.startsWith('Non')) assert(keys.length===0 && follow.length,id)
  else assert(keys.length>0 && follow.length,id)
  for(const key of keys) expectedReverse.add([row.Classe,key,row['ID source']].join('/'))
  const pilotRow=pilot.get(id)
  const pilotKeys=pilotRow?auditedKeys(row,0,pilotRow['Clé 13B.0']):[]
  if(pilotRow) {
    assert(['1:trajet','3:analyse','4:audio'].includes(lot+':'+pilotKeys[0]),id)
    for(const key of pilotKeys) expectedReverse.add([row.Classe,key,row['ID source']].join('/'))
  }
  const summary=[row.Classe,row['Matière'],row.Domaine].join('/')
  const counts=overview.get(summary)??[row.Classe,row['Matière'],row.Domaine,0,0,0,0,0]
  counts[3]++
  counts[status==='Outillé'?4:status==='Partiel'?5:6]++
  counts[7]+=Number(Boolean(pilotRow))
  overview.set(summary,counts)
  coverage.push([id,row.Classe,row['Matière'],row.Domaine,row['Compétence ou rubrique'],row['Objectif ou connaissance'],row.Nature,
    row['Référence officielle'],row.Annexe,row['Page PDF'],row['Lien page'],audited[id]??'Formulation rapprochée dans le PDF indiqué.',
    '13B.'+lot,status.startsWith('Non')?'Intervention humaine':status,keys.join(' / '),pilotKeys.join(' / '),adult,why,follow,'À relire'])
}

const seen=new Set()
const cycles=new Map()
const catalogueInventory=[['Classe','Matière','Chapitre','Clé','Notion','Version','Type','Leçon','Séance et devoir','Fiche A4 autonome',
  'Voix française locale pour la séance','Facile','Intermédiaire','Difficile','Objectifs documentés','Observation']]
const hash=createHash('sha256')
let all=0,n=0
for(const grade of grades) {
  const paper=new Set(catalogue(grade).filter(t=>t.status==='disponible').map(t=>t.id))
  const lessons=new Set(library(grade).map(t=>t.id))
  const homework=new Set(available(grade).map(t=>t.id))
  // Le périmètre de référence de 13B.5 précède les additions 13C.1.
  for(const topic of interactiveCatalogue(grade).filter(t=>t.status==='disponible' && !t.numberIds && !t.measureIds && !t.dataIds && !t.languageIds && !t.readingIds && !t.numberIds4 && !t.measureIds4 && !t.dataIds4 && !t.languageIds4 && !t.readingIds4)) {
    const lesson=lessonFor(topic)
    hash.update(JSON.stringify([topic,lesson]))
    const reported=[]
    const isCycle=classes.includes(grade)
    const refs=isCycle?topic.objectives??topic.spaceIds??topic.frenchIds??topic.literacyIds??
      (topic.objectiveId?[topic.objectiveId]:[]):[]
    for(const ref of refs) seen.add([grade,topic.id,ref].join('/'))
    for(const level of [0,1,2]) {
      const rows=bank(topic,level)
      hash.update(JSON.stringify(rows))
      all+=rows.length
      n++
      if(isCycle) for(const q of rows) {
        assert(isCorrect(q,q.answer),q.prompt)
        if (q.data?.passage) assert(requiresListening(q.notion),q.notion)
        const hints=hintsFor({mode:'learning',question:q})
        assert.equal(new Set(hints).size,3,q.notion)
        assert.equal(hintsFor({mode:'assessment',question:q}).length,0)
        if(requiresListening(q.notion)) assert(q.data.passage,q.notion)
      }
      reported.push(rows.length)
    }
    if(!isCycle) continue
    assert(homework.has(topic.id) && skillOf(topic.id)!=='other',topic.id)
    const key=grade+'/'+topic.subject
    const row=cycles.get(key)??{topics:0,entries:0}
    row.topics++
    row.entries+=reported.reduce((a,b)=>a+b,0)
    cycles.set(key,row)
    catalogueInventory.push([grade,subjects[topic.subject],chapters[topic.chapter],topic.id,topic.label,topic.version,
      topic.subject==='culture'?'Culture générale':'Banque',
      lessons.has(topic.id)?'Oui':'—','Oui',paper.has(topic.id)?'Oui':'Par le devoir',
      requiresListening(topic.id)?'Oui':'—',...reported,refs.join(' / '),
      refs.length?'Référence annuelle':topic.subject==='culture'?'Hors matrice 13A':'Notice préexistante du catalogue'])
  }
  if(classes.includes(grade)) for(const task of literacyWorkshops(grade)) {
    const associated=cycle.filter(r=>r.Classe===grade && primary.get(r['ID ligne']).adult.split(' / ').includes(task.key))
    assert(associated.length,grade+'/'+task.key)
    catalogueInventory.push([grade,'Français',task.domain,task.key,task.title,'13B.4','Atelier avec adulte',
      'Dans Mes leçons','—','Imprimer en A4','—','','','',associated.map(r=>r['ID source']).join(' / '),'Sans note automatique'])
  }
}
assert.deepEqual(seen,expectedReverse)
assert.equal(all,55169)
assert.equal(n,1071)
assert.equal(hash.digest('hex'),corpusRef)
const editorial=runtimeByGrade.get('CP').get('indiceslecture')
const variant=bank(editorial,1).find(q=>q.prompt.includes('Nino attrape la corde'))
assert.notEqual(displayedPrompt(variant),variant.prompt)
function save(name,rows,check) {
  const quote=value=>'"'+String(value).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  const content='\uFEFF'+rows.map(row=>row.map(quote).join(';')).join('\n')+'\n'
  if(check) assert.equal(readFileSync(folder+name,'utf8'),content,name)
  else writeFileSync(folder+name,content)
}
const check=process.argv.includes('--check')
if(!existsSync(folder) && !check) mkdirSync(folder,{recursive:true})
save('Couverture-cycle2.csv',coverage,check)
save('Bilan-cycle2.csv',[['Classe','Matière','Domaine','Total','Direct','Partiel','Intervention humaine','Dont recouvrements 13B.0'],...overview.values()],check)
save('Inventaire-cycle2.csv',catalogueInventory,check)
console.log(JSON.stringify({coverage:coverage.length-1,inventory:[...cycles],total:all,banks:n,corpus:corpusRef},null,2))
