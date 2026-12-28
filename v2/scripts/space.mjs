// Exécuter depuis v2. Relecture ciblée du format figé de la matrice de f4a65fc.
import { readFileSync,writeFileSync,mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { catalogue } from '../src/content/catalogue.js'
import { drawing } from '../src/engine/figures.js'
import { bank } from '../src/engine/sheet.js'
import { hintsFor } from '../src/content/hints.js'

const folder='../docs/lot-13b2/'
const source=readFileSync('../docs/lot-13a/Matrice-13A-actualisee.csv')
assert.equal(createHash('sha256').update(source).digest('hex'),'e800d443dcbc624041728048a63ad75b3ada59149fa3918c5cea5023cc8ecf04')
const [header,...matrix]=source.toString().trim().split(/\r?\n/).map(row=>
  row.slice(1,-1).split('";"').map(field=>field.replaceAll('""','"')))
assert.equal(matrix.length,1967)
assert(matrix.every(row=>row.length===42))
const domains=['Grandeurs et mesures','Espace et géométrie','Organisation et gestion de données']
const grades=['CP','CE1','CE2']
const scope=matrix.filter(r=>grades.includes(r[1]) && r[2]==='Mathématiques' && domains.includes(r[4]))
const topics=grades.flatMap(catalogue).filter(t=>t.spaceIds)
const links=topics.flatMap(t=>t.spaceIds.map(ref=>t.grade+'-'+ref))
assert.equal(scope.length,121)
assert.deepEqual(new Set(scope.map(r=>r[0])),new Set(links))
assert.equal(new Set(links).size,121)
const evidence={
  regle:'Compter les intervalles entre deux graduations et retrouver une extrémité.',
  repereslong:'Choisir une longueur plausible pour un objet ou une distance en tenant compte de son unité.',
  longueurs:'Utiliser une équivalence pour compléter ou comparer des longueurs.',
  balancepoids:'Interpréter un équilibre au CP, puis choisir une masse plausible ou calculer un écart après conversion.',
  contenance:'Exprimer une contenance en dL ou cL, comparer deux capacités et calculer le volume restant.',
  tour:'Additionner les côtés du rectangle coté, comparer à un carré ou tenir compte d’une ouverture.',
  caisse:'Totaliser billets et pièces, comparer deux montants ou déterminer les pièces manquantes.',
  achats:'Calculer un prix ou la monnaie rendue, en euros entiers au CP et au centime près ensuite.',
  cadran:'Lire un cadran, relier sa lecture à la journée ou prévoir la position d’une aiguille.',
  intervalles:'Calculer une durée dans la même journée, avec déduction éventuelle d’une pause au CE2.',
  volumes:'Identifier un solide par dessin ou description et dénombrer ses éléments.',
  empiler:'Déduire le nombre de cubes dans un assemblage vu de face.',
  contours:'Distinguer les figures présentées dans plusieurs orientations et compter leurs éléments.',
  aligner:'Vérifier la position relative de trois points et proposer une correction.',
  planclasse:'Situer des cases et exécuter un trajet codé sur un plan orienté.',
  miroir:'Reporter de l’autre côté d’un axe vertical la distance d’un point à cet axe.',
  tableau:'Identifier une case, calculer un total ou déduire une case manquante par différence.',
  barres:'Dénombrer des votes ou interpréter les hauteurs à partir de la graduation de référence.',
}
const groups=[
  ['25.45 25.48 25.50 25.61 27.23 29.55','Comparer deux bandes par report, mesurer un segment depuis le zéro puis tracer un segment imposé. Observer l’alignement et les extrémités.'],
  ['26.02 27.27 27.29 29.54 29.72 27.54 30.19 30.21','Justifier un ordre de grandeur avant de mesurer ou peser. Recueillir une estimation libre et comparer à la valeur obtenue.'],
  ['26.08 26.11 27.38','Soupeser puis peser deux objets de volumes voisins. Faire employer plus lourd, plus léger et aussi lourd.'],
  ['26.31 26.43 26.46 28.24 28.28 30.67','Jouer un achat, former le montant de deux façons, rendre la monnaie et vérifier en recomposant le paiement.'],
  ['30.77 31.00','Sur papier, poser les montants en alignant les virgules et expliquer les échanges entre euros et centimes.'],
  ['26.72 28.71 31.15','Régler les deux aiguilles sur une horloge mobile. Contrôler la position intermédiaire de la petite aiguille selon la classe.'],
  ['29.07 31.26','Lire deux cadrans, mesurer la durée, puis comparer avec une autre durée de la même journée.'],
  ['29.79 29.83','Reporter au compas les côtés de deux polygones sur deux demi-droites de même origine. Comparer puis mesurer à la règle.'],
  ['32.07 33.71 35.47 32.09 33.74 35.50 35.57','Faire nommer et décrire un solide réel sans liste de choix. Vérifier les faces cachées et, dès le CE1, les arêtes et sommets.'],
  ['32.21 34.00 35.70 35.72','Assembler les solides de la classe avec du matériel. Au CE2, prévoir les faces opposées du patron puis plier et vérifier.'],
  ['33.25 35.13','Reproduire un assemblage avec des cubes puis des pavés. Comparer le résultat au modèle depuis plusieurs positions.'],
  ['32.35 32.40 32.42 34.16 34.18 36.10 36.12','Faire isoler, nommer et décrire les figures dans un assemblage inédit. Écouter le vocabulaire employé sans choix proposé.'],
  ['32.62 32.64 32.73 34.27 34.55 34.59 36.42','Reproduire une figure sur papier. Au CP contrôler le bord de règle et le quadrillage. Dès le CE1 vérifier angles et cercle avec équerre et compas.'],
  ['34.62 36.51','Coder les angles droits à l’équerre et, au CE2, reporter les mêmes marques sur les segments de longueur égale.'],
  ['33.02 33.05 33.10 33.32 33.36 33.40 34.80 34.83 35.03 35.18','Dessiner un plan de la classe. Placer un repère, dicter un trajet à un camarade et vérifier la destination en situation réelle.'],
  ['36.67 36.71','Chercher tous les axes par pliage. Construire le symétrique d’une figure entière sur quadrillage avec axe vertical puis horizontal. Vérifier au calque.'],
  ['37.07 37.39 38.06 38.54','Organiser un vote à trois choix. Construire le tableau et les barres. Vérifier les titres, l’origine, les pas et la somme des effectifs.'],
]
const adult=new Map(groups.flatMap(([ids,action])=>ids.split(' ').map(id=>['M2-'+id,action])))
const columns=[0,1,4,5,6,23,28,29,30,31,32,33,34,3,9]
const objectives=[[
  ...columns.map(i=>i===3?'État historique RC1':header[i]),'État 13B.2','Clés 13B.2','Activités','Justification du rattachement',
  'Observation complémentaire','Visa enseignant',
]]
const banks=[['Classe','Clé','Palier','Rang','Énoncé','Description du schéma','Réponse','Correction','Indice 1','Indice 2','Indice 3']]
const signatures=new Set()
for (const r of scope) {
  const selected=topics.filter(t=>t.grade===r[1] && t.spaceIds.includes(r[28]))
  assert(selected.every(t=>t.document==='m2' && t.pages.includes(parseInt(r[31]))))
  assert(r[35]==='Hors 13B.1' && r[24]==='2' && r[30]==='M2' && r[32].endsWith('#page='+parseInt(r[31])))
  objectives.push([...columns.map(i=>r[i]),adult.has(r[28])?'Partiel':'Outillé',selected.map(t=>t.id).join(' / '),
    selected.map(t=>t.label).join(' / '),selected.map(t=>evidence[t.id]).join(' '),
    adult.get(r[28])??'Faire justifier la réponse et vérifier le transfert à un exemple inédit.','À relire'])
}
for(const t of topics) for(const l of [0,1,2]) {
  const rows=bank(t,l)
  rows.forEach((q,i)=>{
    signatures.add(q.signature)
    banks.push([q.grade,q.notion,q.difficulty,i+1,q.prompt,q.data.figure?drawing(q.data.figure).alt:'',
      q.answer,q.explanation,...hintsFor({mode:'learning',question:q})])
  })
}
for(const grade of grades) {
  const list=objectives.slice(1).filter(r=>r[1]===grade)
  console.log(grade,list.length,list.filter(r=>r[15]==='Outillé').length,topics.filter(t=>t.grade===grade).length,banks.filter(r=>r[0]===grade).length)
}
console.log('Signatures',signatures.size)
function save(file,rows) {
  const escaped=x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  const text='\uFEFF'+rows.map(r=>r.map(escaped).join(';')).join('\n')+'\n'
  if (process.argv.includes('--check')) assert.equal(readFileSync(folder+file,'utf8'),text,file)
  else writeFileSync(folder+file,text)
}
if (!process.argv.includes('--check')) mkdirSync(folder,{recursive:true})
save('Objectifs-13B2.csv',objectives)
save('Banques-13B2.csv',banks)
