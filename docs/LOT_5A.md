# Mission 5A — Exercices interactifs et évaluations

> Ce rapport décrit la livraison initiale au commit `abe20a8`. La [mission 5A bis](LOT_5A_BIS.md) remplace la règle de conservation des seules réponses validées par des brouillons locaux par profil. Les chiffres et captures ci-dessous restent ceux de la recette initiale.

Branche `feat/v2-lot-5a-moteur-interactif` issue du commit `4535d99f8efeaa0b5e4f4c05b259a2cb184495bd` de `feat/v2-socle-technique`. Le moteur du commit `247705d` est désormais raccordé à la PWA.

## Parcours livrés

- **M’entraîner** ouvre le choix entre apprentissage et entraînement. En apprentissage, une réponse validée donne accès à son explication immédiate. En entraînement, les corrections sont réservées au bilan.
- **M’évaluer** ouvre la préparation d’une évaluation. Le parcours n’affiche ni indice, ni correction, ni score avant la dernière validation. Le bilan affiche la note sur 20, le barème et les corrigés.
- La classe du profil est présélectionnée. Choisir une autre classe ne change pas le profil. Le formulaire propose les trois matières du catalogue, une sélection mixte et les seules notions disponibles. La difficulté et le nombre de questions sont réglables. Les formats proposés sont la réponse libre, deux champs pour la division euclidienne ou un choix unique selon la question.
- **Faire une pause** ou quitter la rubrique laisse la séance en attente. Les deux cartes proposent de la reprendre. Le mode, la classe, la question et les choix sont ceux de la séance enregistrée. Seules les réponses validées sont conservées. L’abandon nécessite une confirmation et ne donne aucune note.
- **Revoir mon dernier résultat** retrouve le dernier bilan terminé depuis la rubrique correspondante tant qu’une autre séance n’a pas commencé. Les corrections détaillent le texte soumis, la réponse de référence et l’explication. Les anciennes archives restent en base. La consultation de l’historique complet est hors périmètre.
- Le mode invité limite la reprise à l’onglet et au passage en cours. Après fermeture, rechargement ou changement de profil, les données invitées disparaissent.

Les deux destinations utilisent les liens préexistants de l’accueil. Son HTML et ses références graphiques sont inchangés. Aucune intervention sur les cahiers des charges, les générateurs papier, la V1 ou la configuration de déploiement. Aucun démarrage des missions 5B et 5C. Aucun jeu, indice, guidage, suivi de maîtrise, audio ni difficulté adaptative ajouté.

## Fichiers et responsabilités

| Fichiers sous `v2/` | Responsabilité |
| --- | --- |
| `index.html`, `src/style.css` | Formulaire, confirmation et styles limités à la nouvelle rubrique |
| `src/app/interactive.js` | Préparation, questions, corrections, pause, bilan et récupération des conflits |
| `src/app/navigation.js`, `src/app/parents.js` | Routage par les cartes existantes, synchronisation du profil et cycle de vie invité |
| `src/engine/session.js`, `src/engine/answers.js`, `src/content/choices.js` | Transitions, comparaison des réponses, choix proposés |
| `src/storage/database.js`, `src/storage/sessions.js` | Transactions, sélection active, archivage, reprise et mémoire temporaire |
| `tests/unit/interactive.test.js`, `tests/unit/session-storage.test.js` | Correction, modes, reprise, concurrence et échecs de stockage |
| `tests/browser/interactive.spec.js`, `tests/browser/session-ui.spec.js`, `tests/browser/navigation.spec.js` | IndexedDB natif, parcours hors ligne et vérification des nouvelles destinations à la place des deux écrans d’attente |

## Contrat du moteur

Le module `v2/src/storage/sessions.js` fournit le point d’entrée. Exemple avec une séance invitée et des données fictives depuis `v2/` sous Node 24.

```js
import { guestSessions } from './src/storage/sessions.js'

const client = guestSessions(() => 0) // tirage fixe pour cette démonstration
let view = await client.start({
  mode: 'assessment', grade: 'CP', notions: ['addition'], level: 0, count: 2
})
view = await client.answer(view, '3')
view = await client.answer(view, '8')
// view.status === 'completed', view.score.outOf20 === 20
```

Pour un profil, utiliser `profileSessions(db, profileId)` avec la connexion de `openStorage()`. Appeler `resume()` pour retrouver l’étape validée ou obtenir `null` en l’absence de séance. Transmettre la dernière vue aux actions. Son identifiant et sa révision empêchent de rejouer une réponse. Les textes saisis et les signes de comparaison sont affichés sous forme de texte, sans interprétation HTML.

| Mode | Après une réponse | À la dernière réponse |
| --- | --- | --- |
| `learning` | Explication immédiate dans `feedback`, puis `next(view)` | Bilan incluant l’explication de la dernière réponse |
| `practice` | Question suivante sans correction | Points et corrigé détaillé |
| `assessment` | Question suivante sans indice, correction ni résultat | Points, note sur 20 et corrigé détaillé |

La vue de question contient le texte, le type, la notion, la matière, la difficulté, les points et les éventuels choix. Les réponses, explications, données de calcul, signatures et questions futures restent dans l’état interne. Un utilisateur qui inspecte IndexedDB peut y accéder. L’évaluation est un exercice pédagogique local, sans sécurité d’examen.

### Arbitrages à valider

- Une seule séance en cours par profil, toutes classes confondues. Exploration du CP à la 3e indépendante de la classe du profil. Trois difficultés fixes, de 0 à 2, avec au moins une question par notion et le plafond de 100 du lot 4.
- Barème de chaque générateur repris intégralement. Un point par bonne réponse dans les banques actuelles, zéro sinon. En évaluation, note égale à 20 fois les points obtenus divisés par le maximum, arrondie au dixième le plus proche. Aucun seuil de réussite.
- Mémoire des questions commune aux trois modes interactifs, séparée des fiches. Seules les questions présentées sont décomptées. `fresh` et `repeated` portent sur la séance en cours. `abandon(view)` conserve cette mémoire, efface les réponses en cours et ne produit ni note ni archive.
- Les choix sont imposés pour les graphies, comparaisons et questions de culture générale. Les autres réponses sont des chaînes de 1 à 256 unités UTF-16 après contrôle de la saisie brute. Saisie vide, caractères de contrôle et choix non proposés sont refusés sans consommation de question. Une réponse libre non vide et recevable mais fausse vaut zéro.

### Correction et limites pédagogiques

`v2/src/engine/session.js` reprend les questions, corrigés, signatures, versions et points du lot 4. `v2/src/engine/answers.js` compare les saisies sans exécuter de code. Les décimaux sont comparés chiffre par chiffre, avec virgule ou point et espaces de milliers réguliers. Une valeur seule est acceptée dans l’unité attendue. Une unité fournie doit correspondre à celle demandée. Les décompositions respectent les rangs et contiennent au moins deux termes. Pour une division euclidienne, préférer « 12 ; 3 » ou « quotient 12, reste 3 » à l’écriture décimale ambiguë « 12,3 ». Le dénominateur et la forme scientifique sont respectés lorsqu’ils sont imposés.

En français, les accents significatifs sont conservés, les variantes Unicode canoniques, la casse et les apostrophes courantes sont normalisées. Les pronoms corrects sont admis en conjugaison. Le correcteur couvre les formes documentées et testées, sans interprétation générale de phrases ou d’expressions algébriques équivalentes. Les distracteurs locaux de `v2/src/content/choices.js` et la tolérance des formes libres nécessitent une relecture enseignante. Les réserves du lot 4 sur les programmes et la culture générale restent valables.

## Conservation locale

Le stockage existant dans `v2/src/storage/database.js` vérifie le profil actif et sa suppression éventuelle dans la transaction de lecture comme d’écriture. Aucune migration de schéma. La clé `interactive-v1` contient la séance, ses questions et choix figés, les réponses validées et la mémoire anti-répétition. Le texte non soumis n’est pas enregistré.

La dernière réponse et l’ajout d’une archive `session-<UUID>` sans mémoire anti-répétition sont atomiques pour chaque séance terminée. Une collision annule les deux écritures. Les archives ne sont pas recalculées au démarrage d’une nouvelle séance. La suppression du profil les purge. Leur volume croît avec l’usage. Une erreur de quota est remontée au client, la dernière étape enregistrée reste disponible. En cas de conflit, relire la séance du profil actif avant toute nouvelle action. Une version inconnue est refusée sans écrasement.

Une instance de `guestSessions()` ne conserve ses données qu’en mémoire. L’interface la remplace à la sortie du mode invité. Aucun compte, envoi externe, service distant ni nouvelle dépendance.

## Recette locale

Les 79 tests de la livraison du moteur ont été rejoués, avec mise à jour des assertions de navigation pour les deux rubriques devenues actives. Sept nouveaux scénarios Playwright portent le total à 86 tests.

| Contrôle exécuté | Résultat observé |
| --- | --- |
| `npm run check` depuis `v2/` | 47 tests Vitest, build Vite et 39 scénarios Playwright Chromium. Avertissement Vite sur le poids du module PDF existant |
| `npm audit --audit-level=moderate` | 0 vulnérabilité signalée |
| `python3 v2/scripts/check-maths.py` depuis la racine | 30 392 réponses recalculées à partir des énoncés de 29 notions |
| `python3 v2/scripts/check-examples.py` | 29 couples exercice-corrigé vérifiés dans les 3 PDF existants, 8 pages A4 au total |

Les tests Vitest parcourent les 393 banques disponibles du lot 4 (131 rattachements notion-classe × 3 difficultés). Ils vérifient les 34 130 entrées avec leur réponse de référence et une variante invalide. Ce total inclut les recouvrements entre classes. Un second contrôle simule 1 179 séances de 100 réponses de référence, soit 117 900 validations avec répétitions. Les trois modes produisent le même tirage à graine identique. Le contrôle compare les questions, le nombre de signatures distinctes, les choix proposés et les points. Ces tests de cohérence sont distincts du recalcul mathématique indépendant.

Les cas ciblés couvrent aussi les réponses fausses, les erreurs de format, la note arrondie, la reprise en cours de correction, le double clic, les changements de profil et de classe, la suppression depuis un autre onglet, le quota simulé, la collision d’archive, l’abandon, les versions inconnues et l’absence d’écriture invitée.

## Recette des écrans et contre-audit indépendant

Le scénario de concurrence du moteur sur page isolée est conservé. Les sept nouveaux scénarios testent l’application compilée dans Chromium avec le service worker de la V2, sur l’origine de recette locale prévue par le socle.

- Les trois modes sont parcourus après installation du cache et coupure du réseau, à 360 × 800 et 768 × 1024 en saisie tactile simulée, puis à 1440 × 900 avec souris. Chaque parcours contrôle le score d’une série comportant une bonne et une mauvaise réponse. Les sommes sont recalculées à partir des nombres lus dans l’énoncé. Les tests surveillent les erreurs JavaScript et les requêtes externes.
- La préparation, le choix de plusieurs notions et matières, les réponses au clavier, les corrigés et l’accessibilité automatisée avec axe sont contrôlés à 320 px. Les scénarios couvrent aussi la reprise après fermeture et réouverture d’un onglet hors ligne, la suppression d’un profil dans un autre onglet, les conflits de révision et l’absence d’historique invité.
- Les quatre références de l’accueil à 360 × 800, 390 × 844, 768 × 1024 et 1440 × 900 sont utilisées sans mise à jour ni modification de la tolérance du lot 2. Une comparaison du document HTML vérifie l’identité du bloc d’accueil avec celui du commit de base.
- Une première exécution du test de fermeture interrogeait les erreurs JavaScript d’une page déjà fermée. Le contrôle a été placé avant la fermeture, puis répété dans le nouvel onglet.

Une seconde instance de Codex a relu l’intégration et mené des essais Chromium indépendants avec des profils fictifs. Elle a reproduit deux anomalies de gravité moyenne et vérifié leur correction.

| Constat | Correction et contrôle |
| --- | --- |
| Une reprise par l’autre carte laissait l’URL sur le mode initial. La séance suivante pouvait partir dans la mauvaise rubrique. | Synchronisation de l’adresse et du titre sans ajouter d’entrée d’historique. Reprise vérifiée dans les deux sens. |
| Après un conflit d’écriture, la navigation au clavier sautait le bouton de récupération, puis le focus était perdu. | Focus sur « Relire la séance » puis sur le titre de l’étape retrouvée. Deux onglets ont confirmé la reprise à la deuxième question avec une seule réponse comptée. |

La pause précise désormais que les saisies non validées ne sont pas sauvegardées. La division utilise deux champs numériques. Les tests du correcteur couvrent aussi les espaces de milliers dans une décomposition, les exposants typographiques de 10 et la permutation des deux termes d’une somme factorisée. En apprentissage, le corrigé final présente d’abord la dernière explication, y compris sur les séries longues.

## Captures Chromium de la PWA

Captures pleine page, exclusivement avec des profils fictifs. La largeur correspond au format testé. La hauteur peut dépasser celle de la fenêtre. Les captures sont effectuées après défilement jusqu’en bas pour conserver la barre de navigation au pied de la page. La génération reste aléatoire en production, les questions peuvent donc différer lors d’une nouvelle exécution.

| Support | Captures |
| --- | --- |
| Téléphone | [Apprentissage](lot-5a/apprentissage-mobile.png) · [Explication](lot-5a/explication-360.png) · [Reprise](lot-5a/reprise-mobile.png) · [Bilan](lot-5a/bilan-360.png) |
| Tablette | [Préparation](lot-5a/preparation-tablette.png) · [Explication](lot-5a/explication-768.png) · [Évaluation](lot-5a/evaluation-tablette.png) · [Bilan](lot-5a/bilan-768.png) |
| Ordinateur | [Entraînement](lot-5a/entrainement-ordinateur.png) · [Explication](lot-5a/explication-1440.png) · [Préparation de l’évaluation](lot-5a/preparation-evaluation.png) · [Bilan](lot-5a/bilan-1440.png) |

Depuis `v2/`, lancer `npm run build` puis `npm run e2e -- session-ui.spec.js`. Les fichiers sont produits sous `test-results/5a/`. Les copies publiées pour la revue dans `docs/lot-5a/` sont exclues du build et du précache.

## Réserves pour validation finale

Les fenêtres Chromium simulées ne remplacent pas une recette physique sur iOS et Android ni une revue manuelle avec lecteurs d’écran. Les tests n’établissent aucune validation enseignante. La disponibilité des données locales dépend du navigateur et de l’espace libre. La PWA conserve l’origine de recette et les règles de mise à jour du socle. La CI du commit présenté est consultable dans la PR en brouillon. Aucune fusion ni mise en production.
