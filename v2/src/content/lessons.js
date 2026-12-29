import { readingTopic,readingLesson } from './reading-cycle.js'
import { languageTopic,languageLesson } from './language-cycle.js'
import { literacyTopic } from './literacy.js'
import { frenchTopic } from './french-cycle.js'
import { spaceTopic } from './space.js'
import { cycleTopic } from './numbers2.js'
import { lesson2 } from './lessons2.js'
import { numberTopic, lesson3 } from './numbers3.js'
import { spaceTopic3, spaceLesson3 } from './space3.js'
import { dataTopic,dataLesson } from './data-cycle.js'
import { interactiveCatalogue } from './activities.js'
import { grades } from '../domain/family.js'

// Les rattachements, le document et les pages restent ceux du catalogue.
// Les exemples rédigés ici sont fixes et ne consomment aucune question.
export function library(grade) {
  return interactiveCatalogue(grade).filter(t=>t.status==='disponible' && (literacyTopic(t.id) || frenchTopic(t.id) || spaceTopic(t.id) || cycleTopic(t.id) || numberTopic(t.id) || spaceTopic3(t.id) || dataTopic(t.id) || languageTopic(t.id) || readingTopic(t.id) || Object.hasOwn(cards,t.id)))
}

function lesson(rule,example,diagram,steps,caution,summary) {
  return {rule,example,diagram,steps,caution,summary}
}

export function lessonFor(topic) {
  const index=grades.indexOf(topic.grade)
  const french=literacyTopic(topic.id) ?? frenchTopic(topic.id)
  if (french?.classes.includes(topic.grade)) return {version:1,topic,
    ...lesson(french.first,french.example,[french.example],[french.next,french.last],french.adult,french.last)}
  const t=spaceTopic(topic.id)
  if (t?.classes.includes(topic.grade)) return {version:1,topic,
    ...lesson(t.rule,t.example,[t.diagram],[t.first,t.next],t.caution,t.adult)}
  if (cycleTopic(topic.id)?.classes.includes(topic.grade)) return {version:1,topic,...lesson2(topic.id,index)}
  if (numberTopic(topic.id)?.classes.includes(topic.grade)) return {version:1,topic,...lesson3(topic.id,topic.grade)}
  if (spaceTopic3(topic.id)?.classes.includes(topic.grade)) return {version:1,topic,...spaceLesson3(topic.id)}
  if (dataTopic(topic.id)?.classes.includes(topic.grade)) return {version:1,topic,...dataLesson(topic.id)}
  if (topic.readingIds || topic.readingIds4) return {version:1,topic,...readingLesson(topic.id)}
  if (topic.languageIds || topic.languageIds4) return {version:1,topic,...languageLesson(topic.id,topic.grade)}
  if (index<0 || !Object.hasOwn(cards,topic.id)) return null
  return {version:1,topic,...cards[topic.id](index)}
}

const cards={
  addition:i=>i===0 ? lesson(
    'Pour ajouter, pars du premier nombre et avance.',
    'Tu as 4 perles. On t’en donne 3. Combien en as-tu maintenant ?',
    {dots:[4,3]},
    ['Pars de 4. Lève un doigt à chaque pas.','Compte 5, 6, 7. Tu as 7 perles.'],
    'Ne compte pas le 4 comme premier pas.','4 + 3 = 7. Le signe + veut dire ici que tu ajoutes.')
    : lesson('Pour additionner de tête, tu peux avancer jusqu’à la dizaine suivante.',
      'Une boîte contient 38 cartes. Tu en ajoutes 7.', ['38','+ 2 → 40','+ 5 → 45'],
      ['De 38 à 40, il manque 2. Décompose 7 en 2 + 5.','Ajoute les 5 cartes restantes à 40. Tu obtiens 45 cartes.'],
      'Après le passage à 40, il reste 5 à ajouter.','Découpe le second nombre sans changer la somme.'),
  soustraction:i=>i===0 ? lesson('Quand tu retires des objets, cherche ce qui reste.',
    'Il y a 8 pommes. Tu en prends 3. Combien en reste-t-il ?', {dots:[5,3],removed:true},
    ['Dessine 8 ronds. Barre 3 ronds.','Compte les ronds encore entiers. Il reste 5 pommes.'],
    'Les ronds barrés sont les pommes enlevées.','8 − 3 = 5. Pour vérifier, réunis 5 et 3.')
    : lesson('Pour trouver une différence, tu peux chercher ce qu’il manque.',
      'Il faut 52 images pour remplir un album. Tu en as 37.', ['37','+ 3 → 40','+ 12 → 52'],
      ['Il manque 3 images pour arriver à 40, puis 12 pour arriver à 52.','3 + 12 = 15. Il manque 15 images. Vérifie que 37 + 15 = 52.'],
      'Compte les pas entre les deux nombres, sans compter le départ.','52 − 37 est le nombre à ajouter à 37 pour obtenir 52.'),
  complement:()=>lesson('Un complément est ce qui manque pour arriver au total.',
    'Il faut 10 perles. Tu en as déjà 6.',{dots:[6,4],empty:true},
    ['Pars de 6. Avance jusqu’à 10.','7, 8, 9, 10. Tu as fait 4 pas.'],
    '10 est le but. Cherche le nombre de pas.','6 + 4 = 10. Il manque 4 perles.'),
  comparaison:()=>lesson('Compare deux collections pour dire où il y en a le plus.',
    'Quel signe placer entre 3 et 5 ?', {dots:[3,5]},
    ['Fais des paires avec un rond de chaque groupe.','Il reste 2 ronds dans le groupe de 5. Donc 3 est plus petit que 5.'],
    'La pointe va vers le plus petit nombre.','3 < 5 se lit « 3 est plus petit que 5 ». Dans l’autre sens, 5 > 3.'),
  suite:()=>lesson('Une suite peut avancer toujours du même nombre de pas.',
    'Pars de 2 et avance de 2 en 2. Que vient-il après 6 ?', ['2','4','6','8'],
    ['De 2 à 4, ajoute 2. De 4 à 6, ajoute encore 2.','Après 6, fais deux pas. Tu arrives à 8.'],
    'Garde le même pas jusqu’au bout.','Avancer de 2 en 2, c’est ajouter 2 à chaque fois.'),
  billes:()=>lesson('Pour trouver le tout, réunis les deux groupes.',
    'Lina a 3 billes. Noé en a 2. Combien en ont-ils ensemble ?', {dots:[3,2]},
    ['Dessine 3 billes puis 2 autres billes.','Compte toutes les billes une seule fois. Il y en a 5.'],
    'N’oublie aucun groupe.','3 + 2 = 5. Ensemble, ils ont 5 billes.'),
  objets:()=>lesson('Déplace les billes que tu enlèves pour bien voir le reste.',
    'Tu retires 4 billes d’un sac de 9 billes.',{dots:[5,4],removed:true},
    ['Touche une bille pour chaque bille retirée.','Compte les 5 billes restées dans le sac. Vérifie que 5 + 4 = 9.'],
    'Ne compte pas les billes mises de côté.','Le nombre de départ moins le nombre retiré donne le reste.'),
  trajet:i=>{
    const [n,out,more]=[[7,2,3],[23,6,8],[42,15,19]][i]
    const left=n-out, end=left+more
    return lesson('Suis le voyage du bus dans l’ordre.',
      'Il y a '+n+' enfants dans le bus. '+out+' descendent puis '+more+' montent.',
      [String(n),'− '+out,String(left),'+ '+more,String(end)],
      ['Après la descente, '+n+' − '+out+' = '+left+'. Il reste '+left+' enfants.',
        'Après la montée, '+left+' + '+more+' = '+end+'. Il y a '+end+' enfants.',
        'Recommence avec des jetons. Retire ceux qui descendent, puis ajoute ceux qui montent.'],
      'Pour la montée, repars de '+left+'.','Quand on descend, tu enlèves. Quand on monte, tu ajoutes.')
  },
  analyse:i=>i===0 ? lesson('Chaque mot appartient à une famille.',
    'Un renard court. La biche marche.',['Un','renard','court'],
    ['Renard est un nom. Il désigne un animal. Un est son déterminant.',
      'Court est un verbe. Demain, le renard courra.',
      'La biche marche. Elle est rapide. Elle remplace la biche. C’est un pronom personnel. Rapide décrit la biche. C’est un adjectif.',
      'Avec un adulte, fais cinq tas de mots sur des cartes. Classe les mots des exemples, puis ajoute un mot par tas.'],
    'Dans « la marche », marche est un nom. Regarde toujours la phrase.',
    'Le déterminant accompagne le nom. Le verbe change avec le temps. L’adjectif décrit et le pronom peut remplacer un groupe de mots.') :
    lesson('Repère les groupes de la phrase en cherchant d’abord le verbe.',
      i===1?'Le renard traverse le chemin.':'Le jeune renard traverse le chemin au lever du jour.',
      [i===1?'Le renard':'Le jeune renard','traverse','le chemin',...(i===2?['au lever du jour']:[])],
      ['Demain, il traversera. Le verbe est donc « traverse ».',
        'Qui traverse ? '+(i===1?'Le renard':'Le jeune renard')+' est le groupe sujet. Tu peux le remplacer par « il ».',
        i===1?'Le chemin complète la phrase. Change le lieu et dis « Le renard traverse le champ ».':
          'Le chemin et au lever du jour sont deux compléments. Déplace le second au début de la phrase.'],
      'Garde tous les mots du groupe sujet.','Cherche le verbe, puis son sujet et les compléments.'),
  audio:i=>lesson('Écoute, imagine la scène, puis raconte-la avec tes mots.',
    ['Lila trouve une plume bleue. Elle la garde.','Lila trouve une plume, la lave puis la colle sur une carte.',
      'Lila veut décorer sa carte. Une rafale emporte sa plume. Lila dessine une étoile à la place.'][i],
    [['Lila','plume','bleue'],['trouver','laver','coller'],['projet','vent','dessin']][i],
    ['Demande à un adulte de lire le message pendant que tu fermes les yeux.',
      ['Quelle couleur as-tu entendue ? La plume est bleue.',
        'Que fait Lila juste avant de coller la plume ? Elle la lave. Redis les actions dans l’ordre.',
        'Pourquoi Lila dessine-t-elle une étoile ? Le vent a emporté la plume qui devait décorer la carte.'][i],
      'Redis le message à un adulte. Comparez ensemble les détails dont tu te souviens.'],
    'Si tu hésites, explique ce que tu aimerais réécouter.',
    'Repère les personnages, les actions et leur ordre. Relie les informations entendues.'),
  produit:i=>i<3 ? lesson('Pour compter des groupes de même taille, utilise la multiplication.',
    'Chaque sachet contient 4 graines. Tu as 3 sachets.',{dots:[4,4,4]},
    ['Les 3 groupes sont égaux. Écris 4 + 4 + 4.','Tu trouves 12 graines. Tu peux écrire 3 × 4 = 12.'],
    'Ajouter 3 et 4 ne compte pas les trois groupes.','Multiplier par 3, c’est prendre trois fois la même quantité.')
    : lesson('Pour multiplier, décompose un facteur en nombres faciles à utiliser.',
      'Quatre étagères portent chacune 23 livres.', ['4 × 23','=','4 × 20','+','4 × 3'],
      ['23 = 20 + 3. Il y a 4 × 20 = 80 livres en paquets de vingt.','Ajoute 4 × 3 = 12 livres. Le total est 80 + 12 = 92 livres.'],
      'Multiplie aussi les unités.','Multiplie chaque partie puis additionne les produits.'),
  decomposition:i=>lesson('Chaque chiffre a une valeur qui dépend de sa place.',
    i===1?'Combien vaut le 5 dans 253 ?':'Combien vaut le 5 dans 2 053 ?',
    [...(i===1?['200']:['2 000','0 centaine']),'50','3'],
    ['Lis à partir de la droite. Le 3 compte les unités. Le 5 compte les dizaines.',
      i===1?'Il y a aussi 2 centaines. 253 = 200 + 50 + 3.':'Le zéro garde la place des centaines. 2 053 = 2 000 + 50 + 3.'],
    'Le chiffre 5 placé dans les dizaines vaut 50.','Dix unités font une dizaine. Dix dizaines font une centaine.'),
  double:()=>lesson('Le double réunit deux groupes égaux. La moitié est un de ces deux groupes.',
    'Tu as 6 cartes. Ton ami en a autant.',{dots:[6,6]},
    ['Réunis vos cartes. 6 + 6 = 12. Le double de 6 est 12.','Partage les 12 cartes en deux paquets égaux. La moitié de 12 est 6.'],
    'Pour chercher une moitié, vérifie que les deux parts sont égales.','Doubler puis prendre la moitié redonne le nombre de départ.'),
  monnaie:()=>lesson('Pour rendre la monnaie, cherche d’abord le prix total.',
    'Tu achètes 3 cahiers à 2 € chacun. Tu donnes 10 €.', ['3 × 2 €','6 €','+ 4 €','10 €'],
    ['Les cahiers coûtent 2 € + 2 € + 2 € = 6 €.','De 6 € à 10 €, il manque 4 €. On te rend 4 €.'],
    'Pense à compter tous les cahiers.','La dépense et la monnaie rendue doivent ensemble redonner la somme versée.'),
  conversion:i=>lesson('Pour convertir, exprime la même mesure dans une autre unité.',
    i===1?'Combien de centimètres font 2 mètres ?':'Un ruban mesure 2 m et 35 cm. Quelle est sa longueur en centimètres ?',
    ['1 m = 100 cm','2 m = 200 cm'],
    ['1 m vaut 100 cm. Donc 2 m valent 2 × 100 cm, soit 200 cm.',
      i===1?'Vérifie avec deux bandes de 100 cm chacune.':'Ajoute les 35 cm. Le ruban mesure 235 cm.'],
    'Le rapport dépend des unités. Une heure vaut 60 minutes.','Choisis une unité commune avant d’additionner les mesures.'),
  decimaux:()=>lesson('Additionne les chiffres du même rang en alignant les virgules.',
    'Tu réunis 2,4 m et 1,35 m de ficelle.',{column:['2,40','1,35','3,75']},
    ['Écris 2,4 sous la forme 2,40. Additionne les centièmes, puis les dixièmes.',
      '0 + 5 donne 5 centièmes. 4 + 3 donne 7 dixièmes. 2 + 1 donne 3 unités. Tu as 3,75 m.'],
    'Si les écritures ont des longueurs différentes, aligne les virgules.','Ajouter un zéro à la fin de la partie décimale conserve la valeur.'),
  echelle:()=>lesson('Multiplier par 10 donne à chaque chiffre une valeur dix fois plus grande.',
    'Quel est le prix de dix objets à 2,5 € chacun ?', ['2 unités et 5 dixièmes','× 10','2 dizaines et 5 unités'],
    ['Les 2 unités deviennent 2 dizaines. Les 5 dixièmes deviennent 5 unités.','Le prix total est de 25 €.'],
    'Écrire 2,50 ne change pas le prix.','Pour multiplier par 10, 100 ou 1 000, décale les chiffres de 1, 2 ou 3 rangs vers la gauche.'),
  fraction:i=>{
    const n=i===3?1:3
    return lesson('Une fraction indique un partage en parts égales et le nombre de parts choisies.',
      'Tu as 20 billes. Tu en prends une fraction égale à '+n+'/4. Combien de billes prends-tu ?',{parts:4,filled:n},
      ['Le 4 indique quatre groupes égaux. Dans chaque groupe, il y a 20 ÷ 4 = 5 billes.',
        n===1?'Le 1 indique un seul groupe. Tu prends donc 5 billes.':'Le 3 indique trois groupes. Tu prends 3 × 5 = 15 billes.'],
      'Les groupes doivent avoir le même nombre de billes.','Divise par le dénominateur, puis prends autant de parts que l’indique le numérateur.')
  },
  division:()=>lesson('La division euclidienne permet de faire des groupes complets et de trouver le reste.',
    'On range 23 balles dans des boîtes de 5.',{dots:[5,5,5,5,3]},
    ['4 × 5 = 20 et 5 × 5 = 25. On peut donc remplir 4 boîtes.','23 − 20 = 3. Le quotient vaut 4 et le reste vaut 3.'],
    'Si le reste atteint 5, tu peux encore remplir une boîte.','23 = 5 × 4 + 3. Le reste est positif ou nul et strictement inférieur au diviseur.'),
  proportion:i=>i<5 ? lesson('Quand le prix par objet est fixe, doubler la quantité double le prix.',
    'Deux carnets coûtent 6 €. Combien coûtent quatre carnets identiques ?', ['2 → 6 €','2 → 6 €','4 → 12 €'],
    ['4 carnets, c’est deux lots de 2 carnets.','Les deux lots coûtent 6 € + 6 € = 12 €.'],
    'Vérifie que le prix par carnet reste le même.','Multiplie la quantité et le prix par le même nombre.')
    : lesson('Dans une situation de proportionnalité, le prix unitaire reste constant.',
      'Trois places coûtent 12 €. Combien coûtent cinq places au même tarif ?', ['3 → 12 €','1 → 4 €','5 → 20 €'],
      ['Une place coûte 12 € ÷ 3 = 4 €.','Cinq places coûtent 5 × 4 € = 20 €.'],
      'Vérifie qu’il n’y a ni forfait ni changement de tarif.','Divise pour revenir à une unité, puis multiplie par la quantité voulue.'),
  rectangle:i=>lesson('Le périmètre mesure le tour du rectangle. L’aire mesure la surface intérieure.',
    'Trace un rectangle de 5 cm sur 3 cm sur un quadrillage de 1 cm de côté.',{length:5,width:3},
    ['Suis le bord. Son périmètre est de 5 + 3 + 5 + 3 = 16 cm.',
      'Compte 3 rangées de 5 carreaux. Les 15 carreaux de 1 cm² couvrent une aire de 15 cm².'],
    'Le tour et la surface utilisent des unités différentes.',i===3?'Pour le tour, suis le bord. Pour la surface, compte les carreaux.':'Avec des longueurs en cm, additionne les quatre côtés pour le périmètre en cm et multiplie longueur et largeur pour l’aire en cm².'),
  duree:i=>lesson('Une heure contient 60 minutes. Sépare les heures entières et les minutes.',
    'Une sortie dure 2 h 15 min. Combien de minutes cela fait-il ?', ['60 min','60 min','15 min'],
    ['2 h représentent 2 × 60 = 120 minutes.','Ajoute 15 minutes. La sortie dure 135 minutes.'],
    'Une heure ne contient pas 100 minutes.',i<5?'Chaque heure ajoute 60 minutes.':'15 minutes représentent un quart d’heure. Donc 2 h 15 min = 2,25 h.'),
  priorites:i=>i===5 ? lesson('Les parenthèses indiquent le calcul à effectuer en premier.',
    'Trois équipes ont chacune 4 adultes et 2 enfants. Combien de personnes participent ?', ['3 × (4 + 2)','3 × 6','18'],
    ['Dans une équipe, il y a 4 + 2 = 6 personnes.','Il y a trois équipes. Calcule 3 × 6 = 18 personnes.'],
    'Les trois équipes ont chacune des enfants et des adultes.','Commence par les parenthèses les plus intérieures.')
    : lesson('Commence par les parenthèses. À chaque étape, les produits et quotients sont prioritaires sur les sommes et différences.',
      'Un jeu donne 4 points de départ et 3 bonus de 2 points.', ['4 + 3 × 2','4 + 6','10'],
      ['Les bonus rapportent 3 × 2 = 6 points.','Ajoute 4 aux 6 points. Le score est de 10 points.'],
      'Avec (4 + 3) × 2, on obtiendrait 14. Les parenthèses changent le calcul.','À priorité égale, effectue les opérations de gauche à droite.'),
  somme:()=>lesson('Pour additionner des fractions, exprime-les en parts de même taille.',
    'Tu parcours 1/2 d’un trajet, puis encore 1/4 du trajet initial. Quelle fraction as-tu parcourue ?',{parts:4,filled:3},
    ['Une moitié vaut deux quarts. Remplace 1/2 par 2/4.','2/4 + 1/4 = 3/4. Tu as parcouru trois quarts du trajet.'],
    'Les parts restent des quarts. Garde le même dénominateur.','Une fois le dénominateur commun trouvé, additionne les numérateurs et garde ce dénominateur.'),
  remise:()=>lesson('Une remise est une réduction calculée à partir du prix initial.',
    'Un sac de 40 € bénéficie d’une remise de 25 %. Quel est le prix à payer ?',{parts:4,filled:1},
    ['25 % = 25/100 = 1/4. Le quart de 40 € vaut 10 €.','Soustrais la remise. 40 € − 10 € = 30 € à payer.'],
    '10 € est le montant économisé. Le sac coûte encore 30 €.','Pour une remise de t %, calcule le prix initial multiplié par t puis divisé par 100. Retire le résultat du prix initial.'),
  angle:()=>lesson('La somme des mesures des trois angles d’un triangle vaut 180°.',
    'Deux angles d’un triangle mesurent 90° et 45°. Trouve le troisième.',{angle:true},
    ['Ensemble, les angles connus mesurent 90° + 45° = 135°.','Le troisième mesure 180° − 135° = 45°.'],
    'Un tour complet mesure 360°. Ici, les trois angles réunis forment un angle plat.','Vérifie la somme des trois mesures après ton calcul.'),
  relatifs:i=>lesson('Sur une droite graduée, ajouter un nombre négatif fait avancer vers la gauche.',
    'Le thermomètre indique 2 °C. La température baisse de 5 °C.', ['−3','−2','−1','0','1','2'],
    ['Pars de 2. En deux pas vers la gauche, tu arrives à 0.','Il reste trois pas vers la gauche. 2 + (−5) = −3. Il fait −3 °C.'],
    'Soustraire un nombre négatif revient à ajouter son opposé. Ainsi, 2 − (−5) = 7.',
    i===6?'Ajouter un positif fait avancer vers la droite. Soustraire un nombre revient à ajouter son opposé.':'Distingue somme et produit. (−2) + (−5) = −7, alors que (−2) × (−5) = 10.'),
  equation:i=>i===8 ? lesson('Pour isoler une inconnue présente dans les deux membres, rassemble les termes en x du même côté.',
    'Pour quelle valeur de x les expressions 3x + 8 et x + 2 sont-elles égales ?', ['3x + 8 = x + 2','2x + 8 = 2','2x = −6','x = −3'],
    ['Soustrais x aux deux membres, puis soustrais 8. Tu obtiens 2x = −6.',
      'Divise par 2. Pour x = −3, les deux expressions valent −1. La solution est donc −3.'],
    'Une solution peut être négative. Vérifie-la dans les deux expressions de départ.',
    'Chaque transformation doit préserver les solutions. Effectue la même opération réversible sur les deux membres.')
    : lesson('Une équation est une égalité à vérifier pour une ou plusieurs valeurs inconnues.',
    'Deux billets identiques et un programme à 3 € coûtent 17 €. Trouve le prix x d’un billet.', ['2x + 3 = 17','2x = 14','x = 7'],
    ['Soustrais 3 aux deux membres. Il reste 2x = 14.','Divise chaque membre par 2. Un billet coûte 7 €. Vérifie que 2 × 7 + 3 = 17.'],
    'Si tu modifies un seul membre, tu risques de changer la solution.','Effectue la même opération réversible des deux côtés. Pour diviser, choisis un nombre non nul.'),
  developper:()=>lesson('Développer transforme un produit en somme ou en différence. Factoriser fait le chemin inverse.',
    'Trois paquets contiennent chacun x perles rouges et 4 perles bleues.', ['3(x + 4)','↔','3x + 12'],
    ['Distribue 3 aux deux termes. Tu obtiens 3 × x + 3 × 4 = 3x + 12 perles.',
      'Pour factoriser, repère 3 dans 3x et dans 12. On retrouve 3(x + 4).'],
    'Le facteur placé devant la parenthèse multiplie chaque terme.','La distributivité fonctionne dans les deux sens. a(b + c) = ab + ac.'),
  pythagore:()=>lesson('Dans un triangle rectangle, le carré de la longueur de l’hypoténuse est égal à la somme des carrés des longueurs des deux autres côtés.',
    'ABC est rectangle en A. AB mesure 3 cm et AC mesure 4 cm. Quelle est la longueur BC ?',{a:3,b:4},
    ['Le côté opposé à l’angle droit est BC. Par le théorème de Pythagore, BC² = AB² + AC².',
      'BC² = (3 cm)² + (4 cm)² = 9 cm² + 16 cm² = 25 cm². Comme 5² = 25 et que la longueur est positive, BC mesure 5 cm.'],
    'Vérifie que le triangle est rectangle avant d’appliquer ce théorème.','La racine carrée de la somme des carrés donne la longueur de l’hypoténuse.'),
  puissances:()=>lesson('Pour un entier positif n, 10 puissance n est le produit de n facteurs égaux à 10.',
    'Un stock de 100 boîtes contient 1 000 pièces par boîte.', ['10² × 10³','10 × 10 × 10 × 10 × 10','10⁵'],
    ['Écris 100 = 10² et 1 000 = 10³. Le produit réunit 2 + 3 facteurs égaux à 10.',
      '10⁵ = 100 000. Le stock contient 100 000 pièces.'],
    'Pour une puissance de puissance, multiplie les exposants. Par exemple (10²)³ = 10⁶.',
    'Dans un produit de puissances de dix, additionne les exposants. Dans un quotient, soustrais-les. 10² ÷ 10³ = 10⁻¹ = 0,1.'),
  scientifique:()=>lesson('Un nombre positif en écriture scientifique est le produit d’un nombre entre 1 inclus et 10 exclu par une puissance entière de 10.',
    'Une épaisseur mesure 0,00032 m. Écris cette mesure en notation scientifique.', ['0,00032','3,2 ÷ 10 000','3,2 × 10⁻⁴'],
    ['Choisis 3,2 comme premier facteur. On a multiplié 0,00032 par 10 000 pour obtenir 3,2.',
      'Compense en multipliant par 10⁻⁴. La mesure est de 3,2 × 10⁻⁴ m.'],
    '32 × 10⁻⁵ a la même valeur, mais 32 est trop grand comme premier facteur.','Vérifie le premier facteur et le signe de l’exposant en revenant à l’écriture décimale.'),
  arrondi:()=>lesson('Arrondir à un rang revient à choisir la valeur la plus proche à ce rang.',
    'Une longueur mesure 3,47 m. Arrondis-la au dixième de mètre.', ['3,40','3,47','3,50'],
    ['Les deux dixièmes voisins sont 3,4 et 3,5. Le chiffre des centièmes est 7.',
      'La longueur est plus proche de 3,5 m. L’arrondi au dixième est 3,5 m.'],
    'Couper simplement après le dixième donnerait 3,4 m.','Pour ces nombres positifs, si le chiffre suivant est au moins 5, augmente d’une unité du rang choisi. Sinon, conserve le chiffre.'),
  associer:i=>{
    const pairs=i===0?['2 + 3 = 5','4 + 2 = 6','3 + 4 = 7']:i<5?['2 × 3 = 6','2 × 4 = 8','2 × 5 = 10']:
      i===5?['2 × (1 + 2) = 6','(2 + 2) × 2 = 8','2 × (3 + 2) = 10']:['2 + (−3) = −1','−2 + 4 = 2','−3 + 3 = 0']
    return lesson('Relie chaque calcul à son résultat.', 'Observe ces trois paires.',pairs,
      ['Calcule la première ligne. Repère le bon résultat.','Fais de même pour les deux autres. Relis les trois égalités.'],
      'Vérifie la dernière paire même s’il reste un seul choix.','Dans cet exercice, chaque résultat sert une seule fois.')
  },
  ordre:i=>i<3 ? lesson('Ranger dans l’ordre croissant, c’est aller du plus petit au plus grand.',
    'Range 8, 3 et 5.', ['3','<','5','<','8'],['3 est le plus petit. Écris-le en premier.','5 est plus petit que 8. Place 5 puis 8.'],
    'Lis la consigne pour trouver le sens du rangement.','Dans l’ordre croissant, les nombres augmentent.')
    : i<6 ? lesson('Pour comparer des décimaux, commence par leur partie entière, puis compare les dixièmes, les centièmes et ainsi de suite.',
      'Range 3,4 puis 3,09 et 3,45 dans l’ordre croissant.', ['3,09','<','3,40','<','3,45'],
      ['Les parties entières sont identiques. 3,09 a le moins de dixièmes.','Écris 3,4 = 3,40. Les centièmes permettent de départager 3,40 et 3,45.'],
      'Le nombre de chiffres ne suffit pas pour comparer.','Compare les chiffres de même rang jusqu’à la première différence.')
    : lesson('Les nombres augmentent quand on parcourt une droite graduée de gauche à droite.',
      'Range −2, 1 et −5 dans l’ordre croissant.', ['−5','<','−2','<','1'],
      ['Les deux nombres négatifs viennent avant le nombre positif.','−5 se place à gauche de −2, donc −5 est le plus petit.'],
      'Entre deux négatifs, celui qui est le plus loin de zéro est le plus petit.','Utilise la position sur la droite pour vérifier chaque comparaison.'),
  droite:i=>{
    const labels=i===0?['2','3','4','5','6']:i<3?['10','20','30','40','50']:i<6?['1','1,1','1,2','1,3','1,4']:['−2','−1','0','1','2']
    const step=['1','10','10','0,1','0,1','0,1','1','1','1'][i]
    return lesson('Sur une droite graduée, chaque pas de même longueur représente le même écart.',
      'Où arrives-tu en avançant de deux pas vers la droite à partir de '+labels[0]+' ?', {line:labels},
      ['Un pas vaut '+step+'. Au premier pas, tu arrives à '+labels[1]+'.','Au deuxième pas, tu arrives à '+labels[2]+'.'],
      'Il y a cinq traits mais seulement quatre espaces.','Compte les espaces entre les traits pour trouver le nombre de pas.')
  },
  horloge:i=>{
    const minutes=i===0?0:i===1?15:17
    return lesson('La petite aiguille indique les heures. La grande indique les minutes.',
      i===0?'Le dessin commence à 3 h pile. Où sont les aiguilles ?':i===1?'Comment indiquer 3 h 15 ?':'Comment indiquer 15 h 17 ?',
      {minutes,hour:3},
      i===0?['Place la petite aiguille sur le 3.','Place la grande en haut sur le 12. Il est 3 h pile.']:
        [i===1?'La petite aiguille a dépassé le 3.':'15 h correspond à 3 h de l’après-midi. La petite aiguille a dépassé le 3.',
          i===1?'Pour un quart d’heure, compte 5, 10, 15 minutes. La grande pointe le 3.':'Le 3 marque 15 minutes. Avance encore de deux petits traits pour atteindre 17 minutes.'],
      'Vérifie la taille des aiguilles.',i===0?'À l’heure pile, la grande aiguille pointe le 12.':'Entre deux nombres voisins du cadran, la grande aiguille parcourt cinq minutes.')
  },
  pose:()=>lesson('Dans une addition posée, range les unités sous les unités et les dizaines sous les dizaines.',
    'Additionne 16, 3 et 4.',{column:['16','3','4','23']},
    ['Commence à droite. 6 + 3 + 4 = 13. Écris 3 unités et retiens 1 dizaine.','Ajoute la retenue à la dizaine de 16. Écris 2 dizaines. Tu obtiens 23.'],
    'Pense à la retenue en changeant de colonne.','Chaque paquet de 10 unités donne 1 dizaine.'),
  graphie:()=>lesson('Pour écrire un mot, écoute les sons et retrouve les lettres que tu connais.',
    'Complète le mot « m…ton ». Pense à l’animal qui porte de la laine.', ['m','ou','t','on'],
    ['Dis « mouton ». Après le m, tu entends le son « ou ».','Écris o et u ensemble. Relis puis copie « mouton » sur ton cahier.'],
    'Vérifie l’ordre du o et du u.','Dans « mouton », deux lettres ensemble peuvent donner un seul son.'),
  alphabet:i=>i===0 ? lesson('Pour ranger les mots, suis l’ordre de l’alphabet.',
    'Range « pomme », « banane » et « cerise ».',['b · banane','c · cerise','p · pomme'],
    ['Cherche la première lettre de chaque mot.','Dans l’alphabet, b vient avant c et c avant p.'],
    'Si les deux premières lettres comparées sont les mêmes, passe à la lettre suivante.','Regarde la première lettre qui change.')
    : lesson('Le dictionnaire range les mots dans l’ordre alphabétique.',
      'Dans quel ordre trouve-t-on « poule », « pouce » et « poupée » ?',['pou + ce','pou + le','pou + pée'],
      ['Tous commencent par « pou ». Compare la quatrième lettre.','c vient avant l et l avant p. Tu trouves pouce, poule, poupée.'],
      'Si un mot entier est le début de l’autre, le plus court vient avant. Exemple avec chat et chaton.','Compare de gauche à droite jusqu’à la première différence.'),
  accord:i=>lesson('L’adjectif s’accorde en genre et en nombre avec le nom qu’il précise.',
    i===1?'Comment écrire « noir » dans « des chattes … » ?':'Comment écrire « attentif » dans « des actrices … » ?',
    i===1?['noir','noire','noires']:['attentif','attentive','attentives'],
    [i===1?'« Chattes » est féminin et pluriel. Au féminin, noir devient noire.':'« Actrices » est féminin et pluriel. Au féminin, attentif devient attentive.',
      i===1?'Ajoute le s du pluriel. Écris « des chattes noires ».':'Marque ensuite le pluriel. Écris « des actrices attentives ».'],
    'Certaines marques écrites ne s’entendent pas.','Repère le nom et vérifie successivement le genre et le nombre de l’adjectif.'),
  conjugaison:i=>{
    const [verb,tense,stem,end]=[
      null,['chanter','présent','chant','ons'],['avoir','futur simple','aur','ons'],
      ['finir','présent','finiss','ons'],['chanter','passé simple','chant','âmes'],
      ...Array(4).fill(['chanter','conditionnel présent','chanter','ions']),
    ][i]
    return lesson('Le verbe change selon le sujet et le temps demandé.',
      'Écris le verbe « '+verb+' » au '+tense+' avec « nous ».',['nous',stem,'+',end],
      ['« Nous » indique la première personne du pluriel. Au '+tense+', utilise la base « '+stem+' ».','Ajoute la terminaison « '+end+' ». Tu obtiens « nous '+stem+end+' ».'],
      i<5?'La fin du verbe ne suffit pas. Vérifie aussi sa base.':'À l’imparfait, on écrit « nous chantions ». Au conditionnel, pense au r de « chanterions ».',
      'Cherche le sujet, le temps puis la forme du verbe. Relis le groupe entier.')
  },
}
