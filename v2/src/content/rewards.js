// Les deux formulations s'adressent respectivement au primaire et au collège.
export const awards={
  start:{
    title:'Premier pas',meaning:'Tu vas au bout de ta séance.',
    condition:'Terminer une première séance, quel que soit le résultat.',
    messages:['Bravo pour ta première séance !','Première séance terminée. Beau départ !'],
  },
  effort:{
    title:'Persévérance',trophy:true,meaning:'Tu prends le temps de reprendre une notion.',
    condition:'Travailler une même notion de la même classe dans deux séances datées.',
    messages:['Bravo pour tes efforts !','Tu persévères à ton rythme. Bien joué !'],
  },
  step:{
    title:'Un pas de plus',meaning:'Tu réussis un nouvel exercice après une erreur.',
    condition:'Dans une autre séance, réussir sans aide un exercice inédit de la même notion, au même niveau.',
    messages:['Tes efforts portent leurs fruits !','Tu as réussi sur un nouvel exemple. Bravo !'],
  },
  roots:{
    title:'Racines solides',trophy:true,meaning:'Tu consolides tes connaissances sur des exercices variés.',
    condition:'Sur une notion de français ou de maths, réussir au moins 4 exercices sur 5 différents sans aide, avec des réussites dans plusieurs séances au même niveau.',
    messages:['Bravo, tes connaissances grandissent !','Tes réussites se confirment sur des exercices variés.'],
  },
  repair:{
    title:'Nouveau regard',meaning:'Tu as retravaillé une erreur avec succès.',
    condition:'Réussir un essai du carnet, avec ou sans aide, sur le même exercice ou un exercice similaire.',
    messages:['Tu as appris de ton erreur !','Tu as repris une difficulté et réussi ton essai.'],
  },
  review:{
    title:'Retour aux sources',meaning:'Tu reviens sur ce que tu apprends.',
    condition:'Terminer une séance dans Mes révisions.',
    messages:['Bravo pour ta révision !','Tu as pris le temps de réviser. Beau travail !'],
  },
  explore:{
    title:'Découverte',meaning:'Tu explores des sujets différents.',
    condition:'Travailler deux notions différentes en une ou plusieurs séances terminées.',
    messages:['Une nouvelle découverte dans ton cartable !','Tu élargis tes horizons !'],
  },
  rhythm:{
    title:'À mon rythme',meaning:'Tu reviens quand tu veux.',
    condition:'Terminer une séance à trois dates différentes, même très espacées.',
    messages:['Tu avances à ton rythme, bravo !','Tu as trouvé ton rythme. Bien joué !'],
  },
}
