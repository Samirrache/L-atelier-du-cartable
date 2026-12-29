# Lumélan V2 · 13D.2 · Géométrie, grandeurs et mesures

La mission reprend les **122 lignes** du périmètre 13D.2 de la feuille de route, avec les placements de 13D.1 au commit de référence `1174b2b`. La 5e suit le BO 2026 à la rentrée 2026. La 4e et la 3e suivent le BO 2020 en 2026–2027 et passent au nouveau programme aux rentrées 2027 et 2028 respectivement. Les attendus annuels ont été recoupés le 29 décembre 2026. Ils situent notamment Thalès dans la configuration emboîtée et le cosinus en 4e, puis les deux configurations de Thalès et les trois rapports trigonométriques en 3e. Le refus HTTP 403 et les solutions documentaires employées restent tracés dans le positionnement de 13D.1. [Feuille de route](../lot-13d0/Feuille-de-route.md) · [Positionnement et sources](../lot-13d1/Positionnement.md) · [Calendrier officiel](https://www.education.gouv.fr/bo/2026/Hebdo10/MENE2602912A) · [Mathématiques en 5e, p. 12–13](https://www.education.gouv.fr/sites/default/files/document/Annexe%202%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20pour%20le%20cycle%204-480716.pdf#page=12) · [Attendus en 4e, p. 9–10](https://eduscol.education.gouv.fr/sites/default/files/document/16-maths-4e-attendus-eduscol1114746pdf-74682.pdf#page=9) · [Attendus en 3e, p. 8](https://eduscol.education.gouv.fr/sites/default/files/document/18-maths-3e-attendus-eduscol1114748pdf-74688.pdf#page=8)

| Classe et domaine de la matrice | Lignes | Tâches directes | Appuis partiels | Atelier accompagné seul | Suspendues |
|---|---:|---:|---:|---:|---:|
| 5e · Espace et géométrie | 44 | 10 | 29 | 5 | 0 |
| 4e · Espace et géométrie | 24 | 1 | 14 | 3 | 6 |
| 4e · Grandeurs et mesures | 15 | 0 | 12 | 0 | 3 |
| 3e · Espace et géométrie | 24 | 3 | 13 | 3 | 5 |
| 3e · Grandeurs et mesures | 15 | 0 | 12 | 0 | 3 |
| **Total** | **122** | **14** | **80** | **11** | **17** |

Les tâches directes vérifient un résultat borné. Les appuis partiels entraînent une composante en précisant par ligne les gestes, preuves ou variantes restant à observer. Les 11 autres objectifs sont traités uniquement avec accompagnement. Les 17 projections suspendues appartiennent aux 174 attendus de cycle de 13D.1 sans placement annuel autonome. La matrice les conserve sans banque ni atelier attribué à ces lignes. Elle conserve aussi le domaine d’origine de la 5e, qui inclut les volumes, aires et conversions. Les quatre suspensions propres à 13D.1 en 4e restent documentées avec leurs identifiants. [Matrice et limites par ligne](Objectifs-13D2.csv) · [Bilan par classe et domaine](Bilan-13D2.csv) · [Qualification des 606 lignes](../lot-13d1/Positionnement-606.csv) · [Quatre suspensions de 13D.1](../lot-13d1/Objectifs-13D1.csv)

## Production et réemploi

**5 notions, 12 associations classe–notion, 30 modèles, 36 banques, 1 463 entrées et 1 179 signatures distinctes.** Les banques ajoutent 444 entrées en 5e, 492 en 4e et 527 en 3e. Elles reprennent les acquis de 6e sur les mesures, les conversions, les patrons et les représentations. Le rattachement réemploie notamment les banques scolaires `droite`, `angle`, `duree` et `pythagore`. Les figures de solides et de patrons, le correcteur de rapports exacts, les devoirs et la génération des fiches s’appuient sur les mécanismes existants. Les figures portent des légendes et une alternative textuelle. Les schémas de théorèmes indiquent qu’ils sont sans échelle et donnent les cotes utilisées. [Inventaire](Banques-13D2.csv)

- **5e.** Lire une graduation et un repère, construire l’image d’un point par symétrie, distinguer et représenter les solides, calculer aires, volumes et capacités, reconnaître et construire des triangles ou parallélogrammes.
- **4e.** Réinvestir le repérage et introduire la translation, approfondir les volumes et conversions, calculer avec Pythagore et sa réciproque, Thalès emboîté et le cosinus.
- **3e.** Approfondir rotations, homothéties et effets d’échelle, relier les deux configurations de Thalès et les rapports trigonométriques aux longueurs, angles et situations de mesure.

Les calculs acceptent les fractions, décimaux et unités équivalents quand la consigne le permet. Les angles approchés sont demandés au degré près. Le moteur vérifie une dimension donnée et refuse les dénominateurs nuls. Les 12 ateliers guidés proposent des constructions, pliages, mesures et démonstrations avec une feuille élève et des repères adultes séparés. Les productions ouvertes se relisent avec un adulte et restent sans score automatique. Les banques sont disponibles en apprentissage, entraînement et évaluation, aux trois paliers, dans les parcours scolaires, les devoirs et les fiches. [Exemples A4 et corrigés](Exemples-A4.pdf)

## Contrôles et réserves

- L’oracle indépendant recalcule les **1 463 réponses**, contrôle **687 figures**, leurs coordonnées, cotes, échelles et alternatives, et vérifie les cas limites. L’audit de publication vérifie aussi la lecture des réponses, les collisions de signatures et **108 simulations** de devoirs et de reprises dans les trois modes et aux trois paliers.
- **76 tests unitaires et 6 tests navigateur ciblés** ont réussi, dont les parcours hors connexion de 5e et 3e, le scénario historique de concurrence IndexedDB, le clavier et la séparation des repères adultes. Les **9 pages A4** d’exemple ont été vérifiées par contrôle des limites de page et relecture visuelle. Ces vérifications portent sur les fichiers et sur Chromium.
- La première CI a relevé un sélecteur ambigu dans le test d’impression de la leçon historique de Pythagore. Le test désigne désormais cette leçon par son titre exact et conserve les mêmes assertions d’accessibilité et d’impression. [Premier passage CI](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/52418661768)
- L’empreinte des **66 949 entrées et 1 353 banques V2** de `1174b2b` est retrouvée avec leurs signatures et notices. Le catalogue totalise **68 412 entrées et 1 389 banques**. Les originaux de 13A, la V1 et les fichiers de stockage sont préservés.
- Restent ouverts les visas enseignants, les essais sur appareils physiques, la persistance et la restauration réelles, les lecteurs d’écran, l’impression physique, la voix française locale et l’exhaustivité historique de 13A. Les **17 lignes suspendues** restent à arbitrer à partir de preuves annuelles. [Recette antérieure](../lot-13c6/Recette-cycle3.md) · [Réserves de 13D.1](../lot-13d1/README.md)

Depuis `v2`, vérifier les exports, recalculer les résultats et produire les fiches avec les commandes suivantes. Le retrait de `--check` sur `coverage-space4.py` régénère les trois CSV.

```bash
set -eo pipefail
python3 scripts/position-cycle4.py --check
python3 scripts/coverage-numbers4.py --check
python3 scripts/coverage-space4.py --check
node scripts/audit-space4.mjs | python3 scripts/check-space4.py
python3 scripts/prepare-cycle4.py --check
node scripts/audit-cycle2.mjs --check
node scripts/audit-cycle3.mjs --check
node scripts/export-space4-pdf.mjs
```

Budget engagé **0 €**. La régression complète est associée au commit de livraison sur la PR nº 5 en brouillon. Aucune fusion ni aucun déploiement. La mission 13D.3 reste soumise à la validation du chef de projet. [Vérifications GitHub](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks)
