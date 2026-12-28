# Lumélan V2 · Clôture du cycle 3 · Mission 13C.6

**Les 666 lignes de français et de mathématiques reçues ont un rattachement vérifié.** Sur ces lignes, 577 ont une tâche en séance, dont 194 exigent une observation complémentaire. Les 89 autres disposent uniquement d’un atelier accompagné. Le résultat d’un exercice ne vaut ni validation d’une compétence entière ni visa enseignant.

[Matrice finale](Couverture-cycle3.csv) · [Bilan des 36 groupes](Bilan-cycle3.csv) · [Inventaire](Inventaire-cycle3.csv) · [Anomalies et preuves](Controles.md) · [Réserves et recette](Recette-cycle3.md) · [Atelier de fractions A4](Atelier-fractions-A4.pdf)

| Classe et matière | Lignes | Direct | Partiel | Accompagné seul | Entrées en séance |
|---|---:|---:|---:|---:|---:|
| CM1 · mathématiques | 134 | 92 | 42 | 0 | 7 815 |
| CM1 · français | 101 | 46 | 26 | 29 | 1 055 |
| CM2 · mathématiques | 122 | 82 | 40 | 0 | 8 011 |
| CM2 · français | 89 | 37 | 24 | 28 | 897 |
| 6e · mathématiques | 129 | 97 | 31 | 1 | 7 905 |
| 6e · français | 91 | 29 | 31 | 31 | 680 |
| **Ensemble scolaire** | **666** | **383** | **194** | **89** | **26 363** |

## Du référentiel aux activités

Le point de départ est la [matrice 13A](../lot-13a/) de 1 967 lignes. Les 666 lignes du [lot préparatoire](../lot-13c0/Objectifs-cycle3.csv) comprennent 599 objectifs au sens strict, 34 automatismes, 17 entrées littéraires, 9 synthèses et 7 repères. Les six entrées littéraires communes du CM expliquent les 660 identifiants sources distincts. La clé de jointure inclut la classe.

Les [articles 1 à 3 du BO nº 16](https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A) fixent l’application des annexes de [français](https://www.education.gouv.fr/sites/default/files/programme-de-fran-ais-pour-le-cycle-3-439824.pdf) et de [mathématiques](https://www.education.gouv.fr/sites/default/files/programme-de-math-matiques-pour-le-cycle-3-439827.pdf) à la rentrée 2025 en CM1 et en 6e, puis 2026 en CM2. La matrice concerne 2026–2027. Les 637 correspondances textuelles et les [29 rapprochements contextualisés](../lot-13c0/Rapprochements-BO.csv) proviennent du contrôle de 13C.0. La clôture vérifie leur conservation, les liens, le calendrier et les cas discutés. Chaque ligne conserve sa page et son visa « À relire ».

| Lot et banques | Lignes | Direct | Partiel | Accompagné seul | Modèles | Banques ajoutées | Entrées ajoutées |
|---|---:|---:|---:|---:|---:|---:|---:|
| [13C.1 · Nombres et proportionnalité](../lot-13c1/Banques-13C1.csv) | 198 | 143 | 54 | 1 | 43 | 90 | 5 159 |
| [13C.2 · Mesures et géométrie](../lot-13c2/Banques-13C2.csv) | 149 | 102 | 47 | 0 | 28 | 72 | 2 371 |
| [13C.3 · Données, probabilités et pensée informatique](../lot-13c3/Banques-13C3.csv) | 38 | 26 | 12 | 0 | 17 | 21 | 948 |
| [13C.4 · Étude de la langue](../lot-13c4/Banques-13C4.csv) | 122 | 97 | 25 | 0 | 25 | 36 | 1 039 |
| [13C.5 · Lecture, culture, écriture et oral](../lot-13c5/Banques-13C5.csv) | 159 | 15 | 56 | 88 | 9 | 18 | 222 |
| **Apports 13C.1 à 13C.5** | **666** | **383** | **194** | **89** | **122** | **237** | **9 739** |

Les 414 lignes jugées directement outillables en préparation aboutissent à 366 directes, 39 partielles et 9 accompagnées seules. Parmi les 169 prévues partielles, 17 sont directes, 136 partielles et 16 accompagnées seules. Sur les 83 initialement humaines, 19 ont un exercice préparatoire et 64 restent entièrement accompagnées. La matrice sépare potentiel, classement livré et couverture consolidée.

Les **56 ateliers** du menu Leçons concernent 281 lignes, dont 66 déjà directes, 126 partielles et les 89 accompagnées seules. Les 68 autres partielles, toutes en mathématiques, ont une consigne d’observation dans la matrice sans atelier dédié. Les gestes, transferts, raisonnements ouverts, lectures intégrales et échanges demandent une personne. Aucun score n’est créé par les ateliers.

## Patrimoine et disponibilité

La V2 conserve les **64 908 entrées et 1 308 banques** du commit de départ `e7b6815`. Les 55 169 entrées antérieures au chantier et les 9 739 ajouts sont conservés. Une banque est un couple classe–notion à un palier. Le cycle 3 compte 141 couples actifs, 423 banques, **26 471 entrées et 15 916 signatures distinctes** en incluant 108 entrées de culture générale hors des 666 lignes. Les signatures partagées entre classes sont dédupliquées globalement. Les neuf notices historiques inactives sont conservées à part dans l’inventaire.

Les 135 couples scolaires se retrouvent dans les deux parcours, la bibliothèque, les séances et les devoirs. 121 ont une fiche autonome. Les 14 activités interactives historiques restantes passent par l’impression du devoir. Les ateliers se consultent séparément dans Leçons.

## Décision proposée et reprise

**Proposer au chef de projet la clôture technique et documentaire sous réserves et, après son accord, la préparation documentaire du cycle 4.** La correspondance avec le périmètre reçu est complète, les acquis sont conservés et les limites observables sont identifiées. Une validation pédagogique générale serait prématurée au regard des 283 lignes qui nécessitent un complément ou une observation humaine et des recettes physiques en attente. Toute extension audio reste soumise à arbitrage.

Reprendre à la révision de la [PR nº 5 en brouillon](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) qui contient ce dossier. Le résultat de régression est rattaché à cette révision dans les [contrôles GitHub](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks). Les prochaines actions sont la décision du chef de projet et la collecte des preuves prévues au protocole. Budget engagé de **0 €**. V1 conservée, aucune fusion, aucun déploiement. Aucun travail du cycle 4 engagé.
