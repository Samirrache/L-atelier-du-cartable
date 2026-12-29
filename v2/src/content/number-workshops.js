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

const workshops4={
  '5e':[
    ['programmes','Comparer des programmes de calcul',['07.32','07.34','07.36','08.05','08.06','08.122','09.01','09.03','09.06'],
      'Compare deux programmes : multiplier par 4 après avoir ajouté 3, puis multiplier par 4 avant d’ajouter 3. Écris chacun en une expression, teste trois valeurs et formule une conjecture. Sur un tableur local si disponible, remplace la lettre par la cellule qui contient la valeur.',
      ['Les expressions sont 4(x + 3) et 4x + 3. La première est un produit, la seconde une somme. Pour x = 2, on obtient 20 et 11.',
        'Les parenthèses changent le résultat. 4(x + 3) se réduit à 4x + 12. L’écart est toujours 9, ce que le développement justifie.',
        'Exemple numérique : 4(10 + 3) = 40 + 12. Pour une somme signée, 7 + (−4) peut s’écrire 7 − 4.'],
      ['La lettre et les nombres ont une signification dans les deux programmes.','Les trois essais motivent une conjecture, le développement la justifie.',
        'Observer la modification des cellules si un tableur est utilisé, ou les essais organisés sur papier.']],
    ['tables','Chercher des facteurs et vérifier une décomposition',['07.22','07.39','08.13','08.63','08.106','08.107','08.112'],
      'Place 36 jetons en rectangles à deux côtés plus grands que 1. Trouve plusieurs dispositions. Explique comment écrire 36 avec une puissance, puis décompose 19/4 en entier et fraction inférieure à 1. Indique les unités de l’aire d’un carré et du volume d’un cube de côté 6 cm.',
      ['36 = 2 × 18 = 3 × 12 = 4 × 9 = 6 × 6, donc 36 = 6². Par division euclidienne, 19 = 4 × 4 + 3, donc 19/4 = 4 + 3/4. Pour un côté de 6 cm, l’aire vaut 36 cm² et le volume 216 cm³.'],
      ['La recherche est organisée, par exemple en vérifiant les petits diviseurs par ordre croissant.','La décomposition fractionnaire est vérifiée à partir de la division.','Les unités cm² et cm³ correspondent à des grandeurs différentes.']],
    ['operations','Choisir une opération et contrôler sa réponse',['07.28','07.29','07.48','08.08'],
      'À 7 h, il fait −2,4 °C. La température monte de 3,1 °C puis baisse de 1,2 °C. Prévois si elle finira au-dessus de zéro, puis calcule-la.',
      ['Après la hausse, il fait 0,7 °C. Après la baisse, il fait −0,5 °C. Un relatif peut être négatif, nul ou positif, comme les températures données.'],
      ['Chaque variation est interprétée comme un déplacement signé.','La prévision est confrontée au résultat et le résultat porte l’unité.']],
    ['regle','Justifier une règle avec des nombres et des lettres',['09.04','09.05','09.08'],
      'Un magasin ajoute 3 cartes à chacun de 4 lots de taille x. Compare 4(x + 3) et 4x + 3. Trouve un contre-exemple et explique quelle écriture correspond à la situation.',
      ['Pour x = 2, les deux expressions donnent 20 et 11. Le magasin ajoute 12 cartes au total.'],
      ['Un seul contre-exemple suffit à rejeter l’égalité générale.','La phrase explique la distribution des 3 cartes à chacun des 4 lots.']],
  ],
  '4e':[
    ['quotient','Démontrer une égalité de fractions',['130.34','131.25','131.43'],
      'À partir de la définition du quotient, explique pourquoi 2/3 = 6/9. Reprends le raisonnement avec a/b et 3a/3b pour b non nul. Utilise ensuite ce raisonnement pour simplifier 18/27.',
      ['3 × (2/3) = 2, donc 9 × (2/3) = 6. Le quotient 6/9 est le nombre qui, multiplié par 9, donne 6. De même, 18/27 se simplifie en 2/3 en divisant par 9. En 4e, on attend une simplification justifiée.'],
      ['La preuve nomme la définition du quotient et signale le dénominateur non nul.','Les essais numériques peuvent éclairer la propriété. L’étape avec des lettres en explique la portée générale.']],
    ['equation','Modéliser une situation par une équation',['131.30','131.36','131.40'],
      'Lina pense à un nombre. Elle le triple puis ajoute 4. Elle obtient le même résultat en doublant le nombre puis en ajoutant 11. Choisis l’inconnue, traduis et résous.',
      ['3x + 4 = 2x + 11. On obtient x = 7. Les deux calculs donnent 25.'],
      ['Le symbole désigne le nombre choisi.','La même transformation préserve les deux membres.','La solution est vérifiée dans la situation.']],
  ],
  '3e':[
    ['difference','Justifier la différence de deux carrés',['131.30','131.32','131.33','131.36','132.03'],
      'Développe (a − b)(a + b) puis justifie l’identité. Explique en quoi une identité et une équation diffèrent. Résous x² = 25 en utilisant cette identité.',
      ['Les termes ab et −ab se compensent. x² − 25 = (x − 5)(x + 5), donc x vaut 5 ou −5. Une identité vaut pour toutes les valeurs admissibles. Ici, l’équation ne vaut que pour les deux solutions.'],
      ['L’identité est établie par distributivité pour tous les a et b réels.','Le produit nul permet de trouver les deux valeurs, puis chacune est vérifiée.']],
    ['plausibilite','Contrôler un résultat en situation',['130.17','131.04','131.08'],
      'Un atelier achète 9 boîtes à 19,80 € chacune. Une personne annonce 1 782 €. Estime le total puis calcule-le. Explique l’erreur probable.',
      ['Environ 9 × 20 € = 180 €. Le total exact vaut 178,20 €. Une erreur de rang de la virgule explique 1 782 €.'],
      ['L’estimation est cohérente avec les données.','La réponse distingue valeur approchée et résultat exact.','L’explication du facteur 10 est argumentée.']],
  ],
}
export function numberWorkshops4(grade) {
  const prefix=grade==='5e'?'M4-':'O-'
  const shared=[
    ['ordres','Associer des échelles et des unités',['130.27','130.40'],
      'Mets dans l’ordre une fibre donnée de 2 µm, une particule donnée de 200 nm et une distance de 1 km. Écris les trois longueurs en mètres. Explique aussi ce que signifient les préfixes méga et giga.',
      ['200 nm = 2 × 10^−7 m, 2 µm = 2 × 10^−6 m, 1 km = 10³ m. Méga et giga correspondent à 10⁶ et 10⁹.'],
      ['Comparer les exposants seulement après avoir écrit les valeurs dans une même unité.','Vérifier que le classement est compatible avec les objets de l’énoncé.']],
    ['cycles','Résoudre un problème de divisibilité',['131.26'],
      'Deux sonneries retentissent ensemble. L’une revient toutes les 12 minutes et l’autre toutes les 18 minutes. Après combien de minutes sonneront-elles de nouveau ensemble ?',
      ['La première sonne à 12, 24, 36… minutes. La seconde à 18, 36… Le premier multiple commun positif est 36.'],
      ['Le résultat est un multiple des deux durées.','Les deux listes ou une autre stratégie justifient le caractère minimal.']],
  ]
  const tasks=[...(workshops4[grade]??[]),...(['4e','3e'].includes(grade)?shared:[])]
  if(grade==='3e') tasks.push(['fraction','Prouver une égalité de fractions avec le quotient',['131.43'],
    'Pour un nombre b non nul, explique à partir de la définition du quotient pourquoi 2a/2b = a/b.',
    ['Le nombre a/b multiplié par b donne a. Multiplié par 2b, il donne donc 2a, ce qui le définit comme quotient de 2a par 2b.'],
    ['La preuve indique le dénominateur non nul.','Les transformations partent de la définition du quotient.']])
  return tasks.map(([key,title,refs,cue,model,review])=>({
    key:'college-'+key,title,refs:refs.map(ref=>prefix+ref),domain:'Nombres, calcul et problèmes',
    physical:true,cue,model,review,studentGuide:['Garde la trace de ton raisonnement. Relis et vérifie avec un adulte.'],
    lines:8,privateModel:true,splitSupport:true,
  }))
}
