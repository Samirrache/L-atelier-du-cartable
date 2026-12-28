import { choice,writing } from './french-grammar.js'
import { texts } from './literacy-texts.js'

const grades=['CP','CE1','CE2']
const graphemes=[
  ['chat','chien','ch','c','t'],['moulin','roue','ou','on','u'],['lapin','sapin','in','an','i'],
  ['bateau','château','eau','au','o'],['maman','ruban','an','am','a'],['bonbon','ballon','on','ou','om'],
  ['mouton','toupie','ou','au','oi'],['écureuil','fauteuil','euil','eil','eu'],
  ['montagne','ligne','gn','g','n'],['panier','janvier','ier','er','ie'],
  ['bille','famille','ill','il','i'],['abeille','corbeille','eill','euil','ill'],
  ['soleil','réveil','eil','euil','il'],['peinture','ceinture','ein','en','in'],
  ['gant','gazon','g','gu','j'],['rouge','orange','ge','gue','ga'],
  ['quatre','quille','qu','q','cu'],['agneau','baignoire','gn','ng','g'],
  ['campeur','champion','am','an','ap'],['hameçon','garçon','ç','ss','c'],
  ['joyeux','moyen','oy','oi','yo'],['crayon','rayon','ay','ai','ia'],
]
const words={
  CP:[
    ['sali','sa','li'],['lire','li','re'],['papa','pa','pa'],['papi','pa','pi'],
    ['rame','ra','me'],['moto','mo','to'],['salami','sa','la','mi'],['tomate','to','ma','te'],
  ],
  CE1:[
    ['tortue','tor','tue'],['montagne','mon','ta','gne'],['brouette','brou','ette'],
    ['coloriage','co','lo','ri','age'],['chocolat','cho','co','lat'],['crocodile','cro','co','dile'],
    ['bricolage','bri','co','lage'],['parapluie','pa','ra','pluie'],
  ],
  CE2:[
    ['réchauffement','ré','chauf','fe','ment'],['boulangerie','bou','lan','ge','rie'],
    ['bibliothèque','bi','blio','thèque'],['inattendu','in','at','ten','du'],
    ['extraordinaire','ex','tra','or','di','naire'],['généreusement','gé','né','reuse','ment'],
    ['transformation','trans','for','ma','tion'],['questionnaire','ques','tion','naire'],
  ],
}
const wordContext=[
  ['Avec son casque, Lina monte sur son … .','vélo','voile','vase'],
  ['Nino monte à l’échelle pour cueillir une … .','pomme','poule','poêle'],
  ['On ouvre la porte avec une … .','clé','craie','cloche'],
  ['Mila allume la … pour voir son livre.','lampe','lame','rampe'],
  ['L’oiseau se pose sur une … de l’arbre.','branche','planche','blanche'],
  ['Au jardin, le … se cache sous les feuilles.','hérisson','haricot','hameçon'],
  ['Sous la pluie, elle ouvre son … .','parapluie','parachute','paravent'],
  ['Noa fouille dans son … pour trouver son cahier.','cartable','carrelage','carnaval'],
  ['Les voyageurs consultent l’… des trains.','horaire','histoire','horizon'],
  ['Dans la salle de l’observatoire, il regarde une … de la planète.','photographie','ponctuation','pharmacie'],
  ['Il faut mettre cette plante à … du vent.','l’abri','l’avis','l’ami'],
  ['La … indique les sorties sur le plan de la salle.','légende','lecture','lessive'],
  ['Après le coup de vent, la … du chêne s’est cassée.','branche','planchette','brochure'],
  ['On resserre la vis avec un … .','tournevis','thermomètre','téléviseur'],
  ['Sur le quai, les passagers attendent l’… du train.','arrivée','aventure','armée'],
  ['Pour voir la scène, ils … une place libre.','cherchent','chuchotent','changent'],
]
const silent=[
  ['chat','chaton'],['dent','dentiste'],['petit','petite'],['froid','froideur'],
  ['long','longue'],['gris','grise'],['lait','laitier'],['fort','forte'],
  ['sang','sanguin'],['tard','tardif'],['lourd','lourde'],['bord','bordure'],
  ['grand','grandeur'],['blanc','blanche'],['chant','chanter'],['plomb','plombier'],
]
function letters(grade,level) {
  if (grade==='CP' && !level) {
    return [...'ialmropeut'].map((letter,i,array)=>choice('Quelle majuscule correspond à « '+letter+' » ?',
      letter.toUpperCase(),[array[(i+1)%array.length].toUpperCase(),array[(i+4)%array.length].toUpperCase()],
      'La majuscule « '+letter.toUpperCase()+' » et la minuscule « '+letter+' » désignent la même lettre.'))
  }
  if (grade==='CE1' && !level) {
    return [...'bdgpqftuvmn'].map((letter,i,array)=>choice('Quelle minuscule s’écrit avec le même nom que « '+letter.toUpperCase()+' » ?',
      letter,[array[(i+2)%array.length],array[(i+5)%array.length]],'La forme change entre majuscule et minuscule.'))
  }
  const start=grade==='CP'?(level===1?0:7):grade==='CE1'?(level===1?7:14):[0,7,14][level]
  return graphemes.slice(start,start+7).map(([one,two,answer,...other])=>choice(
    'Dans « '+one+' » et « '+two+' », quel même groupe de lettres note le même son ?',
    answer,other,'Repère « '+answer+' » dans chacun des deux mots.',))
}

function decode(grade,level) {
  if (!level) return words[grade].map(([answer,...parts],i,array)=>{
    const nearby=array[(i+1)%array.length][0]
    const backwards=parts.toReversed().join('')
    return choice('Assemble ces morceaux écrits : '+parts.join(' · ')+'. Quel mot obtiens-tu ?',answer,
      [nearby,backwards===answer?array[(i+3)%array.length][0]:backwards].filter(word=>word!==answer),
      'Lis successivement '+parts.join(' puis ')+'. On obtient « '+answer+' ».')
  })
  if (level===1) {
    const i=grade==='CP'?0:grade==='CE1'?4:8
    return wordContext.slice(i,i+8).map(([prompt,answer,...other])=>choice(
      'Lis la phrase et complète le sens : « '+prompt+' »',answer,other,'La phrase complète est « '+prompt.replace('…',answer)+' ».'))
  }
  const i=grade==='CP'?0:grade==='CE1'?4:8
  return silent.slice(i,i+8).map(([word,relative])=>{
    const letter=word.at(-1)
    return choice('Dans « '+word+' », quelle lettre écrite à la fin ne se prononce généralement pas dans le mot isolé ?',
      letter,[word[0],word[1]].filter((l,j,ls)=>l!==letter && ls.indexOf(l)===j),
      'La lettre « '+letter+' » est muette dans « '+word+' ». On l’entend dans « '+relative+' ».')
  })
}

function reading(grade,level) {
  return texts[grade].map(([title,genre,passage,literal,meaning],i)=>{
    const intro='Lis « '+title+' ». « '+passage+' » '
    if (level===2) {
      const genres=['récit','texte informatif','consigne','poème','texte théâtral']
      const others=genres.filter(g=>g!==genre)
      return choice(intro+'Quel est le type de ce texte ?',genre,[others[i%4],others[(i+1)%4]],
        ({récit:'Des personnages vivent plusieurs événements.',consigne:'Le texte explique comment réaliser une action.',
          'texte informatif':'Le texte renseigne le lecteur sur un sujet.',poème:'Le texte joue sur les images et le rythme.',
          'texte théâtral':'Les noms avant les répliques indiquent qui parle.'})[genre])
    }
    const [question,answer,...other]=level===0?literal:meaning
    const clue=passage.split(/[.!?] +/u).find(sentence=>sentence.toLowerCase().includes(answer.toLowerCase()))
    return choice(intro+question,answer,other,clue?
      'Voici un indice à relire : « '+clue.replace(/[.!?]$/u,'')+'. »':
      'Rapproche les phrases du texte qui permettent de retenir cette idée : '+answer+'.')
  })
}

const inference=[
  ['Il met ses bottes avant de sortir dans les flaques. Ses chaussures de toile restent près de la porte.','Pourquoi change-t-il de chaussures ?','pour garder ses pieds au sec','pour courir plus vite','pour porter des chaussures propres à l’intérieur','Les mots « bottes » et « flaques » donnent l’indice.'],
  ['Nina pose le glaçon au soleil. Un peu plus tard, il n’y a que de l’eau dans l’assiette.','Que s’est-il passé ?','le glaçon a fondu','l’eau a gelé','le soleil a séché toute l’eau','Le glaçon devient liquide au soleil.'],
  ['Malo a trouvé la cour vide. Sur le portail, un panneau indique « École fermée le samedi ».','Quelle indication explique que la cour est vide ?','l’école est fermée le samedi','le portail est neuf','Malo porte un sac','Le panneau donne l’information à relire.'],
  ['Tina met son manteau et sa fiche de musique dans son sac. Au moment de partir, elle revient chercher sa flûte.','Que risque-t-elle d’avoir oublié ?','son instrument','son sac','son manteau','La flûte est l’instrument qu’elle est revenue chercher.'],
  ['Le sol est sec sous le banc, et mouillé tout autour. Des gouttes tombent encore du siège.','Quelle explication convient le mieux ?','le banc a abrité une partie du sol','les gouttes viennent du sol','tout le sol a séché en même temps','Le contraste entre dessous et autour indique l’abri.'],
  ['Le bateau revient au port plus tôt. Le bulletin annonçait des rafales. Avant de rentrer, le marin range tout ce qui pourrait s’envoler.','Qu’est-ce qui a probablement motivé le retour ?','le vent annoncé','la couleur des voiles','la taille du port','Le bulletin et les objets rangés sont deux indices concordants.'],
  ['Pendant le jeu, la boîte de feutres est restée fermée. Après le goûter, Jade l’ouvre et trouve un message caché sous les feutres.','Quel détail indique que le message a été découvert après le jeu ?','la boîte était fermée pendant le jeu','Jade a mangé un goûter','les feutres sont dans une boîte','Relire le début et le moment de l’ouverture permet de situer la découverte.'],
  ['Le jardinier arrose un premier bac chaque matin et un second seulement le vendredi. À la fin de la semaine, la terre du second bac est sèche.','Quelle idée le texte invite-t-il à vérifier ?','la fréquence de l’arrosage change l’humidité','les bacs sont de couleurs différentes','le jardinier a remplacé la terre','La différence annoncée porte sur la fréquence des arrosages.'],
  ['Une affiche indique que le train du matin sera supprimé. Axel téléphone à sa sœur et prépare un trajet en autocar.','Pourquoi prépare-t-il probablement un autre trajet ?','le train ne circulera pas','l’autocar emporte son vélo','il a perdu son téléphone','L’affiche annonce le changement de service.'],
  ['Après les travaux, deux fenêtres neuves éclairent davantage la pièce. Léa installe près d’elles les plants qu’elle cultivait jusque-là dans le couloir.','Pourquoi Léa change-t-elle la place des plants ?','ils profiteront d’une meilleure lumière','ils devront rester dehors','la pièce est devenue plus sombre','« Éclairent davantage » est l’indice à relier au choix de Léa.'],
  ['Quand le vent se lève, la voile se tend. La barque, jusque-là immobile, s’éloigne du ponton.','Quel indice relie le vent au départ de la barque ?','la voile se tend au moment où le vent se lève','le ponton est en bois','la barque reste attachée','Les deux actions successives donnent une explication plausible.'],
  ['Jules compare deux carnets. Dans le premier, les dessins sont datés. Dans le second, les dessins se suivent sans dates. Il choisit le premier pour raconter ses observations.','Quel avantage trouve-t-il sans doute au premier carnet ?','les dates situent les observations','les dessins sont forcément plus beaux','le carnet a moins de pages','Les dates permettent de justifier l’ordre des observations.'],
]
const contextual=[
  ['Le portail est entrouvert : on voit un peu le jardin par l’ouverture.','entrouvert','un peu ouvert','bien fermé','tout neuf'],
  ['Nina rince son verre à l’eau claire pour enlever le jus.','rince','passe sous l’eau','casse','remplit de sable'],
  ['La colle sèche. Le papier ne colle plus aux doigts.','sèche','perd son humidité','se déchire','devient lourd'],
  ['Le sentier est étroit : une seule personne peut passer à la fois.','étroit','peu large','très chaud','très long'],
  ['Le jour décline. On distingue de moins en moins bien les maisons.','décline','perd de la lumière','se lève','s’arrête brusquement'],
  ['Lina déroule le ruban en le tirant hors de sa bobine.','déroule','défait les tours','coupe en morceaux','roule plus serré'],
  ['Le colis est fragile. Une chute pourrait le casser.','fragile','se casse facilement','très solide','impossible à ouvrir'],
  ['Le vélo de Sam est immobile : malgré ses efforts, il n’avance pas.','immobile','qui ne bouge pas','très rapide','tout neuf'],
  ['Le tri est provisoire. Demain nous vérifierons où placer chaque feuille.','provisoire','prévu pour un temps seulement','impossible','terminé pour toujours'],
  ['Tu peux consulter le carnet pour y chercher la date de la sortie.','consulter','ouvrir pour chercher une information','jeter','emprunter sans regarder'],
  ['L’eau est limpide : on aperçoit les pierres au fond de la mare.','limpide','transparente','de couleur noire','gelée'],
  ['Il faut dévier du sentier, car un arbre bloque le passage.','dévier','changer de direction','dessiner un plan','aller plus lentement'],
]
const referents=[
  ['Aya pose un panier sur la table. Elle en sort deux pommes.','Elle','Aya','la table','une pomme'],
  ['Nino attrape la corde, puis il la pose près du banc.','la','la corde','Nino','le banc'],
  ['La grenouille regarde le canard. Il plonge dans l’eau.','Il','le canard','la grenouille','l’eau'],
  ['Les enfants rencontrent une guide. Elle leur montre le musée.','Elle','la guide','les enfants','le musée'],
  ['Le menuisier emprunte une scie à sa voisine. Il la rapporte le soir.','la','la scie','sa voisine','le soir'],
  ['Le chien observe les oies derrière le grillage. Elles s’éloignent vers l’eau.','Elles','les oies','le chien','le grillage'],
  ['Une branche tombe près de l’arrosoir. Elle bloque le petit chemin.','Elle','la branche','l’arrosoir','le chemin'],
  ['Lina a posé trois livres sur l’étagère. Son frère les range par taille.','les','les livres','les étagères','les frères'],
  ['La poétesse arrive avec une amie. L’autrice ouvre son carnet et lit le premier poème.','L’autrice','la poétesse','l’amie','le carnet'],
  ['Les élèves ont installé des tabourets. Ces sièges serviront pendant la répétition.','Ces sièges','les tabourets','les élèves','les répétitions'],
  ['Le jardinier déplace la brouette près du banc. Le véhicule a une roue dégonflée.','Le véhicule','la brouette','le banc','le jardinier'],
  ['Le rideau se lève. Deux comédiennes entrent sur scène. Les actrices saluent le public.','Les actrices','les comédiennes','les personnes du public','les personnes qui lèvent le rideau'],
]
function indices(grade,level) {
  const start=grades.indexOf(grade)*2
  if (!level) return contextual.slice(start,start+8).map(([passage,word,answer,...other])=>choice(
    'Lis « '+passage+' » Que signifie « '+word+' » ici ?',answer,other,'Relis les mots qui entourent « '+word+' ». Ils aident à comprendre : '+answer+'.'))
  if (level===1) return referents.slice(start,start+8).map(([passage,word,answer,...other])=>choice(
    'Lis « '+passage+' » Qui ou quoi est désigné par « '+word+' » ?',answer,other,
    '« '+word+' » reprend « '+answer+' ». Relis le début de la phrase ou la phrase précédente.'))
  return inference.slice(start,start+8).map(([passage,question,answer,...rest])=>choice(
    'Lis « '+passage+' » '+question,answer,rest.slice(0,2),rest[2]))
}

const orders=[
  ['Lina ramasse une graine.','Elle la pose dans la terre.','Elle arrose la terre.','Une pousse apparait quelques jours plus tard.'],
  ['Milo étale sa pâte.','Il la découpe en petits ronds.','Un adulte met les biscuits au four.','Les biscuits refroidissent sur une grille.'],
  ['Elle ferme le sac.','Elle part vers l’école.','Elle arrive en classe.','Elle sort son cahier.'],
  ['Il découvre un pneu à plat.','Il demande une pompe.','Il gonfle le pneu.','Il range la pompe après l’essai.'],
  ['Elle choisit un livre.','Elle l’ouvre à la première page.','Elle lit trois pages.','Elle place le marque-page où elle s’arrête.'],
  ['Il prépare la terre dans le pot.','Il choisit une jeune plante.','Il la place dans le pot.','Il l’arrose pour finir.'],
  ['Elle reçoit un carton à la porte.','Elle ouvre le carton avec un adulte.','Elle découvre le jeu.','Elle range les pièces après la partie.'],
  ['Il dessine le contour d’un poisson.','Il ajoute les écailles.','Il colorie le dessin.','Il attend que l’encre sèche.'],
]
function order(grade,level) {
  return orders.map((steps,i)=>{
    const count=grade==='CP' && level===0?3:4
    const directions=level===0?['D’abord, ','Puis, ','Ensuite, ','Enfin, ']:
      level===1?['Au début, ','Un peu après, ','Plus tard, ','Pour finir, ']:['','','','']
    const fixed=count===3?[steps[0],steps[1],steps[2]]:steps
    const ordered=fixed.map((phrase,index)=>directions[index]?directions[index]+phrase.replace(/^(Elle|Il|Un|Les|Une)\b/,word=>word.toLowerCase()):phrase)
    const items=count===3?[ordered[1],ordered[2],ordered[0]]:[ordered[2],ordered[0],ordered[3],ordered[1]]
    return writing('Remets les événements dans l’ordre : '+items.join(' / '),ordered.join(' ; '),
      'Relis le récit : '+fixed.join(' '),{type:'ordering',items,storyNumber:i+1})
  })
}

const copies=[
  ['la','Mila lit.','Mila lit un mot. Elle pose son livre.'],
  ['lu','Le rat file.','Le rat file. Il passe sous la porte.'],
  ['mi','Lina a un sac.','Lina a un sac. Elle le pose près du banc.'],
  ['ri','Papa rame.','Papa rame. La barque avance vers le bord.'],
  ['ti','La moto roule.','La moto roule. Elle s’arrête près du portail.'],
  ['ro','Le vélo file.','Le vélo file. Mila tourne au bout de la rue.'],
  ['ma','Le chat dort.','Le chat dort. Il ouvre un œil.'],
  ['li','Tom lit seul.','Tom lit seul. Il regarde la dernière page.'],
]
function copy(grade,level) {
  return copies.map(([syllable,short,long])=>{
    const answer=grade==='CP'?[syllable,short,long][level]:
      grade==='CE1'?[short,long,long+' Le calme revient.'][level]:
      [long,'Dans son cahier, Lila recopie deux phrases. '+long,long+' Au loin, une cloche sonne. Le soleil éclaire le chemin.'][level]
    return writing('Recopie exactement ce modèle. Vérifie les lettres et les signes : « '+answer+' »',
      answer,'Compare dans l’ordre : « '+answer+' ». Pour le papier, vérifie aussi la forme des lettres avec un adulte.',
      {type:'correction',strictCase:answer.includes('.')})
  })
}

const dictation={
  CP:[
    ['la','li','lu','ma','mi','mu','ra','ri'],
    ['salami','moto','vélo','tulipe','tomate','chat','tapis','lait'],
    ['Le chat dort.','La moto roule.','Mila lit.','Papa rame.','Le rat file.','Le tapis est gris.','Lina mange une tomate.','Le vélo roule vite.'],
  ],
  CE1:[
    ['toujours','beaucoup','demain','maintenant','autour','puis','avec','jamais'],
    ['des chats noirs','une grande porte','des fleurs jaunes','un petit jardin','les oiseaux gris','une longue corde','des pommes rouges','de grands sacs'],
    ['Les chats dorment.','Les enfants jouent.','Les petites fleurs poussent.','Les vélos roulent.','Mes voisins arrivent.','Les feuilles tombent.','Les élèves dessinent.','Les portes restent ouvertes.'],
  ],
  CE2:[
    ['aujourd’hui','longtemps','quelquefois','soudain','pourtant','ailleurs','bientôt','volontiers'],
    ['Les joueuses avancent.','Les grandes feuilles tombent.','Les garçons arrivent.','Elle est allée au marché.','La barque a quitté le port.','Les grands arbres bougent.','Les nouvelles affiches sont prêtes.','Les petites portes sont fermées.'],
    ['Les deux bateaux rentrent au port. La mer devient agitée.','Les jeunes plants sont fragiles. Le vent souffle fort.','Les enfants ont rangé leurs jeux. Ils lisent maintenant.','La cloche a sonné. Les élèves ferment leur cahier.','Les feuilles jaunes tourbillonnent. Elles couvrent le sentier.','Les chats se cachent sous le banc. La pluie tombe.','Les grandes roues tournent vite. Le camion ralentit.','Les voisines arrosent les plantes. Demain elles reviendront.'],
  ],
}
function dictations(grade,level) {
  return dictation[grade][level].map(answer=>{
    const full=answer.endsWith('.')
    const label=full?(answer.slice(0,-1).includes('.')?'les deux phrases entendues. Chaque phrase finit par un point.':'la phrase entendue. Elle finit par un point.'):
      grade==='CP' && level===0?'la syllabe entendue.':'ce que tu entends, sans ajouter de point.'
    return {...writing('Écoute et écris '+label,answer,
      'Texte à dicter : « '+answer+' » Vérifie chaque lettre'+(full?', les majuscules et les points.':'.'),
      {type:'gap',passage:answer,strictCase:full}),key:[label,answer]}
  })
}

const core=[
  ['Lila','dessine','un arbre','dans son carnet.'],['Sami','range','son livre','sur l’étagère.'],
  ['Nora','verse','de l’eau','dans le pot.'],['Milo','cueille','une pomme','dans le jardin.'],
  ['Zoé','ouvre','le coffre','près du banc.'],['Inès','accroche','sa veste','dans le couloir.'],
  ['Léo','pose','son casque','sur la table.'],['Adam','trouve','un crayon','sous le tapis.'],
]
const olderPhrases=[
  ['Les exploratrices','rapportent','leurs observations','dans le carnet.'],
  ['Les enfants','cherchent','une empreinte','au bord de la mare.'],
  ['Les deux voisines','déposent','une lettre','dans la boîte.'],
  ['La bibliothécaire','affiche','la liste des nouveautés','près de l’entrée.'],
  ['Des élèves','installent','un panneau','devant le jardin.'],
  ['La musicienne','range','sa partition','dans son cartable.'],
  ['Les jardiniers','arrosent','les jeunes pousses','avant la récréation.'],
  ['Les visiteurs','lisent','la consigne','devant l’atelier.'],
]
const rewrites=[
  ['Lina dessine un arbre.','un arbre','une fleur','Lina dessine une fleur.'],
  ['Malo range son cahier.','son cahier','son livre','Malo range son livre.'],
  ['Nora arrose la tulipe.','la tulipe','le rosier','Nora arrose le rosier.'],
  ['Adam pose son sac près du banc.','près du banc','sous la table','Adam pose son sac sous la table.'],
]
const links=[
  ['Lina ouvre son cahier.','elle écrit la date.','Puis',['Hier','Jamais']],
  ['Sami remplit le pot de terre.','il y pose une graine.','Ensuite',['Hier','Nulle part']],
  ['Milo termine son dessin.','il range les crayons.','Enfin',['Jamais','Quelqu’un']],
  ['Zoé allume sa lampe.','elle ouvre son livre.','Puis',['Jamais','Quelqu’un']],
]
function sentences(grade,level) {
  const corpus=grade==='CE2'?olderPhrases:core
  return corpus.map(([name,verb,object,place],i)=>{
    if (grade!=='CP' && level===1 && i<rewrites.length) {
      const [from,oldWord,newWord,answer]=rewrites[i]
      return writing('Récris « '+from+' » en remplaçant seulement « '+oldWord+' » par « '+newWord+' ». Garde la majuscule et le point.',
        answer,'On garde tous les autres mots : « '+answer+' »',{type:'correction',strictCase:true})
    }
    if (grade!=='CP' && level===2 && i<links.length) {
      const [from,to,answer,other]=links[i]
      return choice('Choisis le mot qui indique l’ordre des actions : « '+from+' …, '+to+' »',
        answer,other,'« '+answer+' » indique que la seconde action suit la première.')
    }
    const pieces=level===0?[name,verb,object+'.']:level===1?[name,verb,object,place]:[name,verb,object+'.','Puis le jeu reprend.']
    const items=pieces.length===3?[pieces[1],pieces[2],pieces[0]]:[pieces[2],pieces[0],pieces[3],pieces[1]]
    const hint=level===2?' Commence par l’action du personnage.':(grade==='CE2'?' Commence par le groupe sujet.':' Commence par le prénom.')+(level===1?' Place le lieu à la fin.':'')
    return writing('Remets les groupes pour construire '+(level===2?'deux phrases.':'une phrase.')+hint+' Groupes : '+items.join(' / '),
      pieces.join(' ; '),'Un modèle : « '+pieces.join(' ')+' »',{type:'ordering',items})
  })
}

const instructions=[
  ['le cahier','le crayon','la règle','prendre le cahier','prendre le crayon','mettre la règle sur le cahier'],
  ['la boîte','la feuille','le ruban','ouvrir la boîte','poser la feuille dedans','attacher le ruban'],
  ['la carte','le pion','le dé','retourner la carte','placer le pion au départ','lancer le dé'],
  ['le livre','la trousse','le marque-page','fermer le livre','ranger la trousse','prendre le marque-page'],
  ['le manteau','la gourde','le sac','enfiler le manteau','fermer la gourde','prendre le sac'],
  ['le tableau','le pinceau','la feuille','effacer le tableau','rincer le pinceau','poser la feuille'],
  ['la craie','le chiffon','l’ardoise','prendre la craie','poser le chiffon','retourner l’ardoise'],
  ['la chaise','le livre','le cahier','avancer la chaise','ouvrir le livre','ranger le cahier'],
]
function spokenInstructions(grade,level) {
  return instructions.map((row,i)=>{
    const [first,second,third]=row.slice(3)
    const short=grade==='CP' && level===0
    const later=grade==='CE2' && level===2
    const order=short?[first,second]:[first,second,third]
    const passage='Voici les actions. Il faut d’abord '+first+', puis '+second+(short?'.':', et enfin '+third+'.')+
      (later?' Ensuite, attends le signal.':'')
    const index=later?1:(i+level)%order.length
    const question=later?'Quelle action vient juste avant la dernière des trois actions ?':
      'Quelle action faut-il faire en '+['premier','deuxième','troisième'][index]+' ?'
    const choices=order
    const item=choice(question,choices[index],choices.filter((_,j)=>j!==index),
      'Message : « '+passage+' » L’action à retrouver est « '+choices[index]+' ».')
    return {...item,key:[passage,question],data:{...item.data,passage}}
  })
}

const spoken=[
  ['Le groupe prend ses manteaux et rejoint le préau. Le départ est annoncé depuis le préau, pas depuis le portail. Après avoir compté les enfants, l’enseignante indique que la classe partira à pied.',
    ['D’où part le groupe ?','du préau','du portail','de la bibliothèque'],['Comment la classe part-elle ?','à pied','à vélo','en train'],['Que fait l’enseignante juste avant d’annoncer le trajet ?','elle compte les enfants','elle ouvre les livres','elle ferme le portail']],
  ['Pour l’atelier de plantations, la classe vient d’abord prendre un pot vide. Chacun se rend ensuite à la table près de la fenêtre. La terre est prête dans un bac. La maîtresse garde les graines pour les distribuer à la fin.',
    ['Quel objet faut-il prendre au début ?','un pot','une bonne paire de bottes','un carnet'],['Où se déroule l’atelier ?','à la table près de la fenêtre','près du portail','dans le couloir'],['Quand les graines seront-elles distribuées ?','à la fin','avant de prendre les pots','pendant le déjeuner']],
  ['La visite du musée est déplacée à jeudi. Le rendez-vous reste fixé dans la cour. À l’arrivée, les sacs seront déposés dans un vestiaire. Les enfants garderont un crayon pour noter leurs observations.',
    ['Quel jour aura lieu la visite ?','jeudi','mardi','vendredi'],['Où se retrouvent les enfants ?','dans la cour','à la mairie','au musée directement'],['Quel objet les enfants gardent-ils à portée de main ?','un crayon','une gourde','un ballon']],
  ['Pour préparer le jeu de piste, Nino cache un indice sous le banc jaune. Mila place le deuxième près du grand arbre. Les deux enfants se retrouvent ensuite au tableau de la cour pour dessiner le départ.',
    ['Où Nino cache-t-il son indice ?','sous le banc jaune','au tableau','près du grand arbre'],['Que fait Mila ?','elle place un indice près de l’arbre','elle peint le banc','elle lit le règlement'],['Pourquoi vont-ils au tableau ?','pour dessiner le départ','pour cacher le premier indice','pour chercher un adulte']],
  ['À la piscine, la classe se répartit près des deux bassins. Le premier groupe commence avec une planche. Le deuxième reste avec un adulte au bord du petit bassin. Au signal, les groupes changent de place.',
    ['Quel objet utilise le premier groupe ?','une planche','une serviette','une balle'],['Qui reste avec le deuxième groupe ?','un adulte','un parent qui téléphone','un élève seul'],['Que font les groupes au signal ?','ils changent de place','ils rangent leurs sacs','ils sortent de la piscine']],
  ['Sami et Nora commencent à préparer une affiche. Sami écrit le titre, puis Nora dessine la mare. Ils voulaient apporter l’affiche vendredi. Comme l’encre a besoin de sécher, ils la présenteront lundi.',
    ['Qui écrit le titre ?','Sami','Nora','la directrice'],['Que dessine Nora ?','la mare','la cour','le musée'],['Pourquoi la présentation attend-elle lundi ?','l’encre doit sécher','il manque un dessin','Sami a perdu son stylo']],
  ['Un message rappelle le programme de l’après-midi. À deux heures, les élèves lisent. Ensuite, un groupe s’entraine à raconter un passage. La séance se termine quand toute la classe revient dans le cercle pour écouter les volontaires.',
    ['Que font les élèves à deux heures ?','ils lisent','ils courent','ils dessinent'],['Que fait le groupe après la lecture ?','il s’entraine à raconter','il prépare le goûter','il quitte l’école'],['Comment la séance se termine-t-elle ?','on écoute les volontaires dans le cercle','on change de livre','on écrit une dictée']],
  ['À la bibliothèque, Lila veut emprunter un livre sur les animaux. Elle trouve d’abord un récit sur un renard, puis un documentaire sur les oiseaux. Elle choisit le documentaire, car elle prépare un exposé sur les nids.',
    ['Que cherche Lila au début ?','un livre sur les animaux','une carte de la ville','un livre de recettes'],['Quel livre choisit-elle ?','le documentaire sur les oiseaux','le récit sur le renard','un poème'],['Pour quelle raison choisit-elle ce livre ?','elle prépare un exposé sur les nids','elle préfère les illustrations de renards','le récit est trop long']],
]
const laterMessages=[
  ['Un élève croit que l’arrêt de la pluie change le départ. L’enseignante précise qu’on attend toujours sous le préau.',
    'La pluie s’arrête. Où faut-il tout de même attendre ?', 'sous le préau','au portail','sur le trottoir'],
  ['Une élève arrive en retard et demande si elle doit prendre les graines tout de suite. Son voisin lui rappelle que les pots doivent être prêts avant la distribution.',
    'Pourquoi l’élève prépare-t-elle d’abord son pot ?', 'les graines seront distribuées quand les pots seront prêts','la terre est encore au portail','les graines ont déjà été distribuées'],
  ['Adam avait écrit mardi dans son agenda. Après avoir écouté le message, il barre l’ancienne date de visite.',
    'Qu’écrit Adam à la place de mardi ?', 'jeudi','vendredi','mercredi'],
  ['Sur le tableau, ils n’écrivent que le point de départ. Le plan sera montré avant le jeu. Il faut garder les cachettes secrètes.',
    'Pourquoi le banc et l’arbre ne sont-ils pas indiqués au tableau ?', 'pour garder les cachettes secrètes','parce que les indices sont perdus','parce que le départ a lieu dans la classe'],
  ['Au bout du premier exercice, un élève veut changer de place. L’adulte rappelle que la consigne reste la même tant que le signal n’a pas été donné.',
    'Que doit faire l’élève avant de changer de place ?', 'attendre le signal','jeter la planche','changer de bassin seul'],
  ['Vendredi, Nora ajoute les noms sur une feuille séparée pour ne pas toucher à l’encre. L’affiche passe le week-end à plat.',
    'Pourquoi Nora utilise-t-elle une feuille séparée ?', 'pour éviter de toucher à l’encre qui sèche','pour remplacer le titre de Sami','pour présenter l’affiche dès vendredi'],
  ['Un élève absent doit rejoindre le groupe au dernier moment. On lui indique de revenir au cercle, puisque les autres ne seront plus à leur place de lecture.',
    'Où l’élève doit-il retrouver la classe ?', 'dans le cercle','près des vélos','à sa place de lecture'],
  ['Lila demande à son frère de choisir un second livre. Elle précise qu’il lui faut des informations sur les oiseaux qui nichent au sol.',
    'Quel type de livre peut l’aider à compléter son exposé ?', 'un documentaire sur les oiseaux','un conte avec un renard','une pièce sur les transports'],
]
function listeningStories(grade,level) {
  return spoken.map(([message,...questions],i)=>{
    const [extra,...complex]=laterMessages[i]
    const passage=grade==='CE2'?message+' '+extra:message
    const [question,answer,...others]=grade==='CE2' && level===2?complex:questions[level]
    const item=choice(question,answer,others,'Message : « '+passage+' » On retient : '+answer+'.')
    return {...item,key:[passage,question],data:{...item.data,passage}}
  })
}

export function literacyBank(id,grade,level) {
  switch (id) {
    case 'lettressons': return letters(grade,level)
    case 'decodelecture': return decode(grade,level)
    case 'texteslus': return reading(grade,level)
    case 'indiceslecture': return indices(grade,level)
    case 'ordrerecit': return order(grade,level)
    case 'copierelecture': return copy(grade,level)
    case 'dicteescycle': return dictations(grade,level)
    case 'phrasesmodele': return sentences(grade,level)
    case 'consignesentendues': return spokenInstructions(grade,level)
    case 'textesentendus': return listeningStories(grade,level)
    default: throw new RangeError('Notion de lecture, écriture ou oral inconnue')
  }
}
