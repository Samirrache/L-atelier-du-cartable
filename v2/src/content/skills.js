import { languageTopics4 } from './language4.js'
import { readingTopics4 } from './reading4.js'
import { dataTopics4 } from './data4.js'
import { spaceTopics4 } from './space4.js'
import { topics4 } from './numbers4.js'
import { readingTopics } from './reading-cycle.js'
import { languageTopics } from './language-cycle.js'
import { frenchTopics } from './french-cycle.js'
import { spaceTopics } from './space.js'
import { topics2 } from './numbers2.js'
import { topics3 } from './numbers3.js'
import { spaceTopics3 } from './space3.js'
import { dataTopics } from './data-cycle.js'
// Regroupements descriptifs internes à l’application. Les acquis restent
// estimés par notion et palier, jamais extrapolés à la compétence entière.
const extra=skill=>[...topics2,...spaceTopics,...topics3,...topics4,...spaceTopics3,...spaceTopics4,...dataTopics,...dataTopics4,...languageTopics,...languageTopics4,...readingTopics,...readingTopics4].filter(t=>t.skill===skill).map(t=>t.id)
export const skills = {
  syntax:['Repérer les mots et les groupes','analyse','classemot','groupesphrase','phraseordre','formestypes',...extra('syntax')],
  listening:['Comprendre un message entendu','audio','consignesentendues','textesentendus'],
  calculate:['Calculer avec les entiers','addition','soustraction','complement','produit','double','division','pose',...extra('calculate')],
  represent:['Lire, ordonner et représenter les nombres','comparaison','suite','decomposition','ordre','droite',...extra('represent')],
  connect:['Relier calculs et résultats','associer'],
  fractions:['Calculer avec les fractions et décimaux','decimaux','fraction','somme','echelle','arrondi',...extra('fractions')],
  expressions:['Calculer avec les priorités et les signes','priorites','relatifs','puissances','scientifique'],
  problems:['Résoudre des problèmes de quantités','billes','objets','trajet','monnaie',...extra('problems')],
  ratios:['Utiliser la proportionnalité','proportion','remise',...extra('ratios')],
  measure:['Mesurer et convertir','conversion','duree','horloge',...extra('measure')],
  data:['Organiser et interpréter des données',...extra('data')],
  probability:['Raisonner sur le hasard',...extra('probability')],
  instructions:['Lire et produire des instructions',...extra('instructions')],
  geometry:['Raisonner sur les figures','rectangle','angle','pythagore',...extra('geometry')],
  algebra:['Manipuler des expressions littérales','equation','developper',...extra('algebra')],
  read:['Lire et classer les mots','graphie','alphabet','lettressons','decodelecture'],
  comprehension:['Comprendre un texte','texteslus','indiceslecture','ordrerecit',...extra('comprehension')],
  writing:['Copier, transcrire et organiser','copierelecture','dicteescycle','phrasesmodele',...extra('writing')],
  grammar:['Accorder et conjuguer','accord','conjugaison',...extra('grammar'),...frenchTopics.filter(t=>t.chapter==='grammar' && !['classemot','groupesphrase','phraseordre','formestypes'].includes(t.id)).map(t=>t.id)],
  lexicon:['Comprendre et employer les mots',...extra('lexicon'),...frenchTopics.filter(t=>t.chapter==='reading').map(t=>t.id)],
  world:['Se repérer dans le temps et l’espace','reperes'],
  science:['Décrire le monde vivant et physique','sciences'],
}
const index=new Map(Object.entries(skills).flatMap(([id,[,...notions]])=>notions.map(n=>[n,id])))
export const skillOf = notion=>index.get(notion) ?? 'other'
export const skillLabel = id=>skills[id]?.[0] ?? 'Autre compétence'
