import { dataTopic4,dataNote4 } from './data4.js'

// Les suffixes désignent les lignes 13A des classes CM1, CM2 et 6e.
// L’astérisque signale une tâche numérique couvrant une partie de l’objectif.
export const dataClasses = ['CM1','CM2','6e']
const definitions = [
  ['donneescycle3','Lire et organiser des données','data','data',[
    'Lis le titre, les catégories et les unités avant de prélever une valeur.',
    'Un tableau indique 12 plants lundi et 17 mardi. Combien de plants de plus a-t-on comptés mardi ?',
    ['17 − 12 = 5 plants'],
    'Repère la colonne, la catégorie ou le jour demandé.',
    'Lis l’unité et la graduation des axes. Prends seulement les valeurs utiles.',
    'Relis la question et vérifie que le résultat répond au critère donné.',
  ],{
    table:['24.24 24.25','25.15 25.16','26.01'],
    chart:['24.24 24.25','25.15 25.16','26.01'],
    pie:['','25.15 25.16','26.01'],
    tally:['24.22*','25.13*','26.07*'],
    survey:['','','26.05* 26.06*'],
    filter:['','','26.08'],
  }],
  ['probabilitescycle3','Expériences aléatoires et probabilités','chance','probability',[
    'Un résultat dépend du hasard si on ne peut pas savoir à l’avance lequel va se produire.',
    'Un sac contient des jetons identiques au toucher, dont trois bleus et un jaune. Quelle couleur a le plus de chances de sortir ?',
    ['Bleu : 3 jetons','Jaune : 1 jeton','Le bleu a plus de chances de sortir.'],
    'Liste d’abord les résultats possibles.',
    'Repère ce qui a la même chance de se produire et ce que la question te demande de compter.',
    'Vérifie que tu distingues les chances prévues et les résultats effectivement observés.',
  ],{
    random:['24.45','',''],
    outcomes:['24.46','25.31 25.32',''],
    likelihood:['24.47 24.49 24.50 24.51','25.35',''],
    chances:['','25.33 25.35','26.31'],
    twice:['','25.36 25.37*',''],
    bounds:['','','26.30'],
    frequency:['','','26.32'],
  }],
  ['instructionscycle3','Instructions, répétitions et chemins','logic','instructions',[
    'Une instruction indique une seule action. Une séquence fixe l’ordre des actions.',
    'Sur un quadrillage, depuis la case 1, avance d’une case à droite puis d’une case vers le bas.',
    ['Sur quatre colonnes : 1 → 2 → 6'],
    'Place-toi sur la case de départ et relis le sens de chaque instruction.',
    'Exécute une seule instruction à la fois. Si une séquence est répétée, exécute-la entièrement à chaque répétition.',
    'Vérifie chaque case traversée et le résultat final.',
  ],{
    instruction:['','','28.65'],
    trace:['','','28.66'],
    repeat:['','','28.67'],
    path:['','','28.66 28.68'],
  }],
]
export const dataTopics=definitions.map(([id,label,chapter,skill,guide,models])=>({
  id,label,chapter,skill,guide,models,
  classes:dataClasses.filter((_,index)=>Object.values(models).some(refs=>refs[index])),
}))
const topics=new Map(dataTopics.map(t=>[t.id,t]))
export const dataTopic=id=>topics.get(id) ?? dataTopic4(id)
export function dataModels(topic,grade){
  const pos=dataClasses.indexOf(grade)
  return Object.entries(topic.models).flatMap(([model,refs])=>refs[pos]?[[model,refs[pos].split(' ')]]:[])
}
export function dataNote(id,grade){
  if(dataTopic4(id)) return dataNote4(id,grade)
  const topic=dataTopic(id)
  if(!topic?.classes.includes(grade)) return undefined
  const dataIds=[...new Set(dataModels(topic,grade).flatMap(([,refs])=>refs.map(ref=>'M3-'+ref.replace('*',''))))]
  return {position:'Acquisition',dataIds,pages:[...new Set(dataIds.map(ref=>Number(ref.slice(3,5))))].sort((a,b)=>a-b),
    objective:topic.guide[0],progression:'Trois paliers. Collecte, mesures et expériences matérielles se prolongent en atelier.'}
}
export function dataLesson(id){
  const [rule,example,diagram,first,next,summary]=dataTopic(id).guide
  const caution={
    donneescycle3:'Dans un graphique, deux graduations successives peuvent représenter plusieurs unités.',
    probabilitescycle3:'Deux noms de résultats possibles peuvent recouvrir des nombres différents de jetons.',
    instructionscycle3:'Un chemin sûr vérifie chaque étape. Une case bloquée ne peut pas être traversée.',
  }[id] ?? 'La représentation, le contexte et l’unité fixent les bornes du raisonnement.'
  return {rule,example,diagram,steps:[first,next],summary,caution}
}
