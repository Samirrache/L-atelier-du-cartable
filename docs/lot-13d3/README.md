# Lumélan V2 · 13D.3 · Données, dépendances et algorithmique

La mission reprend les **131 lignes** attribuées à 13D.3. Les sources ont été recoupées le 29 décembre 2026 pour l’année scolaire 2026–2027. La 5e suit le BO 2026. La 4e et la 3e restent au BO 2020 jusqu’aux rentrées 2027 et 2028 respectivement. Les **94 projections** de 4e et de 3e reprennent la qualification des 606 lignes de 13D.1, y compris les bornes par composante. Le constat HTTP 403 et les sources Éduscol consultées restent tracés. [Feuille de route](../lot-13d0/Feuille-de-route.md) · [Positionnement et sources](../lot-13d1/Positionnement.md) · [Calendrier officiel](https://www.education.gouv.fr/bo/2026/Hebdo10/MENE2602912A) · [Mathématiques en 5e, p. 16–20](https://www.education.gouv.fr/sites/default/files/document/Annexe%202%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20pour%20le%20cycle%204-480716.pdf#page=16) · [Attendus en 4e, p. 5–7 et 12](https://eduscol.education.gouv.fr/sites/default/files/document/16-maths-4e-attendus-eduscol1114746pdf-74682.pdf#page=5) · [Attendus en 3e, p. 4–6 et 11](https://eduscol.education.gouv.fr/sites/default/files/document/18-maths-3e-attendus-eduscol1114748pdf-74688.pdf#page=4)

| Classe et domaine | Lignes | Tâches directes | Appuis partiels | Atelier accompagné seul | Suspendues |
|---|---:|---:|---:|---:|---:|
| 5e · Données et probabilités | 13 | 5 | 6 | 2 | 0 |
| 5e · Proportionnalité et fonctions | 17 | 6 | 11 | 0 | 0 |
| 5e · Pensée informatique | 7 | 4 | 3 | 0 | 0 |
| 4e · Données et probabilités | 19 | 5 | 7 | 1 | 6 |
| 4e · Proportionnalité et fonctions | 22 | 0 | 12 | 0 | 10 |
| 4e · Pensée informatique | 6 | 0 | 4 | 2 | 0 |
| 3e · Données et probabilités | 19 | 8 | 6 | 1 | 4 |
| 3e · Proportionnalité et fonctions | 22 | 8 | 12 | 0 | 2 |
| 3e · Pensée informatique | 6 | 0 | 5 | 1 | 0 |
| **Total** | **131** | **36** | **66** | **7** | **22** |

Les 109 lignes outillées disposent d’une tâche fermée, d’un appui sur une composante ou d’un atelier documenté. Le registre conserve les **4 suspensions de 13D.1**, les **17 de 13D.2** et les **22 de 13D.3**. Ces 43 lignes restent hors couverture annuelle. Chacune comporte un motif, la référence officielle et une condition de réexamen en 13D.6. Une révision pour une nouvelle année scolaire exige de reprendre le calendrier et les programmes applicables. [Matrice et limites](Objectifs-13D3.csv) · [Bilan](Bilan-13D3.csv) · [Registre des suspensions](Registre-suspensions-cycle4.csv)

## Contenus et progression

**4 notions, 27 modèles, 36 banques, 2 379 entrées, 1 063 signatures distinctes et 11 ateliers accompagnés.** Les banques ajoutent 634 entrées en 5e, 731 en 4e et 1 014 en 3e. Les exercices reprennent les banques de prix proportionnels et de pourcentages, la correction exacte des fractions, décimaux et pourcentages du cycle 3 et les chemins sur quadrillage. Les mêmes données alimentent les tableaux, axes gradués et descriptions pour l’écran et les fiches. [Inventaire](Banques-13D3.csv)

- **5e.** Lire une représentation, calculer une moyenne simple ou une fréquence, situer une probabilité, passer d’un tarif à un tableau ou à des points discrets, lire des blocs et suivre une boucle à nombre fixé.
- **4e.** Calculer une médiane sur une petite série, interpréter un diagramme circulaire, calculer une probabilité avec l’événement contraire, lire une dépendance en contexte et tester les deux branches d’un programme.
- **3e.** Lire des histogrammes de classes de même amplitude, interpréter l’étendue, distinguer deux tirages avec et sans remise, lire images et antécédents, traiter des fonctions affines et prévoir l’arrêt d’une boucle.

Les banques sont disponibles en apprentissage, entraînement et évaluation, aux trois paliers. La correction reconnaît les écritures exactes équivalentes quand l’énoncé le permet et les trajets qui respectent la longueur, les bords et les cases interdites. La collecte réelle, le choix ou la production d’une représentation, la programmation libre et la discussion d’un modèle se travaillent en atelier, avec feuille élève et repères adultes séparés. Un tableur ou un éditeur de blocs installé localement peut être utilisé pour ces activités. Les productions ouvertes se relisent avec un adulte et restent sans score automatique. [Exemples A4 et corrigés](Exemples-A4.pdf)

## Contrôles et réserves

- L’oracle indépendant recalcule les **2 379 réponses** et contrôle **963 figures** et leurs alternatives. Il vérifie notamment les graduations, les sommets et segments, les parts du disque, les effectifs par intervalle, les fréquences et probabilités exactes, 38 cas de probabilité 0 ou 1 et 12 cas de boucle vide. Le contrôle des figures a conduit à limiter le tableau de tarif à quatre lignes et à aligner sur les graduations les points dont la lecture exacte est demandée.
- L’audit rejoue chaque entrée et **108 simulations de devoirs et de reprises**. Il vérifie les indices dans les trois modes et les collisions de signatures. Les **76 tests unitaires et 6 tests Chromium ciblés** ont réussi. Ils couvrent le parcours hors connexion, la réponse équivalente, le clavier, les repères adultes imprimés sur une page séparée et la concurrence IndexedDB. Le passage ciblé a relevé des champs manquants dans les ateliers à supports séparés. Leurs consignes élèves et repères adultes sont désormais renseignés au format attendu par le composant commun. Les sept pages d’exemple ont été relues à l’écran et contrôlées au format A4.
- L’empreinte des **68 412 entrées et 1 389 banques** de `1f53511` est retrouvée avec leurs signatures, leçons et notices. Le catalogue totalise **70 791 entrées et 1 425 banques**. Les audits historiques utilisent les mêmes assertions avec leur périmètre de référence. Les originaux de 13A, la V1, le stockage et le workflow de régression sont préservés.
- Les réserves demeurent pour les visas enseignants, les appareils physiques, la persistance et la restauration réelles, les lecteurs d’écran, l’impression physique, la voix française locale et l’exhaustivité historique de 13A. Les contrôles papier et navigateur ont été effectués sur fichiers et dans Chromium. [Recette antérieure](../lot-13c6/Recette-cycle3.md) · [Réserves de 13D.2](../lot-13d2/README.md)

Depuis `v2`, le retrait de `--check` sur `coverage-data4.py` régénère les quatre CSV.

```bash
set -eo pipefail
python3 scripts/position-cycle4.py --check
python3 scripts/coverage-numbers4.py --check
python3 scripts/coverage-space4.py --check
python3 scripts/coverage-data4.py --check
node scripts/audit-data4.mjs | python3 scripts/check-data4.py
node scripts/audit-cycle2.mjs --check
node scripts/audit-cycle3.mjs --check
node scripts/export-data4-pdf.mjs
```

Budget engagé **0 €**. La régression complète est associée au commit de livraison sur la PR nº 5 en brouillon. Aucune fusion ni aucun déploiement. La mission 13D.4 reste soumise à la validation du chef de projet. [Vérifications GitHub](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks)
