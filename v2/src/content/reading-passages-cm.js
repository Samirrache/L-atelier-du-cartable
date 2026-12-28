// Textes et documents fictifs originaux pour Lumélan.
// Chaque question porte une citation témoin, réservée au contrôle et au corrigé.
// Les trois séries sont classées de la plus guidée à la plus exigeante.
export const cm1=[
  {
    id:'lanterne',title:'La lanterne du pont',genre:'récit',
    lines:[
      'Au retour du marché, Lou aperçut une lumière à l’entrée du pont. La vieille lanterne de la commune gisait entre deux planches. Un brouillard épais couvrait déjà la rive.',
      'Lou pouvait encore rentrer avant la nuit. Elle décrocha pourtant la petite lampe de son panier, la posa sur le parapet et attendit. Peu après, une silhouette s’engagea sur le pont. « Merci, j’ai vu ton feu depuis le chemin », dit un voisin.',
    ],
    quizzes:[
      [
        ['explicite','D’où revient Lou ?','du marché','Au retour du marché','Le lieu d’où elle revient est donné dès les premiers mots.',null,['marché','le marché']],
        ['explicite','Où Lou pose-t-elle sa petite lampe ?','sur le parapet','la posa sur le parapet','Le parapet est le petit mur sur le bord du pont.', ['entre deux planches','dans son panier']],
      ],[
        ['inference','Pourquoi le voisin peut-il trouver le pont malgré le brouillard ?','il suit la lumière de la lampe','j’ai vu ton feu depuis le chemin','Le voisin voit le feu depuis le chemin. La lampe lui sert de repère.', ['la ville rallume la vieille lanterne','Lou fait disparaître le brouillard']],
        ['inference','Que reprend « la » dans « la posa sur le parapet » ?','la petite lampe','la petite lampe de son panier, la posa','Lou sort d’abord cet objet de son panier.', ['la lanterne de la commune','la silhouette']],
      ],[
        ['interpretation','Quel indice défend le mieux l’idée que Lou décide d’aider quelqu’un ?','elle pose sa lampe et attend','la posa sur le parapet et attendit','Lou pourrait rentrer. Elle reste pour que sa lumière serve à d’autres.', ['elle revient du marché','le brouillard couvre la rive']],
        ['genre','Quel indice montre que le passage est un récit ?','un narrateur raconte des actions qui se suivent','Peu après, une silhouette','Un narrateur rapporte les actes de Lou puis l’arrivée du voisin.', ['une strophe organise les vers','une liste indique des horaires']],
      ],
    ],
  },
  {
    id:'murmure',title:'Le bureau qui murmurait',genre:'conte',
    lines:[
      'Dans le grenier, Émile trouva un bureau couvert de poussière. Il posa son carnet sur le bois. Le bureau murmura : « Celui qui laisse une question ici trouvera une lettre demain. »',
      'Émile écrivit : « Comment aider mon amie à retrouver son chat ? » Le lendemain, une enveloppe l’attendait. Une seule phrase y était tracée : « Commence là où la soupe refroidit. » Près de la fenêtre de la cuisine, le chat dormait derrière le pot de thym.',
    ],
    quizzes:[
      [
        ['explicite','Où Émile trouve-t-il le bureau ?','dans le grenier','Dans le grenier','La première phrase indique le lieu.',null,['au grenier','le grenier','grenier']],
        ['explicite','Quel animal Émile aide-t-il à retrouver ?','un chat','retrouver son chat','Émile explique la recherche dans sa question.', ['un chien','un lapin']],
      ],[
        ['inference','Où l’indice sur la soupe invite-t-il à chercher ?','près de la cuisine','Près de la fenêtre de la cuisine','Une soupe refroidit dans le lieu où elle a été préparée. La suite situe le chat près de la cuisine.', ['dans le grenier','derrière le bureau'],['dans la cuisine']],
        ['genre','Quel détail appartient au merveilleux ?','un meuble parle','Le bureau murmura','Un bureau qui parle introduit un événement impossible dans la vie ordinaire.', ['un chat dort','un carnet est posé sur du bois']],
      ],[
        ['interpretation','Quel geste montre le mieux qu’Émile se sert de l’étrange bureau pour aider ?','il écrit une question sur le chat de son amie','Comment aider mon amie à retrouver son chat','Il pose une question dont la réponse peut aider son amie.', ['il pose un carnet sans écrire','il regarde le pot de thym en passant']],
        ['inference','Quelle phrase résume correctement la fin ?','la lettre donne un indice et Émile retrouve le chat','Une seule phrase y était tracée','L’enveloppe contient un indice. Le dernier passage montre où se trouve le chat.', ['Émile lit la lettre avant de poser sa question','le chat apporte une lettre dans le grenier']],
      ],
    ],
  },
  {
    id:'pochevent',title:'Dans ma poche',genre:'poème',
    lines:[
      'Dans ma poche, un bout de vent,',
      'Un grain de sel et deux cailloux.',
      'Le vent me parle en chuchotant,',
      'Les pierres rêvent de remous.',
      '',
      'Je garde un rivage invisible',
      'Pour les matins loin de la mer.',
    ],
    quizzes:[
      [
        ['explicite','Combien de cailloux la voix du poème dit-elle garder ?','deux','deux cailloux','Le nombre est donné au deuxième vers.',null,['2','deux cailloux']],
        ['genre','Combien de vers a la première strophe ?','quatre','Les pierres rêvent de remous.','Elle commence à « Dans ma poche » et se termine juste avant la ligne blanche.',null,['4','quatre vers']],
      ],[
        ['genre','Quel mot rime avec « cailloux » ?','remous','Les pierres rêvent de remous.','Les deux mots se terminent par le même son.', ['chuchotant','mer']],
        ['inference','Quel mot du texte désigne le lieu évoqué par le sel et les remous ?','rivage','un rivage invisible','Ces éléments réunis font penser au rivage.',null,['le rivage','un rivage']],
      ],[
        ['interpretation','Pourquoi peut-on lire « rivage invisible » comme un souvenir ?','la voix garde ce qui lui rappelle la mer quand elle en est loin','Pour les matins loin de la mer.','Les objets et les images évoquent la mer même quand la voix s’en éloigne.', ['un mur cache un rivage réel dans la poche','le texte explique comment ranger la plage']],
        ['interpretation','Quelle image fait agir les pierres comme des êtres vivants ?','les pierres rêvent','Les pierres rêvent de remous.','Le verbe « rêvent » attribue aux pierres une activité humaine ou animale.', ['un grain de sel','deux cailloux']],
      ],
    ],
  },
  {
    id:'doublure',title:'Une place sur la scène',genre:'théâtre',
    lines:[
      'À la répétition. Un chapeau jaune attend sur une chaise.',
      'NORA (sans prendre le chapeau). — Si je monte sur scène, j’oublierai mon texte.',
      'SAMI. — Tu connais ma réplique. Dis-la et je répondrai.',
      'NORA (levant le chapeau). — Et si on inversait nos rôles pour essayer ?',
      'SAMI. — Pour une minute. Je prends ta place, tu prends la mienne.',
    ],
    quizzes:[
      [
        ['explicite','De quelle couleur est le chapeau ?','jaune','Un chapeau jaune','Sa couleur est précisée dans la première ligne.'],
        ['genre','Quel nom est écrit avant la première réplique ?','Nora','NORA (sans prendre le chapeau)','Dans cet extrait, le nom en capitales annonce qui parle.'],
      ],[
        ['inference','Que redoute Nora avant d’essayer ?','d’oublier son texte','j’oublierai mon texte','Sa première réplique exprime sa peur.', ['de perdre le chapeau','que Sami quitte la salle']],
        ['genre','À quoi servent les mots « levant le chapeau » entre parenthèses ?','indiquer un geste à jouer','NORA (levant le chapeau)','Le personnage fait ce geste sans prononcer les mots entre parenthèses.', ['raconter le décor au public','indiquer qui a écrit le texte']],
      ],[
        ['interpretation','Quel choix montre que Nora essaie d’agir malgré sa peur ?','elle propose d’inverser les rôles','Et si on inversait nos rôles pour essayer','Elle imagine une autre façon de répéter au lieu de renoncer.', ['elle cache le chapeau','elle annule la répétition']],
        ['interpretation','Quel appui défend le mieux l’idée que les personnages s’entraident ?','Sami propose de répondre à la réplique de Nora','Dis-la et je répondrai.','La proposition crée un exercice à deux qui aide Nora à commencer.', ['Sami regarde la chaise','Nora connaît la couleur du chapeau']],
      ],
    ],
  },
  {
    id:'fontaine',title:'Une fontaine à lire',genre:'document composite',
    lines:[
      'Affiche du comité des eaux, 8 juin. « La fontaine de la place est fermée pendant les travaux. L’eau du robinet du jardin est disponible. »',
      'Carnet de travaux de la commune.',
      'Lundi 10 juin • Nettoyer la vasque.',
      'Mardi 11 juin • Vérifier les conduites.',
      'Mercredi 12 juin • Remettre la fontaine en service à 16 h si la vérification est terminée.',
    ],
    quizzes:[
      [
        ['explicite','Quelle installation est fermée pour les travaux ?','la fontaine de la place','La fontaine de la place est fermée','L’affiche annonce cette fermeture.', ['le robinet du jardin','le marché couvert']],
        ['documents','Quel organisme signe l’affiche ?','le comité des eaux','Affiche du comité des eaux','La source de l’affiche est indiquée avant la date.',null,['comité des eaux']],
      ],[
        ['documents','Quelle opération le carnet prévoit-il le mardi ?','vérifier les conduites','Mardi 11 juin • Vérifier les conduites.','La date et l’action se lisent sur la même ligne.', ['nettoyer la vasque','remettre la fontaine en service']],
        ['documents','Où trouver l’horaire de remise en service et non le lieu où prendre de l’eau pendant les travaux ?','dans le carnet de travaux','Remettre la fontaine en service à 16 h','Le carnet donne l’horaire. L’affiche indique le robinet de remplacement.', ['dans le titre de l’affiche','dans la date de l’affiche']],
      ],[
        ['documents','Que doit-il se passer avant la remise en service ?','la vérification doit être terminée','si la vérification est terminée','Le mot « si » indique une condition.', ['le jardin doit fermer','de nouvelles affiches doivent être imprimées']],
        ['inference','Le mardi, Lina veut remplir une gourde à un point d’eau indiqué. Où doit-elle aller ?','au robinet du jardin','L’eau du robinet du jardin est disponible.','La fontaine est fermée et le carnet prévoit encore une vérification le mardi.', ['à la fontaine de la place','à la vasque pendant le nettoyage']],
      ],
    ],
  },
  {
    id:'tourte',title:'La dernière part',genre:'fable',
    lines:[
      'Le merle et la pie trouvèrent une tourte sous la table du jardin. « Coupons-la en deux », dit la pie. Le merle s’empara d’abord de la plus grande part. Il s’éloigna en prétendant vouloir la mettre à l’abri.',
      'Son morceau se brisa dans l’herbe. La pie l’appela. Elle poussa vers lui la moitié de ce qui restait dans l’assiette. Le merle revint sans excuse. Le lendemain, quand ils trouvèrent trois mûres, il proposa de laisser la dernière pour un autre oiseau.',
    ],
    quizzes:[
      [
        ['explicite','Quel aliment les oiseaux trouvent-ils sous la table ?','une tourte','une tourte sous la table','La première phrase nomme l’aliment.',null,['la tourte','tourte']],
        ['explicite','Qui propose de couper la tourte en deux ?','la pie','dit la pie','Cette indication suit les mots prononcés.',null,['pie']],
      ],[
        ['inference','Le merle est-il revenu parce qu’il avait réussi à garder son morceau ?','non, son morceau s’est brisé','Son morceau se brisa dans l’herbe.','Il revient après avoir perdu la part qu’il avait prise.', ['oui, il rapporte la plus grande part','oui, il la range dans l’assiette']],
        ['genre','Quels éléments rapprochent le texte d’une fable ?','des animaux parlent et leurs actes font réfléchir','« Coupons-la en deux », dit la pie.','Les oiseaux parlent comme des personnes. Le partage invite à discuter de la justice et de la générosité.', ['deux rubriques indiquent des horaires','les répliques sont précédées de noms en capitales']],
      ],[
        ['interpretation','Quel geste montre que le merle a changé sa manière de partager ?','il réserve une mûre à un autre oiseau','il proposa de laisser la dernière pour un autre oiseau','Il pense désormais à un autre, alors qu’il s’était servi le premier.', ['il embellit son nid','il revient sans excuse']],
        ['interpretation','Quel jugement sur la pie peut-on le mieux défendre avec le texte ?','elle est généreuse même après l’injustice','Elle poussa vers lui la moitié','La pie choisit de partager le reste alors que le merle avait pris davantage.', ['elle oblige le merle à lui rendre sa part','elle refuse de partager ce qui reste']],
      ],
    ],
  },
  {
    id:'longuevue',title:'Par la fenêtre de la tour',genre:'récit',
    lines:[
      'Je suis Maï, la gardienne de la tour. Chaque soir, j’indique aux bateaux l’entrée du port avec un fanal. Hier, je n’ai aperçu aucun voilier. J’ai pourtant continué à tourner autour de la grande fenêtre.',
      'Au matin, un garçon a déposé une boîte sur le seuil. Je l’ai ouverte : elle contenait un coquillage et un mot. « Ma mère a suivi votre lumière malgré la pluie. Nous sommes arrivés sans réveiller le village. » J’ai posé le coquillage près du fanal.',
    ],
    quizzes:[
      [
        ['explicite','Qui raconte ce qui s’est passé ?','Maï','Je suis Maï, la gardienne de la tour.','La narratrice se présente à la première personne.',null,['la gardienne','la gardienne de la tour']],
        ['explicite','Que contient la boîte déposée au matin ?','un coquillage et un mot','elle contenait un coquillage et un mot','Les deux objets sont nommés après l’ouverture.',null,['un mot et un coquillage','un coquillage, un mot']],
      ],[
        ['inference','Maï ignorait-elle qu’un bateau avait utilisé la lumière avant de lire le mot ?','oui, elle n’avait aperçu aucun voilier','je n’ai aperçu aucun voilier','Le mot lui apprend que la lumière a été suivie malgré ce qu’elle avait vu.', ['non, elle a accueilli les voyageurs','non, le garçon l’a avertie la veille']],
        ['inference','À quoi sert le fanal dans cette histoire ?','à guider les bateaux vers le port','j’indique aux bateaux l’entrée du port','La gardienne s’en sert pour signaler le chemin.', ['à chauffer le haut de la tour','à réveiller le village']],
      ],[
        ['interpretation','Quel effet la narration à la première personne produit-elle ici ?','on découvre l’arrivée comme la gardienne, grâce au mot','Au matin, un garçon a déposé une boîte','On suit Maï. Le lecteur ne voit pas le bateau avant elle.', ['on entend toutes les pensées des voyageurs','on lit le compte rendu du comité du port']],
        ['interpretation','Quel titre conviendrait aussi le mieux au récit ?','Une lumière que l’on n’oublie pas','Ma mère a suivi votre lumière','La lumière relie le travail de Maï au remerciement apporté au matin.', ['Le garçon qui éteignait les fanaux','Le village chassé par la tempête']],
      ],
    ],
  },
]
export const cm2=[
  {
    id:'balises',title:'La balise restée au sol',genre:'récit',
    lines:[
      'La course d’orientation devait commencer à neuf heures. Avant le départ, Inès parcourut le sentier pour vérifier les balises. Au pied du vieux hêtre, elle vit la troisième balise dans les feuilles. Le ruban qui la retenait s’était déchiré.',
      'Un coup de sifflet retentit en bas de la pente. Inès hésita. Elle pouvait repartir pour ne pas manquer le départ. Elle noua plutôt son propre lacet autour de la branche et y fixa la balise. Quand elle revint avec une chaussure desserrée, le professeur lui tendit une carte. Les équipes n’étaient pas encore parties.',
    ],
    quizzes:[
      [
        ['explicite','À quelle heure la course doit-elle commencer ?','à neuf heures','commencer à neuf heures','L’heure prévue est annoncée au début.',null,['neuf heures','9 heures','9 h','9h','à 9 h']],
        ['explicite','Quel objet Inès emploie-t-elle pour attacher la balise ?','son lacet','son propre lacet autour de la branche','Inès se sert d’un lacet de sa chaussure.',null,['un lacet','un de ses lacets','son propre lacet']],
      ],[
        ['inference','Pourquoi Inès a-t-elle une chaussure desserrée en revenant ?','elle a utilisé son lacet pour fixer la balise','Elle noua plutôt son propre lacet','La cause est donnée avant la mention de la chaussure.', ['elle a perdu une semelle','elle a changé de chaussures']],
        ['inference','Le coup de sifflet indiquait-il que les équipes étaient déjà parties ?','non, elles sont encore là au retour d’Inès','Les équipes n’étaient pas encore parties.','La dernière phrase dément cette interprétation du coup de sifflet.', ['oui, elle les rejoint près du hêtre','oui, le professeur lui annonce son retard']],
      ],[
        ['interpretation','Quel passage soutient le mieux l’idée qu’Inès choisit une responsabilité collective ?','elle s’arrête pour refixer une balise utile aux autres','y fixa la balise','Elle décide de remettre le parcours en état malgré le risque d’être en retard.', ['elle garde la carte pour elle','elle cherche le professeur avant de vérifier le sentier']],
        ['genre','Comment le récit fait-il attendre le dénouement ?','il fait hésiter Inès avant de révéler que le départ n’a pas eu lieu','Inès hésita.','Le doute sur le départ est créé au milieu du récit et levé à la fin.', ['il donne la solution dans le titre','il explique tout par une liste de règles']],
      ],
    ],
  },
  {
    id:'vallon',title:'Les oiseaux du vallon',genre:'article et relevé',
    lines:[
      'Journal fictif du vallon, rubrique Nature, 17 avril. « Des élèves ont observé des oiseaux près de l’étang tôt le matin. Leur relevé indique les espèces vues. Il ne permet pas de dénombrer tous les oiseaux du vallon. »',
      'Carnet d’observation fictif de la classe, 16 avril.',
      'Étang de 8 h à 8 h 15 • deux canards et un héron.',
      'Haie de 8 h 20 à 8 h 35 • trois merles.',
    ],
    quizzes:[
      [
        ['documents','Quels oiseaux ont été vus près de la haie ?','des merles','Haie de 8 h 20 à 8 h 35 • trois merles','La dernière ligne du carnet associe le lieu aux merles.',null,['trois merles','merles','3 merles','les merles']],
        ['genre','Quel document situe les observations par créneaux ?','le carnet d’observation de la classe','Carnet d’observation fictif de la classe','Chaque ligne du carnet donne un lieu, un créneau et ce qui a été aperçu.', ['la rubrique Nature du journal','le titre commun aux deux documents']],
      ],[
        ['documents','Qu’ajoute le carnet au renseignement « près de l’étang tôt le matin » ?','le créneau précis et les espèces vues','Étang de 8 h à 8 h 15 • deux canards et un héron','Il précise de 8 h à 8 h 15 et donne les espèces observées.', ['la surface exacte du vallon','la raison pour laquelle le journal paraît le 17 avril']],
        ['documents','Quel document explique une limite générale de l’observation ?','l’article du journal','Il ne permet pas de dénombrer tous les oiseaux du vallon.','Le journal met le relevé en contexte et explique sa portée.', ['la ligne sur la haie','la ligne sur l’étang']],
      ],[
        ['inference','Peut-on affirmer que le vallon comptait exactement trois merles ?','non, seuls trois merles ont été vus près de la haie','Il ne permet pas de dénombrer tous les oiseaux du vallon.','Un relevé limité ne donne pas l’effectif total.', ['oui, les oiseaux arrivent par groupes de trois','oui, le héron et les canards confirment ce total']],
        ['documents','Quel résumé combine correctement les deux documents ?','la classe a relevé plusieurs espèces à deux endroits, mais le relevé n’est pas exhaustif','Haie de 8 h 20 à 8 h 35 • trois merles','Le carnet apporte les lieux et les espèces. L’article indique la limite du relevé.', ['la classe a recensé toutes les espèces du vallon','le journal décrit des observations annoncées mais encore à faire']],
      ],
    ],
  },
  {
    id:'valisehiver',title:'Une valise de juillet',genre:'conte',
    lines:[
      'Au milieu de la canicule, Salomé ouvrit la valise de sa grand-mère. Un morceau d’hiver en tomba : de la neige se posa sur ses pieds nus. Elle referma aussitôt la valise. Dans la pièce voisine, son frère cherchait un endroit frais.',
      'Salomé transporta la valise dehors. Au lieu de la vider sur les salades fanées, elle l’entrouvrit au-dessus d’une bassine. « On attend que ça fonde », expliqua-t-elle. Son frère revint avec un vieil arrosoir. Ensemble, ils versèrent l’eau au pied des salades, sans mouiller les feuilles.',
    ],
    quizzes:[
      [
        ['explicite','À qui appartenait la valise ?','à sa grand-mère','la valise de sa grand-mère','La première phrase indique à qui elle est.',null,['à la grand-mère de Salomé','sa grand-mère','la grand-mère de Salomé','grand-mère']],
        ['explicite','Quel objet le frère rapporte-t-il ?','un arrosoir','un vieil arrosoir','Le frère rapporte cet objet pour verser l’eau.',null,['un vieil arrosoir','arrosoir','l’arrosoir']],
      ],[
        ['genre','Quel événement fait entrer le récit dans le merveilleux ?','de la neige tombe d’une valise pendant une canicule','Un morceau d’hiver en tomba','Une saison semble pouvoir être contenue dans un objet.', ['Salomé transporte une valise','son frère cherche un endroit frais']],
        ['inference','Pourquoi Salomé se sert-elle d’une bassine ?','pour recueillir l’eau de la neige fondue','On attend que ça fonde','Le récipient recueille ce qui sera versé dans l’arrosoir.', ['pour réchauffer ses pieds','pour ranger les feuilles des salades']],
      ],[
        ['interpretation','Quelle attitude le récit attribue-t-il surtout à Salomé ?','elle transforme une découverte étrange en solution réfléchie','elle l’entrouvrit au-dessus d’une bassine','Elle prend le temps de faire fondre la neige et coopère avec son frère.', ['elle veut surtout cacher la valise','elle croit que les salades préfèrent le gel']],
        ['interpretation','Quelle comparaison entre le début et la fin est la mieux justifiée ?','un objet de famille devient une ressource pour deux enfants','la valise de sa grand-mère','L’objet est familial au début. Les deux enfants utilisent ensemble l’eau à la fin.', ['les deux enfants cessent de se parler','la pluie remplace le morceau d’hiver']],
      ],
    ],
  },
  {
    id:'repetitions',title:'La porte des coulisses',genre:'théâtre',
    lines:[
      'Le rideau est fermé. À gauche, une pancarte indique « Sortie ». Le public bavarde de l’autre côté du rideau.',
      'MALIK (bas, à Zoé). — Je connais l’histoire. Mais je n’ose pas commencer devant eux.',
      'ZOÉ. — Regarde-moi. Je poserai la première question. Après, tu pourras leur répondre sans rien changer à tes mots.',
      'MALIK (un pas vers le rideau). — Et si j’inventais d’abord une autre entrée ?',
      'ZOÉ (lui tendant une grande clé). — À toi de jouer, gardien de la lune.',
    ],
    quizzes:[
      [
        ['explicite','Quel objet Zoé tend-elle à Malik ?','une grande clé','lui tendant une grande clé','La didascalie précise l’objet.',null,['une clé','la clé','clé']],
        ['genre','Quel signe distingue le geste « un pas vers le rideau » de la réplique ?','les parenthèses','MALIK (un pas vers le rideau).','Les parenthèses isolent une indication de jeu.', ['les guillemets','le point d’interrogation']],
      ],[
        ['inference','Dans « je n’ose pas commencer devant eux », qui désigne « eux » ?','le public','Le public bavarde de l’autre côté','Malik craint de parler devant les personnes qui attendent.', ['les gardiens','les personnages de l’histoire'],['les spectateurs']],
        ['inference','Que propose Zoé pour aider Malik à commencer ?','elle posera la première question','Je poserai la première question','Malik pourra répondre au lieu de parler seul d’emblée.', ['elle fermera le passage','elle dira tout le texte à sa place']],
      ],[
        ['interpretation','Quelle lecture du changement de Malik est soutenue par la didascalie « un pas vers le rideau » ?','il envisage de jouer à sa façon malgré son hésitation','Et si j’inventais d’abord une autre entrée','Le pas vers le rideau et l’idée d’une entrée nouvelle montrent qu’il commence à essayer.', ['il part par la sortie','il demande à faire taire définitivement le public']],
        ['interpretation','Quel indice laisse penser que « gardien de la lune » est un rôle de théâtre ?','Zoé donne un accessoire et dit « À toi de jouer »','À toi de jouer, gardien de la lune.','La clé et l’invitation à jouer appartiennent à leur préparation du spectacle.', ['la pancarte donne le nom d’un vrai gardien','le public distingue une lune derrière une fenêtre']],
      ],
    ],
  },
  {
    id:'cargaison',title:'Un bateau sans mer',genre:'poème',
    lines:[
      'Mon tabouret devient navire,',
      'Ma nappe, un morceau d’océan.',
      'J’entends la cuisine soupirer',
      'Quand le vent soulève son flanc.',
      '',
      'Je charge une île et deux bouteilles.',
      'Maman appelle pour goûter.',
      'Sous le tabouret qui sommeille,',
      'Il reste un monde à inventer.',
    ],
    quizzes:[
      [
        ['explicite','Quel objet devient un navire dans le premier vers ?','le tabouret','Mon tabouret devient navire','La voix change en imagination la fonction du tabouret.',null,['mon tabouret','un tabouret','tabouret']],
        ['genre','Quel signe de mise en page sépare les deux strophes ?','une ligne blanche','Quand le vent soulève son flanc.','Un espace vide sépare les deux ensembles de vers.', ['un titre au milieu du texte','un tiret avant chaque vers'],['une ligne vide']],
      ],[
        ['inference','Quel événement rappelle que la scène se passe dans la vie quotidienne ?','Maman appelle pour goûter','Maman appelle pour goûter','Cet appel interrompt le jeu de voyage.', ['une île est chargée sur le bateau','la nappe devient un océan']],
        ['genre','Quel vers prête à un lieu une action habituellement accomplie par un être vivant ?','« J’entends la cuisine soupirer »','J’entends la cuisine soupirer','Le verbe « soupirer » fait vivre la cuisine.', ['« Ma nappe, un morceau d’océan. »','« Je charge une île et deux bouteilles. »']],
      ],[
        ['interpretation','Quelle lecture de la fin repose sur « Il reste un monde à inventer » ?','le jeu peut reprendre après le goûter','Il reste un monde à inventer.','L’idée d’un monde encore à inventer laisse le jeu ouvert.', ['l’enfant a terminé un vrai voyage en mer','le tabouret a disparu']],
        ['interpretation','Quel groupe de mots soutient le mieux l’idée que l’imagination transforme les objets usuels ?','« Mon tabouret devient navire »','Mon tabouret devient navire','L’objet quotidien change d’identité dans le jeu.', ['« appelle pour goûter »','« J’entends »']],
      ],
    ],
  },
  {
    id:'carrefour',title:'Les deux directions',genre:'récit',
    lines:[
      'Une cycliste avait laissé tomber sa sacoche au carrefour. Léna la ramassa. Son ami Noé lui montra les deux directions possibles. « On peut la porter au poste d’accueil. Ou demander à la réparatrice, elle connaît les clients à vélo. »',
      'Léna ouvrit seulement le rabat pour chercher un nom et trouva une étiquette au dos. Il était écrit « Atelier des Saules ». Les deux amis s’y rendirent. À l’atelier, la cycliste réparait déjà un frein. « Merci. J’allais revenir à pied la chercher », leur dit-elle.',
    ],
    quizzes:[
      [
        ['explicite','Où Léna ramasse-t-elle la sacoche ?','au carrefour','au carrefour','La première phrase situe l’objet perdu.',null,['le carrefour','carrefour']],
        ['explicite','Qu’est-il écrit sur l’étiquette ?','Atelier des Saules','Il était écrit « Atelier des Saules ».','Le nom est donné dans le deuxième paragraphe.',null,['l’Atelier des Saules']],
      ],[
        ['inference','Quel indice indique aux deux amis quelle direction choisir ?','le nom de l’atelier sur l’étiquette','trouva une étiquette au dos','Le nom relie la sacoche à la destination.', ['la couleur de la sacoche','le bruit d’un vélo']],
        ['inference','Quel groupe reprend le pronom « la » dans « revenir à pied la chercher » ?','la sacoche','Une cycliste avait laissé tomber sa sacoche','La cycliste parle de l’objet perdu au carrefour.', ['la réparatrice','Léna']],
      ],[
        ['interpretation','Quel élément montre le mieux que Léna cherche une solution sans examiner toutes les affaires ?','elle ouvre seulement le rabat pour repérer un nom','Léna ouvrit seulement le rabat pour chercher un nom','Le mot « seulement » et son but limitent la recherche au nécessaire.', ['elle propose le poste d’accueil','elle regarde réparer le frein à l’atelier']],
        ['interpretation','Quelle leçon peut-on discuter à partir du dénouement ?','une solution peut se préciser en cherchant un indice avant d’agir','Il était écrit « Atelier des Saules ».','Les personnages passent de deux possibilités à une destination justifiée.', ['il faut toujours apporter tout objet trouvé au même lieu','la cycliste n’avait plus besoin de la sacoche']],
      ],
    ],
  },
]
