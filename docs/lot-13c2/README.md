# Lumélan V2 · Grandeurs, mesures, espace et géométrie

Le lot traite exclusivement les **149 lignes 13C.2** de la matrice des 666 objectifs du cycle 3. Il couvre les unités prévues par classe, les périmètres, aires, volumes et durées, ainsi que les angles, figures, constructions, symétries, solides et déplacements. Le rapporteur est introduit en 6e. Au cours moyen, les angles se comparent avec des gabarits et l’équerre sert de repère de l’angle droit. Les figures et quadrillages sont des supports de calcul et de lecture géométrique. Les objectifs de données, probabilités et pensée informatique appartiennent à 13C.3. [Feuille de route](../lot-13c0/Feuille-de-route.md) · [Matrice de livraison](Objectifs-13C2.csv)

| Classe | Domaine | Total | Directs | Partiels | Non outillés |
|---|---|---:|---:|---:|---:|
| CM1 | Grandeurs et mesures | 30 | 24 | 6 | 0 |
| CM1 | Espace et géométrie | 24 | 13 | 11 | 0 |
| CM2 | Grandeurs et mesures | 18 | 12 | 6 | 0 |
| CM2 | Espace et géométrie | 20 | 10 | 10 | 0 |
| 6e | Grandeurs et mesures | 30 | 25 | 5 | 0 |
| 6e | Espace et géométrie | 27 | 18 | 9 | 0 |
| **Total** | | **149** | **102** | **47** | **0** |

Un rattachement direct correspond à une tâche fermée qui exerce l’objectif sur le support proposé. Un rattachement partiel indique une étape exercée et la réalisation ou justification à observer. Par exemple, lire un rapporteur dessiné prépare la mesure avec l’instrument, choisir le bon cadran prépare le réglage de ses aiguilles et repérer le centre du cercle circonscrit prépare sa construction. Les **neuf ateliers** accessibles dans Mes leçons indiquent les gestes et critères à observer. Ils portent notamment sur l’estimation puis la mesure, le transvasement, les programmes de construction, le pliage et les assemblages de cubes. Ils ne donnent lieu à aucune note automatique. [Bilan par classe et domaine](Bilan-13C2.csv) · [Ateliers physiques](Ateliers.md)

## Programmes applicables et continuité

Le rattachement utilise les pages 17 à 24 de l’annexe de mathématiques de l’arrêté du 10 avril 2025. Le programme s’applique au CM1 et en 6e depuis la rentrée 2025 et au CM2 depuis la rentrée 2026. La progression reprend la règle graduée, les cadrans, les solides et les repères du cycle 2. Les élèves réinvestissent les décimaux et les rapports multiplicatifs de 13C.1 pour comparer des mesures, convertir les unités et relier le périmètre d’un disque à son diamètre. [Arrêté, art. 3](https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A) · [Annexe de mathématiques](https://www.education.gouv.fr/sites/default/files/programme-de-math-matiques-pour-le-cycle-3-439827.pdf) · [Livraison 13C.1](../lot-13c1/README.md)

- **CM1.** Déterminer le tour à partir des côtés, comparer et paver des surfaces, comparer les ouvertures, lire les heures et minutes, décrire les figures et se déplacer sur un plan.
- **CM2.** Passer des relations entre longueurs aux unités d’aire, lire les secondes, composer et plier des angles et travailler la symétrie sur les diagonales du quadrillage. Les conversions reposent sur les relations entre unités.
- **6e.** Calculer périmètres et volumes, lire le rapporteur, travailler médiatrice, bissectrice, angles de triangle et cercle circonscrit. Les ateliers prolongent ces tâches par des constructions et des vérifications aux instruments.

## Production et contrôles

Les **8 notions, 28 modèles et 72 banques** ajoutent **2 371 entrées et 1 393 signatures distinctes**. Les supports rejoignent le catalogue, les trois modes de séance, les leçons, les devoirs et l’impression A4. Ils réutilisent le moteur de tirage, le rendu des figures et le correcteur exact. Les légendes et descriptions textuelles donnent accès à la lecture des dessins. Les schémas portent leurs cotes ou graduations. Les dimensions physiques de l’impression restent à vérifier sur appareil, imprimante et réglage réels. [Inventaire](Banques-13C2.csv) · [Exemples commentés](Exemples.md) · [Fiches et corrigés A4](Exemples-A4.pdf)

| Contrôle | Consigne et règle de correction |
|---|---|
| Conversions et unités | Valeur exacte. Écritures décimales équivalentes acceptées. L’unité attendue est précisée et une unité incompatible est rejetée. Les unités d’aire changent par facteurs 100 entre rangs voisins. |
| Durées et cadrans | Calcul sexagésimal. Heures, minutes et secondes contrôlées dans le format demandé. Le dessin tient compte de l’avancement des aiguilles entre deux graduations. |
| Périmètre du disque | L’énoncé fixe π à 3,14 et indique, lorsqu’il le faut, l’arrondi au dixième. La correction exige le résultat de cette convention. |
| Figures et angles | Contrôles sur sommets, longueurs cotées, rapports de distances, angles, symétries, carreaux et pliabilité des patrons de cube. Sur le rapporteur dessiné, les graduations avancent par 5°. |
| Mesures et constructions réelles | L’adulte observe le report, le positionnement de l’instrument, la précision adaptée au matériel et la justification. Les schémas du livret ne servent pas à relever des longueurs à la règle. |

Depuis `v2`, `node scripts/space-cycle3.mjs --check` vérifie les exports, les rattachements, la reprise, les trois modes et l’intégration. `node scripts/space-cycle3.mjs --oracle | python3 scripts/check-space-cycle3.py` recalcule les **2 371 réponses** et contrôle **1 157 figures**. L’audit d’intégrité retrouve les **60 328 entrées**, les 1 161 banques et les leçons de référence au commit `4c22a4a`, avec la même empreinte SHA-256. Les scénarios de concurrence de 13C.1 sont conservés. [Tests ciblés](../../v2/tests/browser/space3.spec.js) · [Script de contrôle](../../v2/scripts/space-cycle3.mjs)

## Réserves et reprise

Les réserves antérieures restent ouvertes. Elles couvrent l’impression et les mesures sur matériel réel, les appareils physiques, les lecteurs d’écran, la voix locale, les visas enseignants, l’exhaustivité historique et les scénarios réels de stockage et de restauration. Les 47 rattachements partiels précisent la part à faire observer. Le budget engagé est de **0 €**. La PR nº 5 reste en brouillon. La production 13C.3 attend la validation du chef de projet. [Réserves et recette](../lot-13b5/Recette-cycle2.md)
