import { numberTopic4,note4 } from './numbers4.js'

// Les identifiants courts sont les suffixes des lignes M3 de 13A.
// Un astérisque indique que le modèle ne vérifie qu’une partie de l’objectif.
// La couverture se déduit des modèles réellement disponibles par classe.
const groups = [
  ['entierscycle3', 'Les grands nombres', 'numbers', 'represent', [
    'La position d’un chiffre détermine sa valeur.',
    'Dans 340 507, que vaut le chiffre 4 ?',
    ['340 507 = 300 000 + 40 000 + 500 + 7', '4 dizaines de milliers = 40 000'],
    'Sépare les centaines, dizaines et unités dans chaque classe de trois chiffres.',
    'Distingue le chiffre demandé, sa valeur et le nombre de groupes complets.',
    'Décompose le nombre par rang, puis recompose-le pour vérifier.',
  ], {
    ranks: ['05.35 05.37', '09.33 09.36', '14.02 14.03 14.04*'],
    words: ['05.36* 05.38', '09.34* 09.35', '14.04*'],
    packs: ['05.33* 05.34* 05.38', '09.35', ''],
    compareWhole: ['05.39 05.40', '09.37', ''],
    orderWhole: ['05.41', '09.38', ''],
    lineWhole: ['05.42', '09.39', ''],
  }],
  ['diviseurscycle3', 'Multiples et diviseurs', 'numbers', 'calculate', [
    'Un nombre est multiple d’un autre lorsqu’il s’obtient en multipliant cet autre par un entier.',
    '24 est-il un multiple de 6 ?',
    ['24 = 6 × 4', '24 est multiple de 6 et 6 est un diviseur de 24.'],
    'Vérifie si un produit exact est possible.',
    'Cherche le facteur manquant. Un reste non nul exclut un partage exact.',
    'Vérifie les couples de facteurs, puis relis le sens de multiple et de diviseur.',
  ], {
    multiples: ['05.43 05.44 05.45', '09.40', '15.95*'],
    divisorList: ['', '09.42 09.43 09.44 09.45', '15.95*'],
  }],
  ['fractionsecritures', 'Lire et représenter des fractions', 'numbers', 'fractions', [
    'Le dénominateur indique en combien de parts égales l’unité est partagée.',
    'Où se place 7/4 sur une demi-droite ?',
    ['7/4 = 4/4 + 3/4', '7/4 = 1 + 3/4', '1 < 7/4 < 2'],
    'Repère l’unité entière et la taille d’une part.',
    'Compte les parts depuis zéro et regroupe-les en unités.',
    'Vérifie ta réponse en réécrivant le tout en parts de même taille.',
  ], {
    share: ['06.11 07.19*', '10.06 11.09*', '15.45* 15.46* 16.02*'],
    mixed: ['06.12 06.13 06.14', '10.07 10.08 10.09', '16.02* 16.03*'],
    lineFraction: ['06.15 06.16', '10.10 10.11', '15.108 15.109*'],
    compareFraction: ['06.17', '10.12', '15.46* 16.02 16.03 16.04'],
    quotientFraction: ['', '', '15.105 15.106 15.107 15.110 14.05'],
  }],
  ['fractionscalculs', 'Calculer avec des fractions', 'numbers', 'fractions', [
    'Pour additionner ou soustraire des fractions, exprime-les avec une même unité de partage.',
    'Calcule 3/4 − 1/2.',
    ['1/2 = 2/4', '3/4 − 2/4 = 1/4'],
    'Repère les dénominateurs ou le nombre de parts.',
    'Pour une somme ou différence, exprime les parts dans la même unité. Pour une fraction d’une quantité, partage d’abord.',
    'Combine les numérateurs ou multiplie la valeur d’une part. Vérifie l’ordre de grandeur.',
  ], {
    fractionSum: ['06.18', '10.13', '15.95* 16.07'],
    fractionOf: ['06.19', '10.15', '15.97 15.117 16.09*'],
    fractionProduct: ['', '10.14', '16.08 15.117'],
  }],
  ['ecrituresdecimales', 'Lire et comparer les décimaux', 'numbers', 'fractions', [
    'Dixièmes, centièmes et millièmes désignent des parts d’une unité.',
    'Écris 2 + 7/10 + 3/100 avec une virgule.',
    ['7/10 = 70/100', '2 + 73/100 = 2,73'],
    'Repère la partie entière, puis le rang de chaque chiffre.',
    'Utilise une même unité de numération pour comparer ou décomposer.',
    'Vérifie les zéros nécessaires et relis les rangs à partir de la virgule.',
  ], {
    decimalSwitch: ['06.40* 06.49 06.51* 07.20*', '10.32* 10.41 10.43* 11.10*', '13.71 13.78 14.07 15.81'],
    decimalRanks: ['06.41 06.44 06.45 06.51*', '10.33 10.36 10.37 10.43*', '13.39 14.02 14.03'],
    decimalLine: ['06.42 06.52', '10.34 10.44', '14.08 14.09'],
    decimalCompare: ['06.47 06.48 06.55', '10.39 10.40 10.47', '14.10 14.11 14.14'],
    rounding: ['06.54', '10.46', '14.13'],
  }],
  ['calculmentalcycle3', 'Calcul mental et estimation', 'numbers', 'calculate', [
    'Transforme un calcul en un calcul plus commode en conservant le résultat.',
    'Calcule 47 + 19 de tête.',
    ['47 + 20 = 67', 'On a ajouté 1 de trop.', '67 − 1 = 66'],
    'Repère un nombre rond ou un fait numérique connu.',
    'Décompose un terme. Prévois comment compenser ou vérifier.',
    'Fais le calcul transformé, puis contrôle son ordre de grandeur.',
  ], {
    facts: ['07.18', '11.07', ''],
    compensation: ['07.23 07.30', '11.13 11.14 11.20', ''],
    mentalProducts: ['07.31 07.32 07.33 07.34', '11.21 11.23 11.24 11.25 11.26 11.27 11.28 11.08 11.19', '27.31 27.32'],
    powerTen: ['07.25 07.26 07.27', '11.15 11.16', '13.89 13.91 14.16 14.17'],
    estimate: ['07.46', '11.39', '14.20'],
  }],
  ['operationscycle3', 'Les opérations et leur vérification', 'numbers', 'calculate', [
    'Le résultat d’une opération peut être contrôlé par une opération inverse.',
    'Calcule 103,2 − 14,75 sur une feuille.',
    ['103,20 − 14,75 = 88,45', '88,45 + 14,75 = 103,20'],
    'Repère l’opération, les parenthèses et les rangs utiles.',
    'Prépare ton calcul sur une feuille si nécessaire. Utilise la même unité pour les chiffres d’une colonne.',
    'Contrôle par l’opération inverse, une recomposition ou une estimation.',
  ], {
    parentheses: ['07.47', '11.40', ''],
    decimalAdd: ['07.48*', '', '14.15'],
    writtenProduct: ['07.49* 07.50*', '11.41*', '14.18* 14.19'],
    writtenDivision: ['07.51*', '11.42* 11.43*', '14.22 14.24'],
  }],
  ['problemescycle3', 'Résoudre des problèmes', 'problems', 'problems', [
    'Cherche ce qui est demandé avant de choisir les opérations.',
    'La classe a 45 cartes. Elle reçoit 12 cartes puis en prête 8.',
    ['45 + 12 = 57 cartes', '57 − 8 = 49 cartes'],
    'Nomme la quantité cherchée. Un schéma peut séparer les données utiles.',
    'Écris une opération par étape et conserve l’unité.',
    'Relis la question. Vérifie si le résultat a du sens dans la situation.',
  ], {
    additiveStory: ['08.32 08.33', '12.27', ''],
    groupsStory: ['08.34 08.35 08.36', '12.28 12.29 12.30', '14.21 14.23 14.25'],
    enumerate: ['08.37', '12.31', ''],
    optimize: ['08.38*', '12.32* 12.33*', ''],
    fractionStory: ['', '', '16.09*'],
  }],
  ['suitesetegalites', 'Égalités, programmes et suites', 'algebra', 'algebra', [
    'Dans une égalité, les deux côtés désignent le même nombre.',
    'Trouve le nombre manquant : 8 + □ = 19.',
    ['19 − 8 = 11', 'Vérification : 8 + 11 = 19'],
    'Repère ce qui est connu et ce qui manque.',
    'Essaie une barre, une opération inverse ou une règle répétée.',
    'Regarde si la même règle fonctionne pour les autres valeurs.',
  ], {
    unknown: ['09.14 09.15 09.16*', '13.07 13.08*', '16.35*'],
    program: ['09.17', '13.09*', ''],
    sequence: ['09.18* 09.19', '13.10* 13.11 13.12', '16.36'],
  }],
  ['proportionnalitecycle3', 'Raisonner en proportionnalité', 'problems', 'ratios', [
    'Dans une situation proportionnelle, multiplier une grandeur par un nombre multiplie l’autre par ce même nombre.',
    '3 carnets coûtent 8 €. Au même prix par carnet, combien coûtent 9 carnets ?',
    ['9 carnets, c’est 3 fois 3 carnets.', '3 fois 8 €, c’est 24 €.'],
    'Repère les deux grandeurs et vérifie si elles varient ensemble de la même façon.',
    'Cherche un lien simple entre les quantités et reproduis-le sur l’autre grandeur.',
    'Note ton raisonnement et vérifie les unités.',
  ], {
    recognizeRatio: ['26.50', '27.11', '27.36 27.37'],
    scaleLots: ['26.51*', '27.12*', '27.38*'],
    ratioTable: ['', '', '27.40 27.38*'],
    mapScale: ['', '', '27.41'],
    percent: ['', '', '14.06 14.07 16.13 16.14 16.15'],
  }],
]

export const numberClasses = ['CM1', 'CM2', '6e']
export const topics3 = groups.map(([id, label, chapter, skill, guide, models]) => ({
  id, label, chapter, skill, guide, models,
  classes: numberClasses.filter((_, index) => Object.values(models).some(refs => refs[index])),
}))
const byId = new Map(topics3.map(t => [t.id, t]))
export const numberTopic = id => byId.get(id) ?? numberTopic4(id)
export function modelRefs(topic, grade) {
  const index = numberClasses.indexOf(grade)
  return Object.entries(topic.models).flatMap(([model, byGrade]) => byGrade[index]
    ? [[model, byGrade[index].split(' ')]] : [])
}
export function note3(id, grade) {
  if (numberTopic4(id)) return note4(id,grade)
  const topic = numberTopic(id)
  if (!topic?.classes.includes(grade)) return undefined
  const numberIds = [...new Set(modelRefs(topic, grade).flatMap(([, refs]) => refs.map(ref => 'M3-' + ref.replace('*', ''))))]
  return {
    position: 'Acquisition', numberIds,
    pages: [...new Set(numberIds.map(ref => Number(ref.slice(3, 5))))],
    objective: topic.guide[0],
    progression: 'Tâches graduées en trois paliers. La matrice 13C.1 détaille la portée de chaque exercice.',
  }
}
export function lesson3(id, grade) {
  const [rule, example, diagram, first, second, third] = numberTopic(id).guide
  if (id==='puissancescycle4' && grade==='5e') {
    return {rule, example, diagram, steps:['Repère la base et l’exposant.',
      'Un carré multiplie deux facteurs égaux. Un cube en multiplie trois.'],
      caution:'Calcule d’abord la puissance, puis ajoute ou soustrais.',summary:third}
  }
  if (id === 'entierscycle3' && grade === 'CM1') {
    return { rule, example, diagram, steps: [first, second],
      caution: 'En début de CM1, entraîne-toi d’abord jusqu’à quatre chiffres.', summary: third }
  }
  return { rule, example, diagram, steps: [first, second], caution: 'Relis la forme attendue dans la consigne.', summary: third }
}
