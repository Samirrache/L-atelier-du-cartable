// Reprise de la fiche adulte 13C.1, Exemples.md, sans barème automatique.
export function numberWorkshops3(grade) {
  if (grade!=='6e') return []
  return [{
    key:'inventer-fractions', title:'Inventer un problème de fractions',
    domain:'Nombres, calcul et problèmes', refs:['16.10'], physical:true,
    cue:'Invente un problème où l’on retire un quart d’une quantité et où l’on cherche ce qui reste.',
    studentGuide:['Choisis tes données. Écris ton énoncé et ta question, puis rédige le corrigé avec les unités.',
      'Fais résoudre ton problème par une autre personne. Comparez vos raisonnements.'],
    lines:9, privateModel:true, splitSupport:true,
    model:['Un exemple parmi d’autres. La classe a 48 cartes. Elle en donne un quart. Combien de cartes lui reste-t-il ?',
      'Un quart de 48 cartes vaut 12 cartes. Il reste 48 − 12 = 36 cartes.'],
    review:['Le tout est identifié. Le quart porte sur la bonne quantité.',
      'Les données suffisent pour répondre et conviennent à la situation.',
      'Le calcul du reste est justifié et la réponse indique une unité adaptée. Accepter toute autre solution cohérente.'],
  }]
}
