// Lexique original. Les clés des grilles sont en capitales sans accents.
const sets = [
  [
    ['chat','Il miaule.'], ['lune','Elle brille la nuit et tourne autour de la Terre.'],
    ['sac','On y range ses affaires et on le porte sur le dos.'],
    ['lit','On s’y couche pour dormir.'], ['rat','Il ressemble à une grosse souris.'],
    ['nez','Il sert à sentir les odeurs.'], ['ours','Il aime le miel et peut être polaire.'],
    ['mer','On s’y baigne dans l’eau salée.'], ['pied','On le glisse dans une chaussure.'],
    ['rose','Fleur à épines ou couleur.'], ['main','Elle a cinq doigts.'],
    ['poule','Elle pond des œufs et caquette.'], ['arbre','Il a des branches et un tronc.'],
    ['lapin','Il a de longues oreilles et bondit.'], ['livre','Il a des pages à lire.'],
    ['table','Meuble sur lequel on pose son assiette.'], ['plume','Elle couvre le corps de l’oiseau.'],
    ['vélo','Il a deux roues et des pédales.'],
  ],
  [
    ['fruit','La pomme en est un.'], ['racine','Partie qui fixe la plante dans le sol.'],
    ['orage','Le tonnerre et les éclairs l’annoncent.'], ['pluie','Elle tombe en gouttes des nuages.'],
    ['sable','Il forme des dunes.'], ['neige','Elle tombe en flocons.'],
    ['forêt','Grande étendue couverte d’arbres.'], ['ruche','Maison des abeilles.'],
    ['graine','Elle germe pour donner une plante.'], ['tronc','Il porte les branches de l’arbre.'],
    ['source','Lieu où l’eau sort naturellement du sol.'], ['terrier','Abri du lapin sous la terre.'],
    ['soleil','Étoile qui éclaire la Terre.'], ['pétale','Partie souvent colorée autour du cœur de la fleur.'],
    ['nuage','Il flotte dans le ciel et peut apporter la pluie.'], ['fleuve','Cours d’eau qui se jette dans la mer ou l’océan.'],
    ['écorce','Enveloppe du tronc.'], ['rivage','Bord de la mer ou d’un lac.'],
  ],
  [
    ['angle','Ouverture entre deux demi-droites de même origine.'], ['sommet','Point de rencontre de deux côtés d’un polygone.'],
    ['carré','Rectangle dont les quatre côtés sont égaux.'], ['cercle','Ligne dont tous les points sont à la même distance du centre.'],
    ['rayon','Segment qui joint le centre à un point du cercle.'], ['volume','Mesure de l’espace occupé par un solide.'],
    ['aire','Mesure d’une surface.'], ['somme','Résultat d’une addition.'],
    ['produit','Résultat d’une multiplication.'], ['double','Un nombre multiplié par deux.'],
    ['moitié','Une des deux parts égales d’un tout.'], ['verbe','Mot qui se conjugue.'],
    ['pluriel','Nombre grammatical opposé au singulier.'], ['sujet','Groupe qui commande l’accord du verbe.'],
    ['pronom','Mot qui peut remplacer un groupe nominal, comme « elle ».'],
    ['phrase','Elle commence par une majuscule et finit par un signe de ponctuation.'],
    ['fable','Récit bref souvent accompagné d’une morale.'], ['poème','Texte littéraire souvent écrit en vers et en strophes.'],
  ],
  [
    ['atome','Il est constitué d’un noyau et d’électrons.'], ['ion','Atome ou groupe d’atomes qui porte une charge électrique.'],
    ['masse','Grandeur mesurée en kilogrammes.'], ['tension','Grandeur électrique mesurée en volts.'],
    ['vitesse','On obtient sa valeur moyenne en divisant une distance par une durée.'],
    ['échelle','Rapport entre une longueur sur un plan et la longueur réelle dans la même unité.'],
    ['médiane','Valeur centrale d’une série ordonnée de cinq nombres.'],
    ['inverse','Celui d’un nombre non nul donne 1 quand on le multiplie par ce nombre.'],
    ['opposé','Celui d’un nombre donne 0 quand on les additionne.'],
    ['multiple','On l’obtient en multipliant un nombre entier par un autre. Par exemple, 12 en est un de 3.'],
    ['prisme','Solide à deux bases polygonales identiques et parallèles et à faces latérales en forme de parallélogrammes.'],
    ['losange','Quadrilatère dont les quatre côtés sont égaux, sans angle droit imposé.'],
    ['strophe','Groupe de vers dans un poème.'], ['rime','Retour d’un même son à la fin de plusieurs vers.'],
    ['sonnet','Poème de quatorze vers, souvent deux quatrains et deux tercets.'],
    ['thèse','Idée que l’on défend dans un texte argumentatif.'],
    ['auteur','Personne qui a écrit une œuvre.'], ['récit','Texte qui raconte une suite d’événements.'],
  ],
]

export function vocabulary(index) {
  return sets[index===0 ? 0 : index<=2 ? 1 : index<=5 ? 2 : 3]
    .filter(([word])=>!(index===6 && ['atome','médiane','inverse'].includes(word)) && !(index<8 && word==='ion'))
    .map(([word,clue])=>({
    word,clue,letters:word.toUpperCase().normalize('NFD').replace(/\p{M}/gu,''),
  }))
}
