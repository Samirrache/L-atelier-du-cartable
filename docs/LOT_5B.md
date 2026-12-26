# Mission 5B — Enrichissement pédagogique

**Recette du 20 décembre 2026 · 121 tests locaux réussis sur 121 · 0 €**

[PR nº5 en brouillon](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) · [Contre-audit](#contre-audit-indépendant) · [Captures](#captures-de-recette) · [Réserves](#réserves-et-arbitrages)

Départ sur `feat/v2-lot-5a-moteur-interactif` à `ce0178589bdbf7f00f574516caa89fd45e55cc75`. Cible inchangée `feat/v2-socle-technique`. Le SHA livré et le lien du contrôle GitHub Actions associé sont consignés sur la PR. Aucune fusion ni publication en production.

## Périmètre et lecture préalable

Références relues intégralement avant intervention, y compris la feuille de route du §8 du [cahier historique](CAHIER_DES_CHARGES_V2.md), les [décisions complémentaires](ADDENDUM_AMELIORATIONS_V2.md), l’[addendum du lot 4](ADDENDUM_LOT_4.md) et les rapports [1](LOT_1.md), [2](LOT_2.md), [3](LOT_3.md), [4](LOT_4.md), [revue 4](LOT_4_REVUE.md), [contrôle P1](LOT_4_P1.md), [5A](LOT_5A.md) et [5A bis](LOT_5A_BIS.md).

Le moteur 5A proposait des réponses libres, le quotient et le reste dans deux champs, des choix uniques et des graphies à compléter. Les classements alphabétiques, problèmes, fractions et figures étaient proposés sous forme de texte. Les associations, calculs posés et horloges, déjà nommés dans le contrat, n’avaient pas de commande dédiée.

**Sept activités mathématiques supplémentaires** et des supports sur les notions existantes rendent les neuf familles demandées utilisables depuis les sélections de M’entraîner et M’évaluer. La sélection mixte et l’exploration de toutes les classes restent libres. L’enfant choisit la difficulté et la quantité de 1 à 100, avec au moins une question par notion.

## Inventaire et couverture effective

| Activité | Classes | Interaction et progression proposée | Entrées ajoutées |
| --- | --- | --- | ---: |
| Associer calculs et résultats | CP–3e | Trois listes accessibles, trois résultats distincts. Additions en CP, produits du CE1 au CM2, parenthèses en 6e et relatifs ensuite. Les paliers suivent les calculs de la classe. | 1 378 |
| Classer des nombres | CP–3e | Trois, quatre ou cinq étiquettes à ordonner. Entiers puis décimaux et relatifs à partir de la 5e. | 792 |
| Droite graduée | CP–3e | Placer un nombre sur cinq graduations régulièrement espacées. Les extrémités sont indiquées. Les valeurs et le pas dépendent du niveau. | 792 |
| Régler une horloge | CP–6e | Cadran manipulable et listes des deux aiguilles. Heures entières au CP, demi-heures et quarts en CE1, puis repères courants, multiples de cinq minutes et minutes isolées. | 1 020 |
| Addition posée | CP–CM2 | Trois termes alignés, saisie chiffre par chiffre, retenues facultatives et correction colonne par colonne. Fin de CP uniquement. Révision en CM. | 747 |
| Manipuler des billes | CP–CE2 | Retirer ou remettre des billes puis saisir le nombre restant. Collections de 6–10, 11–15 ou 16–20. Révision en CE. | 279 |
| Problème du bus | CP | Une descente et une montée, trois plages d’effectifs, résultat positif et unité « enfants ». | 144 |
| **Total** | **42 rattachements** | **126 banques, 2 579 signatures distinctes** | **5 152** |

Les étiquettes permettent un **glisser-déposer** à la souris et au toucher. Sélectionner deux étiquettes à tour de rôle réalise le même échange, y compris avec Entrée ou Espace. Le français conserve aussi la saisie libre. Les illustrations sont créées localement en SVG et CSS.

| Support enrichi sur une banque existante | Niveaux et limites |
| --- | --- |
| Ordre alphabétique | CP–CM2. Étiquettes et saisie texte synchronisées. Les mots et paliers restent ceux du lot 4. |
| Fraction d’une quantité | CM1–3e. Bande de parts égales avec couleur et points. La représentation illustre la fraction de l’énoncé. L’enfant calcule la quantité. |
| Géométrie | Rectangle coté du CM1 à la 6e pour le contour ou la surface. Triangle rectangle coté en 4e et 3e pour l’hypoténuse. Schémas proportionnels, sans outil de construction. |
| Résolution en plusieurs étapes | Monnaie en CE1–CE2, prix proportionnels du CM1 à la 3e et réduction du prix au collège, en plus du bus en CP. Les unités et corrections proviennent du moteur commun. |
| Aide progressive | Sur demande dans les deux modes autorisés, y compris en français et en culture générale. Orientation, règle ou méthode, puis démarche sans afficher le corrigé. |

Le catalogue interactif totalise **42 identifiants, 173 rattachements classe-activité, 519 banques et 39 282 entrées** avec les recouvrements entre classes et paliers. Les 35 notions et 34 130 entrées du papier gardent leurs effectifs. Les représentations nouvelles sur les questions existantes ne sont pas comptées comme des questions inédites. Les banques restent finies. Par exemple, le cadran CP dispose de quatre heures par palier. Les reprises sont signalées dans le bilan.

### Ancrages documentaires

Année scolaire 2026–2027. La [bibliothèque P1](programmes/2026-2027/README.md) et les [notices existantes](lot-4/catalogue-2026-2027.csv) restent les sources. Pages comptées depuis la première page des PDF. Les vérifications ciblées ont notamment porté sur les passages des programmes de mathématiques relatifs au placement, au calcul posé, aux problèmes en deux étapes et aux cadrans. Les identifiants, références, dates d’application, documents, pages et statut de relecture des ajouts se retrouvent dans `interactiveCatalogue(grade)`.

| Classe et texte de mathématiques | Associations | Ordre et droite | Cadran | Addition posée | Autres |
| --- | --- | --- | --- | --- | --- |
| CP · cycle 2 de 2024 | 5–7 | 4 | 26 | 5, période 4 ou 5 | Retraits 5, 6, 8 et bus 9 |
| CE1 · cycle 2 de 2024 | 13–14 | 11 | 28 | 13 | Retraits 13, 15 |
| CE2 · cycle 2 de 2024 | 21–22 | 20 | 31 | 21 | Retraits 19, 21–22 |
| CM1 · cycle 3 de 2025 | 7 | 5–6 | 18 | 7 | Révision de la technique du cycle 2 |
| CM2 · cycle 3 de 2025 | 11 | 9–10 | 18 | 11 | Révision de la technique du cycle 2 |
| 6e · cycle 3 de 2025 | 11, 13 | 14 | 20 | — | Cadran limité aux heures et minutes |
| 5e · cycle 4 de 2026 | 8 | 8 | — | — | Relatifs sans multiplication de négatifs |
| 4e et 3e · cycle 4 de 2020 | 130–131 | 130 | — | — | Objectifs de cycle ou révisions, affectation annuelle à confirmer |

La conformité documentaire d’un objectif ne valide ni l’adéquation de chaque palier ni la formulation de chaque indice. Aucun programme complet, agrément ou visa enseignant revendiqué. Les questions de culture générale gardent leur statut. Aucun PDF officiel n’est intégré à l’application.

## Tableau de conformité

| Référence et exigence | Mise en œuvre et contrôle |
| --- | --- |
| Décisions 1, 2, 4, 12 et §6 | Même tirage, même correcteur, même barème. Apprentissage avec explication immédiate, entraînement avec correction en fin de série, évaluation avec note finale sur 20. |
| A13 | Trois indices successifs sur demande. Reprise au même niveau, nombre consulté conservé avec la réponse, sans pénalité. Aucun bouton, indice ou guidage en évaluation. |
| A14 interactif | « Résoudre par étapes » est facultatif en apprentissage et entraînement. L’enfant écrit le but, les données, les opérations puis deux étapes de résolution. L’énoncé et la réponse finale suffisent en évaluation. |
| Décisions 3, 10, 11 et §5 | Révisions de séance, identité du profil et horodatage du brouillon contrôlés. Les écrits partiels ne marquent aucun point. Abandon confirmé sans note, archive et suppression du brouillon atomiques à la fin. |
| Décision 16 | Invité en mémoire de l’onglet, pause possible, perte volontaire au rechargement ou à la sortie du mode. |
| Décisions 17 et 20 | Contrôle des réponses par calcul indépendant. Accueil et quatre PNG de référence inchangés. Tests de comparaison avec la tolérance d’origine. |
| Décisions 21, 22 et §§2, 9 | Même schéma IndexedDB, fonctionnement hors ligne après installation, CSP et mise à jour différée. Aucun service de données, compte, endpoint, coût ou déploiement ajouté. |

### Architecture et données

- `v2/src/content/activities.js` étend la sélection interactive. `src/engine/activities.js` fournit des listes finies et les données nécessaires à l’affichage. `src/engine/sheet.js` garde la sélection, les signatures et la gestion de l’épuisement pour les deux supports.
- `src/engine/session.js` fige les variantes et les choix mélangés, puis projette le seul énoncé utile. Le texte, la signature, le corrigé interne et l’ordre des questions sont conservés pour la reprise. La vue en cours exclut les réponses attendues, les explications, les signatures et les questions suivantes. Une inspection directe du stockage local reste possible.
- `src/engine/answers.js` conserve un point par réponse exacte et zéro sinon. Toutes les paires d’une association doivent être justes. `src/engine/work.js` assemble les réponses et contrôle le format de travail. `src/content/hints.js` définit les aides sans interroger le corrigé.
- `src/app/{interactive,elements,workshop,diagrams}.js` et `src/app/workshop.css` gèrent les contrôles natifs, les interactions au pointeur et les représentations locales. Les nouveaux styles sont limités à la séance. Le texte saisi n’est jamais interprété comme HTML.
- `src/app/drafts.js`, `src/storage/{drafts,sessions,database}.js` et `pwa/worker.js` étendent le brouillon 5A bis par deux champs facultatifs, `hints` et `work`. Ils transportent le niveau d’aide, les paires partielles, les retenues, les chiffres, les deux réglages d’aiguille, l’état des billes ou cinq champs de raisonnement de 120 unités UTF-16 chacun. Les placements et les ordres sont enregistrés dans la réponse. La simple sélection de la première étiquette avant un échange n’est pas une modification de l’ordre.
- Le préfixe et le schéma de stockage restent ceux de 5A bis. La première modification et la consultation d’un indice déclenchent l’enregistrement. La saisie continue reste regroupée sur 300 ms. La transaction contrôle le mode et la question stockés, la révision de séance et l’ordre des mises à jour. Une écriture périmée ne peut diminuer le nombre d’indices. Les modifications concurrentes restent soumises à la règle de dernière saisie de 5A bis, sans fusion caractère par caractère.
- Au bilan, les réponses gardent le nombre d’indices et, le cas échéant, les étapes rédigées. Les champs techniques de manipulation n’entrent pas dans le résultat. Aucun calcul de maîtrise ou profilage nouveau. L’archivage reste local au profil.

## Recette après corrections

Linux, Node 24.22.3, Chromium 156.0.8078.79 sans interface graphique. Données fictives. Les tests sont exécutés sur le build local. Le navigateur de la CI est celui du verrou Playwright.

| Commande ou protocole | Résultat |
| --- | --- |
| `npm run check` dans `v2/` | **64/64 Vitest, compilation Vite et worker réussie, 57/57 Playwright**. Ensemble des 104 scénarios antérieurs et 17 ajouts. |
| `npm audit --audit-level=moderate` | 0 vulnérabilité signalée. Dépendances et verrou inchangés. |
| `python3 v2/scripts/check-maths.py` | 30 392 réponses historiques recalculées sur 29 notions. |
| `python3 v2/scripts/check-examples.py` | 29 couples et 8 pages A4 vérifiés sur les trois exemples existants. |
| Vérification de compatibilité distincte de la suite | Modules extraits avec `git archive ce01785 v2/src v2/package.json`. Douze séances avec brouillon créées par les anciens modules sur IndexedDB simulé, puis rouvertes, terminées et relues avec les nouveaux. Alphabet, division, monnaie et comparaison dans les trois modes. 12/12 vues initiales identiques et bilans corrects. |
| Comparaisons Git | Aucun écart V1 par rapport à `41cc581d6a8030291be467c74ab842d01c9a6ce7`. HTML, feuille principale, quatre références, cahier et addenda inchangés depuis `ce01785`. |

Les huit tests de [workshop.test.js](../v2/tests/unit/workshop.test.js) contrôlent les 5 152 entrées supplémentaires, leurs bornes, les signatures, les unités, les réponses partielles, les anciennes séances, l’épuisement, le mode réel, les aides et le stockage. Le test des modes parcourt une question par banque et mode, soit 1 557 projections. Les 56 tests historiques restent en place.

Les neuf tests de [workshop.spec.js](../v2/tests/browser/workshop.spec.js) couvrent les sept activités CP, les fractions, le rectangle, l’alphabet et Pythagore dans les trois modes. Chaque parcours CP est exécuté hors connexion, avec rechargement après manipulation. Le glissement est exercé par événements tactiles Chromium et souris, et son alternative par clavier. S’ajoutent le réglage à la minute à 320 px, la reprise de l’alphabet et un conflit de guidage entre onglets. Axe intervient sur le cadran et le problème guidé. Les parcours contrôlent les erreurs JavaScript et ceux de CP surveillent les requêtes. La première assertion du bilan d’apprentissage cherchait le dernier exercice en bas alors que le bilan le présente en tête. Le scénario cible désormais le problème du bus.

Les 48 autres tests navigateur regroupent 3 contrôles des sources, 9 des brouillons, 1 de concurrence interactive, 8 de navigation et rendu, 9 des profils, 7 des séances, 5 des fiches, 5 de la PWA et 1 du stockage natif. [Le scénario de stockage](../v2/tests/browser/storage.spec.js) sert deux imports locaux supplémentaires à sa page isolée. Ses assertions sont inchangées.

Pour reproduire depuis `v2/` avec Node 24 et un Chromium compatible installé, utiliser `npm ci --no-audit`, `npm audit --audit-level=moderate` puis `CHROMIUM_PATH=/usr/bin/chromium npm run check`. Avec le navigateur installé par Playwright, omettre la variable. Le serveur de test utilise le port local 4174.

## Contre-audit indépendant

Une seconde instance de Codex a examiné le code et exécuté ses propres sondes en lecture seule. Deux anomalies moyennes reproduites ont été corrigées. Après une interruption de la seconde passe, le contrôle indépendant a repris et confirmé les correctifs.

| Constat | Correction et preuve |
| --- | --- |
| Le texte alphabétique saisi avec d’autres séparateurs était conservé, mais les étiquettes reprenaient leur ordre initial. | Même découpage à la frappe et à la reprise. Vérification indépendante sous Chromium à 360 px avec espace, point-virgule, virgule et virgule suivie d’une espace. |
| Une vue d’évaluation modifiée par appel direct à l’API locale pouvait enregistrer un brouillon guidé incompatible et bloquer la reprise. | Revalidation sur la séance réellement stockée, dans la transaction ou la mémoire invitée. Les deux tentatives sont rejetées, la séance reste utilisable et la bonne réponse obtient 20/20. |

Les associations ont aussi été ordonnées de façon stable pour éviter des suites de résultats différentes sous la même signature. Les consignes de sélection manquante et les libellés de préparation ont été précisés. L’auditeur a recalculé les 5 152 nouvelles réponses, contrôlé 1 557 vues dont 519 évaluations sans aide, et effectué 237 scénarios de reprise et d’archivage avec deux connexions simulées. Il a également testé sept parcours invités au clavier à 360 px et inspecté les vues d’alphabet, d’associations et d’évaluation. Aucun défaut important résiduel signalé dans ce périmètre. Ces vérifications complémentaires ne sont pas ajoutées aux 121 tests.

## Captures de recette

Treize captures Chromium du build, pleine page. Leur hauteur peut dépasser celle de la fenêtre. Le tirage change à chaque séance. Les fichiers générés par la recette se trouvent dans `v2/test-results/5b/`. Les copies de revue sous `docs/` restent hors du build et du cache PWA.

| Parcours | Captures |
| --- | --- |
| Associations et classement | [Association partielle et indice](lot-5b/associations.png) · [Ordre après glissement tactile](lot-5b/classement.png) · [Étiquettes de français au clavier](lot-5b/alphabet.png) |
| Mesure et numération | [Cadran CP](lot-5b/horloge-cp.png) · [Cadran CE2 à la minute](lot-5b/horloge.png) · [Droite graduée](lot-5b/droite.png) |
| Calcul et manipulation | [Addition partielle](lot-5b/colonnes.png) · [Collection de billes](lot-5b/billes.png) · [Fraction](lot-5b/fractions.png) |
| Géométrie | [Rectangle](lot-5b/rectangle.png) · [Triangle rectangle](lot-5b/pythagore.png) |
| Problèmes | [Étapes et trois indices](lot-5b/etapes.png) · [Évaluation sans guidage](lot-5b/evaluation.png) |

## Réserves et arbitrages

1. **À valider par le chef de projet.** Le guidage est facultatif en apprentissage et en entraînement. Seule la réponse finale est notée. Les étapes libres restent visibles pour comparaison au corrigé. Les retenues et la manipulation des billes servent de brouillon. Le résultat complet d’une association vaut un point sans fractionnement. Le CP travaille les heures entières et les paliers y varient le groupe d’heures. Aucun calendrier de progression personnelle n’est imposé.
2. **Pédagogie.** Relecture enseignante des formulations, des aides, des paliers, du barème et des variantes de réponses toujours requise. Maintien des réserves P1, P2 et des affectations annuelles de 4e et 3e. La couverture reste partielle.
3. **Accessibilité et matériel.** Les dimensions et interactions Chromium sont simulées. Restent les appareils physiques Android et iOS, les autres navigateurs et une recette manuelle avec lecteurs d’écran. Aucun certificat de conformité déduit d’axe.
4. **Persistance.** Installation préalable du cache nécessaire. L’éviction, la saturation, la navigation privée ou un arrêt avant confirmation de la transaction peuvent faire perdre une saisie. Pas de garantie contre la consultation locale des données. L’avertissement Vite sur la taille du module PDF différé subsiste.
5. **Périmètre.** L’extension papier A14 attend une autorisation séparée. Aucune intervention sur les jeux, l’audio, les leçons, la progression adaptative, la mission 5C ou les lots suivants. La validation du chef de projet reste attendue.
