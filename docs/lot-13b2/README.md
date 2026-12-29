# Lumélan · 13B.2 — Mesures, géométrie et données au cycle 2

**121 objectifs rattachés, dont 44 outillés et 77 partiels.** Les 77 lignes partielles demandent notamment des manipulations, des constructions, une production ou une observation orale. Toutes les lignes attendent une relecture enseignante. Le nombre d’entrées mesure la taille des banques. Il ne mesure ni la maîtrise des élèves ni le nombre de compétences.

## Référentiel et sélection

La [matrice des objectifs](Objectifs-13B2.csv) se joint à la [matrice consolidée 13A bis](../lot-13a/README.md) par « ID ligne ». La sélection part des 1 967 lignes de `f4a65fc` et retient le CP, le CE1 et le CE2 en mathématiques, dans les seuls domaines du tableau ci-dessous. Le contrôle inclut la matière, la classe, le cycle, l’annexe et les pages. Le périmètre se déduit du domaine, y compris pour le périmètre des polygones classé en grandeurs et mesures. Les 108 lignes de 13B.1 et les neuf identifiants du pilote restent inchangés. Sur les 297 lignes encore sans rattachement après 13A bis, 176 restent hors mission. La réserve sur l’exhaustivité historique de 13A demeure.

Source officielle consultée pour l’année 2026–2027, [BO nº 41 du 31 octobre 2024, MENE2415135A](https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A), [annexe 4](https://www.education.gouv.fr/sites/default/files/document/Annexe%204%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20du%20cycle%202-403821.pdf#page=25), applicable depuis la rentrée 2025. Les codes M2 sont des identifiants internes. Les liens de page sont conservés dans chaque ligne. La comparaison des formulations après normalisation des espaces, accents et ponctuation retrouve 119 libellés continus. Les deux autres sont répartis entre les pages 25–26 (CP, m et cm) et 34–35 (CE1, repérage). Les deux fragments de chacun ont été contrôlés dans le texte de l’annexe.

| Domaine | CP | CE1 | CE2 | Total | Outillés | Partiels |
|---|---:|---:|---:|---:|---:|---:|
| Grandeurs et mesures, p. 25–31 | 17 | 23 | 26 | 66 | 34 | 32 |
| Espace et géométrie, p. 32–36 | 18 | 17 | 13 | 48 | 7 | 41 |
| Organisation et gestion de données, p. 37–38 | 2 | 2 | 3 | 7 | 3 | 4 |
| Total | 37 | 42 | 42 | 121 | 44 | 77 |

Une ligne « Outillé » propose une tâche fermée qui sollicite directement le résultat ciblé. Une ligne « Partiel » propose une préparation ou une composante de la tâche et décrit le complément à réaliser avec un adulte. Exemple pour le CE2, compter les faces manquantes prépare le travail sur le patron. Seul le pliage permet de vérifier la construction. Un objectif peut mobiliser plusieurs clés et une banque peut servir plusieurs objectifs.

## Activités et supports

[Banques archivées](Banques-13B2.csv) · [Catalogue](../lot-4/catalogue-2026-2027.csv) · [Notices et leçons](../../v2/src/content/space.js) · [Générateurs](../../v2/src/engine/space.js) · [Figures](../../v2/src/engine/figures.js).

| Classe | Outillés | Partiels | Activités | Banques | Entrées |
|---|---:|---:|---:|---:|---:|
| CP | 8 | 29 | 14 | 42 | 498 |
| CE1 | 18 | 24 | 15 | 45 | 545 |
| CE2 | 18 | 24 | 14 | 42 | 511 |
| Total | 44 | 77 | 43 | 129 | 1 554 |

Les 18 modèles sont déclinés par classe sur trois paliers. Les trois modes réutilisent les mêmes données. Les indices restent en dehors des évaluations. Les réponses numériques peuvent être saisies seules dans l’unité demandée. Une unité incompatible est refusée. Les choix numérotés attendent un numéro. Les fiches et corrigés utilisent le même calcul et le même modèle de dessin que les séances.

- **CP** — Mesures en centimètres et mètres, comparaison sur balance, monnaie en euros entiers, heures entières, premiers solides et figures, alignement, déplacements et dénombrement. Faire recueillir les données d’une enquête avant de proposer la lecture des tableaux et barres.
- **CE1** — Kilomètre, kilogramme et gramme, euros et centimes, quarts et demi-heures, durées dans une journée, pyramide et angles droits. Réserver les activités monétaires à virgule à partir de la période 3. Faire manipuler une horloge et une équerre.
- **CE2** — Millimètre, décimètre, tonne, capacités et périmètres, calculs monétaires et durées à la minute, patron, losange et symétrie. Vérifier la pose manuscrite des calculs, le report au compas et les axes horizontaux en complément du travail sur axe vertical.

Les 803 entrées illustrées utilisent des tracés vectoriels. Les cotes et graduations indiquent les mesures. La taille physique à l’écran ou sur une impression redimensionnée ne fait pas foi. Les plans suivent une orientation fixe. Pour les tableaux, vérifier les deux titres et la cohérence des effectifs. Pour les barres, faire expliciter l’origine et le pas. Les descriptions textuelles du CSV sont destinées à la relecture. Certaines précisent des propriétés visibles de la figure. Vérifier l’équivalence de la tâche avec un lecteur d’écran.

## Contrôles et réserves

- Les 129 banques n’ont aucun doublon interne. Les signatures sont disjointes entre les trois difficultés d’un même couple classe–activité. Après regroupement interclasses, 1 330 signatures subsistent. L’identité inclut la figure. Des formulations proches et des exercices de même structure restent possibles. La plus petite banque, litres en décilitres, a cinq variantes. Privilégier les séries courtes.
- Le contrôle des acquis antérieurs compare les notices, les leçons et les questions sérialisées dans l’ordre du catalogue interactif. Les 729 banques et 51 123 entrées de `f4a65fc` donnent la même empreinte SHA-256 après intégration, `ce117f406c84b5c942d72e775555e4d8271f7c794caf293847118706575f694c`.
- Les [contrôles numériques](../../v2/tests/unit/oracle-space.js) vérifient les relations de calcul, les unités et la cohérence des choix selon le type d’exercice. Les [tests complémentaires](../../v2/tests/unit/space.test.js) portent sur les fichiers, les variantes, les unités, les tracés, les horloges, les barres, la reprise et la pagination. Les [quatre parcours navigateur](../../v2/tests/browser/space.spec.js) couvrent une séance hors ligne par classe et les PDF A4 séparés. La régression complète relève du workflow Vérifications V2 de la PR nº 5.
- Pour la relecture, filtrer la matrice par classe et clé, puis la banque par classe, clé et palier. Résoudre les exercices avant de consulter les corrections. Consigner dans une copie séparée la clé, le palier, le rang, l’avis motivé et le visa daté du relecteur. Aucune donnée d’enfant. L’estimation, le vocabulaire, les gestes, l’usage d’instruments et l’impression réelle restent à valider.

## Reprise

Depuis `v2`, vérifier les fichiers par `node scripts/space.mjs --check`. Pour les régénérer, utiliser `node scripts/space.mjs` et `node scripts/catalogue.mjs`. Les originaux 13A restent dans leur dossier. Les fichiers de ce lot sont des compléments. Contrôle standard, 0 € engagé. PR nº 5 en brouillon. Aucune fusion ni aucun déploiement. Attendre la validation du chef de projet avant 13B.3.
