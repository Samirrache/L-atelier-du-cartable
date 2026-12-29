import { readingCorpus } from './reading-bank.js'

const gradeGuides={
  CM1:{
    route:['03.64 04.36 04.37 04.38 04.39',
      'Choisis avec la classe au moins deux œuvres du patrimoine et cinq ouvrages de jeunesse. Sur ta feuille, note les titres, le genre et une page qui t’a marqué. À la prochaine rencontre, rapproche cette page d’une œuvre lue en classe ou d’une expérience.'],
    voice:['04.12 04.13 04.15 04.16 04.19 04.20 04.22 12.04','lanterne',110,
      'Lis silencieusement une page choisie par l’adulte. Sur le passage d’entraînement ci-dessous, marque au crayon les groupes de sens. Lis-le à un proche à une voix qu’il peut entendre sans effort.'],
    culture:['04.25 06.41 06.47 07.00 07.05 07.11 07.16','lanterne murmure longuevue tourte pochevent doublure',
      'Compare une héroïne qui aide, un meuble qui parle et une narratrice qui veille sur le port. Explique une décision dans la fable de la tourte. Choisis ensuite une image du poème, ou joue la scène où Nora propose d’échanger les rôles.'],
    copy:['09.53 09.54',
      'À la sortie de l’école, le vent soulève les feuilles. Près du portail, Inès tient son carnet à deux mains.',
      'Marque les groupes de mots d’un trait léger. Lis un groupe, cache-le, copie-le, puis vérifie-le avant de passer au suivant.'],
    write:['09.57 09.58 09.59 09.60 09.63 09.64 09.65 09.66 09.67 09.68',
      'Prépare un avis pour dire si la lumière de Lou est utile. Écris une raison. Rédige ensuite quatre à six phrases qui racontent ce que ferait un autre voisin.',
      ['Note trois faits utiles du récit de Lou. Barre les détails dont tu n’as pas besoin.',
        'Explique ta raison à un camarade puis reformule-la en une phrase. Utilise « parce que ». Note l’essentiel de l’échange.',
        'Prépare ton brouillon. Relis-le une fois seul, puis améliore une phrase après un retour.'],
      ['J’ai dit qui agit, dans quel ordre et pourquoi.', 'J’ai repris les personnages sans rendre les pronoms ambigus.',
        'J’ai vérifié les majuscules, la ponctuation et au moins un accord. Je peux montrer le changement après le retour.']],
    dictation:[
      'Avant la nuit, les petites lumières brillent près du pont. La gardienne ferme la porte.',
      ['Écris deux phrases. Marque les majuscules et les points. Relis les groupes nominaux et les verbes.'],
      ['« Les petites lumières » est au féminin pluriel.', '« Brillent » s’accorde avec « les petites lumières ».', '« La gardienne ferme » reste au singulier.']],
    listen:['11.70 11.71 11.72 11.73 11.74',
      ['Interviewer. — À quel moment les bénévoles peuvent-ils venir à la serre ?', 'Jardinier. — Samedi à neuf heures. Apportez des gants. En cas de pluie, nous trierons les graines dans le local.', 'Interviewer. — À quoi servira le tri ?', 'Jardinier. — Nous préparerons des sachets à donner aux familles.'],
      ['Avant l’écoute, écoute la question de départ. Après, redis quand on vient, quoi apporter et ce qui change s’il pleut.',
        'Explique quel indice montre que les personnes se répondent. Dis ce qui t’a donné envie d’en savoir plus.'],
      ['Le rendez-vous est samedi à neuf heures. Les bénévoles apportent des gants.', 'Le tri se fera dans le local s’il pleut.', 'L’élève repère les questions et réponses de l’entretien, puis formule une réaction personnelle.']],
    speak:['12.02 12.04 12.05 12.09 12.10 12.13 12.14',
      'Raconte à une autre classe l’épisode du pont. Prépare deux étapes dans ta tête, puis lis à voix haute les paroles du voisin.',
      ['Annonce le lieu et la difficulté. Raconte ce que Lou décide et pourquoi. Pour finir, lis les paroles du voisin de façon audible.',
        'Reprends une phrase de présentation si un auditeur n’a pas compris.'],
      ['Le récit suit une chronologie compréhensible.', 'La voix et les mots sont adaptés au public.', 'L’élève sait indiquer une chose réussie et une chose à améliorer.']],
    discuss:['12.08 12.09 12.12 12.13',
      'Au sujet de la fable de la tourte, discute en petit groupe de la réaction de la pie. Tour à tour, donne un avis et reprends une idée déjà énoncée.'],
  },
  CM2:{
    route:['04.00 05.07 05.18 05.19 05.20 05.21',
      'Planifie avec la classe au moins trois œuvres du patrimoine et quatre ouvrages de jeunesse. Fais varier le genre et choisis au moins un titre pour le plaisir. Lis un extrait plus long seul, note l’endroit où tu as eu besoin de relire, puis compare un passage à une autre œuvre et à une expérience.'],
    voice:['04.43 04.44 04.46 05.02 05.03 05.04 12.27','balises',120,
      'Lis certaines pages silencieusement, puis prépare un passage plus long qu’au CM1. Dans l’extrait ci-dessous, marque les pauses de sens, les liaisons utiles et les passages qui changent de rythme. Lis à un camarade, puis reprends deux phrases.'],
    culture:['05.07 05.08 06.41 06.47 07.00 07.05 07.11 07.16','balises valisehiver cargaison carrefour repetitions',
      'Comparer Inès et Salomé permet de discuter des façons d’aider. Fais entendre une strophe du poème du navire et explique ce que devient la pièce. Compare les choix de Léna au carrefour. Joue ensuite comment Malik ose prendre un rôle devant le public. Reformule l’essentiel d’une histoire en deux phrases, en distinguant ce qui est écrit et ce que tu déduis.'],
    copy:['09.72 09.73',
      'Dans le carnet, les élèves notent la date, le lieu et les espèces observées. À la fin de la matinée, chaque groupe compare ses notes avec celles de ses voisins.',
      'Repère les groupes de sens, la virgule et les accords. Copie par groupes sans retourner au modèle lettre par lettre. Relis en comparant chaque phrase, puis vérifie la présentation.'],
    write:['10.02 10.03 10.04 10.05 10.08 10.09 10.11 10.12 10.13 10.14',
      'Écris à un camarade absent pour lui expliquer ce que le journal et le carnet d’observation permettent de savoir. Rédige ensuite un bref dialogue entre deux observateurs.',
      ['Place dans deux colonnes une information commune et une information précise de chaque document.',
        'Fais un petit schéma ou écris une courte synthèse. Explique pourquoi on ne peut pas compter tous les oiseaux du vallon à partir du carnet.',
        'Dans le dialogue, indique qui parle. Demande à un camarade de signaler une reprise ambiguë, puis révise.'],
      ['Ma synthèse emploie les deux documents et indique leur limite.', 'Le dialogue précise les interlocuteurs et tient compte du contexte.',
        'Je peux montrer une modification de fond ou de forme après ma relecture.']],
    dictation:[
      'Les élèves ont observé plusieurs oiseaux près de l’étang. Leurs notes précises complètent le relevé.',
      ['Écris les deux phrases que l’adulte va lire. Au retour, contrôle les noms et adjectifs au pluriel, puis les verbes.'],
      ['« Plusieurs oiseaux » et « leurs notes précises » prennent les marques du pluriel attendues.', 'Le sujet « les élèves » commande « ont observé ».', '« Leurs notes précises » commande « complètent ».']],
    listen:['12.18 12.19 12.20 12.21 12.22',
      ['Reportage fictif. « Ce matin, les élèves suivent le guide jusqu’à la haie. On entend un merle pendant qu’ils préparent les jumelles. Le guide leur parle à voix basse pour ne pas effrayer les oiseaux. »',
        '« De retour en classe, ils comparèrent les notes. Deux groupes avaient entendu le merle. Un seul l’avait aperçu derrière les feuilles. »'],
      ['Écoute pour distinguer ce que les enfants entendent de ce qu’ils voient. Reformule en deux phrases ce que le reportage permet d’affirmer.',
        'Dis ce qui donne au passage un air de reportage et ce que cette scène t’évoque.'],
      ['Deux groupes ont entendu le merle. Un seul l’a aperçu.', 'La présence du guide, le cadre et la description de l’observation construisent un reportage.', 'L’adulte observe l’écoute et la reformulation, puis invite à distinguer faits rapportés et impression.']],
    speak:['12.25 12.27 12.28 12.32 12.33 12.36 12.37',
      'Présente le relevé des oiseaux à une autre classe. Explique son résultat puis lis un court passage du reportage en modulant ta voix.',
      ['Prépare trois mots-repères. Distingue la scène, le résultat et la limite du relevé. Termine par une question aux auditeurs.',
        'Après avoir entendu un retour, modifie une phrase ou une pause.'],
      ['La présentation rend les deux sources et la limite compréhensibles.', 'Le débit et les pauses aident l’auditoire.', 'L’élève explique un ajustement effectué après le retour.']],
    discuss:['12.31 12.32 12.35 12.36',
      'Discute de la décision de Léna au carrefour. Présente un argument, invite une personne à répondre et formule un point d’accord du groupe.'],
  },
  '6e':{
    route:['04.03 05.36 05.39 06.05 06.06 06.07 06.09 06.10 06.11 06.12 06.13',
      'Avec le professeur, programme trois œuvres patrimoniales étudiées intégralement en classe et au moins trois œuvres complètes en lecture cursive. Fais varier les références. Au fil des lectures, relève un passage, note ton impression et confronte-la à une autre œuvre ou à une question actuelle.'],
    voice:['05.25 05.27 05.29 05.32 05.33 05.34 05.35 13.04','cordee',130,
      'Lis silencieusement le passage puis prépare un extrait de dix à vingt lignes dans la mise en page de la classe. Repère les groupes de sens et les liaisons. Au moment du dialogue, change le rythme ou le regard sans perdre ta place.'],
    culture:['05.39 05.41 05.44 05.48 06.06 06.10 07.22 07.28 07.34 07.41 07.46','premiereombre orageverre tampon cordee geante',
      'Prends un indice dans chacun des cinq parcours. Compare une explication d’origine, une image poétique, une ruse au théâtre, un choix dans l’aventure et un jugement sur la géante. Rapproche l’un des passages d’une œuvre complète choisie avec la classe.'],
    copy:['10.18 10.19',
      'La barque s’éloignait du quai, tandis que le vent rabattait les vaguelettes vers les pierres. Naomi n’a pas crié. Elle a tendu la perche, a saisi la corde et l’a passée dans l’anneau.',
      'Copie en respectant les groupes de sens et la ponctuation. Garde des marges régulières et des paragraphes lisibles. Compare ce que tu as copié au modèle, puis explique l’une de tes corrections.'],
    write:['10.19 10.22 10.23 10.24 10.25 10.26 10.29 10.30 10.32 10.33 10.34 10.35 10.36',
      'Synthétise l’article de quartier et la note du service municipal sur les arceaux. Ajoute ensuite un paragraphe où tu justifies un avis pour le comité.',
      ['Classe les informations en deux rubriques, ce qui existe et ce qui est à l’essai. Distingue les faits de ton avis.',
        'Rédige ta synthèse et justifie ton point de vue par deux faits exacts. Si un lien de cause est incertain, formule-le comme une hypothèse.',
        'Relis les reprises, l’enchaînement des idées et les accords. Échange ton texte et reporte une correction de ton choix sur le brouillon.'],
      ['Les sources sont distinguées et les idées essentielles hiérarchisées.', 'Mon avis est justifié avec des éléments des documents et se distingue des faits.',
        'J’ai corrigé la cohérence ou la langue et je peux expliquer la modification.']],
    dictation:[
      'Naomi a tendu la perche. Les cordes que les élèves avaient préparées sont restées sèches sur le quai.',
      ['Écris les deux phrases à l’écoute. Repère les sujets, les auxiliaires et les mots qui commandent les participes passés.'],
      ['« Tendu » suit « a » et n’est pas accordé avec « la perche », COD postposé.', '« Préparées » s’accorde avec « que », qui reprend « les cordes ».', '« Restées sèches » reprend le sujet au féminin pluriel.']],
    listen:['12.41 12.42 12.43 12.45 12.46',
      ['Chronique fictive. « Le sentier de la Falaise des Saules a rouvert jeudi. Le garde propose de s’arrêter à la deuxième balise. Elle marque le point où l’on quitte le chemin stabilisé. Après une averse, l’argile peut coller aux semelles. »',
        'Interviewer. — « Est-ce un conseil pour tous les jours ? »',
        'Le garde. — « Le sol sèche vite par temps clair. Mais plusieurs visiteurs ont glissé hier, alors la précaution vaut surtout en ce moment. »'],
      ['Écoute en cherchant la date de réouverture et le conseil. Explique avec tes mots en quoi le conseil dépend de la météo récente.',
        'Dis ce qui distingue la chronique de l’entretien ajouté. Partage une impression en précisant quel passage l’a déclenchée.'],
      ['Le jeudi est donné explicitement. La deuxième balise fixe un repère.', 'Le lien entre l’averse, la nature du sol et le risque de glissade explique le conseil.', 'L’adulte observe une reformulation fidèle et une réaction appuyée sur un passage.']],
    speak:['13.02 13.04 13.05 13.09 13.11 13.12',
      'Présente deux lectures possibles du geste d’Iris. Fais entendre une réplique devant un public, puis réponds à une question.',
      ['Prépare un fil en trois étapes et deux indices. Fais entendre le contraste entre la didascalie à voix basse et la reprise de la parole par Iris.',
        'Après une question du groupe, précise un argument et explique l’ajustement apporté à ta présentation.'],
      ['L’élève organise et distingue deux lectures étayées.', 'Les pauses et le volume servent le texte et l’auditoire.', 'Le retour du public est pris en compte dans une réponse précise.']],
    discuss:['06.11 13.08 13.09 13.11 13.12 13.13',
      'En groupe, discute de la décision du comité sur les vélos. Reformule le dernier argument avant d’y répondre. Le rapporteur résume le désaccord et le fait sur lequel tout le monde s’accorde.'],
  },
}

const reviewText=[
  'La citation ou le détail donne un appui vérifiable à l’interprétation.',
  'Les différentes lectures argumentées restent recevables. L’adulte demande ce qui les distingue.',
  'La comparaison nomme le genre, le thème ou le passage qui relie les œuvres.',
]
const readerReview=[
  'Titres, genres et mode de lecture sont repérés dans le carnet.',
  'L’élève retrouve un passage, explique une difficulté et dit ce qui lui a donné envie de poursuivre.',
  'Une liste de courts extraits ne remplace jamais le suivi des œuvres complètes lues.',
]
const discussionReview=[
  'L’élève écoute jusqu’au bout, attend son tour et reprend fidèlement une idée précédente.',
  'La réponse distingue un fait, une interprétation et un avis personnel.',
  'Le groupe retient une idée commune et nomme honnêtement ce qui reste en désaccord.',
]

export function readingWorkshops(grade){
  const g=gradeGuides[grade]
  if(!g) return []
  const text=id=>readingCorpus(grade).find(item=>item.id===id)
  const [voiceRefs,voiceText,pace,voiceCue]=g.voice
  const [cultureRefs,cultureTexts,cultureCue]=g.culture
  const [copyRefs,copyText,copyCue]=g.copy
  const [writingRefs,writingCue,writingModel,writingReview]=g.write
  const [listenRefs,listenTexts,listenGuide,listenReview]=g.listen
  const [listenScript,dictationGuide,dictationReview]=g.dictation
  const [speakRefs,speakCue,speakModel,speakReview]=g.speak
  const workshop=(key,title,domain,refs,cue,model,review,settings={})=>({
    key:'lecture-'+key,title,domain,refs:refs.split(' ').filter(Boolean),cue,model,review,physical:true,...settings,
  })
  const items=[
    workshop('carnet','Tenir un carnet de lecteur','Lecture',g.route[0],g.route[1],
      ['Titre et auteur • Genre • Œuvre lue entièrement ou passage • Lecture en classe ou cursive.',
        'Recopie une citation courte ou indique une page. Note une question à discuter.'],readerReview,{lines:5}),
    workshop('mise-en-voix','Préparer puis faire entendre une lecture','Lecture',voiceRefs,voiceCue,
      [text(voiceText).title,...text(voiceText).lines],
      ['L’adulte distingue une difficulté de déchiffrage, un oubli de liaison et une pause de sens.',
        'Le rythme et la voix sont adaptés au texte et au public. L’adulte choisit ensuite un texte inédit pour observer la fluence.',
        'Repère moyen de fin d’année prévu au programme : '+pace+' mots correctement lus par minute. Après une minute, l’adulte observe les mots lus correctement sur un texte adapté, sans note produite par l’application.',
        ...(grade==='CM1'?['Reviens sur quelques mots fréquents dont la graphie peut surprendre, comme « monsieur », « femme » et « second ». Vérifie leur reconnaissance à distance.']:[])]),
    workshop('liens','Lire et comparer des œuvres et des genres','Culture littéraire et artistique',cultureRefs,cultureCue,
      cultureTexts.split(' ').flatMap(id=>{
        const passage=text(id)
        if(passage.genre==='poème') return [passage.title+' · Poème',...passage.lines.slice(0,passage.lines.indexOf(''))]
        return [passage.title+' · '+passage.genre+' — '+passage.lines[0]]
      }),
      reviewText,{lines:4}),
    workshop('copie','Copier, comparer et relire','Écriture',copyRefs,copyCue,[copyText],
      ['L’adulte observe la lisibilité et la régularité des lettres, des espaces et des lignes.',
        'L’élève compare sa copie au modèle, relit la ponctuation et corrige une omission ou une graphie.',
        'Le temps de copie et la façon de mémoriser les groupes s’observent pendant l’activité.'],{lines:7}),
    workshop('brouillon','Du brouillon à une version relue','Écriture',writingRefs,writingCue,writingModel,writingReview,{lines:8}),
    workshop('dictee','Dictée avec feuille élève séparée','Écriture',({CM1:'09.66',CM2:'10.11','6e':'10.33'})[grade],
      'Prépare ton crayon et écoute la première lecture sans écrire.',[listenScript],dictationReview,
      {lines:7,privateModel:true,splitSupport:true,studentGuide:dictationGuide}),
    workshop('ecoute','Écouter un message lu par un adulte','Oral',listenRefs,
      'Demande à un adulte de lire le message hors de ta vue, à un rythme naturel. Écoute une fois pour comprendre, puis une seconde fois pour vérifier.',
      listenTexts,listenReview,{lines:5,privateModel:true,splitSupport:true,studentGuide:listenGuide}),
    workshop('expose','Préparer une prise de parole','Oral',speakRefs,speakCue,speakModel,speakReview),
    workshop('debat','Répondre à un avis dans un échange','Oral',g.discuss[0],g.discuss[1],
      ['Amorces possibles « Si j’ai bien compris… », « Je suis d’accord sur… », « Je vois une limite… ».'],discussionReview),
  ]
  if(grade==='6e') items.push(workshop('image','Interpréter une image fixe','Lecture','05.48 06.02',
    'Observe la scène ou écoute sa description. Sépare ce qui est visible de ce que tu imagines. Justifie au moins une hypothèse avec un détail.',
    ['Le banc, l’arbre et la cabane forment le décor. La flaque et l’arrosoir sont deux indices qui peuvent donner lieu à différentes hypothèses.',
      'On peut par exemple supposer qu’il a plu ou que le jardin a été arrosé. Indique ce qui permettrait de vérifier chaque hypothèse.'],
    ['L’élève retrouve deux éléments de la scène, visuellement ou dans sa description.',
      'L’hypothèse s’appuie sur un détail précis. Elle reste révisable.',
      'L’adulte accueille les lectures différentes qui restent compatibles avec les indices.'],{art:'scene',lines:4}))
  return items
}
