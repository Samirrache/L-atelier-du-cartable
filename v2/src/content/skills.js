// Regroupements descriptifs internes à l’application. Les acquis restent
// estimés par notion et palier, jamais extrapolés à la compétence entière.
export const skills = {
  syntax:['Repérer les mots et les groupes','analyse'],
  listening:['Comprendre un message entendu','audio'],
  calculate:['Calculer avec les entiers','addition','soustraction','complement','produit','double','division','pose'],
  represent:['Lire, ordonner et représenter les nombres','comparaison','suite','decomposition','ordre','droite'],
  connect:['Relier calculs et résultats','associer'],
  fractions:['Calculer avec les fractions et décimaux','decimaux','fraction','somme','echelle','arrondi'],
  expressions:['Calculer avec les priorités et les signes','priorites','relatifs','puissances','scientifique'],
  problems:['Résoudre des problèmes de quantités','billes','objets','trajet','monnaie'],
  ratios:['Utiliser la proportionnalité','proportion','remise'],
  measure:['Mesurer et convertir','conversion','duree','horloge'],
  geometry:['Raisonner sur les figures','rectangle','angle','pythagore'],
  algebra:['Manipuler des expressions littérales','equation','developper'],
  read:['Lire et classer les mots','graphie','alphabet'],
  grammar:['Accorder et conjuguer','accord','conjugaison'],
  world:['Se repérer dans le temps et l’espace','reperes'],
  science:['Décrire le monde vivant et physique','sciences'],
}
const index=new Map(Object.entries(skills).flatMap(([id,[,...notions]])=>notions.map(n=>[n,id])))
export const skillOf = notion=>index.get(notion) ?? 'other'
export const skillLabel = id=>skills[id]?.[0] ?? 'Autre compétence'
