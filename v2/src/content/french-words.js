import { choice,writing } from './french-grammar.js'

const families=[
  ['jardin','jardinier','jardinage','jardinet','fleur'],
  ['lait','laitier','laiterie','laitage','vache'],
  ['chant','chanter','chanteur','chanson','bruit'],
  ['dent','dentiste','dentier','dentaire','bouche'],
  ['terre','terrain','terrasse','terrestre','herbe'],
  ['plume','plumage','plumeau','déplumer','oiseau'],
  ['neige','neiger','neigeux','enneigé','givre'],
  ['laver','lavage','lavable','lavoir','savon'],
  ['fleur','fleurir','fleuriste','fleuri','rose'],
  ['patin','patiner','patineur','patinoire','glace'],
  ['mont','montagne','montagnard','montagneux','vallée'],
  ['poisson','poissonnier','poissonnerie','poissonneux','lac'],
]
const affixes=[
  ['relire','re','lire de nouveau','lire à voix haute','oublier de lire'],
  ['refaire','re','faire de nouveau','faire trop vite','cesser de faire'],
  ['décoller','dé','séparer ce qui est collé','coller encore','coller un peu'],
  ['débrancher','dé','enlever la prise','brancher de nouveau','ranger un câble'],
  ['inutile','in','qui ne sert pas','qui sert souvent','qui sert deux fois'],
  ['impossible','im','qui ne peut pas arriver','qui arrive chaque jour','qui peut arriver'],
  ['lavable','able','qui peut être lavé','qui sert à laver','qui vient d’être lavé'],
  ['démontable','able','qui peut être démonté','qui ne peut pas être démonté','qui est toujours monté'],
  ['jardinier','ier','personne qui s’occupe d’un jardin','petit jardin','outil du jardin'],
  ['chanteur','eur','personne qui chante','chanson très courte','lieu où l’on chante'],
  ['dentiste','iste','personne qui soigne les dents','dent qui pousse','outil pour se brosser les dents'],
  ['patinoire','oire','lieu où l’on peut patiner','personne qui patine','chaussure de patineur'],
]

const pairSets=[
  [['joyeux','gai','triste'],['rapide','véloce','lent'],['début','commencement','fin']],
  [['minuscule','tout petit','géant'],['tranquille','calme','agité'],['sombre','obscur','clair']],
  [['terminer','finir','commencer'],['remplir','mettre quelque chose dedans','vider'],['aider','donner un coup de main','gêner']],
  [['éclairer','donner de la lumière','assombrir'],['monter','aller vers le haut','descendre'],['apparaître','devenir visible','disparaître']],
  [['content','heureux','malheureux'],['propre','sans saleté','sale'],['facile','simple','difficile']],
  [['ouvrir','rendre accessible','fermer'],['cacher','dissimuler','montrer'],['agrandir','rendre plus grand','rétrécir']],
]
const categories=[
  ['instrument de musique','guitare','tambour','violon','pinceau'],
  ['moyen de transport','bus','vélo','train','enveloppe'],
  ['fruit','poire','pomme','prune','carotte'],
  ['objet pour écrire','stylo','crayon','feutre','ciseau'],
  ['vêtement','jupe','pantalon','manteau','assiette'],
  ['oiseau','pigeon','merle','moineau','chauve-souris'],
  ['outil de jardinage','bêche','râteau','sécateur','casserole'],
  ['poisson','truite','sardine','saumon','dauphin'],
  ['meuble','armoire','table','chaise','fenêtre'],
  ['ustensile de cuisine','louche','spatule','fouet','marteau'],
  ['sport','tennis','judo','natation','cartable'],
  ['insecte','fourmi','mouche','papillon','araignée'],
]

const contexts=[
  ['Lina pose sa tasse sur la table. Un pied est cassé.','pied','un support de la table','une partie du corps de Lina','un outil pour couper','La table repose sur ses pieds.'],
  ['Le menuisier lisse la planche avec du papier de verre.','lisse','rend la planche plus douce au toucher','coupe la planche en deux','peint la planche','Le papier de verre enlève les petites bosses du bois.'],
  ['Le fleuriste coupe la tige d’une rose.','tige','partie qui porte la fleur','pétale de la fleur','racine dans la terre','La tige relie la fleur au reste de la plante.'],
  ['Le facteur dépose un colis devant la porte.','colis','paquet à livrer','personne qui livre','lettre sans enveloppe','Le facteur dépose un paquet.'],
  ['Les enfants ramassent des galets au bord de la mer.','galets','petits cailloux arrondis','coquillages ouverts','brins d’herbe','Les galets sont des pierres arrondies.'],
  ['Milo trace un cercle sur son ardoise, puis efface le trait.','efface','fait disparaître le trait','allonge le trait','découpe le dessin','Après avoir effacé, il peut dessiner à nouveau.'],
  ['La pluie cesse. Nous plions nos parapluies.','cesse','s’arrête','commence','devient plus forte','On plie les parapluies parce qu’il ne pleut plus.'],
  ['Sur le mur, la peinture fraîche n’a pas encore séché.','fraîche','appliquée depuis peu','placée dehors en hiver','faite avec de la glace','Le contexte parle du moment où elle a été appliquée.'],
  ['Avant la course, Aya noue ses lacets.','noue','fait un nœud','défait un nœud','coupe les lacets','Faire un nœud maintient la chaussure au pied.'],
  ['En hiver, le jour décline et la nuit tombe tôt.','décline','perd sa lumière','devient plus lumineux','dure plus longtemps','La lumière baisse avant la nuit.'],
  ['Une rafale fait tomber les feuilles.','rafale','coup de vent brusque','pluie très fine','rayon de soleil','Le vent souffle fort pendant un court moment.'],
  ['Au musée, Nino contemple longuement un tableau.','contemple','regarde avec attention','tourne le dos','répare','Il prend le temps de regarder le tableau.'],
]
const figurative=[
  ['Après cette sortie, je suis sur les rotules.','Je suis très fatigué.','Je grince des dents.','Je marche sur les mains.','Après un effort, l’expression parle de fatigue.'],
  ['Je donne ma langue au chat : quelle est la réponse ?','Je renonce à deviner.','Je nourris le chat.','Je veux changer de chat.','On demande la réponse quand on abandonne la devinette.'],
  ['À force de courir, Sami a une faim de loup.','Sami a très faim.','Sami aperçoit un loup.','Sami a peur du loup.','Le loup sert d’image pour exprimer une très grande faim.'],
  ['Avant de répondre, Nora tourne sept fois sa langue dans sa bouche.','Nora réfléchit avant de parler.','Nora ne connaît plus son prénom.','Nora compte ses dents.','L’expression invite à prendre le temps de réfléchir.'],
  ['Pendant la réunion, Léo a perdu le fil.','Léo ne suit plus ce qui se dit.','Léo a cassé un fil à coudre.','Léo a failli tomber.','La conversation est comme un fil que l’on peut suivre.'],
  ['Quand je lui raconte ma découverte, Maya ouvre de grands yeux.','Maya montre sa surprise.','Maya s’endort.','Maya oublie sa découverte.','Écarquiller les yeux peut exprimer la surprise.'],
  ['Il pleut des cordes. Mieux vaut rester à l’abri.','Il pleut très fort.','Il fait grand soleil.','On déroule des ficelles.','On imagine de longs traits de pluie.'],
  ['Lina connaît la chanson sur le bout des doigts.','Lina connaît la chanson parfaitement.','Lina écrit la chanson sur ses mains.','Lina ne connaît que le titre.','L’expression veut dire connaître par cœur.'],
  ['Les élèves tendent l’oreille pour entendre le bruit.','Ils écoutent avec attention.','Ils tirent sur leurs oreilles.','Ils couvrent leurs oreilles.','Il s’agit d’écouter, sans tirer sur son oreille.'],
  ['Avant le spectacle, j’ai le trac.','Je suis inquiet avant de passer sur scène.','Je trace une ligne.','Je suis certain de réussir.','Le trac est une inquiétude avant de se montrer en public.'],
  ['Cette histoire me donne la chair de poule.','J’ai des frissons.','J’apprends à cuisiner.','Je ramasse des plumes.','Des frissons peuvent faire apparaître de petites bosses sur la peau.'],
  ['Nous avançons à pas de loup pour ne pas réveiller le bébé.','Nous marchons sans faire de bruit.','Nous nous mettons à courir.','Nous hurlons comme un loup.','On cherche à marcher aussi discrètement que possible.'],
]
const registers=[
  ['bouquin','livre','ouvrage littéraire','Ce livre parle des volcans.'],
  ['fringues','vêtements','tenue vestimentaire','Mes vêtements sont mouillés.'],
  ['bagnole','voiture','véhicule automobile','La voiture est en panne.'],
  ['bosser','travailler','œuvrer','Nous allons travailler ensemble.'],
  ['môme','enfant','jeune personne','Cet enfant attend son tour.'],
  ['trouille','peur','effroi','Il a eu peur dans le noir.'],
  ['rigoler','rire','s’en amuser fortement','Elles vont rire en entendant cette blague.'],
  ['crever de faim','avoir très faim','être affamé','J’ai très faim après cette marche.'],
  ['pote','ami','compagnon','Un ami vient me rendre visite.'],
  ['choper','attraper','saisir','Il va attraper la balle.'],
  ['fichu','abîmé','détérioré','Le panier est abîmé.'],
  ['ça roule','ça se passe bien','tout se déroule à merveille','Tout se passe bien pendant la sortie.'],
]
const sounds=[
  ['poisson','poi…on','ss','s','Entre deux voyelles, ss garde le son [s].'],
  ['rose','ro…e','s','ss','Entre deux voyelles, s peut se prononcer [z].'],
  ['garçon','gar…on','ç','c','La cédille garde le son [s] devant o.'],
  ['place','pla…e','c','ç','Devant e, c a ici le son [s] sans cédille.'],
  ['guitare','g…itare','u','e','Le u de gu garde le son dur devant i.'],
  ['girafe','…irafe','g','gu','Devant i, g a ici le son de j.'],
  ['chambre','ch…bre','am','an','Devant b, on écrit am dans chambre.'],
  ['lampe','l…pe','am','an','Devant p, on écrit am dans lampe.'],
  ['timbre','t…bre','im','in','Devant b, on écrit im dans timbre.'],
  ['tomber','t…ber','om','on','Devant b, on écrit om dans tomber.'],
  ['emporter','…porter','em','en','Devant p, on écrit em dans emporter.'],
  ['campagne','c…pagne','am','an','Devant p, on écrit am dans campagne.'],
]
const accents=[
  ['école','é','aigu'],['élève','è','grave'],['forêt','ê','circonflexe'],['pâte','â','circonflexe'],
  ['étoile','é','aigu'],['père','è','grave'],['fenêtre','ê','circonflexe'],['côté','ô','circonflexe'],
  ['clé','é','aigu'],['mère','è','grave'],['île','î','circonflexe'],['là','à','grave'],
]
const silent=[
  ['chat','chaton'],['grand','grandeur'],['lait','laitier'],['dent','dentiste'],
  ['petit','petite'],['gris','grise'],['long','longue'],['sang','sanguin'],
  ['froid','froideur'],['blanc','blanche'],['fort','forte'],['plomb','plombier'],
]
const irregularSpelling=[
  ['beaucoup','Il y en a une grande quantité.','bocoup','beaucou'],
  ['toujours','Cela se produit chaque fois.','toujour','toujous'],
  ['temps','Il passe, on le mesure avec une horloge.','tenps','temp'],
  ['monsieur','On emploie ce mot pour saluer poliment un homme.','meussieu','monsieu'],
  ['femme','Une personne adulte de sexe féminin.','fame','feme'],
  ['dix','Le nombre après neuf.','dis','disse'],
  ['sept','Le nombre après six.','sèt','sep'],
  ['doigt','Il y en a cinq sur une main.','doit','doig'],
]

function spelling(grade,level) {
  if (!level) return accents.map(([word,letter,name])=>{
    if (grade==='CP') return choice('Comment s’appelle l’accent de « '+letter+' » dans « '+word+' » ?',name,
      ['aigu','grave','circonflexe'].filter(a=>a!==name),'Le signe porté par « '+letter+' » est un accent '+name+'.')
    const plain=letter.normalize('NFD')[0]
    const position=word.indexOf(letter)
    const stripped=word.slice(0,position)+plain+word.slice(position+1)
    return writing('Recopie « '+stripped+' » en rétablissant l’accent manquant. Le mot contient un accent '+name+'.',
      word,'La lettre « '+plain+' » s’écrit « '+letter+' » dans « '+word+' ».',{type:'correction'})
  })
  if (level===1) {
    if (grade==='CE2') return irregularSpelling.map(([word,clue,...other])=>choice('Retrouve le mot bien écrit. '+clue,word,other,
      'Observe « '+word+' », cache-le, puis écris-le de mémoire sur ton cahier.'))
    const contexts=['Le pêcheur attrape un','La fleur du rosier est une','Ce petit','Nous traversons la',
      'Elle joue de la','Le cou de la','Elle dort dans sa','Allume la','Colle un','Attention à ne pas',
      'Il faut','À la']
    const ends=['dans le lac.','rouge.','entre à l’école.','du village.','.','est très long.','.','pour y voir clair.','sur l’enveloppe.','dans l’escalier.','ton sac.','on voit des champs.']
    return sounds.map(([,masked,answer,wrong,why],i)=>choice('Complète le mot : « '+contexts[i]+' '+masked+' '+ends[i]+' ».',
      answer,[wrong],why))
  }
  return silent.map(([word,relative])=>{
    const answer=word.at(-1)
    return writing('Complète « '+word.slice(0,-1)+'… » en t’aidant du mot de la même famille « '+relative+' ». Écris le mot complet.',
      word,'On retrouve le « '+answer+' » dans « '+relative+' ». Il s’écrit à la fin de « '+word+' », même si on ne l’entend pas.',{type:'gap'})
  })
}

function family(grade,level) {
  if (grade!=='CP' && level>0) return affixes.map(([word,affix,answer,...other])=>{
    if (level===1) return choice('Que signifie « '+word+' » ?',answer,other,
      'Le morceau « '+affix+' » apporte un indice pour comprendre ce mot.')
    const front=word.startsWith(affix)
    return writing('Dans « '+word+' », quel '+(front?'préfixe (au début)':'suffixe (à la fin)')+' aide à comprendre « '+answer+' » ?',
      affix,'« '+affix+' » est placé '+(front?'au début':'à la fin')+' du mot.',{type:'gap'})
  })
  return families.map(([word,person,process,alternate,other])=>{
    const correct=[person,process,alternate][level]
    const distractors=[other,['tambour','mouche','stylo'][level]]
    return choice('Quel mot appartient à la même famille que « '+word+' » ? Choisis un mot '+['de même origine','dérivé','qui partage une base et un sens'][level]+'.',
      correct,distractors,'« '+word+' » et « '+correct+' » partagent une base et un sens.')
  })
}

function networks(grade,level) {
  if (grade!=='CP' && level<2) return categories.map(([generic,a,b,c,other],i)=>{
    if (!level) return choice('Quel terme peut regrouper « '+a+', '+b+', '+c+' » ?',generic,
      [categories[(i+1)%categories.length][0],categories[(i+4)%categories.length][0]],
      '« '+a+' », « '+b+' » et « '+c+' » sont des exemples de la catégorie « '+generic+' ».')
    return choice('Quel mot ne convient pas dans le groupe « '+generic+' » ?',other,[a,c],
      '« '+other+' » ne fait pas partie de ce groupe. « '+a+' » et « '+c+' » en font partie.')
  })
  return pairSets.map((set,i)=>{
    const opposite=grade!=='CP' || level===2
    const right=set.map(row=>row[opposite?2:1])
    if (grade==='CP' && level===0) {
      const [generic,a,b,,other]=categories[i]
      return choice('« '+a+' » et « '+b+' » appartiennent au même groupe. Quel mot va dans ce groupe ?',categories[i][3],
        [other,categories[(i+3)%categories.length][2]],'Les trois mots sont dans le groupe « '+generic+' ».')
    }
    const order=i%2?[1,2,0]:[2,0,1]
    const options=order.map(j=>right[j])
    const terms=set.map(row=>row[0])
    const intro=opposite?'Associe chaque mot à son contraire.':'Associe chaque mot à un mot de sens proche.'
    return writing(intro+' Dans cet ordre : '+terms.join(' / ')+'. Mots à associer : '+options.join(' / ')+'.',
      right.join(' ; '),terms.map((term,j)=>'« '+term+' » va avec « '+right[j]+' »').join('. ')+'.',
      {type:'matching',terms,options})
  })
}

function meaning(grade,level) {
  if (level<2) {
    return contexts.map(([phrase,word,answer,first,second,why],i)=>{
      if (level===0) return choice('« '+phrase+' » Que signifie « '+word+' » ?',answer,[first,second],why)
      const patterns=j=>contexts[j][0].replace(contexts[j][1],'…')
      return choice('Dans quelle phrase le mot « '+word+' » peut-il remplacer les points et signifier « '+answer+' » ?',
        patterns(i),[patterns((i+1)%contexts.length),patterns((i+5)%contexts.length)],why)
    })
  }
  const data=grade==='CP'?figurative.filter((_,i)=>[1,2,6,7,8,11].includes(i)):figurative
  return data.map(([phrase,answer,...others])=>choice('« '+phrase+' » Que veut dire cette phrase dans la situation ?',answer,others.slice(0,2),others[2]))
}

function register(grade,level) {
  const data=grade==='CP'?registers.slice(0,8):registers
  return data.map(([familiar,common,formal,phrase])=>{
    if (!level) return choice('Remplace « '+familiar+' » par la formulation courante qui garde le sens.',common,
      [familiar,formal],'« '+common+' » est une formulation courante. « '+familiar+' » est familier.')
    if (level===1) return choice('Parmi ces expressions, laquelle est familière ?',familiar,[common,formal],
      'On peut entendre « '+familiar+' » dans une conversation familière. « '+common+' » est plus courant.')
    if (grade==='CP') return choice('Quel mot familier a un sens proche de « '+common+' » ?',familiar,
      [common,formal],'« '+familiar+' » est familier et garde l’idée de départ.')
    return writing('Récris en langue courante l’expression familière « '+familiar+' ». Repère le sens dans « '+phrase+' ».',
      common,'« '+common+' » est une formulation courante. « '+formal+' » peut convenir dans une expression plus soutenue.',
      {variants:[formal,...({'voiture':['automobile'],'livre':['ouvrage'],'ami':['copain'],'vêtements':['habits'],'abîmé':['endommagé'],'rire':['s’amuser'],'ça se passe bien':['tout va bien']})[common]??[]]})
  })
}

const alphabet=[
  ['banane','cerise','poire'],['âne','chèvre','mouton'],['cahier','gomme','livre'],['domino','image','jeu'],
  ['fraise','framboise','fruit'],['lacet','lampe','lapin'],['myrtille','mûre','melon'],['crayon','craie','cartable'],
  ['poire','pomme','prune'],['marin','marteau','marché'],['pin','pinceau','pissenlit'],['rue','ruban','ruche'],
  ['plume','pluie','plage'],['savon','sable','salon'],['fin','fil','filet'],['mer','merle','merci'],
  ['grenouille','graine','grappe'],['tomate','tortue','toupie'],
]
const entries=[
  ['bouton','petite pièce qui ferme un vêtement','petite commande sur un appareil','Lina ferme son manteau.','Aya appuie pour allumer la lampe.'],
  ['feuille','partie plate et fine d’une plante','morceau de papier sur lequel on écrit','Un arbre perd ses feuilles.','Sami trace un carré sur sa feuille.'],
  ['aiguille','tige pointue utilisée pour coudre','petite tige qui indique l’heure','Nora passe le fil dans le chas de l’aiguille.','La petite aiguille avance sur le cadran.'],
  ['glace','eau gelée qui devient solide','dessert froid','La flaque est couverte de glace.','Nous mangeons une glace à la vanille.'],
  ['souris','petit animal qui a une longue queue','objet pour déplacer le pointeur sur un écran','Une souris grignote une graine.','Malo clique avec la souris.'],
  ['baguette','pain long et fin','petite tige de bois','Léo achète une baguette à la boulangerie.','La cheffe dirige l’orchestre avec sa baguette.'],
  ['bouchon','objet qui ferme une bouteille','embouteillage','Je remets le bouchon sur la bouteille.','Un bouchon ralentit les voitures.'],
  ['carte','dessin qui représente un lieu','petit carton d’un jeu','Je cherche la rivière sur la carte.','Elle tire une carte pour jouer au memory.'],
  ['pince','outil pour saisir et serrer','partie avec laquelle un crabe saisit sa nourriture','Le bricoleur utilise une pince.','Le crabe ouvre une pince.'],
  ['ampoule','objet qui éclaire quand il est alimenté','petite poche de liquide sur la peau','Je change l’ampoule de la lampe.','Une chaussure m’a donné une ampoule au pied.'],
  ['écorce','couche extérieure du tronc','peau de certains fruits','Je touche l’écorce du chêne.','Il découpe l’écorce confite de l’orange.'],
  ['timbre','petit papier collé sur une lettre','qualité particulière de la voix','Nous collons un timbre sur l’enveloppe.','Le timbre de sa voix est doux.'],
]

function dictionary(grade,level) {
  if (!level || grade==='CP') {
    return alphabet.slice(level*6,level*6+6).map(words=>{
      const sorted=words.toSorted((a,b)=>a.localeCompare(b,'fr'))
      return writing('Écris ces mots dans l’ordre alphabétique, séparés par un point-virgule : '+sorted.toReversed().join(' / ')+'.',
        sorted.join(' ; '),'Compare lettre par lettre. Le premier écart décide de l’ordre.',{type:'ordering',sequence:true})
    })
  }
  return entries.map(([word,first,second,example1,example2],i)=>{
    const secondSense=(i+level)%2===0
    const answer=secondSense?second:first
    const example=secondSense?example2:example1
    return choice('Article « '+word+' ». Lis l’exemple « '+example+' » et choisis la définition qui convient.',
      answer,[secondSense?first:second],'Le contexte de la phrase permet de choisir le sens du mot.')
  })
}

export function wordsBank(id,grade,level) {
  switch (id) {
    case 'motsecrits': return spelling(grade,level)
    case 'formationmots': return family(grade,level)
    case 'reseauxmots': return networks(grade,level)
    case 'motscontexte': return meaning(grade,level)
    case 'registre': return register(grade,level)
    case 'dictionnaire': return dictionary(grade,level)
    default: throw new RangeError('Notion de français inconnue')
  }
}
