// Exécuter depuis v2. Le fichier de référence utilise une ligne par objectif.
import { createHash } from 'node:crypto'
import { mkdirSync,readFileSync,writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { catalogue } from '../src/content/catalogue.js'
import { paperPrompt } from '../src/content/choices.js'
import { frenchTopic } from '../src/content/french-cycle.js'
import { hintsFor } from '../src/content/hints.js'
import { bank } from '../src/engine/sheet.js'

const folder='../docs/lot-13b3/'
const source=readFileSync('../docs/lot-13a/Matrice-13A-actualisee.csv')
assert.equal(createHash('sha256').update(source).digest('hex'),'e800d443dcbc624041728048a63ad75b3ada59149fa3918c5cea5023cc8ecf04')
const [header,...matrix]=source.toString().trim().split(/\r?\n/).map(row=>
  row.slice(1,-1).split('";"').map(field=>field.replaceAll('""','"')))
assert.equal(matrix.length,1967)
assert(matrix.every(row=>row.length===42))
const grades=['CP','CE1','CE2']
const scope=matrix.filter(row=>grades.includes(row[1]) && row[2]==='Français' &&
  ['Grammaire et orthographe','Vocabulaire'].includes(row[4]))
const topics=grades.flatMap(catalogue).filter(t=>t.frenchIds)
const topicsFor=row=>topics.filter(t=>t.grade===row[1] && t.frenchIds.includes(row[28]))
const noTool={
  'F2-19.00':'Le répertoire lexical personnel se construit et s’enrichit en classe. Faire expliquer les choix et les usages dans plusieurs situations.',
  'F2-19.16':'Proposer un rappel oral du corpus précisément étudié. L’enseignant observe les mots rappelés et les liens entre eux.',
}
const groups=[
  ['F2-16.22 F2-16.68 F2-16.70 F2-17.41 F2-17.43 F2-18.03 F2-18.06 F2-18.50 F2-18.52 F2-18.83 F2-19.11',
    'Faire réemployer le corpus étudié dans une situation nouvelle, à l’oral puis dans un écrit court.'],
  ['F2-16.26 F2-17.47 F2-18.58','Vérifier la recherche d’un article dans un dictionnaire adapté, puis la sélection du sens en contexte.'],
  ['F2-16.46 F2-16.49','Faire construire et justifier plusieurs classements d’un corpus de mots de la classe.'],
  ['F2-16.51','Proposer un synonyme et un antonyme de façon autonome, puis vérifier le sens dans une phrase.'],
  ['F2-16.73 F2-18.87 F2-19.15','Faire choisir et justifier le registre dans deux situations vécues avec des interlocuteurs différents.'],
  ['F2-17.07 F2-18.22 F2-19.35','Étudier les mots de la classe, cacher le modèle puis dicter des mots en contexte. Vérifier restitution, accents et lettres muettes.'],
  ['F2-17.12 F2-18.26','Lire et trier des mots présentant s, c, g ou m devant b, m, p. Rappeler la règle lorsque la graphie change.'],
  ['F2-19.38','Faire expliquer le recours à une famille et aux parties du mot avant de vérifier l’orthographe en dictée.'],
  ['F2-20.16 F2-21.07 F2-21.10 F2-22.07 F2-22.09 F2-22.14',
    'Faire produire des phrases inédites et les relire pour vérifier le sens, les marques, les transformations et la ponctuation.'],
  ['F2-20.19 F2-20.25 F2-20.48 F2-21.43','Faire un tri argumenté et transformer des groupes à l’oral avant d’observer la trace écrite.'],
  ['F2-20.51 F2-21.48','Changer le temps et la personne dans des phrases nouvelles et faire expliquer les changements de forme.'],
  ['F2-20.54','Collecter des formes régulières et les comparer à d’autres formes rencontrées en lecture.'],
  ['F2-20.56 F2-21.54 F2-22.37','Vérifier le réemploi autonome des formes étudiées dans une dictée et un court écrit.'],
]
const partial=new Map(groups.flatMap(([ids,observation])=>ids.split(' ').map(id=>[id,observation])))
const conjugation=new Set(['F2-20.54','F2-20.56','F2-21.52','F2-21.54','F2-22.37','F2-22.41'])
const spelling=new Set(['F2-17.07','F2-17.11','F2-17.12','F2-17.16','F2-18.22','F2-18.25','F2-18.26',
  'F2-18.30','F2-19.35','F2-19.37','F2-19.38','F2-20.48','F2-21.43','F2-22.33'])
function domain(row) {
  if (conjugation.has(row[28])) return 'Conjugaison'
  if (spelling.has(row[28])) return 'Orthographe'
  return row[4]==='Vocabulaire'?'Vocabulaire':'Grammaire'
}
const evidence={
  classemot:'Identifier la classe d’un mot dans une phrase courte.',
  groupesphrase:'Choisir le sujet, le verbe ou un complément dans une phrase simple.',
  phraseordre:'Ordonner des groupes de mots pour construire une phrase d’un type ou d’une forme donnée.',
  formestypes:'Identifier le type, choisir un signe de ponctuation ou transformer une phrase donnée.',
  accordsnom:'Identifier le genre ou le nombre et appliquer la chaîne d’accords à un groupe donné.',
  accordsverbe:'Choisir ou écrire la forme du verbe après changement de sujet.',
  tempsverbes:'Choisir ou écrire la forme verbale au temps demandé.',
  formesverbes:'Distinguer radical et terminaison et retrouver l’infinitif d’une forme.',
  motsecrits:'Restituer l’accent ou la graphie d’un mot cadré et utiliser un mot de la famille en appui.',
  reseauxmots:'Associer des mots proches ou contraires et reconnaitre une catégorie.',
  formationmots:'Reconnaitre une famille de mots et au CE identifier la contribution d’un préfixe ou d’un suffixe.',
  motscontexte:'Sélectionner un sens ou une expression en s’appuyant sur la situation.',
  registre:'Choisir ou proposer une formulation équivalente dans un registre donné.',
  dictionnaire:'Ordonner des mots ou associer un exemple à une définition dans un article court.',
}

assert.equal(scope.length,72)
const links=new Set(topics.flatMap(t=>t.frenchIds.map(ref=>t.grade+'-'+ref)))
assert.deepEqual(links,new Set(scope.filter(r=>!noTool[r[28]]).map(r=>r[0])))
const columns=[0,1,4,5,6,23,28,29,30,31,32,33,34,3,9]
const objectives=[[
  ...columns.map(i=>i===3?'État historique RC1':header[i]),'Domaine 13B.3','État 13B.3','Clés 13B.3',
  'Justification du rattachement','Observation complémentaire','Visa enseignant',
]]
for (const row of scope) {
  const selected=topicsFor(row)
  assert(row[24]==='2' && row[30]==='F2' && row[33]==='2025' && row[35]==='Hors 13B.1')
  assert(selected.every(t=>t.document==='f2' && t.pages.includes(Number(row[31]))))
  assert.equal(row[32].split('#page=')[1],row[31])
  const absent=noTool[row[28]]
  const observation=partial.get(row[28])
  const status=absent?'Non outillable':observation?'Partiel':'Outillé'
  objectives.push([...columns.map(i=>row[i]),domain(row),status,selected.map(t=>t.id).join(' / '),
    absent?'Objectif dépendant du suivi en classe ou de l’observation orale.':selected.map(t=>evidence[t.id]).join(' '),
    absent??observation??'Vérifier le transfert à une situation inédite.','À relire'])
}
const banks=[['Classe','Clé','Palier','Rang','Format','Énoncé papier','Réponse','Variantes','Correction','Indice 1','Indice 2','Indice 3']]
const signatures=new Set()
for (const topic of topics) for (const level of [0,1,2]) {
  bank(topic,level).forEach((q,index)=>{
    signatures.add(q.signature)
    assert(frenchTopic(q.notion))
    banks.push([q.grade,q.notion,q.difficulty,index+1,q.type,paperPrompt(q),q.answer,
      q.data.variants?.join(' / ')??'',q.explanation,...hintsFor({mode:'learning',question:q})])
  })
}
const tally=list=>Object.fromEntries([...new Set(list)].map(key=>[key,list.filter(value=>value===key).length]))
function save(file,rows,check) {
  const quote=value=>'"'+String(value).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  const content='\uFEFF'+rows.map(row=>row.map(quote).join(';')).join('\n')+'\n'
  if (check) assert.equal(readFileSync(folder+file,'utf8'),content,file)
  else writeFileSync(folder+file,content)
}
export function exportFrench({check=false,report=false}={}) {
  if (!check) mkdirSync(folder,{recursive:true})
  save('Objectifs-13B3.csv',objectives,check)
  save('Banques-13B3.csv',banks,check)
  if (!report) return
  for (const grade of grades) {
    const rows=objectives.slice(1).filter(row=>row[1]===grade)
    console.log(grade,rows.length,tally(rows.map(row=>row[15])),tally(rows.map(row=>row[16])),
      topics.filter(t=>t.grade===grade).length,banks.filter(row=>row[0]===grade).length)
  }
  console.log('Signatures',signatures.size,'Formats',tally(banks.slice(1).map(row=>row[4])))
}
if (import.meta.main) exportFrench({check:process.argv.includes('--check'),report:true})
