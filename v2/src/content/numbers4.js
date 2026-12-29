export const grades4 = ['5e', '4e', '3e']

// Ancrages du BO 2026 en 5e et du BO 2020 en 4e et 3e.
// Une étoile indique le travail d’une composante d’un objectif plus large.
const definitions = [
  ['rationnelscycle4','Calculer avec des relatifs et des fractions','numbers','fractions',[
    'Repère les signes et, pour une somme de fractions, mets les parts à la même taille.',
    'Pour calculer 1/3 − 1/4, réécris les deux fractions en douzièmes.',
    ['1/3 = 4/12', '1/4 = 3/12', '4/12 − 3/12 = 1/12'],
    'Identifie l’opération et le signe des nombres.',
    'Pour additionner ou soustraire des fractions, cherche un dénominateur commun.',
    'Estime le signe et la taille du résultat, puis vérifie la forme demandée.',
  ],{
    decimal:['08.02 08.03 08.04 08.07','130.46* 131.03*','130.46* 131.03*'],
    fractionOps:['08.68* 08.102*','130.24* 130.46* 131.03* 131.48*','130.24* 130.46* 131.03* 131.48*'],
    axis:['08.36','',''],
    opposite:['07.49* 07.50*','130.23*','130.23*'],
    equivalence:['08.14* 08.33 08.37 08.91* 08.120*','130.34*','130.34*'],
    decimalBasics:['07.24* 07.25* 07.26* 07.30 07.45*','',''],
    compare:['08.46 08.101','130.35* 130.37*','130.35* 130.37*'],
  }],
  ['puissancescycle4','Carrés, cubes, puissances et racines','numbers','calculate',[
    'Lis une puissance comme un produit de facteurs identiques.',
    'Pour le carré de 7, multiplie 7 par 7.',
    ['7² = 7 × 7', '7² = 49'],
    'Repère la base et l’exposant ou le nombre sous la racine.',
    'Vérifie le nombre de facteurs. Une racine carrée est le nombre positif ou nul dont le carré est donné.',
    'Contrôle le signe et le rang des chiffres avant de répondre.',
  ],{
    powers:['08.109* 08.110* 08.111* 08.113*','130.47* 131.05*','130.47* 131.05*'],
    roots:['','130.25* 130.26 131.07*','130.25* 130.26* 131.07*'],
    scientific:['','130.29* 130.31* 131.01','130.29* 130.31* 131.01'],
  }],
  ['divisibilitecycle4','Divisibilité et décomposition','numbers','calculate',[
    'Un nombre divise un entier si la division a un reste nul.',
    '42 est divisible par 7, car 42 = 7 × 6.',
    ['42 ÷ 7 = 6', 'Reste égal à 0'],
    'Lis ce qui est demandé. Un reste, un critère ou une décomposition ne se présentent pas de la même façon.',
    'Pour vérifier un diviseur, cherche le reste de la division.',
    'Vérifie le résultat en reconstituant le nombre de départ.',
  ],{
    divisibles:['07.20* 07.37* 07.38*','130.18* 131.14* 131.19* 131.21*','130.18* 131.14* 131.19* 131.21*'],
    euclid:['07.21','131.15','131.15'],
    prime:['','131.13* 131.16* 131.20* 131.22*','131.13* 131.16* 131.20* 131.22*'],
    factors:['','131.20* 131.23*','131.23*'],
    irreducible:['','','131.17 131.25'],
  }],
  ['algebrecycle4','Expressions littérales et équations','algebra','algebra',[
    'Remplace la lettre par sa valeur pour vérifier un calcul. Pour résoudre une équation, garde l’égalité à chaque transformation.',
    'Dans x + 7 = 12, la valeur cherchée est 12 − 7.',
    ['x + 7 = 12', 'x = 5', '5 + 7 = 12'],
    'Repère les opérations et la place de la lettre.',
    'Pour une valeur donnée, remplace la lettre entre parenthèses. Pour une équation, défais les opérations en préservant l’égalité.',
    'Relis la forme demandée. Pour une solution, fais la vérification dans l’égalité initiale.',
  ],{
    substitute:['08.114 08.123','130.19* 132.01*','130.19* 132.01*'],
    equation:['07.46 09.07* 09.09','131.30* 131.41* 132.04','131.41* 132.04'],
    equality:['09.00*','',''],
    expand:['09.02*','131.31* 131.35* 132.02*','131.31* 131.35* 132.02*'],
    product:['','','131.32* 131.41*'],
    squares:['','','131.41*'],
  }],
  ['modelisercycle4','Modéliser et vérifier un résultat','problems','problems',[
    'Choisis l’opération en fonction de la situation, puis vérifie que le résultat est plausible.',
    'Un prix de 4,90 € pour chacun de 6 objets donne un total proche de 30 €.',
    ['4,90 € ≈ 5 €', '6 × 5 € = 30 €'],
    'Entoure la question, les données utiles et leur unité.',
    'Écris les opérations et estime un résultat avant le calcul exact.',
    'Compare le résultat à ton estimation et relis ce que la question demande.',
  ],{
    estimate:['07.28*','131.04*','131.04*'],
    story:['07.51* 08.08* 08.103*','130.17* 131.08*','130.17* 131.08*'],
    model:['09.08*','131.40*','131.40*'],
    pattern:['08.117* 08.118* 08.119*','',''],
  }],
]

export const topics4 = definitions.map(([id,label,chapter,skill,guide,models])=>({
  id,label,chapter,skill,guide,models,classes:grades4,
}))
const index = new Map(topics4.map(topic=>[topic.id,topic]))
export const numberTopic4 = id=>index.get(id)
export function models4(topic,grade) {
  const pos=grades4.indexOf(grade)
  return Object.entries(topic.models).filter(([,refs])=>refs[pos]).map(([model,refs])=>[model,refs[pos].split(' ')])
}
export function note4(id,grade) {
  const topic=numberTopic4(id)
  if (!topic?.classes.includes(grade)) return undefined
  const prefix=grade==='5e'?'M4-':'O-'
  const numberIds4=[...new Set(models4(topic,grade).flatMap(([,refs])=>refs.map(ref=>prefix+ref.replace('*',''))))]
  return {position:'Acquisition',numberIds4,
    pages:[...new Set(numberIds4.map(ref=>Number(ref.split('-')[1].split('.')[0])))].sort((a,b)=>a-b),
    objective:topic.guide[0],
    progression:grade==='5e'?'Trois paliers selon le BO 2026 en cinquième. Portée par exercice détaillée dans le relevé 13D.1.':
      'Trois paliers positionnés avec les attendus Éduscol du BO 2020. Les réinvestissements et les composantes sont détaillés dans le relevé 13D.1.',
  }
}

export function hints4(id,grade) {
  if (id!=='puissancescycle4' || grade!=='5e') return undefined
  return ['Repère la base et l’exposant.',
    'Un carré est un produit de deux facteurs égaux, un cube un produit de trois facteurs égaux.',
    'Calcule la puissance avant l’addition et contrôle le nombre de facteurs.']
}
