// Activités matérielles. Les relevés restent sur papier, sans données personnelles.
const activities={
  CM1:[
    ['compter-cm1','Compter et représenter un relevé','Données et probabilités','24.22 24.24',[
      'Prends trois sortes de formes en carton. Compte combien il y en a de chaque sorte et inscris les nombres dans un tableau.',
      'Trace un diagramme en barres sur un axe qui commence à zéro. Sur un autre repère, place un point pour chaque relevé du nombre total de formes à trois moments différents.',
    ],['Les catégories du tableau correspondent aux objets comptés.','Le pas des graduations est régulier.','Une autre personne retrouve les mêmes valeurs dans les représentations.']],
    ['hasard-cm1','Vérifier les chances avec des jetons','Données et probabilités','24.45 24.46 24.47 24.49 24.50 24.51',[
      'Mets 2 jetons bleus et 6 jaunes dans un sac. Les jetons ont le même toucher. Mélange, tire un jeton sans regarder et remets-le dans le sac. Recommence dix fois.',
      'Avant le premier tirage, classe « vert », « bleu », « jaune » et « bleu ou jaune » du moins probable au plus probable. Fais un essai avec 4 jetons bleus et 4 jaunes.',
    ],['Chaque tirage se fait après mélange et avec remise.','Deux couleurs possibles ne donnent pas forcément deux chances égales.','Les tirages observés peuvent s’écarter de l’ordre attendu sur un petit nombre d’essais.']],
    ['programmes-cm1','Dérouler un trajet, une suite et une construction','Pensée informatique','28.04 28.07 28.09 28.17',[
      'Sur un plan du quartier dessiné ou un quadrillage agrandi, écris les instructions pour aller de la bibliothèque à la place. Un camarade suit ton code. Un robot peut exécuter la séquence si le matériel est disponible.',
      'Une suite part de 4. On ajoute 3 à chaque étape. Fais une colonne « numéro » et une colonne « valeur » sur papier ou dans un tableur local. Trouve la valeur au 12e rang en comptant 11 ajouts.',
      'Sur papier, pars de 9, ajoute 2 puis multiplie par 3. Écris chaque résultat. Trace ensuite [AB] de 4 cm, puis le cercle de centre A qui passe par B.',
    ],['Le trajet est exécutable sans interpréter une instruction ambiguë.','Le 12e terme vaut 37. Le programme de calcul donne 33.','Le cercle vérifie la distance AB avec un compas.']],
  ],
  CM2:[
    ['le-releve-cm2','Comparer deux représentations du même relevé','Données et probabilités','25.13 25.15 25.16',[
      'Mesure la hauteur en centimètres d’une même plante à trois dates. Écris les trois valeurs dans un tableau. Place les points correspondants dans un repère.',
      'Sur un autre support, étudie un relevé fictif de 8 bacs au jardin, dont 4 avec des tomates, 2 avec des pois et 2 avec des salades. Représente ces parts sur un disque divisé en huit parts égales.',
    ],['Les unités, dates et valeurs de hauteur sont indiquées.','Les trois parts du disque représentent 4, 2 et 2 parts sur 8.']],
    ['deux-tirages-cm2','Comparer des tirages avec et sans remise','Données et probabilités','25.31 25.32 25.33 25.35 25.36 25.37',[
      'Mets un jeton bleu et un jeton jaune dans un sac. Tire un jeton sans regarder, remets-le, mélange et tire à nouveau. Construis un tableau de toutes les paires dans l’ordre des tirages.',
      'Compte les paires dans lesquelles les couleurs sont différentes. Recommence sans remettre le premier jeton. Compare les secondes couleurs possibles.',
    ],['Avec remise, les quatre paires sont équiprobables. Deux donnent des couleurs différentes.','Sans remise, la seconde couleur est imposée par la première.']],
    ['programmes-cm2','Décrire et vérifier des programmes','Pensée informatique','28.23 28.26 28.49 28.57',[
      'Écris les instructions d’un trajet à trois étapes sur un plan. Fais-les exécuter par un camarade. Si un robot est disponible, compare sa trace au trajet prévu.',
      'Un motif commence par 6 carreaux et grandit de 4 carreaux à chaque étape. Cherche le 15e terme en distinguant rang et nombre d’ajouts, sur papier ou avec un tableur local.',
      'Exécute sur 12 le programme « ajouter 4, doubler, soustraire 3 ». Rédige ensuite un programme pour construire un rectangle ABCD de 6 cm sur 4 cm et tracer son cercle de centre A passant par B.',
    ],['Le 15e terme vaut 62. Le programme de calcul donne 29.','Une autre personne retrouve la figure à partir des seules instructions, instruments compris.']],
  ],
  '6e':[
    ['mesurer-sixieme','Planifier et conduire une enquête de mesure','Données et probabilités','26.05 26.06 26.07 26.08',[
      'Cherche combien de feuilles des plantes de trois bacs dépassent 6 cm. Décide du nombre de feuilles à mesurer par bac et de la méthode de sélection avant la mesure.',
      'Note le bac et la longueur en cm sans identifier de personnes. Choisis ensuite les relevés strictement supérieurs à 6 cm. Compare avec les relevés égaux ou inférieurs à 6 cm.',
    ],['Le protocole permet de comparer les bacs à effort de mesure égal.','Les relevés, les unités et le filtre sont vérifiables.','La conclusion indique le nombre de feuilles effectivement mesurées.']],
    ['frequences-sixieme','Comparer la fréquence et la probabilité','Données et probabilités','26.30 26.31 26.32',[
      'Avec un dé équilibré ordinaire, prévois la probabilité d’obtenir un nombre pair. Fais 20 lancers et note le nombre de résultats pairs.',
      'Calcule la fréquence observée. Regroupe ensuite les essais de deux groupes et compare la nouvelle fréquence avec la probabilité prévue.',
    ],['La probabilité calculée vaut 3/6, soit 1/2.','La fréquence observée a pour dénominateur le nombre réel de lancers.','Un écart observé ne suffit pas à démontrer que le dé est déséquilibré.']],
    ['chemins-sixieme','Écrire et vérifier deux chemins','Pensée informatique','28.65 28.66 28.67 28.68',[
      'Sur un quadrillage de 4 colonnes, numérote les cases de 1 à 16, ligne par ligne en partant du haut. Pars de 1 et marque la case 6 comme interdite.',
      'Écris deux séquences différentes de quatre instructions pour atteindre la case 11 sans traverser 6. Puis, sans case interdite, déroule depuis 1 deux répétitions de « Est, Sud ».',
    ],['Est, Est, Sud, Sud et Sud, Sud, Est, Est conviennent.','La séquence répétée passe par 2, 6, 7 et 11.','Chaque instruction et chaque case intermédiaire peuvent être contrôlées.']],
  ],
}
export function dataWorkshops(grade){
  return (activities[grade]??[]).map(([key,title,domain,refs,model,review])=>({
    key,title,domain,refs:refs.split(' '),model,review,physical:true,
    cue:'Réalise l’activité sur papier ou avec le matériel prévu. Explique ensuite à un adulte comment tu as vérifié ton résultat.',
  }))
}
