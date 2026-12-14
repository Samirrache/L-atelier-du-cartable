import { grades } from '../domain/family.js'

export const year = '2026-2027'
export const version = 1
export const subjects = {
  maths: 'Mathématiques', francais: 'Français', culture: 'Repères et sciences',
}
export const difficulties = ['Facile', 'Intermédiaire', 'Difficile']

// Repères bibliographiques, sans requête réseau. Ne pas confondre le contrôle
// du résultat d'un exercice et la validation de sa progression annuelle.
export const sources = {
  c2: 'BO n° 41 du 31 octobre 2024 · français et mathématiques',
  c3: 'BO n° 16 du 17 avril 2025 · français et mathématiques',
  cycles: 'BO n° 31 du 30 juillet 2020 · cycles 2, 3 et 4',
  sciences: 'BO n° 25 du 22 juin 2023 · sciences et technologie du cycle 3',
}

export const chapters = {
  numbers: 'Nombres et calculs', problems: 'Problèmes', measures: 'Grandeurs et mesures',
  geometry: 'Géométrie', algebra: 'Calcul littéral', reading: 'Lecture et lexique',
  grammar: 'Étude de la langue', world: 'Espace et temps', science: 'Sciences',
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
  ['analyse', 'Analyse grammaticale', grades.slice(1), 'grammar', 'francais', 'à vérifier'],
  ['homophones', 'Homophones', grades.slice(1), 'grammar', 'francais', 'à vérifier'],
  ['audio', 'Compréhension orale', grades, 'reading', 'francais', 'à développer'],
]

export function catalogue(grade) {
  const index = grades.indexOf(grade)
  if (index < 0) throw new RangeError('Classe inconnue')
  return definitions.filter(([, , levels]) => levels.includes(grade))
    .map(([id, label, , chapter, subject = 'maths', status = 'disponible']) => {
      const source = subject === 'culture'
        ? (chapter === 'science' && index >= 3 && index <= 5 ? 'sciences' : 'cycles')
        : index < 3 ? 'c2' : index < 6 ? 'c3' : 'cycles'
      return {
        id, label, chapter, subject, grade, status, version, year,
        reference: sources[source], review: 'Relecture enseignante et actualité des textes à confirmer',
        origin: id === 'arrondi' ? 'V2' : 'V1 adaptée',
      }
    })
}
