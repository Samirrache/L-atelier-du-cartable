# Mission 7B — 258 contrôles réussis

[Retour au rapport](../LOT_7B.md) · [Contre-audit](contre-audit.md)

Node 24.22.3, Chromium 156.0.8078.79, Playwright avec un seul processus de test, profils fictifs. Chaque scénario est compté une seule fois. Scripts Python, mesures et sondes indépendantes hors total. La [PR nº5](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) associe au commit le contrôle GitHub Actions de livraison.

## Déroulement

1. Rejeu complet du socle 6f223f7 dans un répertoire séparé. 137 tests Vitest et 97 parcours Playwright réussis, soit les 234 attendus. Le test historique de navigation vérifie désormais le formulaire de Mes révisions à la place du message d’attente. Les 97 intitulés sont conservés.
2. Pendant les jalons, 51 contrôles ciblés pour le premier calcul. Suites Vitest successives de 144, 148 puis 151 tests réussis, compilations réussies. Les cinq tests de report passent après ajout du contrôle de liaison du profil. Le premier passage ciblé des 19 parcours de navigation, d’adaptation et de consolidation du lot 6 a réussi.
3. Sur le premier passage du nouveau fichier navigateur, quatre réussites sur six. L’attente du champ de réponse capturait le champ texte encore désactivé avant le nouveau QCM. Le scénario attend maintenant explicitement un bouton radio. Axe a signalé des cibles partiellement recouvertes par la navigation fixe. Le choix du dernier résultat a été limité aux révisions sur cet écran et les textes raccourcis.
4. Deux passages ciblés à sept sur huit après ajout des deux contrôles inter-onglets. À la hauteur tablette, les boutons de durée, puis les contrôles de mode se retrouvaient au bord du bandeau. Accès à l’atelier sur demande, focus du premier bouton et défilement centré, durées expliquées, contrôles de sélection agrandis et vérification de la position du focus. Huit sur huit après ces corrections. Aucune règle axe désactivée dans cette reprise.
5. Recette complète après les derniers ajustements. npm run check, compilation incluse, 153 tests Vitest et 105 parcours Playwright réussis. Seize tests unitaires supplémentaires et huit nouveaux parcours navigateur. Aucun signalement de vulnérabilité npm.
6. Quatre références de l’accueil initiales conservées, 360 × 800, 390 × 844, 768 × 1 024 et 1 440 × 900. En révisions, captures Chromium de 320 à 1 440 px, mouvement réduit, clavier, tactile simulé, axe WCAG A/AA sélectionné et absence de défilement horizontal sur les quatre états contrôlés. Les deux captures supplémentaires documentent le choix des durées et le retour anticipé des idées. Tests hors connexion après installation du service worker. Les requêtes observées par le contexte des nouveaux parcours doivent être locales, en lecture et sans paramètres de requête.

## Mesures natives de la suite

Dans Chromium, les parcours historiques avec 1 000 séances IndexedDB ont donné 223 ms pour les idées de séance qui utilisent le moteur commun, 218 ms pour le cahier et 194,4 ms pour la première page du carnet. Les mesures incluent les attentes du navigateur et de Playwright. Dans les échantillons respectifs, les estimations de stockage du cahier et du carnet sont passées de 73 728 à 1 183 744 et 1 220 608 octets après insertion des archives scolaires. Ces chiffres ne mesurent pas le coût d’un report. Les mesures logiques de ce dernier figurent au rapport.

## Vitest — 153 sur 153

### [adaptive.test.js](../../v2/tests/unit/adaptive.test.js) · 14

- ✓ sans historique, découvertes de compétences variées pour toutes les classes et matières
- ✓ oracle indépendant, 384 cas de cinq exercices, tous les paliers et découpages en deux séances
- ✓ une seule réponse, une longue séance ou une seule signature ne changent aucun palier
- ✓ difficulté libre, retour au palier antérieur sans réactivation de vieux résultats
- ✓ après des obstacles répétés, une étape plus simple puis un retour possible
- ✓ indices et étapes valorisés séparément, sans conclure ni réactiver une hausse ancienne
- ✓ évolution favorable et résultats irréguliers, maintien du niveau et justification
- ✓ 21 jours sans activité, aucune pénalité et aucun effet du temps de réponse ou des options de lecture
- ✓ obstacle ciblé, retour après trois autres séances et découverte sans doublon
- ✓ quatre signatures répétées dans chacune des anciennes banques courtes du CP ne déclenchent aucun changement par répétition
- ✓ seules les observations datées postérieures au départ et du périmètre choisi orientent la suite
- ✓ 2 000 séances, doublons, ordre inversé, déterminisme et sortie sans données brutes
- ✓ autorisation parentale atomique, conflit de révision, profil actif et exclusion en séance
- ✓ séquences en conflit écartées sans chronologie inventée et sans perte du reste du cahier

### [consolidated.test.js](../../v2/tests/unit/consolidated.test.js) · 13

- ✓ CP · les dix égalités positives jusqu’à cinq, relues depuis la consigne
- ✓ CP · 36 cadrans, heure déduite des seules consignes, aucun doublon de tâche
- ✓ les trois modes et les neuf classes alimentent les mêmes observations sans toucher aux notes
- ✓ archives incohérentes, non datées ou en conflit · même exclusion des fenêtres dans les deux vues
- ✓ un QCM archivé doit proposer le corrigé et le choix réellement soumis, sans doublons
- ✓ retour au palier initial · même fenêtre après filtrage, toutes les réponses restent accessibles
- ✓ rappel paramétrable · changer la fréquence ne modifie ni résultats ni difficulté
- ✓ zones A B C, bornes en date locale, vacances, dérogation et sortie de calendrier
- ✓ calendrier borné au profil actif, protection et révision, changement de classe confirmé
- ✓ découverte de la pose en fin de CP uniquement, activité déjà choisie toujours disponible
- ✓ rentrée · ancien besoin et nouvelle découverte séparés, aucun report après un nouveau départ
- ✓ atelier modifiable · consolider et entretenir au même palier, sans imposer de durée
- ✓ références des observations · adresse exacte du corrigé après filtrage et nouveau départ

### [database.test.js](../../v2/tests/unit/database.test.js) · 9

- ✓ isole la même clé pour plusieurs profils après réouverture
- ✓ rejette une double validation entre deux connexions
- ✓ migre sans réinitialiser les valeurs
- ✓ annule toute la migration si une ligne est incompatible
- ✓ refuse le retour à un schéma plus ancien
- ✓ signale un autre onglet bloquant
- ✓ préserve la dernière écriture après quota et échec de clonage
- ✓ rejette les clés absentes, ambiguës ou surdimensionnées
- ✓ fige la valeur avant toute mutation par un autre écran

### [delays.test.js](../../v2/tests/unit/delays.test.js) · 5

- ✓ report de 24 heures puis retour, sans écriture de consultation ni changement du cahier
- ✓ un seul report concurrent, refus pendant et après une évaluation sur un état périmé
- ✓ isolation des classes et profils, désactivation parentale et nouveau départ
- ✓ dates et formats incompatibles ignorés, version inconnue préservée
- ✓ deux clichés de mêmes révisions ne sont pas interchangeables entre enfants ni après édition

### [engine.test.js](../../v2/tests/unit/engine.test.js) · 3

- ✓ énumération exhaustive des banques et oracles indépendants
- ✓ banque épuisée et historique déséquilibré, sans doublons évitables
- ✓ tirage déterministe, validation et couverture des notions

### [family.test.js](../../v2/tests/unit/family.test.js) · 7

- ✓ ajoute le registre au schéma 2 sans toucher aux instantanés
- ✓ valide les neuf classes et les limites des champs
- ✓ deux connexions créent simultanément sans écrasement ni plafond artificiel
- ✓ préserve les données à travers la classe et supprime uniquement le profil confirmé
- ✓ refuse la deuxième édition et la suppression non reconfirmée après modification
- ✓ ne ressuscite pas un profil supprimé dans un autre onglet
- ✓ sale chaque PIN, limite les tentatives et rejette une ancienne autorisation

### [games.test.js](../../v2/tests/unit/games.test.js) · 12

- ✓ search · 9 classes × 3 difficultés × 32 tirages, y compris hasard constant
- ✓ crossword · 9 classes × 3 difficultés × 32 tirages, y compris hasard constant
- ✓ mystery · 9 classes × 3 difficultés × 32 tirages, y compris hasard constant
- ✓ logic · 9 classes × 3 difficultés × 32 tirages, y compris hasard constant
- ✓ memory · 9 classes × 3 difficultés × 32 tirages, y compris hasard constant
- ✓ riddle · 9 classes × 3 difficultés × 32 tirages, y compris hasard constant
- ✓ paint · 9 classes × 3 difficultés × 32 tirages, y compris hasard constant
- ✓ quiz · 9 classes × 3 difficultés × 32 tirages, y compris hasard constant
- ✓ saisie invalide, version et paramètres inconnus, solution partielle
- ✓ les jeux ne modifient ni les étapes, ni la note, ni l’archive de la séance
- ✓ écritures périmées, relais tardif, validation concurrente et effacement du profil
- ✓ un échec de sauvegarde garde le dernier état confirmé et permet de réessayer

### [interactive.test.js](../../v2/tests/unit/interactive.test.js) · 10

- ✓ les 393 banques acceptent leur corrigé et rejettent les valeurs parasites
- ✓ les trois modes conservent les mêmes tirages, choix, décomptes et barèmes
- ✓ nombres, unités et écritures imposées, sans arrondi caché ni évaluation de code
- ✓ respect des accents, du pronom, des variantes et de l’ordre des mots
- ✓ apprentissage immédiat, étapes explicites et dernière explication dans le bilan
- ✓ practice sans fuite du corrigé, du score ni des signatures avant le bilan
- ✓ assessment sans fuite du corrigé, du score ni des signatures avant le bilan
- ✓ abandon non noté, seules les questions présentées entrent dans la mémoire
- ✓ aucune transition implicite pour les erreurs, contrôles concurrents ou clics périmés
- ✓ sélection multiple, tirage injectable, 100 réponses et sérialisation exacte

### [notebook.test.js](../../v2/tests/unit/notebook.test.js) · 17

- ✓ aucune erreur sur profil vierge, exercice aidé réussi ou archive dupliquée déjà comptée
- ✓ récurrence sur deux signatures et séances distinctes au même niveau, jamais par répétition seule
- ✓ 32 répartitions de réussites postérieures, retrait selon un oracle indépendant
- ✓ aucune résolution sur une seule série, des aides, des répétitions ou des changements de palier
- ✓ sans date, aucun ordre pédagogique supposé. Nouveau départ et conflits sans effet rétroactif
- ✓ catégorie observable et prudence quand la cause est inconnue
- ✓ 519 banques · reprise exacte et variante de même classe, notion et difficulté sans divulgation
- ✓ trois modes · échec validé archivé, correction disponible et référence exacte
- ✓ une évaluation active ferme le carnet et les accès directs. Un abandon ne crée aucune entrée
- ✓ aucun changement du cahier, des idées ou des notes après essais aidés et non aidés
- ✓ interruption puis conflit de validation, conservation d’un seul essai et purge du brouillon
- ✓ changement de classe, de profil, réinitialisation et suppression · contrôle de révision
- ✓ invité, empreintes de tentative invalides et données incompatibles
- ✓ historique de 2 000 séances, cinquante mille erreurs, sans mutation des archives
- ✓ support altéré · aucun démarrage même si le texte du corrigé reste consultable
- ✓ essais contradictoires ou orphelins écartés ensemble, priorité aux archives scolaires
- ✓ un nouveau départ pendant un essai ne réintroduit ni erreur ni alerte artificielle

### [programmes.test.js](../../v2/tests/unit/programmes.test.js) · 8

- ✓ 131 contrôles documentaires, 25 pistes distinctes et catalogue publié reproductible
- ✓ les trois paliers sont disjoints et une signature garde sa réponse entre les classes
- ✓ cycle 2, limites de numération, décompositions, compléments et doubles usuels
- ✓ cycle 3, bornes des calculs et méthodes autorisées au cours moyen
- ✓ cycle 4, priorités et relatifs en 5e, puissances justifiées à partir de la 4e
- ✓ français, accords réguliers, groupes verbaux, variantes et passé simple
- ✓ les anciennes signatures de graphie et de priorité conservent leur sens
- ✓ les 450 formes verbales suivent les radicaux, désinences et exceptions attendus

### [progress.test.js](../../v2/tests/unit/progress.test.js) · 17

- ✓ les 173 rattachements ont une compétence explicite et unique
- ✓ absence de données, réponse isolée, même exercice et séance unique ne concluent pas
- ✓ les 32 répartitions sur deux séances sont comparées à une table de vérité indépendante
- ✓ une erreur isolée après cinq réussites, une nouvelle tentative et un doublon d’archive
- ✓ séances longues successives, les repères prennent en compte plusieurs séances
- ✓ évolution comparable sur deux fenêtres disjointes, sans dépendre de l’horloge
- ✓ aucun mélange de classe, notion, matière ou difficulté et filtres par mode
- ✓ une séance mixte filtrée conserve sa note globale et seulement les observations choisies
- ✓ aides et étapes renseignées restent dans les totaux sans fausser le relevé autonome
- ✓ archives incomplètes ou incompatibles écartées, sans inventer de score
- ✓ archive ancienne non datée retrouvée après réouverture et corrigé figé
- ✓ abandon, brouillon, fiche et jeu exclus, clôture concurrente comptée une seule fois
- ✓ changement de profil et de classe, suppression, refus des anciennes vues
- ✓ nouveau départ protégé et limité au profil, corrigés et séance en cours conservés
- ✓ 2 000 séances en ordre inverse, 20 000 réponses, totaux et modes exacts
- ✓ une archive altérée ne bloque ni la lecture ni la réouverture des autres corrigés
- ✓ quatre séries de cinq sur les 519 banques, aucun acquis sur banque trop courte

### [review.test.js](../../v2/tests/unit/review.test.js) · 4

- ✓ calendrier proposé pour les neuf classes, sans certification de programme
- ✓ élision, accents, conditionnels et irrégularités des quinze verbes
- ✓ une correction typographique ne réinitialise pas la mémoire des questions
- ✓ diversité des banques et difficulté des exercices de français

### [reviews.test.js](../../v2/tests/unit/reviews.test.js) · 11

- ✓ neuf classes, découverte facultative, aucune suggestion en évaluation
- ✓ oracle des intervalles, chaque borne temporelle et chaque nombre de séances
- ✓ après retrait, une nouvelle erreur revient sans rouvrir les anciennes ni effacer la note
- ✓ une réponse mémorisée, les aides et les essais du carnet ne suffisent pas
- ✓ changement de palier, retour, transition de classe et nouveau départ sans héritage de difficultés
- ✓ horloge incohérente, date inconnue, changement d’heure et longues vacances
- ✓ plusieurs retours en même temps, trois cartes maximum et une ouverture vers une autre compétence
- ✓ une erreur pendant la première consolidation ne constitue pas un retour ultérieur
- ✓ transition avec deux obstacles distincts, sans exiger cinq observations ni diminuer le palier
- ✓ un ancien horodatage futur ne bloque pas les rappels ultérieurs cohérents
- ✓ deux archives rangées dans une matière incohérente ne créent aucune récurrence en multi-matières

### [session-storage.test.js](../../v2/tests/unit/session-storage.test.js) · 15

- ✓ reprise de l’explication après fermeture, changement de classe et de profil
- ✓ deux connexions, une seule validation par étape et un seul bilan figé
- ✓ une collision d’archive annule la dernière réponse dans la même transaction
- ✓ quota simulé, reprise à la même question puis nouvel essai sans double compte
- ✓ suppression dans un autre onglet, purge de la séance et des archives sans réapparition
- ✓ aucune écriture invitée, aucune altération des fiches ni des séances futures
- ✓ learning conserve une saisie sans réponse, point, nouvelle présentation ni fuite du corrigé
- ✓ practice conserve une saisie sans réponse, point, nouvelle présentation ni fuite du corrigé
- ✓ assessment conserve une saisie sans réponse, point, nouvelle présentation ni fuite du corrigé
- ✓ séance 5A sans brouillon, division partielle, effacement et abandon
- ✓ brouillon et suppression strictement limités au profil d’origine
- ✓ un autre onglet interdit une validation, un abandon ou une écriture périmés
- ✓ un brouillon arrivé entre la lecture et le commit protège la dernière saisie
- ✓ livraison en double idempotente et annulation de la purge si l’archive échoue
- ✓ choix invité en mémoire seulement et sans validation implicite

### [workshop.test.js](../../v2/tests/unit/workshop.test.js) · 8

- ✓ recalcul indépendant des 5 176 entrées ajoutées, unités et bornes
- ✓ 519 banques, trois modes, projection, trois indices distincts ou aucune aide
- ✓ épuisement borné, reprise après sérialisation des nouveaux supports
- ✓ les réponses composées partielles restent incomplètes, les zéros sont significatifs
- ✓ le véritable mode stocké interdit tout guidage forgé, y compris en invité
- ✓ aides et étapes isolées, conflits et conservation après bilan sans pénalité
- ✓ contrôles des limites, pas de brouillon guidé invalide ou de choix présélectionné
- ✓ ancien format 5A bis sans visual ni aides conservé, y compris le brouillon

## Playwright — 105 sur 105

### [about.spec.js](../../v2/tests/browser/about.spec.js) · 3

- ✓ sources hors ligne depuis Parents, consultation volontaire au clavier et petit écran
- ✓ les 131 fiches documentaires se consultent hors ligne sans archiver les originaux
- ✓ le build et le manifeste de précache excluent la bibliothèque documentaire

### [adaptive.spec.js](../../v2/tests/browser/adaptive.spec.js) · 8

- ✓ premier parcours au clavier, filtres, liberté de choix, apprentissage et aide à 320 px
- ✓ priorités, entretien et découverte sur tablette puis ordinateur, réglage manuel et reprise
- ✓ deux profils, recommandations différentes et invité sans historique
- ✓ interruption en évaluation, aucune idée héritée ou divulguée et barème inchangé
- ✓ préférence parentale hors ligne, invalidation entre onglets, persistance et isolation
- ✓ six séances hors connexion, redémarrages, nouveau départ et maintien des corrigés
- ✓ archives incompatibles, séquences en conflit et historique non daté sans effet sur les autres notions
- ✓ 1 000 séances, lecture à la demande sans modification du profil ni nouvelle ligne

### [consolidated.spec.js](../../v2/tests/browser/consolidated.spec.js) · 3

- ✓ calendrier hors ligne, liberté de choix, atelier indicatif, reprise et évaluation indépendante
- ✓ rentrée facultative · deux classes distinctes, ancien besoin, désactivation et retour au profil
- ✓ parcours complet sans réseau · apprentissage, entraînements, suggestion modifiée, évaluation et bilan

### [drafts.spec.js](../../v2/tests/browser/drafts.spec.js) · 9

- ✓ learning en ligne puis hors connexion, rechargement, fermeture et redémarrage du navigateur
- ✓ practice en ligne puis hors connexion, rechargement, fermeture et redémarrage du navigateur
- ✓ assessment en ligne puis hors connexion, rechargement, fermeture et redémarrage du navigateur
- ✓ division incomplète, arrière-plan, pause, abandon annulé puis confirmé
- ✓ choix unique, deux profils isolés, reprise hors ligne et purge à la validation
- ✓ frappes rapides regroupées, verrouillage pendant la pause, effacement et accessibilité
- ✓ un ancien onglet ne peut ni noter ni effacer le brouillon plus récent
- ✓ invité, brouillon conservé à la pause, jamais en base ni après rechargement
- ✓ quota simulé, saisie préservée et pause possible après rétablissement du stockage

### [games.spec.js](../../v2/tests/browser/games.spec.js) · 14

- ✓ search · partie, reprise hors ligne, clavier, tactile, correction et A4
- ✓ crossword · partie, reprise hors ligne, clavier, tactile, correction et A4
- ✓ mystery · partie, reprise hors ligne, clavier, tactile, correction et A4
- ✓ logic · partie, reprise hors ligne, clavier, tactile, correction et A4
- ✓ memory · partie, reprise hors ligne, clavier, tactile, correction et A4
- ✓ riddle · partie, reprise hors ligne, clavier, tactile, correction et A4
- ✓ paint · partie, reprise hors ligne, clavier, tactile, correction et A4
- ✓ quiz · partie, reprise hors ligne, clavier, tactile, correction et A4
- ✓ invité, pause, essai sans pression, solution volontaire et sortie sans historique
- ✓ deux profils, vraie fermeture d’onglet, sélection de couleur et abandon confirmé
- ✓ deux onglets, refus d’un brouillon concurrent et récupération
- ✓ mots croisés sur 14 lignes, corrigé sur la deuxième page A4
- ✓ mot de huit lettres, grille 10 × 10 à 320 px et impression
- ✓ rechargement immédiat hors ligne en cours de jeu, évaluation suspendue intacte

### [interactive.spec.js](../../v2/tests/browser/interactive.spec.js) · 1

- ✓ évaluation hors réseau, réouverture et validation concurrente dans IndexedDB natif

### [navigation.spec.js](../../v2/tests/browser/navigation.spec.js) · 8

- ✓ charte de référence et textes contractuels
- ✓ référence visuelle 360x800
- ✓ référence visuelle 390x844
- ✓ référence visuelle 768x1024
- ✓ référence visuelle 1440x900
- ✓ parcours hors ligne, rubriques, historique et retour sans faux résultats
- ✓ clavier et petits écrans
- ✓ accessibilité automatisée accueil, rubrique et parents

### [notebook.spec.js](../../v2/tests/browser/notebook.spec.js) · 7

- ✓ premier carnet depuis Parents, réponse originale, reprise exacte avec aide et variante sans double notation
- ✓ classement par matière et compétence, récurrence, ancien corrigé non daté et archive illisible
- ✓ évaluation dans un second onglet, masquage immédiat, abandon et retour du carnet
- ✓ profil, changement de classe, invité, nouveau départ et absence d’injection
- ✓ retrait après cinq réussites distinctes sur deux séances, accès au corrigé consolidé
- ✓ 1 000 archives locales, pagination et rechargements hors ligne
- ✓ la correction du dernier essai disparaît au démarrage d’une évaluation dans un autre onglet

### [parents.spec.js](../../v2/tests/browser/parents.spec.js) · 9

- ✓ tactile hors ligne, création, sélection, invité et fermeture
- ✓ classe, saisie littérale et confirmation irréversible
- ✓ PIN local, limitation persistante, modification, désactivation et secours
- ✓ annuler la conservation de la clé ne crée aucun verrou
- ✓ deux onglets, suppression pendant une édition et refus du formulaire périmé
- ✓ clavier et accès verrouillé dans un autre onglet
- ✓ invité sans profil, aucune écriture familiale ni pédagogique
- ✓ concurrence native, deux créations puis deux éditions du même profil
- ✓ persistance du profil après arrêt et redémarrage du navigateur hors ligne

### [progress.spec.js](../../v2/tests/browser/progress.spec.js) · 8

- ✓ profil neuf, trois modes hors ligne, indice, corrigé et note sans double compte
- ✓ aperçu provisoire, progression sur quatre séances, filtres, bilan A4 et accessibilité
- ✓ une évaluation interrompue puis abandonnée ne divulgue aucune note ni correction
- ✓ changements de classe et de profil, redémarrage confirmé et invité éphémère
- ✓ archives sans date, pagination, archive illisible et absence de conclusion indue
- ✓ deux onglets, actualisation sans doublon et disparition des détails après suppression
- ✓ 1 000 séances dans IndexedDB natif, affichage paginé sans nouvelle écriture
- ✓ échantillon court, aide à la lecture des repères et chronologie consultable sans estimation

### [reviews.spec.js](../../v2/tests/browser/reviews.spec.js) · 8

- ✓ première visite hors ligne à 320 px, choix libre, modification et mélange de matières
- ✓ révision guidée, variante, fermeture puis reprise hors ligne, aucune modification de la note
- ✓ report partagé entre révisions et entraînement, persistance et retour volontaire au clavier
- ✓ rappel après trois autres séances, atelier du jour et libre choix de la classe
- ✓ une évaluation interrompt la consultation des idées même dans un autre onglet
- ✓ deux profils, réinitialisation, désactivation puis réactivation et invité sans personnalisation
- ✓ corrigé de révision et nouvelle évaluation, canal inter-onglets true
- ✓ corrigé de révision et nouvelle évaluation, canal inter-onglets false

### [session-ui.spec.js](../../v2/tests/browser/session-ui.spec.js) · 7

- ✓ 360 × 800 › trois parcours hors ligne, réponses, reprise et bilan
- ✓ 768 × 1024 › trois parcours hors ligne, réponses, reprise et bilan
- ✓ 1440 × 900 › trois parcours hors ligne, réponses, reprise et bilan
- ✓ invité au clavier, plusieurs matières, contrôles de sélection et accessibilité à 320 px
- ✓ division, pause, reprise depuis l’autre carte, abandon confirmé et absence de note
- ✓ changement de profil, fermeture, réouverture hors ligne et affichage littéral
- ✓ deux onglets, conflit sans double comptage, reprise au clavier puis suppression du profil

### [sheets.spec.js](../../v2/tests/browser/sheets.spec.js) · 5

- ✓ sélection multiple, aperçu, variantes A4, PDF local et signalement hors ligne
- ✓ 100 questions sans coupure, impression A4 en noir et blanc et corrigé séparé
- ✓ petit écran, validation, clavier, accessibilité et fiche de français
- ✓ mémoire isolée, épuisement honnête, exploration et suppression
- ✓ deux onglets ne comptent pas deux fois une nouveauté

### [shell.spec.js](../../v2/tests/browser/shell.spec.js) · 5

- ✓ installation, ressources locales, CSP, démarrage hors ligne
- ✓ stockage refusé, aucun détail sensible dans la page
- ✓ mise à jour corrompue, attente multi-onglets, préservation des données et caches tiers
- ✓ critères Chromium dans un profil temporaire non privé
- ✓ refuse une autre origine sans ouvrir de base ni installer de worker

### [storage.spec.js](../../v2/tests/browser/storage.spec.js) · 1

- ✓ IndexedDB natif, concurrence entre onglets et séparation de profils

### [workshop.spec.js](../../v2/tests/browser/workshop.spec.js) · 9

- ✓ learning › sept activités CP, interruptions hors ligne, indices et bilan
- ✓ learning › fractions, rectangle, français et géométrie au collège
- ✓ practice › sept activités CP, interruptions hors ligne, indices et bilan
- ✓ practice › fractions, rectangle, français et géométrie au collège
- ✓ assessment › sept activités CP, interruptions hors ligne, indices et bilan
- ✓ assessment › fractions, rectangle, français et géométrie au collège
- ✓ cadran au pointeur, sélection des minutes et reprise invitée au clavier
- ✓ reprise du classement saisi, séparateurs alternatifs et conservation des étiquettes
- ✓ guidage concurrent, abandon périmé, récupération et aucune correction en cours de série
