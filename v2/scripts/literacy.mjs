// Depuis v2. Exports à partir du format figé de 13A bis.
import { createHash } from 'node:crypto'
import { mkdirSync,readFileSync,writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { catalogue } from '../src/content/catalogue.js'
import { paperPrompt } from '../src/content/choices.js'
import { hintsFor } from '../src/content/hints.js'
import { literacyWorkshops } from '../src/content/literacy-workshops.js'
import { bank } from '../src/engine/sheet.js'

const folder='../docs/lot-13b4/'
const source=readFileSync('../docs/lot-13a/Matrice-13A-actualisee.csv')
assert.equal(createHash('sha256').update(source).digest('hex'),'e800d443dcbc624041728048a63ad75b3ada59149fa3918c5cea5023cc8ecf04')
const [header,...matrix]=source.toString().trim().split(/\r?\n/).map(row=>
  row.slice(1,-1).split('";"').map(field=>field.replaceAll('""','"')))
assert.equal(matrix.length,1967)
assert(matrix.every(row=>row.length===42))
const grades=['CP','CE1','CE2']
const domains=['Lecture','Écriture','Oral']
const scope=matrix.filter(row=>grades.includes(row[1]) && row[2]==='Français' && domains.includes(row[4]))
assert.equal(scope.length,110)
const topics=grades.flatMap(catalogue).filter(t=>t.literacyIds)
const directed=new Set('F2-05.71 F2-05.75 F2-05.78 F2-06.81 F2-07.00 F2-07.04 F2-07.80 F2-07.84 F2-08.00'.split(' '))
const workshopsByRef={
  voix:'F2-05.16 F2-05.18 F2-05.41 F2-05.44 F2-05.46 F2-05.49 F2-05.52 F2-05.54 F2-06.63 F2-06.65 F2-06.68 F2-07.47 F2-07.49 F2-07.50 F2-07.62 F2-07.64 F2-07.66',
  livres:'F2-06.13 F2-06.17 F2-06.18 F2-06.20 F2-06.23 F2-07.22 F2-07.26 F2-07.27 F2-07.29 F2-08.26 F2-08.30 F2-08.33',
  geste:'F2-09.57 F2-09.59 F2-11.13 F2-11.17 F2-11.20 F2-11.46 F2-12.31',
  copie:'F2-10.23 F2-10.26 F2-10.28 F2-10.31 F2-10.33 F2-11.46 F2-11.48 F2-11.51 F2-11.53 F2-11.55 F2-12.52',
  auteur:'F2-10.52 F2-10.57 F2-10.59 F2-10.63 F2-10.65 F2-10.68 F2-11.71 F2-11.74 F2-11.76 F2-12.00 F2-12.02 F2-12.07 F2-12.66',
  dire:'F2-14.03 F2-14.07 F2-14.21 F2-14.23 F2-14.48 F2-14.50 F2-14.68 F2-14.70 F2-15.17 F2-15.19 F2-15.38 F2-15.40',
  reciter:'F2-14.08 F2-14.50 F2-07.66 F2-15.19',
  ecouter:'F2-05.71 F2-13.49 F2-14.07 F2-14.35 F2-07.74 F2-15.04',
}
const linked=new Set(topics.flatMap(t=>t.literacyIds.map(ref=>t.grade+'-'+ref)))
assert([...linked].every(id=>scope.some(row=>row[0]===id)))
const evidence={
  lettressons:'Associer des lettres scriptes et reconnaitre une graphie commune à deux mots. Suivre la progression des CGP choisie en classe.',
  decodelecture:'Assembler des groupes écrits, sélectionner un mot plausible et repérer une lettre finale muette.',
  texteslus:'Prélever une information, dégager une idée principale ou reconnaitre le genre d’un texte original.',
  indiceslecture:'Choisir un sens en contexte, identifier une reprise ou rapprocher les indices pour inférer.',
  ordrerecit:'Réordonner les étapes données d’un récit.',
  copierelecture:'Comparer une transcription courte au modèle écrit et vérifier lettres, espaces et ponctuation.',
  dicteescycle:'Transcrire les mots ou les phrases d’un message dicté, avec les marques écrites travaillées.',
  phrasesmodele:'Ordonner des groupes, changer une partie d’une phrase ou choisir un connecteur dans un cadre donné.',
  consignesentendues:'Repérer une étape dans le message entendu. Compléter en exécutant la consigne avec du matériel.',
  textesentendus:'Répondre à une question fermée sur un message court. Refaire l’activité avec un message plus long et une reformulation.',
}
const specific={
  'F2-05.05':'Le choix de graphèmes prépare le décodage et l’encodage. L’adulte vérifie séparément les 12 à 15 CGP étudiées en période 1.',
  'F2-05.11':'Le corpus prépare la mobilisation de CGP connues. Le bilan des 25 à 30 CGP relève de la progression de la classe.',
  'F2-05.80':'Vérifier en fin de CP la compréhension autonome d’un texte accessible d’une dizaine de lignes.',
  'F2-07.07':'Vérifier la compréhension autonome sur un texte d’une quinzaine de lignes.',
  'F2-08.05':'Vérifier la compréhension autonome sur un texte d’une vingtaine de lignes, en adaptant la longueur à la mise en page.',
  'F2-07.45':'Reprendre les CGP requises avant de contrôler l’automatisation sur des mots nouveaux.',
  'F2-14.35':'Observer l’attention pendant plusieurs minutes et demander un classement ou une restitution orale.',
  'F2-15.04':'Proposer progressivement un message suivi, jusqu’à cinq minutes, puis faire justifier et autoévaluer la compréhension.',
  'F2-06.13':'Organiser en classe la lecture d’œuvres intégrales et variées selon le volume attendu.',
  'F2-07.22':'Organiser en classe la lecture d’œuvres intégrales et variées selon le volume attendu.',
  'F2-08.26':'Organiser des lectures intégrales autonomes en couvrant les genres attendus.',
}
const columns=[0,1,4,5,6,23,28,29,30,31,32,33,34,3,9]
const objectives=[[
  ...columns.map(i=>i===3?'État historique RC1':header[i]),
  'État 13B.4','Clés 13B.4','Ateliers avec un adulte','Justification','Validation complémentaire','Visa enseignant',
]]
for (const row of scope) {
  const ref=row[28]
  const choices=topics.filter(t=>t.grade===row[1] && t.literacyIds.includes(ref))
  const workshops=literacyWorkshops(row[1]).filter(t=>workshopsByRef[t.key]?.split(' ').includes(ref))
  assert(row[24]==='2' && row[30]==='F2' && row[33]==='2025' && row[35]==='Hors 13B.1')
  assert(choices.every(t=>t.document==='f2' && t.pages.includes(Number(row[31]))))
  assert.equal(row[32].split('#page=')[1],row[31])
  assert(choices.length || workshops.length,row[0])
  const status=choices.length?(directed.has(ref)?'Outillé':'Partiel'):'Non outillable automatiquement'
  const followUp=specific[ref]??(workshops.length?workshops[0].review.join(' '):
    'Proposer un exemple inédit et vérifier le transfert, au moment prévu par la progression de la classe.')
  objectives.push([...columns.map(i=>row[i]),status,choices.map(t=>t.id).join(' / '),
    workshops.map(t=>t.key).join(' / '),choices.length?choices.map(t=>evidence[t.id]).join(' '):
    'Observation du geste, de la lecture ou de la prestation réelle en classe, selon le support proposé.',
    followUp,'À relire'])
}
const banks=[['Classe','Clé','Palier','Rang','Format','Énoncé papier','Texte à dicter ou à lire par l’adulte','Réponse','Correction','Indice 1','Indice 2','Indice 3']]
const signatures=new Set()
for(const topic of topics) for(const level of [0,1,2]) {
  bank(topic,level).forEach((q,index)=>{
    signatures.add(q.signature)
    banks.push([q.grade,q.notion,q.difficulty,index+1,q.type,paperPrompt(q),q.data.passage??'',
      q.answer,q.explanation,...hintsFor({mode:'learning',question:q})])
  })
}
const workshopRows=[['Classe','Domaine','Clé','Titre','Consigne','Support','Repères de relecture','Évaluation']]
for(const grade of grades) for(const task of literacyWorkshops(grade)) {
  workshopRows.push([grade,task.domain,task.key,task.title,task.cue,task.model.join(' / '),
    task.review.join(' '),'Observation par un adulte'])
}
const tally=xs=>Object.fromEntries([...new Set(xs)].map(x=>[x,xs.filter(y=>x===y).length]))
function save(file,rows,check) {
  const quote=value=>'"'+String(value).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  const content='\uFEFF'+rows.map(row=>row.map(quote).join(';')).join('\n')+'\n'
  if(check) assert.equal(readFileSync(folder+file,'utf8'),content,file)
  else writeFileSync(folder+file,content)
}
export function exportLiteracy({check=false,report=false}={}) {
  if(!check) mkdirSync(folder,{recursive:true})
  save('Objectifs-13B4.csv',objectives,check)
  save('Banques-13B4.csv',banks,check)
  save('Ateliers-13B4.csv',workshopRows,check)
  if(report) {
    for (const grade of grades) {
      const rows=objectives.slice(1).filter(row=>row[1]===grade)
      console.log(grade,rows.length,tally(rows.map(row=>row[2])),tally(rows.map(row=>row[15])),
        topics.filter(t=>t.grade===grade).length,banks.filter(row=>row[0]===grade).length)
    }
    console.log('Signatures',signatures.size,'Formats',tally(banks.slice(1).map(row=>row[4])))
  }
}
if (import.meta.main) exportLiteracy({check:process.argv.includes('--check'),report:true})
