export const languageGrades4=['5e','4e','3e']

// Suffixes 13A dans l’ordre 5e, 4e, 3e. * indique un appui sur une composante.
const groups=[
  ['syntaxeconfirmee','Classes de mots, groupes et propositions','grammar','syntax',[
    'Distingue la classe d’un mot de la fonction du mot ou du groupe.',
    'Dans « Le journal que tu lis paraît chaque semaine », le pronom relatif « que » reprend « le journal ». Il est COD de « lis ».',
    ['Le journal que tu lis : groupe sujet','que tu lis : proposition subordonnée relative','que : pronom relatif, COD de « lis »'],
    'Repère les verbes conjugués et les limites des groupes.',
    'Observe ce que le groupe complète et essaie une manipulation.',
    'Relis la consigne pour savoir si elle demande une classe, une fonction ou un lien.',
  ],{
    roles:['16.51* 16.52* 17.00* 17.37*','21.26* 22.13 22.17 22.27*','22.23 22.27*'],
    classes:['17.02 17.03 17.04* 17.05*','22.28*',''],
    propositions:['16.45 16.46* 16.47* 17.02* 17.05*','21.26* 23.03 23.08* 23.13* 23.15*','23.08* 23.13* 23.15*'],
  }],
  ['parolesetphrases','Ponctuer et rapporter des paroles','grammar','syntax',[
    'Avant de ponctuer ou de rapporter des paroles, repère qui parle, à qui et à quel moment.',
    '« Je suis prêt », dit Yanis. Au discours indirect, on peut écrire « Yanis dit qu’il est prêt. »',
    ['Discours direct : paroles citées','Discours indirect : paroles intégrées à la phrase'],
    'Repère le locuteur, le destinataire et le moment.',
    'Vérifie les pronoms, les repères de temps et la ponctuation qui convient.',
    'Relis la phrase pour voir si elle conserve la même information.',
  ],{
    punctuation:['16.42* 16.43* 16.44*','23.20* 26.16*','23.20* 26.16*'],
    reported:['17.13 17.14*','21.36* 26.14*','21.36* 26.14*'],
    register:['14.03* 17.09*','21.34* 21.45* 25.72','21.34* 21.45* 25.72*'],
  }],
  ['accordscomplexes','Accords dans la phrase et participe passé','grammar','grammar',[
    'Repère le mot qui commande l’accord et vérifie le lien syntaxique.',
    'Dans « Les consignes, je les ai relues », le COD « les » reprend « les consignes ». Il est placé avant le participe passé.',
    ['« les » : COD de « ai relues »','« consignes » : féminin pluriel','écrire « relues »'],
    'Repère le sujet, le nom ou le COD dont dépend la terminaison.',
    'Vérifie la place du COD et l’auxiliaire s’il y a un participe passé.',
    'Relis les marques du genre, du nombre et de la personne.',
  ],{
    nominal:['17.30*','23.25* 23.27*','23.25* 23.27*'],
    subject:['17.32','22.13* 23.36*','23.36*'],
    attribute:['17.31 17.34* 17.37*','','23.34'],
    participle:['17.34*','23.31* 24.09*','23.31* 24.09*'],
  }],
  ['tempsetdiscours','Former et interpréter les temps verbaux','grammar','grammar',[
    'Observe l’auxiliaire et le participe passé pour identifier un temps composé.',
    'Dans « Nous avions fermé le volet », « avions » est à l’imparfait. La forme entière est au plus-que-parfait.',
    ['avions : auxiliaire avoir','fermé : participe passé','avions fermé : plus-que-parfait'],
    'Repère le temps, la personne et la forme à produire ou à analyser.',
    'Pour un temps composé, commence par identifier ou conjuguer l’auxiliaire.',
    'Contrôle les accents et relis la phrase pour expliquer l’emploi.',
  ],{
    forms:['17.20* 17.22* 17.23*','24.02* 24.09* 24.22* 24.23* 24.24*','24.02* 24.09* 24.22* 24.23* 24.24*'],
    morphology:['17.18','23.43 23.49*','23.43* 23.49*'],
    value:['17.26* 17.27*','24.27* 24.29* 24.37* 24.40*','24.27* 24.29* 24.37* 24.40*'],
    voice:['','22.20* 24.12* 26.19*','24.12* 26.19*'],
  }],
  ['motsencontexte','Sens, formation et orthographe des mots','reading','lexicon',[
    'Le contexte indique le sens d’un mot. Le radical et les affixes donnent d’autres indices.',
    'Dans « déplier », le préfixe « dé- » marque l’action inverse de « plier ».',
    ['dé- : préfixe','plier : base verbale','déplier : ouvrir ce qui était plié'],
    'Lis la phrase et situe le sens du mot dans ce contexte.',
    'Cherche un élément connu dans le mot ou vérifie dans un dictionnaire.',
    'Vérifie que la graphie et le sens conviennent avant de réutiliser le mot.',
  ],{
    context:['13.39* 13.46* 13.52 14.02* 14.04*','25.03* 25.25* 25.30* 25.77*','25.03* 25.25* 25.30* 25.77*'],
    wordparts:['13.48* 13.53 13.54* 14.08* 14.09 14.10* 14.12*','24.42* 24.45* 24.48* 25.13* 25.22','24.42* 24.45* 25.13* 25.22*'],
    spelling:['14.15* 14.16* 14.17*','24.42* 24.45* 24.47* 24.48*','24.42* 24.45* 24.47*'],
    dictionary:['13.46* 13.49*','25.08* 25.35*','25.08* 25.35*'],
  }],
]
export const languageTopics4=groups.map(([id,label,chapter,skill,guide,models])=>({
  id,label,chapter,skill,guide,models,
}))
const topics=new Map(languageTopics4.map(t=>[t.id,t]))
export const languageTopic4=id=>topics.get(id)
export function languageModels4(topic,grade){
  const pos=languageGrades4.indexOf(grade)
  return Object.entries(topic.models).flatMap(([model,refs])=>refs[pos]?[[model,refs[pos].split(' ')]]:[])
}
export function languageNote4(id,grade){
  const topic=languageTopic4(id)
  if(!topic||!languageGrades4.includes(grade)) return undefined
  const prefix=grade==='5e'?'F4-':'O-'
  const languageIds4=[...new Set(languageModels4(topic,grade).flatMap(([,refs])=>refs.map(ref=>prefix+ref.replace('*',''))))]
  return {position:'Acquisition',languageIds4,
    pages:[...new Set(languageIds4.map(ref=>Number(ref.split('-')[1].split('.')[0])))].sort((a,b)=>a-b),
    objective:topic.guide[0],progression:'Trois paliers. Produire, justifier et réviser des textes avec un adulte.'}
}
