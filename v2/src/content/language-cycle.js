import { languageTopic4,languageNote4 } from './language4.js'

export const languageClasses=['CM1','CM2','6e']

// Références de l’annexe F3 dans l’ordre CM1, CM2, 6e.
// L’astérisque indique une couverture numérique partielle.
export const languageTopics=[
  {
    id:'phrasescycle',label:'Analyser et transformer des phrases',chapter:'grammar',skill:'syntax',
    guide:[
      'Sépare la nature d’un mot, ce qu’il est, de sa fonction, le rôle qu’il joue dans la phrase.',
      'Dans « Demain, la classe observera des traces », le sujet est « la classe » et « demain » indique le moment.',
      ['la classe → groupe nominal, sujet','observera → verbe conjugué','des traces → groupe nominal, complément d’objet direct'],
      'Lis toute la phrase et repère le verbe conjugué.',
      'Délimite le groupe demandé. Observe sa relation avec le verbe ou le nom.',
      'Vérifie si la consigne demande une nature, une fonction ou une transformation.',
    ],
    models:{
      type:['17.33 17.35','18.51*',''],
      question:['17.36* 17.37*','18.51*',''],
      parts:['17.42 17.43 17.44','19.02 19.03 19.04 19.44','20.14* 20.15 20.23'],
      complements:['17.45 17.46 17.48','19.05 19.06 19.07','20.15 20.16'],
      manipulation:['17.49*','19.08*','20.17*'],
      classes:['17.54 17.57 17.58 17.59','19.14 19.15 19.18 19.19','20.36'],
      pronouns:['17.61 17.62 17.63','19.20 19.21 19.22','20.21 20.22'],
      expansion:['18.02 18.04 18.05','19.25 19.26 19.27','20.23 20.26'],
      clauses:['','19.31','20.31 20.32 20.35 20.36'],
    },
  },
  {
    id:'accordscycle',label:'Raisonner sur les accords',chapter:'grammar',skill:'grammar',
    guide:[
      'Cherche le mot qui commande l’accord avant d’écrire la terminaison.',
      'Dans « Les petites fenêtres restent ouvertes », « fenêtres » est féminin pluriel.',
      ['les petites fenêtres → accords dans le groupe nominal','les fenêtres restent → accord du verbe','les fenêtres restent ouvertes → accord de l’attribut'],
      'Repère les mots à mettre en relation.',
      'Marque le genre, le nombre ou la personne selon les mots concernés.',
      'Relis toute la chaîne des accords après la transformation.',
    ],
    models:{
      inflection:['18.09 18.11 18.12* 18.16 18.30','19.35 19.37* 19.41*','20.40*'],
      nominal:['18.18 18.19 18.21* 18.22','19.40 19.41*','20.40* 20.43'],
      subject:['18.25 18.27* 18.28*','19.44 19.45','20.40* 20.46'],
      participle:['18.26','20.04 20.05','21.06 21.07'],
    },
  },
  {
    id:'verbescycle',label:'Conjuguer et comprendre les temps',chapter:'grammar',skill:'grammar',
    guide:[
      'Pour conjuguer, choisis le temps et la personne. Un temps composé associe un auxiliaire et un participe passé.',
      'Dans « Nous avons fini », « avons » est l’auxiliaire et « fini » est le participe passé du verbe finir.',
      ['nous finissons → présent','nous avons fini → passé composé','nous n’avons pas fini → passé composé à la forme négative'],
      'Repère l’infinitif, le temps et la personne demandés.',
      'Pour un temps composé, conjugue d’abord l’auxiliaire. Relis le participe passé.',
      'Vérifie le radical et la terminaison, y compris les accents.',
    ],
    models:{
      paradigm:['18.40 18.44','19.47','21.04'],
      compound:['18.34','20.02','21.02'],
      negative:['18.36','20.06',''],
      endings:['18.38 18.40 18.41','20.08','21.09 21.10'],
      stems:['18.42','20.09','21.11'],
      temporal:['','','21.12'],
    },
  },
  {
    id:'lexiquecycle',label:'Comprendre et choisir les mots',chapter:'reading',skill:'lexicon',
    guide:[
      'Le contexte aide à choisir le sens d’un mot et sa famille peut aider à l’orthographier.',
      'Une « feuille » peut pousser sur un arbre ou servir à écrire. Dans « une feuille à carreaux », les carreaux aident à choisir le bon sens.',
      ['un arbre et ses feuilles → vocabulaire des sciences','une feuille de papier → support pour écrire'],
      'Lis les mots qui entourent le mot étudié.',
      'Cherche une famille, un indice de sens ou une entrée de dictionnaire.',
      'Relis la phrase pour vérifier que ton choix conserve son sens.',
    ],
    models:{
      context:['14.34 14.35* 14.36 14.44*','14.53 14.54 15.02*','15.11 15.12* 15.23*'],
      meaning:['14.45*','14.58 15.03*','15.25*'],
      family:['14.36 14.40','14.54 14.59','15.16* 15.18'],
      relations:['14.41','','15.19'],
      tools:['','14.55*','15.12* 15.20'],
      spelling:['14.48 14.49','15.07','15.29*'],
    },
  },
]

const topics=new Map(languageTopics.map(topic=>[topic.id,topic]))
export const languageTopic=id=>topics.get(id) ?? languageTopic4(id)

export function languageModels(topic,grade){
  const pos=languageClasses.indexOf(grade)
  return Object.entries(topic.models).flatMap(([model,refs])=>refs[pos]?[[model,refs[pos].split(' ')]]:[])
}

export function languageNote(id,grade){
  if(languageTopic4(id)) return languageNote4(id,grade)
  const topic=languageTopic(id)
  if(!topic || !languageClasses.includes(grade)) return undefined
  const refs=languageModels(topic,grade).flatMap(([,refs])=>refs.map(ref=>ref.replace('*','')))
  return {position:'Acquisition',languageIds:[...new Set(refs.map(ref=>'F3-'+ref))],
    pages:[...new Set(refs.map(ref=>Number(ref.slice(0,2))))].sort((a,b)=>a-b),
    objective:topic.guide[0],progression:'Trois paliers. Réemploi, justifications ouvertes et relecture autonome se prolongent en atelier.'}
}

const lessonExamples={
  phrasescycle:{
    CM2:['Dans « Le long du ruisseau poussent des roseaux », le sujet « des roseaux » est inversé.',
      ['des roseaux → groupe nominal sujet','poussent → verbe au pluriel','le long du ruisseau → complément circonstanciel de lieu']],
    '6e':['Dans « Le vent souffle et la pluie a cessé », chaque proposition contient un verbe conjugué.',
      ['le vent souffle → première proposition','et → conjonction de coordination','la pluie a cessé → deuxième proposition']],
  },
  accordscycle:{
    CM1:['Dans « Les petites fenêtres du grenier claquent », le nom « fenêtres » est féminin pluriel.',
      ['les petites fenêtres → les mots du groupe nominal s’accordent','les fenêtres claquent → le verbe est à la troisième personne du pluriel']],
  },
  verbescycle:{
    CM2:['Dans « Le train partit après que nous avions fermé la porte », « partit » est au passé simple.',
      ['partit → passé simple, troisième personne du singulier','avions fermé → plus-que-parfait','avions → auxiliaire avoir à l’imparfait']],
    '6e':['« Prenez le chemin de gauche » est une consigne à l’impératif. Dans « Vous prendriez ce chemin si la route était barrée », le conditionnel présente un choix soumis à une condition.',
      ['prenez → impératif présent, sujet non exprimé','prendriez → conditionnel présent, avec « vous »']],
  },
}
const cautions={
  phrasescycle:'Un même groupe nominal peut occuper des fonctions différentes selon la phrase.',
  accordscycle:'Le nom le plus proche du verbe ne commande pas forcément son accord.',
  verbescycle:'Respecte la personne demandée. Relis les accents et l’auxiliaire, s’il y en a un.',
  lexiquecycle:'Un mot de la même famille aide à lire ou à écrire. Il n’a pas toujours le même sens.',
}

export function languageLesson(id,grade){
  const [rule,example,diagram,first,next,summary]=languageTopic(id).guide
  const [classExample,classDiagram]=lessonExamples[id]?.[grade]??[example,diagram]
  return {rule,example:classExample,diagram:classDiagram,steps:[first,next],summary,caution:cautions[id] ?? "Vérifie le contexte avant d’appliquer la règle."}
}
