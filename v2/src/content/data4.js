export const dataGrades4=['5e','4e','3e']

// Les suffixes sont ceux de la matrice 13A. * indique un appui sur une composante.
const groups=[
  ['statistiquescycle4','Séries, fréquences et graphiques','data','data',[
    'Lis les unités et distingue la valeur observée de son effectif.',
    'À trois essais, on obtient 2, 2 et 8 points. La moyenne est de 4 points par essai.',
    ['Somme : 2 + 2 + 8 = 12','Moyenne : 12 ÷ 3 = 4'],
    'Repère ce qui est compté et retrouve l’effectif total.',
    'Choisis l’indicateur ou la représentation adaptée à la question.',
    'Une fréquence compare un effectif à l’effectif total.',
  ],{
    tally:['16.33*','132.27*','132.27*'],
    frequency:['16.34','132.23* 132.32*','132.23 132.32'],
    mean:['16.39','132.24* 132.33*','132.24* 132.33*'],
    readChart:['16.35*','132.28*','132.28*'],
    pie:['16.35* 16.36*','132.28*','132.28*'],
    median:['','132.24* 132.33*','132.24* 132.33*'],
    range:['','','132.25 132.33*'],
    histogram:['','','132.28*'],
  }],
  ['hasardcycle4','Du hasard aux probabilités','chance','probability',[
    'Une probabilité est comprise entre 0 et 1. Elle décrit les chances avant l’expérience.',
    'Un sac contient trois jetons bleus et deux jaunes, identiques au toucher. La probabilité de tirer bleu est 3/5.',
    ['Issues possibles pour la couleur : bleu, jaune.','Les cinq jetons ont la même chance, les deux couleurs ont des chances différentes.'],
    'Définis le résultat observé et précise ce qui constitue l’événement.',
    'Compte les issues favorables parmi les issues équiprobables.',
    'Vérifie que la probabilité calculée est dans le bon intervalle.',
  ],{
    chance:['17.02* 17.07* 17.09','132.37* 132.40* 132.41 132.43','132.37* 132.40* 132.41 132.43'],
    wordChance:['17.03','',''],
    event:['17.08','132.36','132.36'],
    scale:['16.44*','132.37 132.38*','132.37 132.38*'],
    opposite:['','132.38 132.41 132.43','132.38 132.41 132.43'],
    doubleDraw:['','','132.40* 132.41*'],
    observed:['','','132.44*'],
  }],
  ['dependancescycle4','Proportionnalité, tableaux et dépendances','problems','ratios',[
    'Il y a proportionnalité si on multiplie toujours une grandeur par le même nombre pour obtenir l’autre.',
    'Si chaque carnet coûte 3 €, le prix en fonction du nombre de carnets vaut 3 fois ce nombre.',
    ['2 carnets : 6 €','4 carnets : 12 €'],
    'Identifie les deux grandeurs, leurs unités et les valeurs permises.',
    'Passe de la formule au tableau, ou lis dans le repère les valeurs utiles.',
    'Vérifie le passage par l’origine avant de conclure à la proportionnalité.',
  ],{
    fourth:['18.31* 18.53*','133.03* 133.21* 133.24* 133.28* 133.47*','133.03* 133.21* 133.24* 133.28* 133.47*'],
    classify:['18.30 18.52 18.54* 18.55 18.56 19.09*','133.20*','133.20*'],
    table:['19.02* 19.03* 19.04 19.07*','133.33* 133.38* 133.39* 133.44* 133.50*','133.33* 133.38* 133.39 133.50'],
    graph:['19.05* 19.06','133.33* 133.38* 133.39* 133.44* 133.50*','133.33* 133.38* 133.39 133.41* 133.42* 133.50'],
    formula:['19.08*','133.33* 133.38* 133.44*','133.36 133.38* 133.43 133.48*'],
    affine:['','','133.32 133.35 133.36 133.39 133.44* 133.48 133.50'],
    change:['','','133.04'],
  }],
  ['algorithmescycle4','Algorithmes, entrées et répétitions','logic','instructions',[
    'Une suite d’instructions se lit dans l’ordre où elles sont exécutées.',
    'Le programme lit 4, puis affiche (4 + 2) × 3. La sortie est 18.',
    ['Entrée : 4','Calcul : (4 + 2) × 3','Sortie : 18'],
    'Repère les données lues et la consigne de départ.',
    'Trace une ligne par étape et repère ce qui est répété.',
    'Vérifie le résultat et les étapes intermédiaires.',
  ],{
    program:['20.18 20.20 20.21 20.22*','136.25* 136.26*','136.25* 136.26*'],
    blocks:['20.19*','136.25*','136.25*'],
    route:['20.17 20.23*','136.25* 136.28*','136.25* 136.28*'],
    branch:['','136.26* 136.27* 136.28*','136.26* 136.27* 136.28*'],
    stop:['','','136.28* 136.30*'],
  }],
]
export const dataTopics4=groups.map(([id,label,chapter,skill,guide,models])=>({
  id,label,chapter,skill,guide,models,classes:dataGrades4,
}))
const topics=new Map(dataTopics4.map(t=>[t.id,t]))
export const dataTopic4=id=>topics.get(id)
export function dataModels4(topic,grade){
  const pos=dataGrades4.indexOf(grade)
  return Object.entries(topic.models).flatMap(([model,refs])=>refs[pos]?[[model,refs[pos].split(' ')]]:[])
}
export function dataNote4(id,grade){
  const topic=dataTopic4(id)
  if(!topic?.classes.includes(grade)) return undefined
  const prefix=grade==='5e'?'M4-':'O-'
  const dataIds4=[...new Set(dataModels4(topic,grade).flatMap(([,refs])=>refs.map(ref=>prefix+ref.replace('*',''))))]
  return {position:'Acquisition',dataIds4,pages:[...new Set(dataIds4.map(ref=>Number(ref.split('-')[1].split('.')[0])))].sort((a,b)=>a-b),
    objective:topic.guide[0],progression:'Trois paliers. Collecte, représentations et programmes ouverts en atelier accompagné.'}
}
