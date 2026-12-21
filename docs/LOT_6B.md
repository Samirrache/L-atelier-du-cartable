# Mission 6B — Moteur d’apprentissage adaptatif

[PR nº5 en brouillon](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) · [Recette détaillée](lot-6b/recette.md) · [Captures](lot-6b/) · [Socle 6A](LOT_6A.md)

Dans **M’entraîner**, choisir la classe, la matière et le mode, puis ouvrir **Des idées pour ma séance**. Chaque idée explique son intérêt. « Choisir cette idée » sélectionne une notion et un palier. L’enfant peut modifier son choix ou fermer le volet sans accepter. Seul le bouton habituel démarre la séance. Dans **Parents → Suivi de la progression**, le parent peut retirer ou rétablir cette possibilité pour le profil actif. Aucun classement ni parcours imposé.

La [CI de référence](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/50740454759) a réussi sur `26f8ae35b1a4372cba2fe20ee3167ee958a63ba1`. La branche de travail reste `feat/v2-lot-5a-moteur-interactif` vers `feat/v2-socle-technique`. La description de la PR donne le SHA livré et sa CI. Aucun changement de la V1, de l’accueil contractuel, des cahiers, des banques, des dépendances ou du workflow. Main contrôlée à `41cc581d6a8030291be467c74ab842d01c9a6ce7`. Aucune fusion, aucun déploiement. Budget engagé de 0 €.

## Matrice de conformité

Les [22 décisions historiques](CAHIER_DES_CHARGES_V2.md), les [25 décisions complémentaires](ADDENDUM_AMELIORATIONS_V2.md) et [l’addendum du lot 4](ADDENDUM_LOT_4.md) ont été relus avant modification.

| Exigences | Mise en œuvre | Preuve et limite |
| --- | --- | --- |
| Décisions 1 à 4, §6 | Suggestions dans les préparations Apprentissage et Entraînement. Évaluation, jeux et papier indépendants. Choix libre de la quantité, des notions et de la difficulté | Tests de changement de mode, de saisie, des corrigés différés et du barème. Aucun changement de niveau en séance |
| 5, 6, A13 à A16 | Exploitation du cahier validé. Efforts avec aide reconnus, seules les réponses autonomes alimentent les repères. Indices et étapes conservés. Une seule note pour la réponse finale | Tests des aides, de l’évolution et des paliers. Les estimations restent masquées par défaut dans Progression. Aucune cause de difficulté supposée |
| 7, 8, 9, 15 et §8 | Contrats locaux réutilisables pour les futurs modules | Aucun développement des révisions, carnet d’erreurs, leçons, audio, récompenses ou devoirs |
| 10, 14, 16 et §5 | Exploration libre du CP à la 3e. Préférence isolée par enfant sous protection parentale existante. Invité en sélection manuelle | Tests de PIN, révision concurrente, changement de profil, suppression et nouveau départ |
| 11, 12, 17, A06 | Moteur existant, tirage anti-répétition, brouillons et réponses conservés. Jeux hors résultats scolaires | Six séries hors connexion, redémarrage et évaluation interrompue. Quatre banques courtes à enrichir |
| 13, 20, 21 et §9 | Contrôles natifs, libellés explicites, clavier, focus, petits écrans, PWA et CSP inchangées | Chromium, axe, 320 px, quatre références de l’accueil, cache vérifié. Matériel réel en réserve |
| 18, 19, 22, addendum 4 | Aucune adaptation du papier ni verrouillage de chapitre. Sources et identité conservées | Contrôles des trois PDF et des sources, fonctionnement local |
| A01, A02, A17 | Seule la classe demandée intervient. Aucun calendrier scolaire ou avancement d’enseignant déduit d’une date | Les périodes, l’atelier du jour et le parcours de rentrée restent à planifier. Aucune mission 6C lancée |

## Algorithme reproductible

Le [moteur](../v2/src/engine/adaptive.js) reçoit la projection des archives du profil, la classe, la matière ou « Plusieurs matières », le mode de destination et la date de consultation en millisecondes. À entrées et catalogue identiques, les idées sont identiques. Les tirages des exercices eux-mêmes restent ceux du lot 5, avec hasard injectable et priorité aux signatures inédites, puis équilibre des répétitions. La décision d’accepter une idée ne compte jamais comme une réponse.

1. **Autoriser la lecture.** Le volet est fermé par défaut. Il ne lit les archives que sur demande. Dans la même transaction IndexedDB, contrôler le profil actif, sa révision et l’autorisation parentale, puis exclure une séance en cours, même en pause. La consultation ordinaire de Progression reste disponible. Une lecture en échec laisse le formulaire manuel utilisable.
2. **Retenir les données fiables.** Le [contrat 6A](../v2/src/engine/progress.js) contrôle les archives terminées, la cohérence du score et du corrigé figé. Les lignes incompatibles restent intactes. Les archives sans date restent identifiables dans le cahier, sans date de substitution et sans influence sur les idées. Une même séance ne compte qu’une fois. Si plusieurs identifiants portent la même séquence de clôture, les exclure tous du calcul adaptatif et signaler le problème. Aucun arbitrage fondé sur l’horloge. Le marqueur de nouveau départ exclut les résultats antérieurs, sans supprimer les corrigés ni réinitialiser la mémoire anti-répétition.
3. **Délimiter l’observation.** Ne retenir que les activités disponibles de la classe et de la matière demandées. Les trois modes scolaires terminés contribuent sans pondération. Pour chaque notion, prendre le dernier palier pratiqué. Si l’enfant a fait un aller-retour, considérer seulement les séances postérieures à la dernière pratique d’un autre palier pour cette notion. Le cahier 6A conserve quant à lui la vue historique complète. Aucune extrapolation d’un exercice à toute une compétence.
4. **Lire les repères communs.** L’algorithme 6A examine les exercices du plus récent au plus ancien par ordre de clôture et de position. Les exercices avec indice ou étape intermédiaire non vide restent dans les totaux. Ils ne fournissent aucun indice de réussite autonome. Les signatures en double ne remplissent pas la fenêtre. Une seconde fenêtre complète strictement antérieure, sans partager une séance, permet d’exprimer une évolution. Les aides d’accessibilité, la vitesse et la durée sont ignorées.
5. **Préparer un palier et une explication.** Appliquer les règles du tableau suivant. Le palier proposé est relatif au dernier palier pratiqué pour cette notion, jamais à la classe de l’enfant. Aucun réglage de profil ne change. Le signal de retour porte sur l’occasion de revoir une activité et ne retire aucun acquis.
6. **Diversifier puis rendre le choix.** Proposer d’abord la notion prioritaire, puis si possible un autre retour et une découverte. Le nouveau profil dispose de deux points de départ si le catalogue le permet. L’utilisateur peut explorer un autre périmètre. Chaque modification de classe, matière ou mode recalcule un volet ouvert. Le choix d’une carte remplace la sélection de notions par celle de la carte et conserve le mode et la quantité. L’évaluation et l’entraînement repartent des valeurs initiales lorsqu’on passe de l’un à l’autre. La reprise utilise toujours la séance figée.

### Règles, seuils et priorités

Les seuils 6A sont acceptés par le chef de projet, sous réserve de validation enseignante. **Les règles propres à 6B ci-dessous sont proposées à validation.** Il n’y a ni moyenne pondérée ni coefficient de temps, de mode ou de difficulté.

| Situation | Décision | Origine |
| --- | --- | --- |
| 5 signatures sans aide enregistrée, au moins 2 séances datées et au plus 4 exercices par séance | Fenêtre suffisante à classe, matière, compétence, notion et palier constants | 6A |
| 4 ou 5 réussites réparties sur plusieurs séances | Acquis probable | 6A |
| 0 à 2 réussites et erreurs dans au moins deux séances | À travailler ensemble | 6A |
| Autre résultat suffisant, dont 3 réussites | En cours d’acquisition | 6A |
| Données insuffisantes | Aucune conclusion. Conservation du dernier palier pour une activité connue | 6A et traduction 6B |
| Tous les exercices de la notion dans sa dernière séance ont été accompagnés | Garde prioritaire sur les hausses et baisses. Rester au même palier et reconnaître les réussites aidées | 6B |
| Obstacles répétés selon la fenêtre 6A | Essayer un cran plus bas pour cette séance, ou reprendre ensemble au premier palier | 6B |
| Acquis probable selon cette fenêtre | Essayer un cran plus haut, ou entretenir au troisième palier | 6B |
| Situation intermédiaire | Même palier. Si le nombre de réussites augmente entre les deux fenêtres complètes, valoriser ce progrès | 6B |
| Une activité déjà pratiquée à proposer en premier | Ordre de priorité de 0 à 4. Soutien, dernière séance accompagnée, pratique intermédiaire, défi ou entretien, puis observations insuffisantes. À égalité, dernière pratique la plus ancienne puis ordre du catalogue | 6B |
| 3 autres séances dans le périmètre ou au moins 21 × 24 heures écoulées | Marquer l’idée de retour. Proposer aussi la plus ancienne autre notion éligible, sans doublon. Un recul d’horloge ne crée aucun retard | 6B |
| Notion sans pratique datée dans le suivi courant | Départ facile et modifiable. Privilégier une compétence non représentée, puis une matière différente si possible, puis l’ordre du catalogue | 6B |
| Nombre de propositions | Jusqu’à 3 idées distinctes. Pas de remplissage artificiel, de quota quotidien ni de pénalité | 6B |

Le résultat de `recommend` contient `picks` et `skipped`. Chaque idée expose classe, matière, compétence, notion, libellé, palier, catégorie, motif et indicateur de retour. Pour une notion déjà travaillée, `evidence` indique le palier d’origine, le nombre de signatures autonomes retenues, de séances et de réussites dans la fenêtre, l’écart éventuel avec la précédente, les exercices accompagnés lors de la dernière séance et le nombre de séances intercalées. Aucune réponse, signature brute, date ou identité d’enfant dans cette sortie. Le [rendu](../v2/src/app/suggestions.js) traduit les motifs pour l’enfant sans afficher de diagnostic. Les modules futurs pourront utiliser cette sortie et les projections existantes sans recalculer les notes.

### Parcours vérifiés avec données fictives

| Scénario | Résultat observé |
| --- | --- |
| Profil neuf | Deux idées faciles en maths CP. Catalogue disponible testé dans les neuf classes et les trois matières, ainsi qu’en sélection multiple |
| Progrès | 1 réussite sur 5 puis 3 sur 5 sur deux fenêtres séparées. Encouragement au même palier. Avec 2/2 puis 3/3 au palier intermédiaire, proposition du palier difficile |
| Obstacles répétés | 0/2 puis 1/3 au palier difficile. Essai intermédiaire. Deux nouvelles séances réussies permettent de remonter |
| Résultats irréguliers | Deux fenêtres à 3/5, maintien. Une seule séance même parfaite ou une seule erreur ne suffisent pas pour changer le palier |
| Aide régulière | Réussites avec indices ou étapes reconnues, aucun acquis autonome déduit de ces réponses |
| Retour après 60 jours | Même palier proposé que la veille, avec un rappel de retour. Seuil testé juste avant et à 21 jours |
| Difficulté choisie librement | Un choix manuel difficile après suggestion intermédiaire survit au rechargement. Un retour au palier précédent exige de nouvelles observations |
| Diversité insuffisante | Six séances parfaites sur chacune des quatre petites banques du CP. Quatre signatures distinctes, aucun changement de palier |
| Deux enfants | Défi en additions pour Lune, accompagnement en soustractions pour Plume. Aucune carte personnelle en invité |
| Nouveau départ | Les six séances précédentes restent consultables. Les suggestions repartent sans s’appuyer sur ces résultats |
| Évaluation suspendue | Ni idée, ni indice, ni corrigé anticipé. Palier intermédiaire et saisie conservés. Une réponse sur deux réussie, note finale de 10/20 |
| Hors connexion | Six séances de trois additions, rechargements successifs, suggestion ignorée et corrigés retrouvés. Simulation accélérée, aucun essai sur plusieurs semaines réelles |

## Couverture et limites documentaires

Les 14 regroupements descriptifs du [référentiel de compétences](../v2/src/content/skills.js) restent ceux de 6A. Contrôle de structure des 173 rattachements disponibles, 42 notions, 519 banques tous paliers confondus. Chacun possède une matière, un chapitre, un document, des pages, une référence et une mention de relecture. Les effectifs ci-dessous sont des rattachements classe-activité, pas des effectifs d’enfants.

| Groupe | Nombre | Groupe | Nombre |
| --- | ---: | --- | ---: |
| Calcul entier | 25 | Mesures et conversions | 16 |
| Représentation des nombres | 22 | Géométrie | 9 |
| Associations de calculs | 9 | Expressions littérales | 4 |
| Fractions et décimaux | 20 | Lecture et classement des mots | 6 |
| Priorités et signes | 11 | Accords et conjugaison | 16 |
| Problèmes de quantités | 7 | Repères temporels et spatiaux | 9 |
| Proportionnalité | 10 | Monde vivant et physique | 9 |

La présence des références ne vaut pas conformité annuelle vérifiée. Les réserves documentaires des lots 4 et 5B demeurent, notamment les rattachements à un cycle, la culture générale et les pièces P2 manquantes. Le moteur utilise les groupes pour diversifier l’offre. Il ne certifie aucune compétence de programme.

## Recette et contre-audit indépendant

[Résultats nominatifs des contrôles](lot-6b/recette.md) · [Tests du moteur](../v2/tests/unit/adaptive.test.js) · [Parcours Chromium](../v2/tests/browser/adaptive.spec.js)

- Les 172 tests historiques restent inchangés. Les 14 nouveaux tests Vitest incluent un oracle indépendant couvrant les 32 distributions binaires, quatre découpages en deux séances et trois paliers, soit 384 cas, ainsi que 2 000 séances et 20 000 réponses avec relecture en ordre inverse et doublons.
- Huit parcours Playwright supplémentaires sur le build de production. Réseau coupé après installation et création du premier profil. Contrôle de l’origine des requêtes, erreurs JavaScript, clavier, tactile simulé, largeur à partir de 320 px et audit axe sur les vues de préparation et Parents. Comparaisons de l’accueil à 360 × 800, 390 × 844, 768 × 1 024 et 1 440 × 900 avec les tolérances historiques.
- Lors d’une première passe intégrée, le test des six séances a envoyé Entrée pendant la relecture IndexedDB avant affichage du contrôle. Le test attend maintenant sa visibilité. Cinq répétitions consécutives du scénario ont réussi sans rallonger le délai. Les répétitions ne sont pas comptées dans le total.
- Contrôles additionnels hors total. 30 392 réponses recalculées sur 29 notions mathématiques. Vérification des trois exemples papier du lot 4, 29 couples énoncé-réponse et huit pages A4. Reprise par IndexedDB simulée de 27 archives du lot 5C, des corrigés, d’un indice et d’une saisie. Aucun ajout de date aux archives.
- Compilation Vite et Service Worker réussie. Les 38 empreintes du précache correspondent aux fichiers, sans documentation ni PDF de recette. Audit npm sans vulnérabilité connue au moment du contrôle. L’avertissement Vite sur le gros module PDF chargé à la demande subsiste.

### Revue indépendante

Une autre instance de Codex a effectué deux passes en lecture seule avec ses propres sondes. Elle a travaillé sur les sources, Chromium en développement à 320 px et IndexedDB simulée pour les conflits. La suite principale a contrôlé le build de production. Il s’agit d’une revue technique automatisée, sans validation enseignante.

| Anomalie reproduite | Correction et revérification |
| --- | --- |
| Deux archives de paliers différents partageant la même séquence pouvaient interrompre le calcul de toutes les idées | Exclusion de toutes les entrées ambiguës et signalement. Collisions de deux, trois et quatre archives revérifiées dans les deux ordres, avec les mêmes suggestions pour les données valides |
| Le formulaire partagé pouvait conserver le palier et la notion suggérés au passage en évaluation | Valeurs initiales rétablies entre les deux écrans de préparation. Parcours direct, passage par Progression et trajet inverse revérifiés. Les reprises en cours restent figées |

La seconde passe a rejoué 3 114 scénarios sur les 519 banques, avec 2 076 séances fictives. Les 343 hausses et 344 baisses étaient limitées à un palier. Les 519 dernières séances entièrement accompagnées ont gardé leur palier. Aucune idée en évaluation. Les deux seuils de retour, les choix manuels, les refus de lecture et les conflits de préférences ont été revérifiés. Aucune autre anomalie importante reproduite lors de cette passe.

### Captures de l’application

Captures pleine page de Chromium, avec profils fictifs. Les dimensions indiquées sont celles de la fenêtre de test.

| Fenêtre | Écrans |
| --- | --- |
| 320 × 720 | [Premier choix](lot-6b/debut.png) · [Défi](lot-6b/defi.png) · [Réussite avec aide](lot-6b/aide.png) · [Parents](lot-6b/parents.png) |
| 768 × 1 024 | [Consolidation, retour et découverte](lot-6b/tablette.png) |
| 1 440 × 900 | [Choix sur ordinateur](lot-6b/ordinateur.png) |

## Performances, stockage et confidentialité

| Taille en octets | 6A | 6B | Variation |
| --- | ---: | ---: | ---: |
| Production, Service Worker compris | 1 636 897 | 1 646 171 | +9 274 (+0,57 %) |
| Somme gzip niveau 9 | 775 044 | 778 034 | +2 990 (+0,39 %) |
| Précache, hors Service Worker | 1 614 675 | 1 623 092 | +8 417 (+0,52 %) |

Le [script de mesure](../v2/scripts/measure-adaptive.mjs) crée 1 000 archives fictives de cinq réponses avec les sources de 6A, dont les neuf classes et les trois modes. Les 2 247 755 octets logiques de données sont conservés à l’identique. Avec IndexedDB simulée, médianes sur sept passages locaux de 331,29 ms pour la lecture et la projection et 4,61 ms pour la recommandation. Les données testent aussi l’alternance de difficulté. Le chronométrage navigateur du jeu de données distinct à 1 000 séances est donné dans la [recette](lot-6b/recette.md). Le coût de lecture augmente avec l’historique. Ces résultats ne garantissent aucun temps d’ouverture sur appareil physique.

Aucune ligne de suggestion, aucun journal de clics. Seul le refus parental ajoute le champ facultatif `suggestions: false` au profil, soit 20 octets JSON UTF-8 dans l’exemple avec révision à un chiffre. La réactivation retire ce champ. Les mutations vérifient le PIN local existant via l’état déverrouillé, le profil actif et la révision sous transaction. Le canal inter-onglets signale les changements sans nom, identifiant ou réponse. Les cartes disparaissent à la fermeture, au changement de profil ou au démarrage d’une séance. Aucune migration ni duplication d’archive. Un futur import devra préserver cette préférence et les séquences uniques, valider les champs, l’intégrité et le marqueur de redémarrage. Le parcours de sauvegarde et restauration par fichier reste au lot 11.

## Reproduction

Depuis la racine de la branche de travail, avec Node 24, Chromium installé et Poppler. Le build de référence doit être compilé avec les mêmes versions. Les extractions restent hors du dépôt.

```sh
ref=$(mktemp -d)
git archive 26f8ae3 v2 | tar -xC "$ref"
(cd "$ref/v2" && npm ci --no-audit && npm run build)
mkdir "$ref/5c"
git archive ced2959 v2/src v2/package.json | tar -xC "$ref/5c"
cd v2
npm ci --no-audit
npm audit --audit-level=moderate
CHROMIUM_PATH=/usr/bin/chromium npm run check
node scripts/measure-games.mjs "$ref/v2/dist" "$ref/v2"
node scripts/measure-adaptive.mjs "$ref/v2"
node scripts/measure-progress.mjs "$ref/5c/v2"
python3 scripts/check-maths.py
python3 scripts/check-examples.py
```

Le port local 4174 doit être libre. Avec le navigateur de Playwright, omettre CHROMIUM_PATH. Les captures sont générées sous `v2/test-results/6b/`. Les fichiers de preuve sous `docs/` restent hors application.

## Arbitrages et réserves

1. Valider les suggestions uniquement sur demande, autorisées initialement pour les profils, la présélection modifiable d’une notion, le départ facile, l’ordre de priorité, le retour après trois séances ou 21 jours, les règles d’aide et de changement de palier. La personnalisation ne s’applique pas aux invités. Les estimations du cahier restent un choix séparé.
2. Le retour après absence dépend de l’horloge locale, sans sanction. L’ordre des séances dépend de leur révision. Les dates manquantes ne sont jamais reconstituées. Le repère de retour n’est pas un calendrier de vacances.
3. Avant la recette finale, enrichir les compléments faciles et les trois banques de l’horloge au CP. Les 4 signatures par banque ne suffisent pas au seuil de 5. Les 172 contrôles historiques, notamment ceux de ces limites, restent inchangés. Ne pas fabriquer de diversité par de simples reformulations.
4. Maintenir la validation enseignante des contenus et des choix adaptatifs, les pièces documentaires complémentaires, les essais sur appareils physiques, imprimantes et lecteurs d’écran. Reprendre le [protocole du lot 5](LOT_5C.md#protocole-sur-appareils-physiques), ajouter un profil avec historique long, la désactivation parentale, la navigation avec zoom et les reprises hors connexion. Aucun chiffrement des données locales. Quotas, éviction du navigateur, effacement des données, perte d’appareil et interruption avant validation de transaction restent possibles.
5. Arrêt après 6B en attente du chef de projet. Aucune validation de 6C présumée.
