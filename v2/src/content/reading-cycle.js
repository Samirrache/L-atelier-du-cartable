import { readingTopic4,readingNote4 } from './reading4.js'

export const readingClasses=['CM1','CM2','6e']

// Références F3 dans l’ordre CM1, CM2, 6e. Une étoile signale une tâche
// préparatoire qui s’accompagne d’une observation en atelier.
export const readingTopics=[
  {id:'lecturescycle',label:'Lire des textes et des documents',chapter:'reading',skill:'comprehension',
    guide:[
      'Pour répondre sur un texte, trouve le passage qui soutient ta réponse.',
      '« Sara remit deux bols sur l’étagère et garda le troisième devant elle. » On lit que deux bols sont rangés. On peut en déduire qu’il y avait au moins trois bols au départ.',
      ['Information explicite → elle est écrite dans le texte.','Inférence → on relie des indices.','Interprétation → on propose une lecture et on la justifie.'],
      'Repère les personnages, les lieux, les titres et les légendes.',
      'Relie les indices de plusieurs lignes ou de plusieurs documents.',
      'Pour une interprétation, cherche un passage précis qui soutient ton idée.',
      'Deux lectures d’un même texte peuvent se défendre si les indices les justifient.',
    ],
    models:{
      explicite:['04.26 04.32','05.08* 05.14','05.41* 05.43'],
      inference:['04.25* 04.26','05.08* 05.14','05.41* 05.43'],
      genre:['04.27 04.30 04.31','05.09 05.12','05.40 05.47'],
      documents:['04.30 04.32 04.33','05.12 05.13 05.14','05.47 05.48* 06.00 06.01'],
      interpretation:['04.25* 06.41* 06.47* 07.00* 07.05* 07.11* 07.16*',
        '05.07* 06.41* 06.47* 07.00* 07.05* 07.11* 07.16*',
        '05.34* 05.39* 05.44* 06.06* 06.10* 07.22* 07.28* 07.34* 07.41* 07.46*'],
    },
  },
  {id:'ecritscycle',label:'Préparer et réviser un écrit',chapter:'writing',skill:'writing',
    guide:[
      'Avant de rédiger, note les idées utiles pour ton lecteur. Quand tu relis, vérifie le sens puis la forme.',
      'Dans « Le quai est trempé. Puis il a plu toute la nuit. », « puis » donne une chronologie trompeuse. On peut relier les deux phrases pour expliquer la cause.',
      ['Idées utiles → garder la pluie et le quai trempé.','Lien de cause → « Le quai est trempé parce qu’il a plu toute la nuit. »'],
      'Dis à qui tu écris et ce que ton texte doit faire comprendre.',
      'Relis l’ordre, les reprises et les connecteurs.',
      'Relis une dernière fois les accords, les majuscules et la ponctuation.',
      'Une relecture peut conduire à changer une idée, un passage ou seulement quelques mots.',
    ],
    models:{
      organiser:['09.57* 09.59* 09.63* 09.65*','10.02* 10.04* 10.08* 10.13*','10.22* 10.24* 10.25* 10.29* 10.32*'],
      justifier:['09.58*','10.03*','10.23*'],
      reformuler:['09.60* 09.67*','10.05* 10.12*','10.26* 10.34*'],
      reviser:['09.66* 09.68*','10.11* 10.14*','10.33* 10.35* 10.36*'],
    },
  },
]
const topics=new Map(readingTopics.map(t=>[t.id,t]))
export const readingTopic=id=>topics.get(id) ?? readingTopic4(id)

export function readingModels(topic,grade){
  const pos=readingClasses.indexOf(grade)
  return Object.entries(topic.models).flatMap(([model,byGrade])=>byGrade[pos]?[[model,byGrade[pos].split(' ')]]:[])
}
export function readingNote(id,grade){
  if(readingTopic4(id)) return readingNote4(id,grade)
  const topic=readingTopic(id)
  if(!topic || !readingClasses.includes(grade)) return undefined
  const refs=readingModels(topic,grade).flatMap(([,refs])=>refs.map(ref=>ref.replace('*','')))
  return {position:'Acquisition',readingIds:[...new Set(refs.map(ref=>'F3-'+ref))],
    pages:[...new Set(refs.map(ref=>Number(ref.slice(0,2))))].sort((a,b)=>a-b),
    objective:topic.guide[0],progression:'Trois paliers. Lire une œuvre entière, faire entendre un texte ou rédiger librement se travaille avec un adulte.'}
}
export function readingLesson(id){
  const [rule,example,diagram,first,next,summary,caution]=readingTopic(id).guide
  return {rule,example,diagram,steps:[first,next],summary,caution}
}
