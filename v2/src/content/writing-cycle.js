// Les tâches corrigées portent sur une étape délimitée d’un écrit.
// Les choix sont relus sur la consigne et le brouillon, jamais sur une note globale.
const common=[
  [
    ['organiser','Tu écris une courte notice pour emprunter un jeu. Quelle information mettre en premier ?','où demander le jeu','La notice s’adresse à quelqu’un qui doit savoir où commencer.', ['la couleur des pions qui te plaisent','le prénom de la personne qui a rangé les étagères']],
    ['organiser','Dans le brouillon « J’arrose. Je sème. Je couvre les graines. », quelle action doit ouvrir un mode d’emploi pour semer en pleine terre ?','semer','On dépose d’abord les graines, puis on les couvre et on humidifie la terre.', ['arroser après le semis','couvrir les graines déjà semées'],['je sème']],
    ['reviser','Corrige seulement le mot « cherchent » dans « Le chat cherchent la chaleur. »','cherche','Le sujet « le chat » est à la troisième personne du singulier.'],
    ['reviser','Quelle ponctuation termine « À quelle heure part la randonnée… » ?','?','La phrase pose une question directe.',null,['point d’interrogation','un point d’interrogation','le point d’interrogation']],
    ['reformuler','Remplace la seconde mention d’« Emma » par un pronom sujet. « Emma ouvre le carnet. Emma écrit la date. » Écris seulement le pronom.','elle','« Elle » reprend Emma sans changer le sens.'],
    ['justifier','Quelle phrase justifie la décision « Je propose de passer par le chemin éclairé » ?','La lampe du passage sombre ne fonctionne pas.','Cette raison se rapporte à la sécurité du trajet et explique le choix.', ['Le cahier contient douze pages.','Le chemin éclairé porte un nom.']],
  ],[
    ['organiser','Quelles notes garder pour rédiger une annonce sur une collecte de livres samedi à 10 h ?','heure, lieu et types de livres acceptés','Ces indications aident les lecteurs à participer.', ['prénoms préférés et horaires du bus de dimanche','pointure, taille et longueur des livres']],
    ['reviser','Dans « Les premières affiche sont lisible », écris les formes correctes de « affiche » et « lisible » dans l’ordre séparées par une virgule.','affiches, lisibles','Le déterminant et le premier adjectif indiquent le pluriel. Les deux mots demandés s’accordent.',null,['affiches et lisibles','affiches ; lisibles','affiches lisibles']],
    ['reformuler','Complète avec un connecteur de cause parmi « parce que », « pourtant » et « ensuite ». « J’ai refermé la fenêtre … la pluie entrait. »','parce que','La pluie qui entre explique pourquoi la fenêtre est refermée.', ['pourtant','ensuite']],
    ['justifier','Tu écris un avis favorable à un banc à l’ombre. Quel argument est directement lié au projet ?','On pourra s’y asseoir quand le soleil chauffe la cour.','Le lien entre l’ombre et le confort soutient la proposition.', ['Le courrier est écrit au crayon.','Il existe des bancs en bois.']],
    ['reformuler','Dans « Le jardinier range la pelle. L’outil était resté sous la pluie. », quel objet est repris par « l’outil » ?','la pelle','Le second mot renvoie à l’objet nommé dans la phrase précédente.',null,['pelle']],
    ['reviser','Dans « Il n a rien oublié. », rétablis l’apostrophe et recopie la phrase.','Il n’a rien oublié.','« Ne » s’élide devant « a ». La phrase conserve ses accents et son point.',null,[],true],
  ],[
    ['organiser','Dans ton brouillon, tu dois expliquer pourquoi les semis ont séché. Quel ordre aide le lecteur ?','constat, causes observées, solution proposée','Le lecteur comprend d’abord le problème, puis l’explication et la réponse.', ['solution, couleur du pot, sujet sans rapport','causes, signature, titre d’un autre texte']],
    ['justifier','Quel avis est nuancé et appuyé sur un fait ?','Le trajet est pratique quand il fait sec, mais le fossé déborde après les fortes pluies.','Cette phrase formule un avantage puis une limite précise.', ['Ce trajet est toujours parfait pour tout le monde.','Le fossé a un nom et le trajet est un trajet.']],
    ['reformuler','Choisis une reprise claire de Sami dans « Sami et Léo ferment le cabanon. … garde la clé. » La consigne précise que Sami la garde.','Sami','Reprendre le prénom évite l’ambiguïté du pronom « il ».', ['Il','Ce dernier']],
    ['reviser','Corrige « les panneaux que Zoé a accroché » en recopiant le groupe.','les panneaux que Zoé a accrochés','« Que » est COD, placé avant l’auxiliaire. Il reprend « les panneaux », masculin pluriel.'],
    ['reviser','Quelle version sépare clairement le constat de sa cause ?','Le sol est humide parce qu’il a plu.','« Parce que » introduit la cause. Il pleut, puis le sol est humide.', ['Le sol est humide puis il a plu toute la nuit.','Le sol est humide donc il a plu demain.']],
    ['organiser','Pour résumer « Yara a réparé la poignée et rouvert la porte. Elle tenait un carnet violet. », quelle information secondaire peux-tu écarter ?','la couleur du carnet','La réparation et la réouverture expliquent l’essentiel de l’action.', ['la réparation de la poignée','la réouverture de la porte']],
  ],
]
const classWork={
  CM1:[
    [
      ['organiser','Tu expliques comment nourrir les oiseaux en hiver. Quelle note est pertinente pour ton brouillon ?','placer les graines à l’abri de la pluie','Elle donne une indication liée au but du texte.', ['nommer les couleurs du ballon','raconter le trajet en train']],
      ['organiser','Quelle phrase annonce clairement un récit sur un objet perdu ?','À la sortie de l’école, Mina ne trouva plus sa clé.','La situation, le personnage et le problème sont annoncés.', ['La clé a trois dents métalliques.','L’école est ouverte le lundi.']],
      ['justifier','Préfères-tu que Lou garde la lanterne sur le pont ? Quel avis donne une raison précise ?','Oui, la lumière aide les passants à trouver le pont dans le brouillard.','La réponse justifie l’avis avec un effet de la lumière.', ['Oui, cela me plaît parce que oui.','Je ne sais pas de quelle couleur est le panier.']],
      ['reviser','Complète « … a écrit la date. » en mettant la majuscule au prénom « inès ». Écris le prénom.','Inès','Le prénom prend une majuscule au début. Le « è » garde son accent.',null,[],true],
      ['reformuler','Écris au pluriel « une lampe claire ».','des lampes claires','Le déterminant, le nom et l’adjectif prennent le pluriel.'],
      ['reviser','Dans un message signé Lina, remplace « ludi » par le nom correct du jour entre dimanche et mardi.','lundi','Ce jour s’écrit « lundi ».'],
    ],[
      ['organiser','Tu as écrit « Le soin aux plantes, arroser, enlever les feuilles sèches ». Quelle mise en forme aide à relire ?','un titre suivi de deux actions bien séparées','Le titre annonce le sujet et les actions sont faciles à retrouver.', ['trois titres identiques sans action','une seule liste de couleurs']],
      ['organiser','Dans les notes « Léa retrouve son carnet, elle cherche sous la chaise, son carnet manque », quelle note vient en dernier dans le récit ?','Léa retrouve son carnet','Le problème précède la recherche, puis la solution.', ['elle cherche sous la chaise','son carnet manque']],
      ['justifier','Choisis la phrase qui explique pourquoi il vaut mieux mettre un titre au relevé des plants.','Il indique ce qui a été compté.','Le titre aide à comprendre à quoi se rapportent les données.', ['Il rend les graines plus grandes.','Il change le nombre de plants.']],
      ['reviser','Corrige « Le vent souffles fort. » en recopiant uniquement le verbe.','souffle','« Le vent » peut être repris par « il ». Au présent, on écrit « souffle ».'],
      ['reformuler','Complète avec « ensuite », « pourtant » ou « car » pour marquer la suite. « Lila trouve les photos. … elle les range dans l’album. »','ensuite','Le rangement vient après la découverte.', ['pourtant','car']],
      ['reviser','Recopie avec la virgule après le groupe de temps « Après le repas nous sortons. »','Après le repas, nous sortons.','La virgule prévue sépare le groupe de temps placé en tête.',null,[],true],
    ],[
      ['organiser','Pour expliquer en trois phrases une expérience qui compare une graine arrosée et une graine non arrosée, quel plan choisis-tu ?','matériel, ce que l’on fait, ce que l’on observe','Ce plan permet de suivre le déroulement et de comprendre les résultats.', ['résultat, dessin sans légende, prénom','jours de la semaine dans le désordre']],
      ['organiser','Tes notes sont « avant l’orage, fermeture des volets, bruit de grêle ». Quelle suite respecte l’ordre indiqué ?','Les volets ont été fermés avant l’orage. La grêle a frappé ensuite.','Le brouillon situe d’abord la fermeture, puis le bruit.', ['La grêle s’arrête, puis on ferme pour prévenir l’orage.','La grêle frappe. Avant, elle a frappé.']],
      ['justifier','Quel écrit explique bien pourquoi Noé persévère à chercher une clé ?','Il pense avoir entendu la clé tomber près du banc.','Cette cause explique en quoi continuer la recherche peut être utile.', ['Il porte des chaussures bleues.','Il s’appelle Noé.']],
      ['reviser','Une amie écrit « Les vélos est rangés dans la cour. » Réécris la phrase avec le verbe accordé.','Les vélos sont rangés dans la cour.','Le sujet « les vélos » est pluriel, donc « est » devient « sont ».',null,[],true],
      ['reformuler','Dans « Le bus repart, … il n’y a plus personne à l’arrêt », choisis le connecteur qui annonce la cause.','car','L’absence de voyageurs explique le départ.', ['puis','pourtant']],
      ['reviser','Quelle correction rend « Lina a fait un plan et Lina a montré le plan » moins répétitif sans changer le sens ?','Lina a fait un plan et elle l’a montré.','« Elle » reprend Lina et « l’ » reprend le plan.', ['Elle a fait Lina et a montré un autre plan.','Lina a vu le plan parce qu’il était déjà montré.']],
    ],
  ],
  CM2:[
    [
      ['organiser','Tu décris une salle à une personne qui ne la voit pas. Quelle première note est utile ?','position de la porte et disposition des tables','Ces repères aident la personne à se faire une image du lieu.', ['prénom de la personne qui a acheté les stylos','horaire du bus devant la salle']],
      ['organiser','Pour comparer deux documents sur le même trajet, quel sujet choisir pour commencer ?','ce que chaque document indique sur le trajet','La comparaison s’appuie d’abord sur un même élément dans les deux documents.', ['la couleur de tes chaussures','les dates d’une histoire sans rapport']],
      ['justifier','Ton avis est « Il faut ajouter une pancarte près du bassin. » Quelle raison soutient cet avis ?','Les visiteurs confondent l’entrée du bassin et celle de la serre.','La raison identifie le problème que la pancarte pourrait résoudre.', ['Le jardin a ouvert l’an dernier.','La pancarte peut être grande ou petite.']],
      ['reviser','Corrige le nom dans « des animal sauvages ». Écris le nom au pluriel.','animaux','« Animal » forme ici son pluriel en « -aux ».'],
      ['reformuler','Dans « Le jour décline. … nous allumons une lampe. », choisis le mot qui introduit la conséquence.','Alors','La baisse du jour explique l’action qui suit.', ['Pourtant','Autrefois'],['donc']],
      ['reviser','Complète la reprise dans « Des feuilles recouvrent le chemin. Sami … balaie. »','les','« Les » reprend « des feuilles », COD pluriel.'],
    ],[
      ['organiser','La fiche A donne le lieu du moulin. La fiche B explique son fonctionnement. Pour rédiger une notice complète, quel plan est pertinent ?','situer le moulin, puis expliquer son fonctionnement','Ce plan réunit les informations complémentaires des deux documents.', ['expliquer deux fois le fonctionnement','indiquer seulement le nombre de pages des fiches']],
      ['organiser','Quel début de dialogue permet de reconnaître les personnages qui se répondent ?','« Tu viens ? » demande Inès. « J’arrive », répond Adam.','Les verbes de parole et les prénoms désignent qui parle.', ['On demande et on répond « Oui ».','« Tu viens ? » « Oui. » On regardait par la fenêtre.']],
      ['justifier','A dit que le trajet est rapide. B signale qu’il ferme par grand vent. Quel avis utilise les deux documents ?','Le trajet est rapide, à condition de vérifier si le vent permet de l’emprunter.','L’avis s’appuie sur l’avantage donné par A et la restriction donnée par B.', ['Le trajet est toujours rapide et toujours ouvert.','Le document B ne parle pas du trajet.']],
      ['reviser','Accorde « prêt » dans « Les documents sont … ».','prêts','L’attribut « prêts » s’accorde avec « les documents », masculin pluriel.'],
      ['reformuler','Pour relier « Le ciel est clair » et « La route est encore glissante », quel connecteur marque le contraste ?','pourtant','Le second fait contraste avec ce que le premier annonce.', ['donc','parce que'],['cependant']],
      ['reviser','Réécris « où est le carnet ? » avec la majuscule initiale. Garde le point d’interrogation.','Où est le carnet ?','Le mot « où » garde l’accent grave quand il commence la phrase.',null,[],true],
    ],[
      ['organiser','Tu racontes une expérience avec deux récipients. Quel ordre permet de comparer les résultats ?','décrire les deux récipients, indiquer ce qui change, comparer les résultats','On doit savoir ce qui est comparé avant de lire les résultats.', ['raconter les résultats avant de nommer les récipients','décrire seulement la couleur du premier récipient']],
      ['organiser','Ton brouillon dit « Trouver un indice, se perdre, retrouver le sentier ». Quel ordre rend le récit cohérent ?','se perdre, trouver un indice, retrouver le sentier','La découverte guide le retour. Elle suit donc le moment où le personnage se perd.', ['retrouver le sentier, se perdre, trouver un indice','trouver un indice, retrouver le sentier, se perdre']],
      ['justifier','A annonce une aire de jeux ouverte le mercredi. B conseille les visites en fin de journée quand il fait chaud. Quel avis croise les deux ?','Le mercredi en fin de journée convient si la chaleur est forte.','L’avis met ensemble un jour d’ouverture et la recommandation quand il fait chaud.', ['L’aire est ouverte uniquement la nuit.','Il faut exclure tous les mercredis.']],
      ['reviser','Dans « Maël avait plié les cartes. Ensuite elle a rangé les feutres. », Maël est un garçon. Réécris seulement la seconde phrase avec le bon pronom.','Ensuite il a rangé les feutres.','« Il » reprend Maël. Une virgule après « Ensuite » est aussi possible.',null,['Ensuite, il a rangé les feutres.'],true],
      ['reformuler','Quelle phrase reformule sans perte « La cour est fermée le matin, mais on peut y entrer après midi » ?','La cour ouvre l’après-midi.','L’accès est possible après la fermeture du matin.', ['La cour est fermée toute la journée.','La cour ouvre seulement le matin.']],
      ['reviser','Corrige « Les feuilles que Lina a ramassé » en écrivant seulement le participe passé.','ramassées','Le COD « que » reprend « les feuilles » et précède le verbe.'],
    ],
  ],
  '6e':[
    [
      ['organiser','Tu dois résumer un article sur un sentier fermé après un éboulement. Que gardes-tu en priorité ?','la fermeture et sa cause','L’événement et son explication constituent le cœur de l’article.', ['la taille de la marge','le nombre de lignes du premier paragraphe']],
      ['organiser','Quelle note constitue une idée principale dans un texte qui explique pourquoi l’eau manque en été ?','la pluie est rare et l’eau s’évapore plus vite','Cette observation donne les causes du manque d’eau.', ['l’auteur signe en bas à droite','le paragraphe commence par une majuscule']],
      ['justifier','Quel énoncé justifie une interprétation du conte de la première ombre ?','La fin explique une coutume avec « Depuis ce jour ».','La citation précise l’indice sur lequel repose l’interprétation.', ['C’est un conte, tout le monde le sait.','Le titre contient trois mots, donc j’ai raison.']],
      ['reviser','Dans « Les branches obscurcissent la voie. Leurs ombre grandit. », écris seulement le déterminant corrigé.','leur','Le nom « ombre » est singulier, même si les branches sont plusieurs.'],
      ['reformuler','Remplace « faire un dessin de la salle » par un verbe plus précis à l’infinitif. Écris seulement ce verbe.','dessiner','« Dessiner » exprime précisément l’action annoncée.',null,['croquer','esquisser','représenter','illustrer']],
      ['reviser','Choisis la graphie correcte du groupe « des comptes rendu précis ».','des comptes rendus précis','Dans « compte rendu », les deux éléments s’accordent au pluriel.', ['des comptes rendu précis','des compte rendus précis']],
    ],[
      ['organiser','A explique ce que le comité a décidé. B indique que les usagers n’ont pas encore été interrogés. Quelle synthèse combine les deux ?','la décision est annoncée, mais l’avis des usagers reste à recueillir','La synthèse garde l’annonce de A et la limite signalée par B.', ['les usagers ont pris la décision','le comité a publié les avis']],
      ['organiser','Quel plan va du plus général au plus précis pour expliquer une scène de théâtre ?','situation, intention d’un personnage, indice de jeu','La scène est d’abord située, puis une intention est analysée avec un détail.', ['indice, sujet sans rapport, titre','intention, titre, avis sans exemple']],
      ['justifier','Quel argument peut soutenir « ce récit met en doute la rumeur » ?','La géante parle doucement alors que les habitants lui prêtent une voix de tonnerre.','Le contraste entre ce qui est entendu et ce qu’on raconte constitue un indice.', ['La géante porte des gants.','Le tunnel est à la sortie du village.']],
      ['reviser','Remplace « leurs » dans « On leurs apporte un plan. » par le pronom de troisième personne qui convient.','leur','Le pronom personnel complément « leur » est invariable.'],
      ['reformuler','Complète « Le service recueille des avis … il prendra une décision. » Choisis le connecteur qui marque la succession.','puis','La décision suit la collecte des avis.', ['parce que','pourtant'],['ensuite']],
      ['reviser','Dans « les traces que nous avons relevé », corrige seulement le participe passé.','relevées','« Que » reprend le COD « les traces », avant l’auxiliaire avoir.'],
    ],[
      ['organiser','A parle de places nouvelles. B précise qu’elles sont provisoires. Quel titre de synthèse convient aux deux ?','Des places supplémentaires à l’essai','Le titre réunit la nouveauté et son caractère provisoire.', ['Des places supprimées définitivement','Des places inchangées depuis des années']],
      ['organiser','Pour une conclusion sur un débat, que garder en priorité ?','le point d’accord et le désaccord qui demande encore des arguments','La conclusion rassemble le résultat du débat et l’incertitude restante.', ['les couleurs des stylos et le plan de la salle','toutes les paroles dans leur ordre exact']],
      ['justifier','Quel choix d’argument explique avec un indice précis que le personnage a peur même s’il agit ?','il agit vite, mais le récit précise qu’il « tremblait encore »','Le détail du tremblement nuance l’efficacité de l’action et soutient cette lecture.', ['le récit s’ouvre sur un quai','l’action se passe à la belle saison']],
      ['reviser','Quel changement évite l’ambiguïté dans « Sara écrit à Lina après le tournoi. Elle a gagné. » si Lina a gagné ?','Sara écrit à Lina après le tournoi. Lina a gagné.','Le prénom répété indique qui a gagné.', ['Sara écrit à Lina après le tournoi. Celle-ci ou Sara a gagné.','Sara écrit à Lina après le tournoi, elle a peut-être gagné.']],
      ['reformuler','Quelle version maintient la cause et l’antériorité dans « La route était fermée parce qu’un rocher était tombé plus tôt » ?','Un rocher était tombé. C’est pourquoi la route était fermée.','La chute précède la fermeture et l’explique.', ['La route était fermée, puis le rocher est tombé.','Le rocher est tombé parce que la route était fermée.']],
      ['reviser','Recopie « l’auteur affirme quil a vu les traces. » avec la majuscule initiale et l’apostrophe manquante.','L’auteur affirme qu’il a vu les traces.','Écris une majuscule à « L’auteur » et l’élision « qu’il ».',null,[],true],
    ],
  ],
}

export const writingExercises=(grade,level)=>[...common[level],...classWork[grade][level]]
