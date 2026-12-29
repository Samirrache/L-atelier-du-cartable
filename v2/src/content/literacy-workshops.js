import { texts } from './literacy-texts.js'

// Activités avec un adulte. Ces consignes ne passent pas par le moteur de score.
const handText={
  CP:['Mila pose sa tulipe près du pot.','Elle arrose la terre.','La tulipe reste au soleil.'],
  CE1:['Lina ouvre le carnet du jardin.','Elle écrit la date et le nom de la plante.','Elle regarde la couleur des feuilles.',
    'Son voisin dessine la tige.','Les deux élèves comparent leurs notes.','Ils rangent le carnet sur l’étagère.'],
  CE2:['Ce matin, la classe visite le jardin.','Près de l’entrée, deux élèves repèrent les outils.','Plus loin, une ardoise indique la date des semis.',
    'Au pied du mur, les jeunes plants sont à l’abri.','Nora photographie une pousse avec l’adulte.','Adam la dessine dans son carnet.',
    'De retour en classe, ils relisent leurs notes.','Ils distinguent les faits et leurs idées.','Ils préparent un court compte rendu.',
    'Demain, ils présenteront leurs observations.'],
}
const poems={
  CP:['Un petit pas dans la cour,','Un sourire pour le jour,','Une feuille sur le banc,','Un nuage tout blanc.'],
  CE1:['Le vent soulève un coin de page,','Puis se faufile sous un banc.','Il emporte au bord du chemin','Un papier léger dans sa main.'],
  CE2:['Le jour avance à pas feutrés.','Le port s’étire entre deux rives.','Une corde grince contre un quai,','Puis le silence tourne la page.','Au loin, l’eau garde la dernière étoile.'],
}
const writingPlan={
  CP:'Écris une à cinq lignes. Dans le jardin après la pluie, Lila découvre une petite trace. Dis ce qu’elle voit puis ce qu’elle fait. Un adulte peut écrire une phrase que tu lui dictes avant que tu écrives la tienne.',
  CE1:'Écris d’abord une à trois phrases. Dans le jardin après la pluie, Lila découvre une petite trace. Ajoute ensuite, si tu peux, ce que fait son camarade. Relis la suite avec « d’abord », « puis » ou « enfin ».',
  CE2:'Prépare une dizaine de lignes pour le journal de la classe. Raconte comment deux élèves ont remarqué un changement dans le jardin. Dis ce qu’ils ont observé, comment ils l’ont vérifié et ce qu’ils souhaitent faire ensuite.',
}
const readingGuide={
  CP:'Choisissez un passage dont les sons ont déjà été étudiés, ou lisez le texte à l’enfant avant une relecture accompagnée. Pour une lecture à voix haute, relever séparément les mots lus avec et sans préparation.',
  CE1:'Proposez une première lecture, puis une relecture en marquant les groupes de souffle. Relevez les hésitations et observez l’effet des signes de ponctuation.',
  CE2:'Proposez un extrait nouveau, puis laissez le relire et préparer des liaisons ou un changement de ton. Demandez de justifier un choix de lecture en s’appuyant sur le texte.',
}
const speakingPlan={
  CP:'Dis de qui ou de quoi tu parles. Choisis deux détails de l’image. Dis où ils se trouvent, puis raconte ce qui pourrait se passer ensuite. Essaie une autre formulation si ton camarade ne comprend pas.',
  CE1:'Décris d’abord l’ensemble, puis situe deux détails. Raconte une action qui aurait pu précéder l’image et annonce une suite. Utilise un repère de temps pour que l’auditeur suive.',
  CE2:'Commence par ce que tu vois, puis indique ce que tu supposes. Justifie une interprétation avec deux indices. Demande un autre avis, reformule-le et réponds en tenant compte de ce qui a été dit.',
}
export function literacyWorkshops(grade) {
  if (!Object.hasOwn(handText,grade)) return []
  const [title,,excerpt]=texts[grade][0]
  return [
    {key:'voix',title:'Préparer une lecture à voix haute',domain:'Lecture',
      cue:readingGuide[grade],model:[title,excerpt],
      review:['Lire les mots avec exactitude.','Marquer les pauses.','Faire entendre le sens de la phrase.']},
    {key:'livres',title:'Choisir un livre et en parler',domain:'Lecture',
      cue:'À la bibliothèque, choisis deux livres de genres différents. Regarde leur couverture, leur titre et quelques pages. Choisis celui que tu veux lire. Après la lecture, raconte un passage et rapproche-le d’une autre lecture ou d’une expérience.',
      model:['Mon livre : …','Je l’ai choisi parce que…','Ce passage me rappelle…'],
      review:['Dire pourquoi ce livre a été choisi.','Nommer un passage précis.','Faire un lien et l’expliquer.']},
    {key:'geste',title:'Tracer et copier à la main',domain:'Écriture',
      cue:'Observe les lettres modèles, puis essaie sur les lignes. L’adulte montre où commencer et quand lever le crayon. Enchaine les lettres de « li », puis copie « lu » et « lulu ». L’adulte propose le tracé de la majuscule de « Lulu ». Les modèles montrent quelques gestes, que l’adulte adapte au lignage de la classe.',
      model:grade==='CP'?['i · u · l · li · lu','Lulu lit.']:['i · u · l · li · lu','L : Lulu lit à la bibliothèque.'],art:'cursive',
      lines:3,review:['Respecter le lignage.','Enchainer les lettres sans les déformer.','Comparer les lettres et les accents au modèle.']},
    {key:'copie',title:'Copier un court passage et le relire',domain:'Écriture',
      cue:'Lis le passage. Copie des groupes de mots, puis compare chaque ligne au modèle. Reviens aux mots difficiles et corrige au crayon.',
      model:handText[grade],lines:handText[grade].length,
      review:['Vérifier les mots et les accents.','Reprendre les signes et les espaces.','Vérifier les retours à la ligne.']},
    {key:'auteur',title:'Préparer, écrire et relire un texte',domain:'Écriture',
      cue:writingPlan[grade],model:['Qui ? Où ? Que se passe-t-il ?','Je mets mes idées dans l’ordre avant d’écrire.'],
      lines:grade==='CP'?5:grade==='CE1'?7:10,
      review:['Mon texte répond à la consigne.','Je relis l’ordre des idées.','Je vérifie les phrases, les mots et les accords déjà étudiés.']},
    {key:'dire',title:'Décrire une scène et échanger',domain:'Oral',
      cue:speakingPlan[grade],art:'scene',model:['À un ami : « Tu peux me montrer le chemin ? »',
        'À une personne inconnue : « Bonjour, pourriez-vous m’indiquer le chemin ? »'],
      review:['Nommer les éléments et les situer.','Parler assez clairement pour être compris.','Écouter et répondre au propos de l’autre.']},
    {key:'reciter',title:'Mémoriser et dire un texte',domain:'Oral',
      cue:'Écoute ou lis le court poème. Répète-le par petits groupes de mots. Ferme le modèle, dis le poème à un adulte, puis recommence en changeant le débit ou le ton.',
      model:poems[grade],review:['Restituer les mots dans l’ordre.','Respirer entre les groupes de mots.','Observer si l’auditeur comprend.']},
    {key:'ecouter',title:'Écouter, reformuler et vérifier',domain:'Oral',
      cue:'L’adulte lit le message sans le montrer. Reformule les informations importantes. Exécute la consigne avec le matériel, puis explique ce que tu as retenu. L’adulte relit le message pour vérifier.',
      model:grade==='CP'?['Prends ton cahier. Pose-le sur la table puis ouvre-le à une page libre.']:
        grade==='CE1'?['Place deux jetons dans la boîte. Ensuite, pose la feuille à droite. Avant de ranger le matériel, montre à ton voisin le dessin en haut de la feuille.']:
        ['Pose le plan au milieu. Le point de rendez-vous est d’abord indiqué près du banc, mais il est déplacé sous le préau si la pluie commence. Reformule où tu iras dans les deux situations. Justifie chaque réponse.'],
      privateModel:true,review:['Donner les informations importantes.','Respecter l’ordre ou la condition.','Redire avec ses propres mots.']},
  ]
}
