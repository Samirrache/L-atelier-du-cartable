import { readingNote } from './reading-cycle.js'
import { languageNote } from './language-cycle.js'
import { literacyNote } from './literacy.js'
import { frenchNote } from './french-cycle.js'
import { spaceNote } from './space.js'
import { note2 } from './numbers2.js'
import { note3 } from './numbers3.js'
import { spaceNote3 } from './space3.js'
import { dataNote } from './data-cycle.js'
import { pilotNote } from './pilot.js'
// Notes éditoriales sur les exercices, distinctes des textes officiels.
// Les pages sont comptées dans les PDF, couverture comprise. La première
// entrée désigne l’ancrage, les suivantes les acquis ou limites utiles.
const acquisition = (pages, objective, progression) => ({position:'Acquisition', pages, objective, progression})
const revision = (pages, objective, progression) => ({position:'Révision', pages, objective, progression})

const CP = {
  addition: acquisition([5,6,7], 'Additionner deux entiers dans le champ de 100.', 'Totaux jusqu’à 10, 20 puis 100. Pas de technique posée imposée.'),
  soustraction: acquisition([5,6,8], 'Relier retrait et addition inverse.', 'Nombre de départ limité à 10, 20 puis 100. Appui sur la dizaine ou manipulation possible.'),
  complement: acquisition([6], 'Compléter une égalité additive ou atteindre la dizaine suivante.', 'Cibles de 2 à 5, puis 10, puis 20 à partir de 11 à 19. Pas de chronométrage.'),
  comparaison: acquisition([4], 'Ordonner deux nombres avec les signes stricts.', 'Bornes 10, 20, 100. Deux nombres distincts, sans test de l’égalité.'),
  suite: acquisition([4,5], 'Continuer une suite de nombres entiers jusqu’à 100.', 'Pas de 1, 2 puis 10. Règle donnée, uniquement dans le sens croissant.'),
  billes: acquisition([8,9], 'Chercher le tout dans un problème additif à une étape.', 'Deux collections, total maximal de 10, 20 puis 100.'),
}

const CE1 = {
  addition: acquisition([10,13,14], 'Effectuer une somme de deux entiers jusqu’à 1 000.', 'Sommes jusqu’à 20, 100 puis 1 000. Trace intermédiaire possible.'),
  soustraction: acquisition([13,15], 'Effectuer une différence positive jusqu’à 1 000.', 'Départs jusqu’à 20, 100 puis 1 000. Vérification par addition.'),
  produit: acquisition([13,14], 'Donner un produit de deux facteurs de 1 à 10.', 'Tables de 2 et 10, puis 3 et 5, puis 4 et 6 à 9. Sans division écrite.'),
  decomposition: acquisition([10,11], 'Utiliser la position des chiffres pour décomposer un entier.', 'Deux chiffres, trois chiffres, puis centaines plus élevées avec zéros possibles.'),
  double: acquisition([14,16], 'Restituer un double ou la moitié correspondante.', 'Nombres de 1 à 15, puis multiples de 5, puis centaines et demi-centaines.'),
  monnaie: acquisition([19,28], 'Combiner multiplication et soustraction pour rendre la monnaie.', '2, 3 puis 5 articles. Euros entiers, paiement suffisant, sans centimes.'),
  conversion: acquisition([27,28,29], 'Relier unités usuelles et convertir sans tableau.', 'Mètres en centimètres, heures en minutes puis euros et centimes en centimes. Résultat inférieur à 1 000.'),
}

const CE2 = {
  addition: acquisition([19,21,22], 'Additionner des entiers jusqu’à 10 000.', 'Sommes jusqu’à 100, 1 000 puis 10 000. Pas de pose obligatoire.'),
  soustraction: acquisition([19,21,22], 'Soustraire dans le champ des entiers jusqu’à 10 000.', 'Départ jusqu’à 100, 1 000 puis 10 000. Différence positive.'),
  produit: revision([21,22], 'Entretenir les tables de multiplication.', 'Tables 2, 5, 10 puis 3, 4, 6 puis 7 à 9. Sans multiplication posée.'),
  decomposition: acquisition([19], 'Décomposer un entier en unités de numération.', 'Trois chiffres puis quatre, extension aux milliers avec zéros possibles.'),
  double: revision([22,23], 'Consolider les doubles et moitiés usuels.', 'De 1 à 20, puis multiples de 5, puis valeurs choisies jusqu’au double de 600.'),
  monnaie: revision([24,25,30,31], 'Résoudre un problème mixte en deux étapes.', '2, 3 puis 5 articles. Les montants entiers ne couvrent pas les calculs avec centimes.'),
  conversion: acquisition([29,30,31], 'Utiliser les rapports entre unités de longueur, de masse ou de durée.', 'Mètres, heures puis mesures composées en km ou kg. Résultat inférieur à 10 000.'),
}

const CM1 = {
  addition: revision([5,7], 'Consolider le calcul sur les entiers.', 'Totaux jusqu’à 100, 500 puis 1 000, dans le champ des quatre chiffres du début d’année.'),
  soustraction: revision([5,7], 'Contrôler un retrait par l’addition.', 'Départ jusqu’à 100, 500 puis 1 000. Les grands nombres restent à étudier.'),
  produit: revision([7], 'Calculer un produit entier.', 'Premier facteur à deux chiffres croissant, second de 2 à 9.'),
  conversion: revision([16,17,18], 'Convertir en utilisant la relation entre unités.', 'Longueur, durée, puis distances ou masses composées. Aucun tableau.'),
  decimaux: acquisition([6,7], 'Ajouter des décimaux en respectant les rangs.', 'Dixièmes, centièmes, puis partie entière élargie. Jamais de millièmes.'),
  echelle: acquisition([7], 'Multiplier un décimal par 10 ou un entier par 100 ou 1 000.', 'Dixièmes au premier palier. Facteur de départ entier ensuite.'),
  fraction: acquisition([6], 'Déterminer une fraction unitaire d’une quantité.', 'Moitié, quart, dixième. Partage exact et numérateur 1, dénominateur au plus 20.'),
  division: acquisition([7], 'Effectuer une division euclidienne à un chiffre au diviseur.', 'Division exacte, reste possible, puis diviseur 8 ou 9.'),
  proportion: acquisition([26], 'Changer le nombre de lots et le prix dans le même rapport.', '2, 3 ou 5 lots entiers. Raisonnement multiplicatif sans passage imposé à l’unité.'),
  rectangle: acquisition([17], 'Distinguer contour et aire en carreaux de 1 cm².', 'Dimensions croissantes. Rangées décrites ou somme des quatre côtés, sans formule à mémoriser.'),
  duree: revision([17,18], 'Convertir des heures et minutes en minutes.', 'Heures entières, multiples de cinq minutes, puis autres minutes. Aucune heure décimale.'),
}

const CM2 = {
  addition: revision([10,11], 'Entretenir les sommes d’entiers.', '100, 500 puis 1 000. N’évalue pas les grands nombres.'),
  soustraction: revision([10,11], 'Entretenir les différences d’entiers.', '100, 500 puis 1 000. Révision du calcul simple.'),
  produit: revision([11], 'Consolider les produits entiers.', 'Premier facteur à deux chiffres croissant, second de 2 à 9. Sans produit décimal.'),
  conversion: revision([18], 'Justifier les conversions par les relations entre unités.', 'Longueur, durée, puis distance ou masse en unités composées.'),
  decimaux: acquisition([10,11], 'Étendre l’addition aux millièmes.', 'Dixièmes, centièmes puis millièmes. Calcul écrit possible.'),
  echelle: acquisition([11], 'Déplacer les chiffres dans la numération décimale.', 'Décimal multiplié successivement par 10, 100 ou 1 000.'),
  fraction: acquisition([10], 'Appliquer une fraction non nécessairement unitaire à une quantité.', 'Moitié, trois quarts, puis plusieurs dixièmes. Dénominateur au plus 60.'),
  division: revision([11,7], 'Consolider la division euclidienne.', 'Diviseurs de 2 à 9. Ne traite pas la division décimale.'),
  proportion: acquisition([27], 'Utiliser la linéarité en contexte de prix.', 'Double, triple, puis somme de deux lots et de trois lots. Aucun produit en croix.'),
  rectangle: acquisition([18], 'Déterminer l’aire du rectangle et la longueur du contour.', 'Dimensions croissantes. Périmètre par addition, aire en cm² uniquement.'),
  duree: revision([18], 'Exprimer une durée en minutes.', 'Heures entières, multiples de cinq puis minutes quelconques. Les secondes restent à aborder.'),
}

const sixieme = {
  decimaux: revision([14], 'Consolider l’addition des décimaux.', 'Un à trois chiffres après la virgule, sans calculatrice.'),
  echelle: revision([13], 'Automatiser les produits par des puissances de dix.', 'Décimal par 10, 100 puis 1 000.'),
  fraction: acquisition([15], 'Faire opérer une fraction sur un entier.', 'Moitié, trois quarts puis dixièmes. Choix de partages exacts.'),
  division: acquisition([14], 'Donner quotient et reste avec un diviseur inférieur à 100.', 'Diviseurs 2 à 4, 5 à 7 puis 11 à 99.'),
  proportion: acquisition([27], 'Calculer un prix en revenant à l’unité.', 'Double, puis quantités sans rapport entier, avec prix unitaire entier.'),
  rectangle: acquisition([19], 'Calculer aire et périmètre à partir des dimensions.', 'Trois plages de longueurs, sans conversion d’aire.'),
  priorites: revision([11,13], 'Calculer avec une ou deux paires de parenthèses.', 'Produit isolé, somme isolée puis groupes emboîtés. Priorités implicites réservées à la 5e.'),
  somme: revision([15,16], 'Additionner deux fractions positives.', 'Dénominateurs identiques, doubles ou quadruples. Dénominateur final demandé.'),
  duree: acquisition([19,20], 'Convertir entre les systèmes sexagésimal et décimal.', 'Heures puis heures et minutes, puis quarts d’heure en heures décimales.'),
  remise: acquisition([14,16], 'Appliquer un pourcentage puis soustraire la réduction.', '10 %, 25 %, puis 15 % avec centimes possibles.'),
  angle: acquisition([23], 'Utiliser la somme des trois angles du triangle.', 'Multiples de cinq, degrés entiers puis présence d’un angle obtus.'),
  arrondi: acquisition([14], 'Arrondir un décimal positif.', 'Unité, dixième, centième. Convention explicite à mi-distance.'),
}

const revisionSixieme = id => ({...sixieme[id], position:'Révision', document:'m3',
  progression:'Reprise de 6e. '+sixieme[id].progression})

const cinquieme = {
  fraction: revision([8], 'Automatiser la prise d’une fraction simple d’un nombre.', 'Moitié, trois quarts puis dixièmes. Le partage reste exact.'),
  proportion: revision([18], 'Revenir au prix unitaire pour déterminer le prix total.', 'Double puis quantités non multiples. Le prix unitaire reste entier.'),
  priorites: acquisition([7], 'Respecter les priorités opératoires.', 'Produit prioritaire, somme entre parenthèses, puis trois opérations.'),
  somme: revision([8], 'Additionner deux fractions positives.', 'Dénominateurs égaux, doubles puis quadruples. Le cas quelconque reste à traiter.'),
  duree: revisionSixieme('duree'),
  remise: acquisition([18], 'Appliquer un pourcentage en situation.', '10 %, 25 %, puis 15 %. Remise soustraite, sans coefficient multiplicateur.'),
  angle: revision([13], 'Calculer le troisième angle d’un triangle.', 'Multiples de cinq, degrés entiers puis angle obtus. Pas de démonstration.'),
  relatifs: acquisition([8], 'Additionner et soustraire des relatifs.', 'Somme de signes contraires, soustraction, puis somme de deux négatifs. Entiers seulement.'),
  arrondi: revisionSixieme('arrondi'),
}

// L’annexe de 2020 ne partage pas ces objectifs entre les années.
// Deux entrées distinctes du catalogue peuvent travailler la même compétence.
const cycle = (pages, objective, progression) => ({position:'Objectif de cycle', pages, objective, progression})
const ancienCycle = {
  fraction: revision([131,130], 'Calculer avec des rationnels.', 'Moitié, trois quarts puis dixièmes d’un entier. Pas de quantité négative.'),
  proportion: revision([133], 'Trouver une quatrième proportionnelle.', 'Double, puis retour au prix unitaire entier. Pas de fonction linéaire.'),
  priorites: revision([130,131], 'Enchaîner des calculs exacts.', 'Produit prioritaire, somme prioritaire puis trois opérations. Entiers positifs uniquement.'),
  somme: revision([131,130], 'Calculer une somme de rationnels.', 'Dénominateurs égaux, doubles puis quadruples. Sans simplification imposée.'),
  duree: revisionSixieme('duree'),
  remise: revision([133], 'Résoudre un problème de pourcentage.', '10 %, 25 %, puis 15 %. Une seule baisse.'),
  angle: revision([135], 'Utiliser la propriété angulaire du triangle.', 'Multiples de cinq, degrés entiers puis angle obtus. Pas de preuve.'),
  relatifs: cycle([131,130], 'Calculer avec des nombres relatifs.', 'Addition, soustraction puis somme ou produit de deux négatifs. Pas de quotient.'),
  equation: cycle([131,132], 'Résoudre une équation du premier degré.', 'Inconnue à gauche, des deux côtés puis solution négative. Solution entière unique.'),
  developper: cycle([131], 'Appliquer la distributivité simple dans les deux sens.', 'Deux plages de coefficients puis facteur commun imposé. Pas de double distributivité.'),
  pythagore: cycle([135,131], 'Calculer la longueur de l’hypoténuse.', 'Multiples des triplets 3-4-5, 5-12-13, 8-15-17. Sans réciproque ni arrondi.'),
  puissances: cycle([131,130], 'Utiliser la définition des puissances de dix.', 'Produit, quotient avec exposant éventuellement négatif, puis puissance de puissance.'),
  scientifique: cycle([130,131], 'Passer de l’écriture décimale à la notation scientifique.', 'Exposants 4, 7 puis −4. Coefficient positif à deux chiffres significatifs.'),
  arrondi: revisionSixieme('arrondi'),
}

const maths = {CP, CE1, CE2, CM1, CM2, '6e':sixieme, '5e':cinquieme, '4e':ancienCycle, '3e':ancienCycle}

const alphabet = (pages, objective) => revision(pages, objective,
  'Trois mots à comparer. Initiales différentes, puis parfois communes, puis trois premières lettres communes. Sans consultation réelle.')
const accord = (page, objective) => revision([page], objective,
  'Masculin pluriel, féminin singulier, féminin pluriel. Groupe nominal simple isolé, sans justification demandée.')
const formes = 'Présent, futur puis imparfait. Pas de passé composé.'
const college = 'Imparfait, conditionnel présent, passé simple. Quinze verbes hors contexte, sans temps composés.'
const francaisCycle = {
  accord: accord(23, 'Accorder un adjectif dans le groupe nominal. Les expansions complexes restent à étudier.'),
  conjugaison: revision([24], 'Mémoriser une partie des formes simples des trois groupes.', college+' Savoir, falloir et valoir absents.'),
}
const francais = {
  CP: {
    graphie: acquisition([17,4,5], 'Retrouver la graphie d’un mot connu.', 'Lettres, groupes de lettres puis accents et graphies complexes. Après étude des correspondances en classe, avec aide à la lecture.'),
    alphabet: acquisition([16], 'Mobiliser l’ordre alphabétique pour préparer la recherche dans un dictionnaire.', 'Initiales distinctes, parfois communes, puis même initiale. Accompagner la lecture des mots.'),
  },
  CE1: {
    alphabet: alphabet([17,16], 'Préparer la recherche dans un dictionnaire adapté.'),
    accord: acquisition([21], 'Marquer les accords réguliers de l’adjectif.', 'Pluriel en s, féminin en e puis combinaison des deux marques.'),
    conjugaison: acquisition([21], 'Conjuguer être, avoir et deux verbes réguliers du premier groupe.', formes),
  },
  CE2: {
    alphabet: alphabet([18,16], 'Consolider la recherche d’un mot dans le dictionnaire.'),
    accord: acquisition([22], 'Accorder un adjectif dont le féminin s’entend.', 'Masculin pluriel, féminin singulier, puis féminin pluriel. Variations en -ive, -ère ou -euse.'),
    conjugaison: acquisition([22], 'Conjuguer huit verbes irréguliers du troisième groupe, en plus des verbes du CE1.', formes+' Sans deuxième groupe.'),
  },
  CM1: {
    alphabet: {...alphabet([16], 'Réactiver le classement alphabétique du CP.'), document:'f2'},
    accord: accord(18, 'Consolider les variations de l’adjectif en genre et en nombre.'),
    conjugaison: acquisition([18], 'Mémoriser les marques de personne et de temps, dont celles du deuxième groupe.', formes),
  },
  CM2: {
    alphabet: alphabet([14,13], 'Réactiver le classement alphabétique préalable à l’usage du dictionnaire.'),
    accord: accord(19, 'Consolider la chaîne des accords dans le groupe nominal.'),
    conjugaison: acquisition([19,20,18], 'Ajouter le passé simple aux temps étudiés.', 'Présent et futur en révision puis passé simple. Plus-que-parfait absent.'),
  },
  '6e': {
    accord: accord(20, 'Consolider la maîtrise de la chaîne des accords.'),
    conjugaison: acquisition([21,19,18], 'Former le conditionnel présent et consolider les marques des temps du cours moyen.', college),
  },
  '5e': {
    accord: accord(17, 'Entretenir les chaînes d’accord du groupe nominal.'),
    conjugaison: revision([17], 'Consolider la formation des temps simples.', college),
  },
  '4e':francaisCycle, '3e':francaisCycle,
}

// Les pages du calendrier attestent uniquement la rentrée applicable.
// Pour les quiz du cycle 4, les renvois indiquent le contexte thématique.
function culture(grade, id) {
  const history = id==='reperes'
  const c2 = ['CP','CE1','CE2'].includes(grade)
  const c3 = ['CM1','CM2','6e'].includes(grade)
  const timeline = {'5e':[81,82,86], '4e':[82,83,88,89], '3e':[83,84,85,90]}
  const objectives = history ? [
    'Se situer dans la semaine, l’année et l’espace proche.',
    'Situer des monuments, événements et lieux sur une carte ou dans le temps.',
    'Situer des repères du Moyen Âge et des débuts de l’époque moderne.',
    'Situer des repères de la Révolution et du XIXe siècle.',
    'Situer des repères des guerres mondiales et de la construction européenne.',
  ] : [
    'Identifier les sens, quelques animaux et leurs caractéristiques.',
    'Reconnaître les états de l’eau et des objets du Système solaire.',
    'Décrire des changements d’état, les mélanges, le corps et un circuit simple.',
    'Distinguer symboles, unités et grandeurs dont la masse volumique.',
    'Réactiver des notions de matière, électricité et fonctionnement du corps.',
  ]
  const index = c2 ? 0 : c3 ? 1 : ['5e','4e','3e'].indexOf(grade)+2
  const pages = history ? timeline[grade] : grade==='5e' ? [97,99,102,103,112,113] : [98,99,100,101,102,103,112,113]
  return {
    position:'Culture générale', objective:objectives[index],
    ...(c2 || c3 ? {document:'calendar', pages:[c2?1:2]} : {pages}),
    progression:'Identification, rappel puis précisions. Difficulté indicative. '+(c2 || c3 ?
      'Banque commune au cycle. Seul le calendrier a été vérifié pour ce thème.' :
      'Proximité thématique uniquement. Les faits du quiz ne sont pas tous cités dans le programme.'),
  }
}

export function evidence(grade, subject, id, source) {
  const note = literacyNote(id,grade) ?? frenchNote(id,grade) ?? spaceNote(id,grade) ?? note2(id,grade) ?? note3(id,grade) ?? spaceNote3(id,grade) ?? dataNote(id,grade) ?? languageNote(id,grade) ?? readingNote(id,grade) ?? pilotNote(id,grade) ?? (subject==='culture' ? culture(grade,id) : (subject==='maths'?maths:francais)[grade][id])
  if (!note) throw new RangeError('Fiche documentaire manquante pour '+grade+' / '+id)
  const document = source==='cycles' ? 'old' : subject[0]+source.slice(-1)
  return {document,...note}
}
