// Adaptations factuelles. Une ligne = une question, sa réponse et un repère explicatif.
// Pour chaque cycle : deux entrées par palier, de l’identification à la mise en relation.
const facts = {
  reperes: [
    [
      ['Combien de jours compte une semaine ?', '7', 'Du lundi au dimanche, on compte sept jours.'],
      ['Combien de mois compte une année ?', '12', 'De janvier à décembre, il y a douze mois.'],
      ['Quelle est la capitale de la France ?', 'Paris', 'Paris est le siège des principales institutions nationales.'],
      ['Quelle saison suit le printemps en France métropolitaine ?', 'L’été', 'Le printemps précède l’été, puis vient l’automne.'],
      ['Combien de jours compte une année bissextile ?', '366', 'Février compte alors un jour de plus que dans une année de 365 jours.'],
      ['Quelles sont les couleurs du drapeau français, en partant de la hampe ?', 'Bleu, blanc, rouge', 'Le bleu est contre la hampe, puis viennent le blanc et le rouge.'],
    ],
    [
      ['Quel fleuve traverse Paris ?', 'La Seine', 'Elle traverse aussi Rouen avant de rejoindre la Manche.'],
      ['Quelle est la devise de la République française ?', 'Liberté, Égalité, Fraternité', 'Cette devise figure notamment sur les frontons des mairies.'],
      ['Quel roi des Francs est couronné empereur en 800 ?', 'Charlemagne', 'Le couronnement a lieu à Rome, le jour de Noël.'],
      ['À quelle date la Bastille est-elle prise ?', 'Le 14 juillet 1789', 'Cet événement parisien marque le début de la Révolution française.'],
      ['Quel chef romain remporte la bataille d’Alésia en 52 avant notre ère ?', 'Jules César', 'Il assiège les forces gauloises de Vercingétorix.'],
      ['Quel océan longe la côte ouest de la France métropolitaine, entre Brest et Biarritz ?', 'L’océan Atlantique', 'Le golfe de Gascogne appartient à cet océan.'],
    ],
    [
      ['En quelle année débute la Première Guerre mondiale ?', '1914', 'La guerre commence en Europe en juillet 1914.'],
      ['En quelle année est instaurée la Ve République française ?', '1958', 'Sa Constitution est promulguée le 4 octobre 1958.'],
      ['En quelle année les Françaises obtiennent-elles le droit de vote ?', '1944', 'L’ordonnance du 21 avril 1944 précède leur premier vote en 1945.'],
      ['Comment appelle-t-on le groupe des États de l’Union européenne qui ont adopté l’euro ?', 'La zone euro', 'Tous les pays de l’Union européenne n’utilisent pas cette monnaie.'],
      ['Quand est signé l’armistice de 1918 entre les Alliés et l’Allemagne ?', 'Le 11 novembre 1918', 'Il suspend les combats sur le front occidental.'],
      ['Quel traité de paix est signé avec l’Allemagne le 28 juin 1919 ?', 'Le traité de Versailles', 'Il intervient après l’armistice du 11 novembre 1918.'],
    ],
  ],
  sciences: [
    [
      ['Quel sens permet de percevoir les sons ?', 'L’ouïe', 'Les oreilles captent les sons.'],
      ['Quel sens permet de reconnaître les odeurs ?', 'L’odorat', 'Le nez détecte les odeurs.'],
      ['Quelle étoile éclaire la Terre le jour ?', 'Le Soleil', 'Le Soleil émet sa propre lumière.'],
      ['Comment appelle-t-on un animal qui se nourrit uniquement de végétaux ?', 'Un herbivore', 'Son alimentation est exclusivement végétale.'],
      ['Quel est le régime d’un animal qui mange des végétaux et des animaux ?', 'Omnivore', 'Son alimentation associe des aliments des deux origines.'],
      ['Quel est le régime d’un animal qui ne mange que de la viande ?', 'Carnivore', 'La viande est un aliment d’origine animale.'],
    ],
    [
      ['Quel est l’état physique de la glace ?', 'Solide', 'La glace est de l’eau à l’état solide.'],
      ['Quel est l’état physique de la vapeur d’eau ?', 'Gazeux', 'La vapeur d’eau est un gaz invisible.'],
      ['Combien de planètes compte le Système solaire ?', '8', 'On en compte quatre rocheuses et quatre géantes.'],
      ['Combien de temps environ la Terre met-elle pour faire le tour du Soleil ?', 'Un an', 'Il faut environ 365 jours et un quart de jour.'],
      ['Quel terme général désigne le passage de l’eau liquide à l’état gazeux ?', 'La vaporisation', 'L’évaporation et l’ébullition sont deux modes de vaporisation.'],
      ['Comment nomme-t-on le passage de la glace à l’état liquide ?', 'La fusion', 'La glace fond et devient de l’eau liquide.'],
    ],
    [
      ['Quelle est la formule chimique de l’eau ?', 'H2O', 'Une molécule contient deux atomes d’hydrogène et un d’oxygène.'],
      ['Quelle est la formule du dioxyde de carbone ?', 'CO2', 'Une molécule contient un atome de carbone et deux d’oxygène.'],
      ['Quelle est l’unité de tension électrique du Système international ?', 'Le volt (V)', 'Un voltmètre mesure la tension en volts.'],
      ['Quelle est l’unité d’intensité du courant du Système international ?', 'L’ampère (A)', 'Un ampèremètre mesure cette intensité.'],
      ['Quel organe sécrète l’insuline ?', 'Le pancréas', 'Certaines cellules du pancréas libèrent cette hormone dans le sang.'],
      ['Quelle grandeur sanguine l’insuline contribue-t-elle à diminuer ?', 'La glycémie', 'La glycémie est la concentration en glucose dans le sang.'],
    ],
  ],
}

export function world(id, grade, level) {
  const cycle = ['CP','CE1','CE2'].includes(grade) ? 0 : ['CM1','CM2','6e'].includes(grade) ? 1 : 2
  return facts[id][cycle].slice(level*2,level*2+2).map(([prompt,answer,explanation]) =>
    ({ data:{prompt}, prompt, answer, explanation }))
}
