// Ateliers physiques avec vérification par un adulte. Aucun barème automatisé.
const workshops={
  CM1:[
    ['reperes-physiques','Estimer, mesurer et transvaser','Grandeurs et mesures','17.20 17.22 17.23 17.25 17.31 17.33 17.34 17.39 17.40',[
      'Estime la longueur d’une trousse et la masse d’une petite pomme. Écris le nombre et l’unité avant de mesurer.',
      'Place la règle au bord de la trousse et pèse la pomme. Compare ensuite ces résultats à tes estimations.',
      'Détermine le tour d’un polygone tracé sur une feuille en mesurant chaque côté. Compare les contenances de deux verres par transvasement.',
    ],['L’unité choisie correspond à la grandeur.','L’enfant aligne la règle, lit ses graduations et additionne chaque côté une fois.','Les récipients sont comparés sans perte de liquide.']],
    ['construire-cm1','Paver, tracer et compléter une symétrie','Espace et géométrie','17.43 17.44 17.50 20.39 20.48 20.50 21.01 21.02',[
      'Construis un rectangle ABCD de 6 cm sur 3 cm avec règle et équerre. Trace le cercle de centre A passant par B.',
      'Sur papier quadrillé, dessine une figure de 12 carreaux différente du rectangle de 4 carreaux sur 3. Compare les aires.',
      'Trace un axe vertical sur le quadrillage et un triangle d’un côté de l’axe. Construis son image. Compare deux angles avec le même gabarit.',
    ],['Les côtés voisins du rectangle forment un angle droit et les longueurs sont contrôlées sur l’original.','Les surfaces couvrent 12 carreaux. Après pliage, les deux triangles se superposent.','Pour les angles, les sommets et un côté sont superposés.']],
    ['solides-cm1','Plier un patron et reproduire un assemblage','Espace et géométrie','21.18 21.23 21.24 21.25 21.29 21.30',[
      'Dessine une bande de quatre carrés égaux. Ajoute deux carrés, l’un au-dessus et l’autre au-dessous du deuxième. Découpe, plie et ferme le cube.',
      'Construis le modèle de ton choix parmi un pavé, un prisme droit ou une pyramide. Décris ses faces.',
      'Avec six cubes, reproduis trois piles de hauteurs 2, 3 et 1. Sur une grille, dicte à un camarade un trajet de deux ou trois pas.',
    ],['Le cube ferme avec six faces sans chevauchement.','L’enfant distingue faces, arêtes et sommets.','Les piles et le trajet peuvent être reproduits à partir de la consigne.']],
  ],
  CM2:[
    ['angles-cm2','Reporter, additionner et plier des angles','Grandeurs et mesures','18.41 18.42 18.43 18.44',[
      'Sur du papier calque, reporte un premier angle. Fais coïncider le sommet et un côté du deuxième angle avec le côté libre du premier.',
      'Trace la somme des deux ouvertures en gardant les deux angles sans recouvrement. Recommence en reportant deux fois le même angle.',
      'Superpose les deux côtés d’un angle en pliant la feuille. Le pli indique sa moitié. Utilise le coin de l’équerre pour vérifier un angle droit.',
    ],['Le sommet est commun aux reports.','La somme ou le multiple conserve les ouvertures sans chevauchement.','Le pli partage l’angle en deux ouvertures superposables.']],
    ['trace-cm2','Rédiger un programme de construction','Espace et géométrie','21.44 22.02 22.04 22.05 22.06 22.25 22.30',[
      'Construis un rectangle de 6 cm sur 4 cm puis un cercle centré sur le sommet A et passant par le milieu du côté [AB].',
      'Écris le programme de construction pour qu’un camarade refasse la figure sans la voir. Précise les instruments.',
      'Sur quadrillage, construis le symétrique d’un triangle par rapport à une diagonale du quadrillage. Puis conçois un patron de cube qui se ferme.',
    ],['L’ordre des instructions permet de reconstruire la figure.','Les sommets images vérifient la perpendicularité et l’égalité des distances à l’axe.','Le patron est vérifié par pliage.']],
    ['temps-cm2','Mesurer en minutes et secondes','Grandeurs et mesures','18.25 18.48 18.49 18.51',[
      'Sur une horloge à trois aiguilles, règle 8 h 57 min 35 s. Repère la position de la petite aiguille près du 9.',
      'Avec un chronomètre, mesure deux activités brèves. Additionne les durées et écris le résultat en minutes et secondes.',
    ],['L’enfant distingue les trois aiguilles et démarre le chronomètre au bon moment.','Les secondes sont regroupées par paquets de 60 et les deux mesures restent identifiables.']],
  ],
  '6e':[
    ['instruments-sixieme','Reporter, mesurer et construire','Espace et géométrie','19.25 23.25 23.26 23.30 23.36 23.40 23.41 23.47',[
      'Construis un triangle rectangle dont les côtés de l’angle droit mesurent 4 cm et 3 cm. Reporte le côté le plus long au compas sur une droite.',
      'Mesure un angle aigu au rapporteur puis construis un angle de 65°. Trace sa bissectrice et vérifie les deux ouvertures obtenues.',
      'Trace les médiatrices de deux côtés du triangle. Construis son cercle circonscrit et vérifie le troisième sommet. Construis l’image du triangle par symétrie axiale.',
    ],['Le centre, le zéro et le sens de lecture du rapporteur sont correctement utilisés.','Le compas conserve l’écartement pendant le report.','Les trois sommets sont sur le cercle et les sommets images sont à la bonne distance de l’axe.']],
    ['superposer-sixieme','Comparer des aires par découpage','Grandeurs et mesures','19.37 19.40 19.52',[
      'Dessine sur quadrillage un rectangle de 6 carreaux sur 4 et une seconde figure de 24 carreaux de contour différent.',
      'Compare les deux surfaces par découpage et recollement, sans perte ni recouvrement. Puis exprime leur aire en centimètres carrés et en décimètres carrés si les carreaux font 1 cm de côté.',
    ],['Le découpage conserve la surface.','Si la conversion est faite, 24 cm² valent 0,24 dm².']],
    ['cubes-sixieme','Reconstituer un volume avec des cubes unités','Grandeurs et mesures','20.03 20.04 20.05 24.07',[
      'Avec de vrais cubes de 1 cm de côté, forme deux assemblages de 12 cubes de formes différentes.',
      'Fais un croquis des piles vues de dessus. Demande à un camarade de reconstruire un assemblage grâce aux hauteurs notées sur le croquis.',
    ],['Les deux volumes valent 12 cm³.','Le plan indique chaque hauteur de pile et le camarade compte les cubes sous les cubes visibles.']],
  ],
}
export function spaceWorkshops3(grade) {
  return (workshops[grade]??[]).map(([key,title,domain,refs,model,review])=>({
    key,title,domain,refs:refs.split(' '),model,review,physical:true,
    cue:'Prépare le matériel avec un adulte. Réalise l’expérience ou la construction, puis vérifie les critères ensemble.',
  }))
}
