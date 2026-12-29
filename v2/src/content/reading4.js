export const readingGrades4=['5e','4e','3e']

// Références 13A dans l’ordre 5e, 4e, 3e. * indique un appui sur une composante.
export const readingTopics4=[
  {id:'lecturescollege',label:'Comprendre et interpréter des textes au collège',chapter:'reading',skill:'comprehension',
    guide:[
      'Sépare ce que le texte dit, ce que tu déduis et ce que tu proposes comme interprétation.',
      '« Une flaque brillait sous le parapluie fermé. » La flaque est écrite dans le texte. On peut en déduire que le parapluie était mouillé. On ignore pourquoi il a été fermé.',
      ['Repérage : un détail exprimé','Inférence : une conclusion tirée d’indices','Interprétation : une lecture argumentée'],
      'Relis le passage où apparaissent les faits et les paroles.',
      'Rapproche deux indices et demande-toi ce qu’ils permettent de conclure.',
      'Pour une interprétation, explique le lien entre le passage et l’idée que tu défends.',
      'Plusieurs interprétations sont recevables quand chacune s’appuie sur le texte.',
    ],
    models:{
      explicite:['03.47* 03.56* 04.00* 04.14*','14.47* 15.03* 15.07*','14.47* 15.03* 15.07*'],
      inference:['03.56* 04.00* 04.14* 04.20*','14.47* 14.49* 15.03* 30.09*','14.47* 14.49* 15.03* 31.20*'],
      preuves:['04.01* 04.02* 04.03* 04.14*','14.49* 15.05* 16.49* 29.58*','14.49* 15.05* 16.49* 31.44*'],
      formes:['04.03* 06.19* 06.30* 06.41*','15.36* 16.03* 16.42* 16.51*','15.36* 16.03* 16.42* 16.51*'],
      sources:['','15.36* 30.32* 30.37*','15.36* 32.10* 32.13*'],
    },
  },
  {id:'ecritscollege',label:'Préparer, réviser et argumenter à l’écrit',chapter:'writing',skill:'writing',
    guide:[
      'Un brouillon permet de choisir les idées, puis de vérifier si elles répondent au destinataire et à la consigne.',
      'Pour défendre l’ouverture d’une cour ombragée, « je le veux » donne une opinion. « L’ombre permet de rester dehors les jours chauds » apporte une raison.',
      ['Thèse : la position défendue','Argument : une raison','Exemple : un cas précis qui éclaire la raison'],
      'Identifie le lecteur et le but de l’écrit.',
      'Organise les idées et sépare les faits, les hypothèses et le point de vue.',
      'Relis l’enchaînement, les reprises et la ponctuation. Garde une trace de ta révision.',
      'Une justification complète et une réécriture personnelle nécessitent une relecture humaine.',
    ],
    models:{
      organiser:['09.48* 09.49* 09.50* 09.53* 10.00*','17.31* 18.05* 18.11* 18.43* 18.46* 18.50* 18.53*','17.31* 18.05* 18.11* 18.43* 18.46* 18.50* 18.53*'],
      argumenter:['09.49* 10.01*','17.24* 19.15* 20.03* 20.05* 20.08*','17.24* 18.08* 19.15* 20.03 20.05* 20.08*'],
      reviser:['10.04* 10.05* 10.06*','18.59* 19.01* 19.06* 19.10* 19.53*','18.59* 19.01* 19.06* 19.10* 19.53*'],
    },
  },
]

const byId=new Map(readingTopics4.map(t=>[t.id,t]))
export const readingTopic4=id=>byId.get(id)
export function readingModels4(topic,grade){
  const pos=readingGrades4.indexOf(grade)
  return Object.entries(topic.models).flatMap(([model,byGrade])=>byGrade[pos]?[[model,byGrade[pos].split(' ')]]:[])
}
export function readingNote4(id,grade){
  const topic=readingTopic4(id)
  if(!topic||!readingGrades4.includes(grade)) return undefined
  const prefix=grade==='5e'?'F4-':'O-'
  const readingIds4=[...new Set(readingModels4(topic,grade).flatMap(([,refs])=>refs.map(ref=>prefix+ref.replace('*',''))))]
  return {position:'Acquisition',readingIds4,
    pages:[...new Set(readingIds4.map(ref=>Number(ref.split('-')[1].split('.')[0])))].sort((a,b)=>a-b),
    objective:topic.guide[0],progression:'Trois paliers. Lire une œuvre entière, interpréter librement et prendre la parole en atelier accompagné.'}
}
