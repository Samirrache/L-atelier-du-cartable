const workshops={
  '5e':[
    ['releve-5e','Recueillir et représenter un relevé','Statistiques','16.33 16.35 16.36 16.38 16.39',[
      'Mesure le nombre de carreaux franchis par une bille après chaque nouvel essai. Fais quatre essais dans les mêmes conditions puis range les résultats dans un tableau.',
      'Trace les résultats ordonnés par numéro d’essai, puis représente en barres combien de fois chaque distance apparaît. Choisis quel graphique montre le mieux la valeur la plus fréquente. Calcule et interprète la distance moyenne.',
    ],['Les données et unités sont conservées dans les deux dessins.','Les barres conviennent pour comparer les effectifs par distance. Le premier graphique montre l’ordre des essais.','La moyenne est le total des distances divisé par quatre, même si aucune distance mesurée ne lui est égale.']],
    ['hasard-5e','Placer des chances sur une échelle','Probabilités','16.44 17.07 17.10',[
      'Dessine une échelle de 0 à 1. Place : impossible, certain, faire pile avec une pièce équilibrée, tirer bleu parmi un jeton bleu et trois jaunes, obtenir 1 sur un dé équilibré. Compare aussi la chance d’obtenir 1 dix fois de suite et celle d’obtenir 1 une seule fois.',
      'Fais 20 tirages du sac avec remise. Relève les couleurs, les effectifs et les fréquences. Explique pourquoi tu ne dois pas annoncer d’avance le nombre de jetons bleus qui sortiront.',
    ],['Ordre des cinq premiers cas : 0, 1/6, 1/4, 1/2, 1.','Dix réussites imposent plus de contraintes qu’une seule et sont moins probables.','Un résultat observé de 5 bleus sur 20 est possible. Aucun effectif précis n’est imposé.']],
    ['valeurs-5e','Du tarif à la représentation','Proportionnalité et dépendances','18.31 18.50 18.51 18.54 19.02 19.03 19.05 19.07 19.08 19.09',[
      'Un atelier vend des cartes à 3 € pièce. Écris le prix en fonction du nombre entier de cartes. Construis le tableau pour 0, 1, 2 et 4 cartes, puis place ces points sur papier avec des axes nommés. Explique pourquoi les points restent séparés.',
      'Calcule le montant d’une réduction de 25 % sur 12 € puis le prix réduit. Résous enfin le prix de 6 cartes en utilisant deux procédures distinctes avant toute réduction.',
    ],['Les ordonnées lues sont 0, 3, 6 et 12, les achats de fractions de cartes sont exclus.','Sur 12 €, la baisse vaut 3 € et le prix devient 9 €.','Le prix de 6 cartes vaut 18 €, par retour à l’unité ou par addition des prix de 2 et de 4 cartes, par exemple.']],
    ['blocs-5e','Lire, fabriquer et modifier des blocs','Algorithmique','20.17 20.18 20.19 20.20 20.21 20.22 20.23',[
      'Dessine des blocs « lire x », « addition », « multiplication » et « afficher ». Assemble-les pour afficher (x + 4) × 3. Prévois le résultat pour 2 et modifie un paramètre pour obtenir 12.',
      'Depuis la case 1 du quadrillage 4 × 4, utilise une boucle de deux répétitions de « Est, Sud ». Note les cases traversées. Vérifie ton programme avec un adulte ou dans un environnement de programmation par blocs installé localement.',
    ],['Le premier calcul donne 18 et le second peut être (2 + 2) × 3.','La trace des déplacements est 2, 6, 7, 11. Le bloc de deux instructions est répété entièrement.']],
  ],
  '4e':[
    ['tableur-4e','Choisir un diagramme et interpréter la médiane','Statistiques','132.23 132.24 132.27 132.28 132.30 132.32 132.33',[
      'Des bacs contiennent respectivement 3, 7, 7, 11 et 12 objets. Produis une table des valeurs distinctes et de leurs effectifs. Construis un diagramme circulaire avec un secteur pour chaque valeur distincte et une part élémentaire par bac, sur papier ou avec un tableur local.',
      'Explique ce que la médiane représente. Ajoute un sixième bac contenant 4 objets et recalcule la médiane. Compare la médiane et la moyenne du nouveau relevé.',
    ],['Le relevé initial a cinq observations. La valeur 7 apparaît deux fois et les secteurs du disque représentent les fréquences des valeurs.','La médiane initiale est 7, puis 7 encore avec six observations. Les deux valeurs centrales du nouveau relevé sont 7 et 7.','La nouvelle moyenne est 44/6. La médiane indique une position dans la série ordonnée.']],
    ['dependance-4e','Comparer une distance et une température','Proportionnalité et dépendances','133.03 133.20 133.21 133.24 133.28 133.33 133.38 133.39 133.44 133.47 133.49 133.50',[
      'Un chariot va à 2 m/s pendant 5 s. Écris une formule, prépare un tableau de 0 à 5 s, puis représente la distance avec un axe gradué en secondes et un axe gradué en mètres. Lis la distance à 4 s et le temps correspondant à 6 m.',
      'Reporte aussi la température d’un récipient, qui passe de 18 °C à 28 °C en 5 minutes à vitesse constante. Pourquoi la température relevée ne peut-elle pas être proportionnelle au temps ?',
    ],['Le chariot parcourt 8 m en 4 s et 6 m en 3 s. Les graduations sont régulières.','La température initiale est 18 °C au bout de 0 min. Un modèle proportionnel donnerait 0 à cet instant.']],
    ['programme-4e','Déclencher, tester et corriger un programme','Algorithmique','136.22 136.25 136.26 136.27 136.28 136.30',[
      'Écris un programme sur papier ou dans un éditeur de blocs local. Quand le drapeau est cliqué, lis un nombre de points. Affiche « atteint » pour un score d’au moins 8 et « à poursuivre » sinon.',
      'Teste les entrées 6, 8 et 10. Simule ensuite un programme qui utilise strictement plus de 8. Repère le test qui échoue et corrige-le.',
    ],['Le clic déclenche la lecture, puis le programme teste la variable.','Les trois sorties attendues sont « à poursuivre », « atteint », « atteint ». Le cas 8 révèle l’erreur.']],
  ],
  '3e':[
    ['histogramme-3e','Construire un histogramme et discuter l’étendue','Statistiques','132.24 132.25 132.27 132.28 132.30 132.33',[
      'Voici neuf temps de marche, en minutes : 4, 6, 8, 8, 9, 10, 11, 12, 14. Regroupe-les par intervalles [4 ; 8[, [8 ; 12[ et [12 ; 16[. Trace l’histogramme sur papier puis reconstitue-le avec un tableur local si disponible.',
      'Compare la médiane et l’étendue de la série brute. Sans la série brute, donne un exemple qui conserve le même histogramme mais change l’étendue.',
    ],['Les effectifs valent 2, 5 et 2. Les rectangles de largeur égale se touchent.','La médiane vaut 9 min et l’étendue vaut 10 min. Remplacer 14 par 15 conserve les effectifs par classe et change l’étendue.']],
    ['simulations-3e','Comparer fréquences simulées et probabilités','Probabilités','132.38 132.40 132.41 132.43 132.44',[
      'Lance deux fois une pièce équilibrée. Dresse le tableau des paires ordonnées. Calcule la probabilité d’obtenir au moins une fois pile. Propose un dénombrement direct puis un calcul par l’événement contraire.',
      'Répète l’expérience par séries de 10 et relève la fréquence cumulée. Si un tableur local est disponible, compare avec une simulation de 100 puis 1 000 expériences. Les relevés demeurent anonymes et locaux.',
    ],['Trois paires sur quatre conviennent. L’événement contraire est face deux fois, de probabilité 1/4.','Un petit nombre d’essais peut produire une fréquence très éloignée. Un plus grand nombre favorise la stabilisation sans garantir une amélioration à chaque relevé.']],
    ['modeles-3e','Comparer deux tarifs et vérifier le domaine','Fonctions et proportionnalité','133.04 133.32 133.33 133.35 133.36 133.38 133.39 133.41 133.42 133.43 133.44 133.48 133.50',[
      'Deux tarifs de livraison sont f(x) = 2x et g(x) = 6 + x, où x est la distance en km, de 0 à 10. Construis les représentations puis repère les distances pour lesquelles le premier tarif est moins cher.',
      'Vérifie par le calcul la distance où les prix coïncident et explique ce que représentent les nombres 2 et 6. À 8 km, le second tarif baisse de 10 % : calcule le prix modifié.',
    ],['Le premier tarif est moins cher de 0 inclus à 6 km exclu. À 6 km, les deux tarifs valent 12 €.','Le premier tarif coûte 2 € par km. Le second comporte 6 € de frais fixes. En dehors de l’intervalle, le problème ne fournit pas de tarif.','Le second tarif à 8 km vaut 14 €, réduit à 12,60 €.']],
    ['programme-3e','Organiser et tester deux algorithmes','Algorithmique','136.22 136.25 136.26 136.27 136.28 136.30',[
      'À la réception d’un signal, lis x. Tant que x est inférieur à 12, ajoute 3. Affiche le résultat. Écris aussi une solution qui utilise une répétition à nombre fixé après avoir calculé ce nombre. Teste les deux versions pour 4, 12 et 14.',
      'Écris un programme exécuté à la main ou dans un éditeur de blocs local. Explique pourquoi la boucle s’arrête pour chaque entrée et à quel moment le test est effectué.',
    ],['Les résultats sont 13, 12 et 14. Les entrées au moins égales à 12 déclenchent zéro répétition.','Chaque répétition ajoute 3, donc la condition finit par devenir fausse. Le test se fait avant chaque éventuelle exécution.']],
  ],
}
export function dataWorkshops4(grade){
  return (workshops[grade]??[]).map(([key,title,domain,refs,studentGuide,[example,...review]])=>({
    key,title,domain,refs:refs.split(' '),studentGuide,model:[example],review,lines:8,physical:true,splitSupport:true,
    cue:'Travaille sur la feuille élève. Fais relire ta démarche par un adulte avec les repères séparés.',
  }))
}
