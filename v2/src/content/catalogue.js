import { dataTopics4 } from './data4.js'
import { readingGrades4,readingTopics4 } from './reading4.js'
import { languageGrades4,languageTopics4 } from './language4.js'
import { spaceTopics4 } from './space4.js'
import { topics4 } from './numbers4.js'
import { readingTopics,readingTopic,readingClasses } from './reading-cycle.js'
import { languageTopics,languageTopic,languageClasses } from './language-cycle.js'
import { literacyTopics,literacyTopic } from './literacy.js'
import { frenchTopics,frenchTopic } from './french-cycle.js'
import { spaceTopics,spaceTopic } from './space.js'
import { topics2,cycleTopic } from './numbers2.js'
import { topics3,numberTopic } from './numbers3.js'
import { spaceTopics3,spaceTopic3 } from './space3.js'
import { dataTopics,dataTopic } from './data-cycle.js'
import { pilotNote } from './pilot.js'
import { grades } from '../domain/family.js'

import { alignment } from './references.js'

export const year = '2026-2027'
export const version = 3
export const subjects = {
  maths: 'Mathématiques', francais: 'Français', culture: 'Culture générale',
}
export const difficulties = ['Facile', 'Intermédiaire', 'Difficile']

export const chapters = {
  writing:'Écriture', data:'Organisation et gestion de données', chance:'Probabilités', logic:'Pensée informatique', numbers: 'Nombres et calculs', problems: 'Problèmes', measures: 'Grandeurs et mesures',
  geometry: 'Géométrie', algebra: 'Calcul littéral', reading: 'Lecture et lexique',
  oral: 'Oral', grammar: 'Étude de la langue', world: 'Espace et temps', science: 'Sciences',
}

const primary = grades.slice(0, 5)
const ce = grades.slice(1, 3)
const cm = grades.slice(3, 5)
const middle = grades.slice(5)
const upper = grades.slice(7)
const cp = ['CP']

const definitions = [
  ['addition', 'Additions', primary, 'numbers'],
  ['soustraction', 'Soustractions', primary, 'numbers'],
  ['complement', 'Compléments', cp, 'numbers'],
  ['comparaison', 'Comparer deux nombres', cp, 'numbers'],
  ['suite', 'Suites de nombres', cp, 'numbers'],
  ['billes', 'Réunir deux collections', cp, 'problems'],
  ['produit', 'Multiplications', [...ce, ...cm], 'numbers'],
  ['decomposition', 'Décomposer un entier', ce, 'numbers'],
  ['double', 'Doubles et moitiés', ce, 'numbers'],
  ['monnaie', 'Rendre la monnaie', ce, 'problems'],
  ['conversion', 'Conversions', [...ce, ...cm], 'measures'],
  ['decimaux', 'Addition de décimaux', [...cm, '6e'], 'numbers'],
  ['echelle', 'Multiplier par 10, 100 ou 1 000', [...cm, '6e'], 'numbers'],
  ['fraction', 'Fraction d’une quantité', [...cm, ...middle], 'numbers'],
  ['division', 'Division euclidienne', [...cm, '6e'], 'numbers'],
  ['proportion', 'Prix proportionnels', [...cm, ...middle], 'problems'],
  ['rectangle', 'Aire et périmètre', [...cm, '6e'], 'geometry'],
  ['priorites', 'Priorités opératoires', middle, 'numbers'],
  ['somme', 'Addition de fractions', middle, 'numbers'],
  ['duree', 'Durées', [...cm, ...middle], 'measures'],
  ['remise', 'Pourcentages', middle, 'problems'],
  ['angle', 'Angles d’un triangle', middle, 'geometry'],
  ['relatifs', 'Entiers relatifs', grades.slice(6), 'numbers'],
  ['equation', 'Équations du premier degré', upper, 'algebra'],
  ['developper', 'Développer et factoriser', upper, 'algebra'],
  ['pythagore', 'Théorème de Pythagore', upper, 'geometry'],
  ['puissances', 'Puissances de dix', upper, 'numbers'],
  ['scientifique', 'Écriture scientifique', upper, 'numbers'],
  ['arrondi', 'Arrondir un décimal', middle, 'numbers'],
  ['graphie', 'Compléter un mot', cp, 'reading', 'francais'],
  ['alphabet', 'Ordre alphabétique', primary, 'reading', 'francais'],
  ['accord', 'Accord de l’adjectif', grades.slice(1), 'grammar', 'francais'],
  ['conjugaison', 'Conjuguer un verbe', grades.slice(1), 'grammar', 'francais'],
  ['reperes', 'Repères dans le temps et l’espace', grades, 'world', 'culture'],
  ['sciences', 'Observer et comprendre', grades, 'science', 'culture'],
  ['analyse', 'Analyse grammaticale', grades, 'grammar', 'francais', 'à vérifier'],
  ['homophones', 'Homophones', grades.slice(1), 'grammar', 'francais', 'à vérifier'],
  ['trajet', 'Problème du bus', grades.slice(0,3), 'problems'],
  ...readingTopics.map(t=>[t.id,t.label,readingClasses,t.chapter,'francais']),
  ...readingTopics4.map(t=>[t.id,t.label,readingGrades4,t.chapter,'francais']),
  ...literacyTopics.map(t=>[t.id,t.label,t.classes,t.chapter,'francais']),
  ...frenchTopics.map(t=>[t.id,t.label,t.classes,t.chapter,"francais"]),
  ...spaceTopics.map(t=>[t.id,t.label,t.classes,t.chapter]),
  ...topics2.map(t=>[t.id,t.label,t.classes,t.chapter]),
  ...topics4.map(t=>[t.id,t.label,t.classes,t.chapter]),
  ...topics3.map(t=>[t.id,t.label,t.classes,t.chapter]),
  ...spaceTopics4.map(t=>[t.id,t.label,t.classes,t.chapter]),
  ...spaceTopics3.map(t=>[t.id,t.label,t.classes,t.chapter]),
  ...languageTopics.map(t=>[t.id,t.label,languageClasses,t.chapter,'francais']),
  ...languageTopics4.map(t=>[t.id,t.label,languageGrades4,t.chapter,'francais']),
  ...[...dataTopics,...dataTopics4].map(t=>[t.id,t.label,t.classes,t.chapter]),
  ['audio', 'Compréhension orale', grades, 'oral', 'francais', 'à développer'],
]

export function catalogue(grade) {
  const index = grades.indexOf(grade)
  if (index < 0) throw new RangeError('Classe inconnue')
  return definitions.filter(([, , levels]) => levels.includes(grade))
    .map(([id, label, , chapter, subject = 'maths', status = 'disponible']) => {
      const pilot=pilotNote(id,grade) || cycleTopic(id) || spaceTopic(id) || frenchTopic(id) || literacyTopic(id) || numberTopic(id) || spaceTopic3(id) || dataTopic(id) || languageTopic(id) || readingTopic(id)
      if (pilot) status='disponible'
      return {
        ...(id==='trajet' && {activity:true}),
        id, label:id==='puissancescycle4' && grade==='5e'?'Carrés et cubes':grade==='CP' && id==='colonne'?'Addition en colonnes · fin de CP':grade==='6e' && id==='priorites' ? 'Calculs avec parenthèses' : label,
        chapter, subject, grade, status, version:pilot ? (id==='trajet'?2:1) : ['complement','developper'].includes(id)?4:version, year,
        ...alignment(grade,subject,chapter,id,status),
        origin: (pilot || id === 'arrondi') ? 'V2' : 'V1 adaptée',
      }
    })
}
