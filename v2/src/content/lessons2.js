import { guides } from './numbers2.js'
import { number } from '../engine/pronunciation.js'

// Exemples fixes. Les modèles et aides n'utilisent jamais le tirage en cours.
function models(id,g) {
  const scale=10**g
  const n=24*scale+3
  const unit=['dizaine','centaine','millier'][g]
  const units=unit+'s'
  const first=10*scale
  const names=['unités','dizaines','centaines','milliers']
  const places=[...String(n)].map((v,i,list)=>v+' '+names[list.length-1-i])
  const part=g===2?600:23*scale
  const rest=part%(g===2?500:10*scale)
  const [a,b]=[[38,24],[238,124],[3238,1124]][g]
  switch (id) {
    case 'collections': return [`Pour fabriquer ${n} jetons, prépare des paquets.`,places,
      `Utilise ${24*scale} jetons en paquets. Les trois derniers restent seuls. Tu as ${n} jetons.`,
      `Avec un adulte, ouvre ${g===2?"un":"une"} ${unit}. Remplace ce paquet par dix ${names[g]}. Le total reste le même. Compare avec une autre collection.`]
    case 'numeration': return [`Lis ${n} puis écris-le en lettres.`,[String(n),number(n).replaceAll(' ','-')],
      `Décompose en ${places.join(', ')}. Dis le nombre à voix haute.`,
      `Fais lire ${n+1} par un adulte et écris les chiffres. Vérifie en disant « ${number(n+1)} ».`]
    case 'rangs': return [`Quelle valeur a le 2 de ${n} ?`,places,
      `Le 2 est dans la colonne des ${units}. Il vaut ${2*first}.`,
      `Dans ${2*first+1}, il vaut encore ${2*first}. ${g?'Le zéro des dizaines ne se lit pas.':''}`.trim()]
    case 'file': return [`Compte par pas de ${scale} à partir de ${n}.`,
      {line:[0,1,2,3,4].map(i=>String(n+i*scale))},
      `Après un pas tu arrives à ${n+scale}.`,`Après deux pas, tu lis ${n+2*scale}. Reviens au départ en comptant à rebours.`]
    case 'bornes': return [`Quels multiples de dix entourent ${n} ?`,[String(n-3),'<',String(n),'<',String(n+7)],
      `Retire les 3 unités isolées. Tu obtiens ${n-3}.`,`Ajoute 10 à cette borne. Tu obtiens ${n+7}. Vérifie que ${n-3} + 3 = ${n}.`]
    case 'inverse': return [`Range ${n}, ${n-2} et ${n+10}.`,[String(n+10),'>',String(n),'>',String(n-2)],
      `Le plus grand est ${n+10}. Place-le à gauche.`,`Il reste ${n} et ${n-2}. Compare les unités pour les départager.`]
    case 'ordinal': return ['Dans A B C A B C, quelle lettre est au cinquième rang ?',['A','B','C','A','B','C'],
      'En partant de la gauche, il y a quatre lettres avant la cinquième. La cinquième est B.',
      g?'Au rang 31, dix groupes de trois précèdent la lettre A. Essaie maintenant de retrouver la centième.':
        'Au rang 8, il y a deux groupes de trois puis A et B. Recommence avec des jetons de trois couleurs.']
    case 'lirepart': return [g===1?'Colorie trois quarts d’une bande.':'Mesure les trois premières graduations après zéro avec des quarts d’unité.',
      {parts:4,filled:3},'Chaque part vaut un quart. Trois de ces parts donnent 3/4.',
      g===1?'Plie une bande en deux puis encore en deux. Déplie-la et montre trois parts.':'Plie chaque quart en deux avec un adulte. Le même segment mesure 6/8 d’unité, donc 3/4 = 6/8.']
    case 'comparerpart': return ['Compare un quart et un demi.',{parts:4,filled:2},
      'Sur la même bande, la moitié couvre deux quarts. Un quart est plus petit que la moitié.',
      g===1?'Compare ensuite 2/5 et 3/5. Les parts sont identiques, trois parts donnent plus que deux.':
      'Pour comparer 3/4 et 5/8, redécoupe les quarts en deux. On obtient 6/8 > 5/8.']
    case 'calculpart': return ['Tu colories un quart, puis deux autres quarts.',{parts:4,filled:3},
      '1/4 + 2/4 = 3/4. Un quart reste blanc.',
      g===1?'Efface un quart de la bande. Il reste 3/4 − 1/4 = 2/4 de la bande en couleur.':
      'Efface la moitié de la bande. Retire donc deux quarts. 3/4 − 1/2 = 3/4 − 2/4 = 1/4.']
    case 'balance': return ['Quel nombre manque dans 9 = 4 + … ?',{dots:[4,5]},
      'Il y a neuf jetons. Isole les quatre premiers. Il reste cinq jetons.',
      'Tu peux aussi avancer de 4 à 9 en cinq pas. On a donc 4 + 5 = 9 et 9 − 4 = 5.']
    case 'pas': return [`Retire ${scale} à ${n}.`,[String(n),'− '+scale,String(n-scale)],
      `Recule de ${scale}. Tu arrives à ${n-scale}.`,`Pour reculer de ${2*scale}, fais encore un pas identique. Tu arrives à ${n-2*scale}.`]
    case 'dizaine': return ['Comment calculer 37 + 9 ?',['37','+ 10','47','− 1','46'],
      'Ajoute 10 puis retire 1. Tu arrives à 46. Autre chemin, 37 + 3 + 6 = 40 + 6.',
      ['Pour 40 − 7, casse une dizaine. Tu obtiens 30 + 3 = 33. Pour 34 + 25, réunis 30 + 20 et 4 + 5. Tu obtiens 59.',
        'Pour 63 − 9, retire 10 puis rends 1. Tu obtiens 54. Pour 63 + 29, ajoute 30 et retire 1.',
        'Pour 154 + 38, ajoute 40 puis retire 2. Pour 154 − 39, retire 40 puis rends 1.'][g]]
    case 'partagerdeux': return [`Partage ${2*part} en deux parts égales.`,[String(2*(part-rest)),'+',String(2*rest)],
      `Prends les moitiés de chaque morceau. ${part-rest} + ${rest} = ${part}.`,
      `Double ${part} pour vérifier. Tu retrouves ${2*part}.`+(g?' Un nombre pair se partage sans reste en deux. Un nombre impair laisse une unité seule.':'')]
    case 'facteurs': return ['Dispose 12 jetons en 3 rangées identiques.',{dots:[4,4,4]},
      'Chaque rangée a 4 jetons. Tourne la feuille. Tu vois 4 rangées de 3. Ainsi 3 × 4 = 4 × 3.',
      g===1?'Avec quatre groupes de 25, on obtient 100. Vérifie en ajoutant 25 quatre fois.':'Pour 60, essaie 6 × 10 puis 5 × 12. Les deux rectangles ont 60 cases.']
    case 'echelons': return ['Que devient 34 si tu le multiplies par 10 ?',['34','× 10','340'],
      'Les 3 dizaines deviennent 3 centaines et les 4 unités deviennent 4 dizaines.',
      g===1?'Essaie avec 90. Les neuf dizaines deviennent neuf centaines.':'Encore dix fois plus donne 3 400. Pour calculer 7 × 40, prends dix fois 7 × 4, soit 280.']
    case 'distribuer': return ['Comment calculer 13 × 4 ?',['10 × 4','+','3 × 4'],
      'Fais deux rectangles, un de 10 rangées de 4, un de 3 rangées de 4. Réunis 40 et 12 pour obtenir 52.',
      g===1?'Pour 17 × 3, réunis 30 et 21. Tu obtiens 51.':'On peut aussi doubler 13, puis doubler 26. On obtient 52. Double encore pour 13 × 8.']
    case 'lexical': return ['Trois groupes de huit donnent 24.',['3 × 8','24','24 ÷ 3'],
      '3 et 8 sont les facteurs, 24 est leur produit. 24 ÷ 3 = 8. On a retrouvé la taille du groupe.',
      'En additionnant les mêmes nombres, la somme des termes 3 et 8 est 11. Leur différence est 5.']
    case 'colonne': return [`Pose ${a} + ${b}.`,{column:[String(a),String(b),String(a+b)]},
      'Les unités donnent 8 + 4 = 12. Pose 2 et retiens une dizaine.',
      `Dans la colonne des dizaines, ajoute aussi la retenue. Termine les autres colonnes s’il y en a. Vérifie que ${a+b} − ${b} = ${a}.`]
    case 'retrait': return [`Pose ${a-6} − ${b}.`,[String(a-6),'− '+b,String(a-b-6)],
      'Deux unités ne suffisent pas pour en enlever quatre. Échange une dizaine. Tu as 12 unités et une dizaine de moins.',
      `12 − 4 = 8. Continue vers la gauche. Vérifie par l’addition, ${a-b-6} + ${b} = ${a-6}.`]
    case 'multipose': return ['Pose 126 × 14.',['126 × 4','+','126 × 10'],
      'Calcule 126 × 4 = 504. La seconde ligne est 126 × 10 = 1 260.',
      'Additionne les deux lignes, 504 + 1 260 = 1 764. Vérifie en calculant 126 × 7 puis en doublant.']
    case 'tout': return [`Une collection a ${a} images. Il y a ${b} images de fleurs, les autres représentent des fruits. Combien d’images de fruits ?`,
      [String(a),String(b)+' fleurs','? fruits'],`Retire les fleurs. ${a} − ${b} = ${a-b}. Il y a ${a-b} images de fruits.`,
      `Vérifie que ${b} + ${a-b} = ${a}.`+(g?' Pour comparer deux collections, la différence mesure aussi l’écart.':'')]
    case 'etapes': return [`Tu as ${12*scale} cartes. Tu en reçois 5 puis tu en donnes 3.`,
      [String(12*scale),'+ 5','− 3'],`Après le premier changement, tu as ${12*scale+5} cartes.`,
      `Après le second, il en reste ${12*scale+2}. Vérifie en dessinant les cinq cartes et en barrant les trois que tu donnes.`]
    case 'lots': return ['Trois sacs contiennent chacun quatre billes.',{dots:[4,4,4]},
      'Réunis les sacs. Trois fois quatre, c’est 4 + 4 + 4 = 12 billes.'+(g?' On écrit 3 × 4 = 12.':''),
      'Inversement, distribue douze billes dans trois sacs identiques. Tu en mets quatre dans chacun. Essaie ensuite de former des groupes de trois.']
    case 'mixte': return ['Deux tables ont chacune 4 places. On ajoute 3 chaises.',{dots:[4,4,3]},
      'Calcule 2 × 4 = 8, puis 8 + 3 = 11 places.',
      g===1?'Si tu retires deux chaises des huit de départ, il reste six places.':'Avec trois tables supplémentaires de 5 places au lieu des trois chaises, compte 8 + 3 × 5 en deux temps. Ajoute 15 à 8.']
    case 'combinaisons': return ['Deux formes et trois couleurs. Combien de badges différents ?',['rond','carré','bleu · vert · rose'],
      'Donne les trois couleurs à chaque forme. Dessine les six badges en deux lignes de trois.',
      'Pour comparer, si Lou a trois fois plus de badges que les deux de Sam, elle en a six. Sam en a trois fois moins que Lou.']
  }
}

export function lesson2(id,g) {
  const [rule,,caution,summary]=guides[id]
  const [example,diagram,...steps]=models(id,g)
  if (id==='colonne') steps.push('Avec trois termes, aligne aussi le troisième. Pour 28 + 8 + 17, les unités donnent 23. Écris 3 et retiens 2 dizaines. Tu obtiens 53.')
  if (g===2 && ['colonne','retrait'].includes(id)) steps.push('Pour les prix, aligne les virgules et garde deux chiffres après la virgule. Sur papier, vérifie que 5,00 € − 1,25 € = 3,75 € et que 3,75 € + 1,25 € = 5,00 €.')
  if (id==='tout' && g) steps.push('Pour réunir des prix, utilise la même unité. Par exemple, 1,20 € et 50 centimes font 120 + 50 = 170 centimes, soit 1,70 €.')
  if (id==='etapes' && g===2) steps.push('Si Kim a 60 cartes et Jo 10 de plus, trouve les 70 de Jo puis réunis les deux collections. Ensemble, ils ont 130 cartes.')
  if (id==='combinaisons') steps.push('Pour ajouter le choix entre deux lettres, dessine un arbre. Chacun des six badges donne deux branches, donc douze possibilités.')
  if (id==='lirepart' && g===2) steps.push('Avec un adulte, gradue une bande en quarts. Trace deux bandes entières et encore un quart de bande. Fais vérifier le tracé.')
  if (id===(g?'dizaine':'pas')) steps.push(`Avec un adulte, essaie plusieurs calculs sur papier. Repère de fin d’année pour les procédures apprises : ${[9,12,15][g]} résultats en trois minutes. L’adulte observe la méthode. Aucun temps imposé dans l’application.`)
  if (id==='balance' || id==='facteurs') steps.push(`Avec un adulte, complète des égalités à l’oral ou sur papier. Repère de fin d’année : ${(id==='balance'?[8,12,15]:[0,8,12])[g]} égalités en une minute. Ce repère ne change pas ta note.`)
  return {rule,example,diagram,steps,caution,summary}
}
