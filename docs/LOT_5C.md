# Mission 5C — Atelier des jeux et recette globale du lot 5

[PR nº5 en brouillon](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) · [Détail des tests](lot-5c/recette.md) · [Atelier](lot-5c/atelier.png) · [Contre-audit](#contre-audit-indépendant) · [Recette physique](#protocole-sur-appareils-physiques)

**147 tests locaux réussis sur 147. Validation du chef de projet attendue.** Les huit jeux de la décision A06 se trouvent dans **M’entraîner → Atelier des jeux**. Chacun propose les neuf classes et trois difficultés, avec des parties rejouables, une solution et une impression locale. Aucun résultat ludique n’entre dans la note scolaire. Budget engagé de 0 €. Aucune fusion, aucun déploiement, aucun développement du lot 6.

Départ sur `feat/v2-lot-5a-moteur-interactif` au commit `748c48bd3644238c883f96b728d222b3198c626b`, [CI de référence réussie](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/50664999540/job/156336053095). La cible de la PR reste `feat/v2-socle-technique`. La PR porte le SHA de livraison et le lien de son contrôle GitHub Actions.

Références relues avant modification, [cahier des charges et feuille de route](CAHIER_DES_CHARGES_V2.md), [addendum des améliorations, dont A06](ADDENDUM_AMELIORATIONS_V2.md) et [addendum pédagogique](ADDENDUM_LOT_4.md). Les décisions historiques et les références visuelles sont conservées.

## Inventaire et preuves visuelles

Les liens conduisent aux captures Chromium en pleine page. La hauteur du fichier inclut le contenu défilant. Tous les profils de recette sont fictifs. Les PDF proviennent de l’impression Chromium avec les styles A4 de l’application.

| Jeu et capture | Objectif, règle et progression | Exemple imprimé |
| --- | --- | --- |
| [Mots mêlés](lot-5c/search.png) | Repérer les lettres initiale et finale. Deux à cinq mots selon la classe et le palier. Vers la droite, puis aussi vers le bas, puis avec lecture à gauche et diagonale descendante vers la droite. Un placement de secours horizontal est prévu. | [Jeu et solution](lot-5c/search.pdf) |
| [Mots croisés](lot-5c/crossword.png) | Déduire deux à quatre mots à partir des définitions et des croisements. Banque de mots et lettres fournies en facile, une initiale au niveau intermédiaire, davantage de mots et aucune lettre fournie en difficile. Accents conservés dans le lexique et neutralisés dans les cases. | [Jeu et solution](lot-5c/crossword.pdf) |
| [Calculs mystères](lot-5c/mystery.png) | Retrouver le premier opérande de deux à quatre égalités. Le signe fait partie de la réponse pour les relatifs. L’égalité complétée et la méthode du calcul direct sont fournies. | [Jeu et solution](lot-5c/mystery.pdf) |
| [Logique](lot-5c/logic.png) | Compléter un carré latin de 3 à 6 cases de côté, chaque chiffre apparaissant une fois dans chaque ligne et colonne. Le nombre de cases et de valeurs à retrouver augmente. | [Jeu et solution](lot-5c/logic.pdf) |
| [Mémoire](lot-5c/memory.png) | Associer trois à cinq calculs à leurs résultats distincts. Deux cartes différentes restent visibles jusqu’au prochain essai. Les paires trouvées restent retournées. Aucun chronomètre. | [Cartes à découper et paires](lot-5c/memory.pdf) |
| [Énigmes](lot-5c/riddle.png) | Croiser deux indices pour choisir parmi quatre, six ou huit réponses. Comparaison, comptage, partage ou recherche de deux quantités selon la classe. Le corrigé explique le tri ou le calcul. | [Jeu et solution](lot-5c/riddle.pdf) |
| [Coloriages magiques](lot-5c/paint.png) | Calculer trois à cinq résultats, choisir la couleur et remplir 25 cases. Cinq motifs originaux. Une lettre identifie aussi chaque couleur à l’écran et sur le corrigé, y compris en niveaux de gris. | [Grille et solution](lot-5c/paint.pdf) |
| [Quiz découverte](lot-5c/quiz.png) | Répondre à deux, trois ou quatre questions avec un choix unique et une explication par réponse. Les deux banques de culture générale sont représentées à chaque partie. | [Quiz et solution](lot-5c/quiz.pdf) |

Autres vues de recette, [grille 10 × 10 à 320 px](lot-5c/grille-320.png) et [encouragement et solution](lot-5c/solution.png). Les références des parcours précédents figurent dans les rapports [5A](LOT_5A.md), [5A bis](LOT_5A_BIS.md) et [5B](LOT_5B.md).

## Couverture pédagogique par classe

Les colonnes « Lexique » et « Calcul » concernent respectivement deux et trois jeux. Les huit activités restent librement accessibles à chaque classe. Les trois nombres de la colonne « Logique » indiquent le côté du carré aux paliers facile, intermédiaire et difficile. Le quiz utilise les repères et sciences du catalogue, six questions disponibles par banque, classe et palier, avec recouvrement entre classes.

| Classe | Lexique des deux jeux de lettres | Calculs mystères, mémoire et coloriage | Logique | Énigmes | Quiz découverte |
| --- | --- | --- | --- | --- | --- |
| CP | 18 mots du quotidien | Additions jusqu’à 10, 20 puis 100 | 3/4/5 | Comparer et choisir entre deux nombres indiqués | Temps, monde proche et vivant |
| CE1 | 18 mots de la nature | Tables 2 et 10, puis 3 et 5, puis autres tables | 3/4/5 | Compter de 2 en 2, de 3 en 3, de 4 en 4 | Cycle 2 |
| CE2 | Nature | Tables par groupes de difficulté croissante | 3/4/5 | Groupes égaux, multiples et restes | Cycle 2 |
| CM1 | 18 mots de maths et français | Entier à deux chiffres multiplié par un chiffre | 4/5/6 | Groupes et restes | Repères et sciences du cycle 3 |
| CM2 | Maths et français | Même famille, réinvestissement | 4/5/6 | Groupes et restes | Cycle 3 |
| 6e | Maths et français | Ordre des calculs et parenthèses | 4/5/6 | Poules et lapins | Cycle 3 |
| 5e | 14 mots du collège | Additions et soustractions de relatifs | 4/5/6 | Poules et lapins | Sélections repères et sciences de 5e |
| 4e | 17 mots du collège | Relatifs, avec produits possibles en difficile | 4/5/6 | Animaux, puis billets à deux tarifs | Sélection repères de 4e et sciences du cycle 4 |
| 3e | 18 mots du collège | Relatifs, avec produits possibles en difficile | 4/5/6 | Animaux, puis billets à deux tarifs | Repères et sciences du cycle 4 |

**Portée pédagogique.** Les jeux sont des activités complémentaires. Une même famille peut servir à la découverte ou à la révision sur plusieurs années. Les paliers ne prescrivent aucune progression annuelle et aucune réussite ne démontre la maîtrise d’une notion. Les bornes arithmétiques et les réponses du quiz reprennent le [catalogue](../v2/src/content/catalogue.js), les [calculs](../v2/src/engine/maths.js), les [faits](../v2/src/content/world.js) et leurs [choix](../v2/src/content/choices.js). Les énigmes et les 72 couples mot-définition sont propres à l’atelier. Ils ne constituent pas de nouveaux rattachements aux programmes officiels. Un accompagnement de lecture peut être utile au CP. Les réserves de la [revue documentaire P1](LOT_4_P1.md) subsistent.

## Architecture, confidentialité et conservation

- **Génération.** [games.js](../v2/src/engine/games.js) réutilise les banques, le tirage et la comparaison numérique du moteur. [grids.js](../v2/src/engine/grids.js) et le [lexique](../v2/src/content/game-words.js) isolent les contraintes des grilles. Le hasard est injectable. Le tirage est figé au départ. Les banques sont finies et une nouvelle partie peut retrouver des éléments d’une précédente.
- **Interface.** [Navigation](../v2/src/app/navigation.js), [cycle de vie des profils](../v2/src/app/parents.js) et [structure](../v2/index.html) raccordent la route locale `#jeux`. [Atelier](../v2/src/app/games.js), [plateaux](../v2/src/app/game-board.js) et [styles](../v2/src/app/games.css) partagent le rendu écran, impression vierge et solution. Boutons, champs, listes et choix natifs, flèches sur les grilles, annonces de statut, validation à la demande. Pas de glissement obligatoire, de compte à rebours, de son ou d’animation imposée. L’impression utilise le navigateur. Désactiver ses en-têtes et pieds de page pour éviter les mentions ajoutées par le navigateur.
- **Persistance.** Le [client de jeu](../v2/src/storage/games.js) réutilise la base IndexedDB V2 et le magasin existant, sans migration. Par profil, la clé `game-v1` contient le tirage et le statut. La clé `game-draft-v1` garde les cases, les sélections, les cartes retournées et les saisies non validées. La clôture supprime le brouillon dans la même transaction. Un abandon confirmé ne conserve qu’un état technique. Le dernier jeu terminé reste consultable jusqu’au départ suivant. Une séance scolaire peut rester en pause simultanément.
- **Interruptions.** [Sauvegarde 5A bis](../v2/src/app/drafts.js) à la première action, regroupement sur 300 ms, vidage avant pause ou changement de vue, relais au [Service Worker](../v2/pwa/worker.js) à la sortie. [Validation des formats](../v2/src/storage/drafts.js) et [contrôle transactionnel](../v2/src/storage/database.js) du profil actif, de la révision, de la partie, de l’auteur temporaire de l’écriture et de la version du brouillon relu. Un onglet périmé doit relire la partie. Aucun rétablissement d’un profil supprimé. En invité, le brouillon reste en mémoire dans l’onglet et disparaît à la sortie du mode, au rechargement ou à la fermeture.
- **Interfaces futures.** Le résultat local `outcome` contient source `game`, identifiant de partie, jeu, classe, difficulté, version et indicateur de résolution. Le tirage et les réponses soumises permettent de retrouver les écarts avec `checkGame` tant que la partie est conservée. Aucun point, aucune note sur 20, aucune écriture dans les archives scolaires ou les signatures des fiches. Aucun consommateur de progression, de révision ou de récompense persistante ajouté.
- **Ressources.** Motifs, grilles et textes locaux. Réemploi des SVG et polices déjà distribués avec leurs [mentions](../v2/public/icons/NOTICE.txt) et licences. Aucune dépendance ajoutée, aucun document officiel dans le build ou le précache, aucune transmission des réponses. L’installation initiale de la PWA doit être terminée pour pouvoir démarrer hors connexion.

## Mesures avant et après

Mesures locales sur les deux builds de production, même environnement Node 24.22.3 et Vite 8.4.2. Le [script de mesure](../v2/scripts/measure-games.mjs) additionne les tailles de fichiers puis les tailles gzip au niveau 9, fichier par fichier. Il compare chaque ressource au manifeste SHA-256 intégré au worker. Le worker est inclus dans le build et exclu du précache.

| Mesure en octets | 5B, 748c48b | 5C | Écart |
| --- | ---: | ---: | ---: |
| Production, 39 fichiers | 1 577 885 | 1 614 004 | +36 119 (+2,29 %) |
| Somme gzip | 756 426 | 768 163 | +11 737 (+1,55 %) |
| Précache, 38 ressources | 1 559 387 | 1 593 609 | +34 222 (+2,19 %) |
| JavaScript principal | 135 331 | 162 252 | +26 921 |
| CSS principal | 23 807 | 30 400 | +6 593 |

Un profil fictif a été créé **avec les sources de 5B** dans IndexedDB simulé. Une séance de problème du bus a été interrompue avec deux indices, une étape intermédiaire erronée et une réponse finale correcte. Après réouverture avec le code de 5C, le script a joué 216 parties consécutives, un tirage par combinaison jeu, classe et difficulté, graine initiale 748. Il a comparé les deux enregistrements scolaires complets à chaque sauvegarde et à chaque clôture. Leur contenu est resté identique, pour un total de 1 204 octets. La réponse a ensuite reçu son point et les étapes ont été conservées.

| Surcoût logique par profil dans ce scénario | Minimum | Moyenne arrondie | Maximum observé |
| --- | ---: | ---: | ---: |
| Avant premier jeu | 0 | 0 | 0 |
| Tirage et brouillon rempli, deux enregistrements | 635 | 1 135 | 1 755 |
| Dernière partie terminée, un enregistrement | 528 | 1 029 | 1 650 |

Les chiffres mesurent les lignes sérialisées en JSON UTF-8. Ils excluent les index, métadonnées, allocations et surcoûts propres au navigateur. Le pic observé ne fixe aucune borne matérielle. Pendant une mise à jour, deux versions du cache peuvent coexister. La recette invité contrôle séparément l’absence de ligne persistante.

## Contre-audit indépendant

Une seconde instance de Codex a travaillé en lecture seule, avec ses propres sondes. La première passe a vérifié **6 480 parties** dont 810 carrés logiques avec solution unique et 810 grilles de mots mêlés avec une occurrence par mot. Elle a recalculé les énigmes et calculs, testé les huit reprises après pause à 320 px en invité et les conflits de deux connexions IndexedDB simulées. La deuxième passe a repris 6 480 parties après correction, dont 32 grilles de 10 × 10, et examiné les 2 610 mots de 810 mots croisés. Ces campagnes se recouvrent. Elles ne sont pas ajoutées au nombre de tests de la suite.

| Constat et origine | Correction et revérification |
| --- | --- |
| Contre-audit, colonne CSS manquante pour un mot de huit lettres au palier difficile. La grille pouvait atteindre 25 798 px de haut. | Dix colonnes définies. Contrôle indépendant à 320 px, grille carrée de 264 px et cases de 25,5 px. Test déterministe du rendu écran et impression, avec flèches et limites de ligne. |
| Contre-audit, formulation de la logique ambiguë et vocabulaire avancé dès la 5e. | Règle d’unicité explicite, retrait de « vecteur », filtre par classe pour « ion », « atome », « médiane » et « inverse ». Contrôle des listes de 14, 17 et 18 mots au collège. |
| Tests unitaires, un mot court pouvait être entièrement prérempli par les intersections. | Retrait d’une indication redondante. Chaque mot des 810 grilles du contre-audit conserve au moins une case à compléter. |
| Axe, la lettre visible du coloriage manquait dans le nom accessible. Le premier ajustement du libellé n’a pas suffi. | Le nom reprend le contenu du bouton et un complément pour la couleur et les coordonnées. Nouvelle analyse axe et contrôle indépendant du nombre, de la lettre, de la couleur et de la position. |
| Recette globale, une seconde ancre cachée vers M’entraîner rendait ambigu un sélecteur historique. Le test de grille maximale dépendait aussi du hasard capturé avant son initialisation. | Le retour est créé uniquement dans l’atelier. Le test initialise le hasard avant le client. Ancien scénario inchangé. Après deux sorties, le contrôle indépendant retrouve une seule ancre, la lettre « P » du jeu et « 42 » de la séance en invité. |
| Revue des captures, symbole diagonal des mots mêlés absent de la police locale. | Direction formulée en toutes lettres, assertion de régression à 320 px, contrôle écran et PDF. |
| Impression des grandes grilles | Taille papier des mots croisés ajustée. Huit PDF A4 relus visuellement par le contre-audit, une partie par jeu. Contrôle complémentaire d’une grille de 14 lignes et 7 colonnes de 5e difficile, graine 497. Jeu sur la première page et solution complète sur la seconde. |

La première exécution globale a été interrompue pour corriger les deux échecs de navigation et de déterminisme. Les quatre scénarios ciblés ont été rejoués avant la reprise intégrale. Après une première recette complète réussie, la revue des captures a conduit au remplacement du symbole diagonal. Le contre-audit confirme la lisibilité à 320 px et sur les deux pages A4. Le contre-audit a utilisé Chromium sur un port de contrôle en mode invité. Les essais avec profils, coupure du réseau et rechargement relèvent de la suite principale sur le port 4174. Les sondes et la lecture automatisée ne valent ni certification d’accessibilité, ni validation par un enseignant.

## Recette technique et bilan du lot 5

| Mission et référence | Fonctionnalités vérifiées | Tests ajoutés ou cumulés |
| --- | --- | ---: |
| [5A](LOT_5A.md) · abe20a8 | Préparation, apprentissage avec explication immédiate, entraînement avec correction finale, évaluation sans aide ni révélation avant bilan, note sur 20 et archivage. | 86 cumulés |
| [5A bis](LOT_5A_BIS.md) · ce01785 | Saisie non validée, reprise dans les trois modes, arrière-plan, fermeture, redémarrage hors ligne, conflits et quotas. | +18 → 104 |
| [5B](LOT_5B.md) · 748c48b | Sept activités supplémentaires, supports visuels, glissement et alternative au clavier, trois indices progressifs, étapes et compatibilité des anciennes séances. | +17 → 121 |
| 5C | Huit jeux, isolation, corrigés, impressions, sauvegardes et retour à la séance. | +26 → 147 |

Les arbitrages 5B approuvés sont préservés. Les étapes intermédiaires restent exploitables avec le corrigé. Seule la réponse finale est notée. Une association entièrement correcte vaut un point. Aucun retrait supplémentaire pour une étape erronée. Le décompte des banques a été refait, avec 42 identifiants interactifs, 173 rattachements, 519 banques et 39 282 entrées. Les fiches conservent 35 notions, 131 rattachements et 34 130 entrées. Ces totaux comprennent les recouvrements entre classes et difficultés.

### Résultats et étendue des contrôles

- **[Liste nominative des tests](lot-5c/recette.md).** 76 tests Vitest dans neuf fichiers et 71 tests Chromium dans onze fichiers. Les 121 tests de référence sont inchangés. La suite comprend 12 nouveaux tests [unitaires](../v2/tests/unit/games.test.js) et 14 nouveaux tests [navigateur](../v2/tests/browser/games.spec.js).
- **Tirages.** 8 jeux × 9 classes × 3 paliers × 32 cas, soit 6 912 parties de contrôle, dont deux sources aléatoires constantes par combinaison. Énumération des huit directions de recherche, contrôle des intersections, solveur indépendant des carrés latins, substitution et recalcul des expressions, unicité des paires et des réponses aux énigmes, contrôle des choix et des corrigés. Il s’agit de cas exécutés, sans revendication de 6 912 contenus uniques.
- **Stockage.** Écritures concurrentes et périmées, version inconnue, brouillon de mémoire incohérent, validation simultanée, relais après clôture, quota simulé et suppression de profil. Le parcours navigateur reprend chaque jeu interrompu après rechargement hors connexion. Autres essais avec fermeture d’onglet, changement de profil, abandon, invité, saisies rapides suivies d’un rechargement immédiat et conservation séparée d’une évaluation suspendue.
- **Rendu.** Les huit jeux passent par une largeur de 320 px et sont répartis entre des fenêtres de 320 à 1 440 px. Vérifications clavier, souris, toucher simulé, scans axe de la sélection et des huit jeux, contrôle des erreurs JavaScript et des requêtes. Les quatre comparaisons de l’accueil aux références du lot 2 sont conservées. Le HTML de l’accueil est identique à 5B. Un passage complémentaire en invité sur le build local avec Chromium à 320 × 700, graine initiale 1748, a ouvert les 216 combinaisons de jeu, classe et palier et leurs solutions. Aucun débordement horizontal détecté ni erreur JavaScript sur ces tirages. Les pages imprimées des huit jeux sont contrôlées au format A4. Un relevé Poppler des exemples fournis retrouve chaque corrigé sur la seconde page, sans URL.
- **Papier.** Les cinq scénarios des fiches couvrent notamment le PDF local hors ligne, la personnalisation, les 100 questions, le noir et blanc, les conflits et la séparation du corrigé. Les deux scripts indépendants du lot 4 ont également vérifié 30 392 réponses de 29 notions mathématiques et les 29 couples question-réponse des trois PDF de référence CE2, CM2 et 4e.
- **PWA et compilation.** Construction de production et vérification des empreintes des 38 ressources. Les tests couvrent installation, CSP, chargement hors ligne, refus d’une origine imprévue, mise à jour corrompue, attente entre onglets et préservation des caches tiers. Aucun changement du manifeste de dépendances ou du verrou npm. L’audit npm signale zéro vulnérabilité connue au moment du contrôle.

### Reproduction

Depuis `v2/`, Node 24, Chromium compatible installé et dépendances du verrou npm. Omettre `CHROMIUM_PATH` avec le Chromium de Playwright. Le port 4174 doit être disponible. Les deux contrôles Python utilisent notamment Poppler pour les PDF.

```sh
npm ci --no-audit
npm audit --audit-level=moderate
CHROMIUM_PATH=/usr/bin/chromium npm run check
python3 scripts/check-maths.py
python3 scripts/check-examples.py
node scripts/measure-games.mjs
```

Pour comparer à 5B, ajouter à la dernière commande le chemin du dossier `dist` construit à `748c48b`, puis le chemin du dossier `v2` des sources de ce même commit. Sans ces arguments, le script mesure uniquement le build courant et crée le témoin scolaire avec les sources courantes. Les captures et impressions sont régénérées dans `v2/test-results/5c`. Les parties aléatoires peuvent varier. Les cas de taille maximale sont reproduits par graine.

### Arbitrages à confirmer et réserves

1. **Conservation.** Une partie en cours par profil, indépendante de la séance. La dernière solution reste disponible jusqu’à la partie suivante. Le jeu ne crée aucun historique permanent de scores. Un essai incorrect donne un conseil et reste modifiable. Voir la solution ou abandonner demande confirmation.
2. **Encouragements A06.** Étoile et retour bienveillant de fin de partie, sans classement, série quotidienne, obligation ou crédit de points. Le contrat de résultat prépare les interfaces demandées. Toute attribution persistante relève du lot 9.
3. **Pédagogie.** Relecture enseignante encore requise pour les formulations, le niveau des mots, les réponses alternatives, la difficulté des calculs inverses, les faits du quiz et les paliers par classe. Les réserves des lots précédents sur les annexes P2 et les affectations annuelles demeurent. Les grilles logiques ont une solution unique. Les mots croisés ont une grille cohérente avec les définitions retenues, sans preuve que tout synonyme français est exclu.
4. **Matériel et accessibilité.** Les parcours de navigateur et le tactile sont simulés. Les lecteurs d’écran réels, les petits téléphones physiques, les claviers logiciels, les autres navigateurs, les imprimantes et l’impression sans couleur restent à contrôler. À 320 px, les plus petites cases de mots mêlés méritent une vérification particulière avec des enfants.
5. **Limites locales.** Le navigateur peut évincer le cache ou les données. Un arrêt brutal avant la confirmation de la transaction, une saturation, la navigation privée et l’effacement du stockage peuvent empêcher une reprise. La protection locale n’est pas un chiffrement. L’avertissement Vite de taille du module PDF différé préexistant persiste.

### Protocole sur appareils physiques

Protocole proposé, **non exécuté**. Utiliser exclusivement des profils fictifs et une installation de test autorisée. Consigner pour chaque essai le modèle, la version du système et du navigateur, le SHA, le mode installé ou onglet, le réseau, la taille de fenêtre, l’action, le résultat attendu, le résultat observé et toute anomalie.

1. Sur téléphone Android avec Chrome, iPhone avec Safari, tablette et ordinateur avec clavier, ouvrir en ligne, attendre la fin de l’installation du cache et relancer en mode avion. Contrôler les quatre onglets, les six cartes, l’avatar et l’absence de défilement horizontal, en portrait, paysage et avec texte agrandi.
2. Créer deux profils fictifs A et B. Avec A, interrompre une évaluation après saisie sans validation. Ouvrir une partie depuis M’entraîner. Essayer chacun des huit jeux, y compris une première lettre seule, deux cartes différentes, une case recoloriée et une réponse négative incomplète. Passer en arrière-plan, verrouiller, revenir, puis fermer et redémarrer hors ligne après confirmation de sauvegarde.
3. Vérifier le tirage, les cases et la réponse scolaire au retour. Passer à B puis revenir à A. Vérifier la séparation des parties et des bilans. Essayer une sortie en invité, un rechargement et une reprise à deux onglets. Aucune écriture périmée ne doit effacer la plus récente. Comparer séparément un arrêt forcé avant confirmation, sans garantie de conservation.
4. Jouer avec VoiceOver, TalkBack et un lecteur d’écran de bureau. Contrôler l’ordre de tabulation, les flèches, les noms des cases et palettes, l’annonce des conseils, la touche Échap, le zoom et la réduction des animations. Vérifier qu’une couleur seule n’est jamais indispensable.
5. Vérifier les trois modes scolaires, les indices interdits en évaluation, une association, le problème à étapes et les notes. Comparer avant et après jeu. Imprimer une grille longue, un coloriage et une fiche du lot 4 en couleur puis en noir et blanc. Contrôler la lisibilité, les marges et la séparation des solutions. Joindre les preuves anonymisées et soumettre les écarts au chef de projet.
