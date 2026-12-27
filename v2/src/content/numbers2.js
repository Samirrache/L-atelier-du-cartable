// BO 41 du 31/10/2024, annexe 4. Clés de la matrice 13A, par classe.
// Les critères de fluence sont des observations de l'adulte, jamais des notes.
const grades=['CP','CE1','CE2']
const entries=[
  ['collections','Paquets et unités','represent','04.09 04.11 04.28','10.39 10.41 10.43 11.12','19.34 19.35 19.37 19.53'],
  ['numeration','Les nombres en lettres','represent','04.25 04.28','11.09 11.12','19.50 19.53'],
  ['rangs','La valeur des chiffres','represent','04.28 04.31','10.43 11.12 11.15','19.37 19.53 19.56'],
  ['file','La suite et les graduations','represent','04.25 04.60','11.09 11.42','19.50 20.11'],
  ['bornes','Comparer et encadrer','represent','04.53','11.31 11.38','20.00 20.07'],
  ['inverse','Ordre décroissant','represent','04.57','11.35','20.04'],
  ['ordinal','Positions et motifs','represent','04.78 04.81 05.00 05.04 05.08','11.63 11.65 11.67 11.71 11.75'],
  ['lirepart','Des parts égales','fractions',null,'12.18 12.60 13.00','20.46 20.73'],
  ['comparerpart','Comparer des fractions','fractions',null,'13.03 13.05','20.46 21.00'],
  ['calculpart','Réunir et retirer des parts','fractions',null,'13.24','21.20 24.24'],
  ['balance','Égalités à compléter','calculate','05.36 05.39 06.16','14.38','22.19'],
  ['pas','Calcul par petits pas','calculate','06.06 06.41 06.48 06.54 07.00 08.03','15.01 15.31'],
  ['dizaine','Passer par une dizaine','calculate','06.64 07.00 07.13 07.21','14.26 15.22 15.29','22.09 23.01 23.05'],
  ['partagerdeux','Doubles et moitiés','calculate','06.28 07.29','14.00 14.50 16.00','22.27'],
  ['facteurs','Tables dans les deux sens','calculate',null,'13.71 13.80 14.42 14.50','21.56 22.23 22.27'],
  ['echelons','Multiplier par des dizaines','calculate',null,'15.10','22.44 23.22'],
  ['distribuer','Décomposer pour multiplier','calculate',null,'16.09','23.09 23.29'],
  ['lexical','Les mots des opérations','calculate',null,null,'21.43 21.56 21.63'],
  ['colonne','Addition en colonnes','calculate','05.51','13.62','21.49'],
  ['retrait','Soustraction en colonnes','calculate',null,'13.62','21.49'],
  ['multipose','Multiplication en colonnes','calculate',null,null,'21.70'],
  ['tout','Le tout et ses parties','problems','05.36 09.18','17.11 17.33','24.24'],
  ['etapes','Deux changements successifs','problems','09.43','18.00','24.36'],
  ['lots','Groupes égaux et partages','problems','05.56 09.54','13.71 18.12','21.63 24.46'],
  ['mixte','Problèmes mixtes','problems',null,'19.12','25.03'],
  ['combinaisons','Comparaisons et combinaisons','problems',null,null,'25.09 25.17'],
]

export const topics2=entries.map(([id,label,skill,...refs])=>({
  id,label,skill,refs,classes:grades.filter((_,g)=>refs[g]),chapter:skill==='problems'?'problems':'numbers',
}))
const byId=new Map(topics2.map(t=>[t.id,t]))
export const cycleTopic=id=>byId.get(id)
export function note2(id,grade) {
  const ref=cycleTopic(id)?.refs[grades.indexOf(grade)]
  if (!ref) return
  const ids=ref.split(' ')
  return {pages:[...new Set(ids.map(v=>Number(v.slice(0,2))))],position:'Acquisition',
    objective:guides[id][0],progression:guides[id][1]+' '+guides[id][3],
    objectives:ids.map(v=>'M2-'+v)}
}

// Règle, approche, risque, mémo. La leçon ajoute des situations graduées
// propres à la classe. Les aides ne lisent jamais la réponse courante.
export const guides={
  collections:['Regroupe les objets par dix pour les compter sans en oublier.','Construis des paquets avec des jetons.','Vérifie combien de jetons contient chaque paquet avant de compter.','Dix unités font une dizaine. On peut défaire et refaire un paquet.'],
  numeration:['Un nombre se dit, se lit et s’écrit.','Lis les groupes à voix haute avec un adulte, puis cache le modèle et écris le nombre.','Dans quatre-vingt-un, il n’y a pas de « et ».','Repère les groupes de chiffres et prononce chaque partie dans l’ordre.'],
  rangs:['Un chiffre change de valeur quand il change de place.','Pars de la droite et montre chaque rang avec le doigt.','Un zéro garde une place même si le rang est vide.','Le premier rang à droite est celui des unités. Chaque rang vers la gauche vaut dix fois plus.'],
  file:['Une graduation indique une position. Deux traits voisins sont séparés par un pas.','Cherche le sens et la taille du pas.','Compte les intervalles entre les traits. Le départ ne compte pas comme un pas.','Avance en ajoutant le pas. Pour revenir, enlève le même pas.'],
  bornes:['Encadrer, c’est trouver une borne en dessous et une au-dessus.','Compare les chiffres en commençant par le plus grand rang.','Le signe = relie deux écritures de même valeur.','La pointe de < ou > regarde le plus petit. Intercaler, c’est placer entre deux bornes.'],
  inverse:['Ranger dans l’ordre décroissant, c’est aller du plus grand au plus petit.','Cherche le plus grand nombre, puis écarte-le.','Lorsque deux nombres ont autant de chiffres, regarde la première différence à gauche.','Vérifie chaque paire de voisins de gauche à droite.'],
  ordinal:['Le rang dit où se trouve un objet dans une file orientée.','Pars du côté indiqué et compte le premier objet comme numéro un.','Le premier n’a personne devant lui.','Avant le rang voulu, il y a un objet de moins que le rang. Dans un motif, avance par groupes complets.'],
  lirepart:['Une fraction décrit des parts égales de la même unité.','Observe le partage ou plie une bande avec un adulte.','Les parts doivent être égales, même si on les déplace.','Le dénominateur, en bas, indique le nombre de parts de l’unité. Le numérateur, en haut, compte les parts prises.'],
  comparerpart:['Compare toujours des fractions de la même unité.','Dessine deux bandes de même longueur.','Un plus grand dénominateur donne des parts plus petites.','Pour des parts de même taille, compare leur nombre. À nombre de parts égal, compare leur taille.'],
  calculpart:['Pour réunir ou retirer des parts, compte des morceaux de même taille.','Trace les deux bandes en prenant la même unité.','On n’additionne pas les dénominateurs.','Une fois la taille commune choisie, additionne ou soustrais les numérateurs.'],
  balance:['Les deux côtés du signe égal valent autant.','Imagine les deux plateaux d’une balance.','Le total peut se trouver à gauche du signe égal.','Pour retrouver une partie, retire l’autre partie du total.'],
  pas:['Choisis le bon pas pour avancer ou reculer.','Repère si le pas porte sur les unités ou sur les paquets.','Si tu traverses une dizaine, pense à échanger un paquet contre dix unités.','Décompose un saut difficile en deux petits sauts.'],
  dizaine:['Une dizaine voisine peut rendre un calcul plus simple.','Repère ce qui manque pour finir la dizaine.','Si tu as trop ajouté, retire le surplus. Si tu as trop retiré, rends-le.','Remplace un nombre par une dizaine proche puis corrige l’écart.'],
  partagerdeux:['Deux parts de même taille réunies donnent un double.','Répartis les jetons en deux groupes égaux.','Une moitié et son double se vérifient dans les deux sens.','Pour partager un nombre pair, décompose-le en morceaux dont tu connais la moitié.'],
  facteurs:['Les facteurs indiquent combien de groupes et combien dans chaque groupe.','Imagine des rangées de longueur égale.','Échanger les deux facteurs conserve le produit. Ajouter les facteurs change le calcul.','Retrouve un facteur manquant en parcourant la table de l’autre.'],
  echelons:['Multiplier par dix donne dix fois autant.','Déplace chaque chiffre vers le rang juste à gauche.','Les zéros déjà présents dans le nombre gardent leur rôle.','Une unité devient une dizaine, une dizaine devient une centaine.'],
  distribuer:['On peut découper un produit en plusieurs produits plus faciles.','Sépare les dizaines et les unités ou double par étapes.','Chaque morceau doit être multiplié.','Multiplie chaque partie par le même nombre, puis réunis les résultats.'],
  lexical:['Les mots du calcul indiquent le rôle des nombres.','Repère l’opération et le nombre que tu cherches.','Les termes forment une somme ou une différence. Les facteurs donnent un produit.','Un produit est un multiple de chacun des facteurs. La division retrouve un facteur manquant.'],
  colonne:['Aligne les unités sous les unités, puis les dizaines sous les dizaines.','Commence par la colonne de droite.','Quand tu obtiens dix unités ou plus, pense à la retenue.','Écris le chiffre des unités et reporte les dizaines dans la colonne suivante.'],
  retrait:['Pour enlever en colonnes, échange au besoin une dizaine contre dix unités.','Aligne les nombres par la droite.','Après un échange, enlève une unité au rang qui a donné.','Travaille de droite à gauche. Vérifie en ajoutant la différence au nombre retiré.'],
  multipose:['Dans une multiplication posée, chaque chiffre du second facteur sert à un produit.','Place le facteur le plus court sur la deuxième ligne.','La ligne des dizaines commence un rang plus à gauche.','Multiplie par les unités puis par les dizaines, et additionne les produits obtenus.'],
  tout:['Un tout réunit des parties. Un écart compare deux quantités.','Dessine des barres pour les quantités connues et la quantité cherchée.','Les mots « de plus » ne disent pas toujours quelle opération faire.','Réunis les parties pour trouver le tout. Pour une partie manquante ou un écart, utilise la soustraction.'],
  etapes:['Après chaque événement, la quantité peut changer.','Raconte les événements dans leur ordre.','Repars du résultat intermédiaire pour le changement suivant.','Note un calcul par changement et vérifie si le résultat est possible.'],
  lots:['Des groupes de même taille contiennent tous le même nombre d’objets.','Dessine un cercle par groupe ou distribue un objet à la fois.','Cherches-tu le total, le nombre de groupes ou la taille d’un groupe ?','Pour vérifier un partage, réunis les groupes. Tu dois retrouver tous les objets.'],
  mixte:['Une situation peut mêler des groupes égaux et des objets isolés.','Dessine les groupes et entoure les objets isolés.','Ne compte pas une boîte comme un seul objet si tu cherches son contenu.','Calcule les quantités de chaque ensemble avant de les réunir ou de retirer des objets.'],
  combinaisons:['Pour former tous les couples, associe chaque premier choix à tous les seconds.','Trace un tableau à double entrée ou un arbre sur papier.','Deux fois plus signifie le double. Deux de plus signifie ajouter deux.','Multiplie les nombres de choix. Pour une comparaison, repère la quantité de départ et le facteur.'],
}
