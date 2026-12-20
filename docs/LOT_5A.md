# Mission 5A — Moteur d’exercices interactifs et évaluations

Branche locale `feat/v2-lot-5a-moteur-interactif`, issue de `4535d99f8efeaa0b5e4f4c05b259a2cb184495bd` sur `feat/v2-socle-technique`.

## Périmètre proposé à la validation

Les trois rubriques de la demande 5A étant vides, le périmètre retenu est le moteur décrit aux sections 3, 5, 6 et 8 (ligne du lot 5) du cahier des charges, avec la persistance nécessaire à sa recette. Cette livraison est utilisable par du code JavaScript. Elle ne branche aucun nouvel écran dans la PWA. Les cartes de l’accueil conservent donc leur comportement antérieur. Aucun changement des écrans, des générateurs papier, des références graphiques, du cahier des charges ou de la V1.

Sont laissés en attente de validation les jeux, les indices, le guidage, les nouveaux contenus, l’adaptation de difficulté, le suivi de maîtrise, les statistiques, les écrans d’historique et l’audio. Aucune extension aux lots suivants.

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

Pour un profil, utiliser `profileSessions(db, profileId)` avec la connexion de `openStorage()`. Appeler `resume()` pour retrouver l’étape validée ou obtenir `null` en l’absence de séance. Transmettre la dernière vue aux actions. Son identifiant et sa révision empêchent de rejouer une réponse. Les textes saisis et les signes de comparaison devront être affichés sous forme de texte, sans interprétation HTML.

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

Une instance de `guestSessions()` ne conserve ses données qu’en mémoire. La future interface devra la libérer à la sortie du mode invité. Aucun compte, envoi externe, service distant ni nouvelle dépendance.

## Recette locale

Les 62 tests antérieurs ont été conservés. La recette comprend désormais 79 tests distincts, dont 17 nouveaux.

| Contrôle exécuté | Résultat observé |
| --- | --- |
| `npm run check` depuis `v2/` | Premier passage réussi avec 46 tests Vitest, build Vite et 32 scénarios Playwright Chromium |
| `npm test` après renforcement des contrôles | 47 tests réussis, dont 10 dans `tests/unit/interactive.test.js` et 6 dans `tests/unit/session-storage.test.js` |
| `npm run build` puis `npm run e2e -- interactive.spec.js` après corrections | Build réussi et scénario du moteur rejoué avec succès. Les 31 autres scénarios portent sur l’application existante. Avertissement Vite sur le poids du module PDF |
| `npm audit --audit-level=moderate` | 0 vulnérabilité signalée |
| `python3 v2/scripts/check-maths.py` depuis la racine | 30 392 réponses recalculées à partir des énoncés de 29 notions |
| `python3 v2/scripts/check-examples.py` | 29 couples exercice-corrigé vérifiés dans les 3 PDF existants, 8 pages A4 au total |

Les tests Vitest parcourent les 393 banques disponibles du lot 4 (131 rattachements notion-classe × 3 difficultés). Ils vérifient les 34 130 entrées avec leur réponse de référence et une variante invalide. Ce total inclut les recouvrements entre classes. Un second contrôle simule 1 179 séances de 100 réponses de référence, soit 117 900 validations avec répétitions. Les trois modes produisent le même tirage à graine identique. Le contrôle compare les questions, le nombre de signatures distinctes, les choix proposés et les points. Ces tests de cohérence sont distincts du recalcul mathématique indépendant.

Les cas ciblés couvrent aussi les réponses fausses, les erreurs de format, la note arrondie, la reprise en cours de correction, le double clic, les changements de profil et de classe, la suppression depuis un autre onglet, le quota simulé, la collision d’archive, l’abandon, les versions inconnues et l’absence d’écriture invitée.

Le scénario Chromium charge les modules locaux dans une page de test, coupe le réseau pour répondre, ferme l’onglet, rétablit le chargement local dans deux nouveaux onglets puis recoupe le réseau pour la reprise et la validation concurrente. Un seul enregistrement aboutit. Aucune erreur JavaScript ou requête externe observée dans ce scénario. Le démarrage hors ligne de la PWA existante et ses références à 360 × 800, 390 × 844, 768 × 1024 et 1440 × 900 sont couverts séparément.

La recette ne couvre pas encore le démarrage à froid d’une interface interactive installée, la manipulation sur appareils physiques ou la validation pédagogique humaine. Aucune publication distante, exécution GitHub Actions pour cette mission, fusion ou mise en production.
