# Lumélan V2 · Données, probabilités et pensée informatique

La mission traite les **38 lignes 13C.3** de la matrice des 666 objectifs du cycle 3. Elle suit les pages 24 à 26 et 28 de l’annexe de mathématiques de l’arrêté du 10 avril 2025. Le nouveau programme s’applique au CM1 et en 6e depuis 2025–2026 et au CM2 depuis 2026–2027. [Arrêté, art. 3](https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A) · [Annexe de mathématiques](https://www.education.gouv.fr/sites/default/files/programme-de-math-matiques-pour-le-cycle-3-439827.pdf#page=24) · [Feuille de route](../lot-13c0/Feuille-de-route.md)

| Classe | Domaine | Total | Directs | Partiels | Non outillés | Rattachements croisés |
|---|---|---:|---:|---:|---:|---:|
| CM1 | Données et probabilités | 9 | 8 | 1 | 0 | 0 |
| CM1 | Pensée informatique | 4 | 1 | 3 | 0 | 4 |
| CM2 | Données et probabilités | 9 | 7 | 2 | 0 | 0 |
| CM2 | Pensée informatique | 4 | 1 | 3 | 0 | 4 |
| 6e | Données et probabilités | 8 | 5 | 3 | 0 | 0 |
| 6e | Pensée informatique | 4 | 4 | 0 | 0 | 0 |
| **Total** | | **38** | **26** | **12** | **0** | **8** |

Un rattachement direct correspond à une tâche fermée qui exerce l’objectif sur le support proposé. Un rattachement partiel indique une tâche préparatoire et une réalisation à observer en atelier. Les huit synthèses du cours moyen réutilisent les banques de programmes de calcul et de suites de 13C.1, ainsi que les trajets et instruments de 13C.2. La matrice pointe vers les identifiants déjà attribués. Les ateliers prolongent ces activités par des trajets sur plan élargi, une recherche de termes éloignés et des constructions effectives. [Matrice et rattachements](Objectifs-13C3.csv) · [Bilan par classe et domaine](Bilan-13C3.csv)

## Progression et parcours

- **CM1.** Réinvestir les tableaux et diagrammes en barres du cycle 2. Lire des valeurs sur un repère, construire une représentation à partir d’un relevé et résoudre des problèmes sur des données. Distinguer une expérience aléatoire d’un résultat déterminé. Comparer les chances qualitativement et reconnaître que deux résultats possibles peuvent avoir des chances différentes.
- **CM2.** Lire des diagrammes circulaires gradués et relier une part à un effectif. Exprimer « a chances sur b » avec toutes les issues au dénominateur, organiser un double tirage et constater l’indépendance dans une expérience avec remise. Une expérience matérielle compare la situation sans remise.
- **6e.** Choisir un protocole, consigner des mesures et filtrer selon un critère simple ou composé. Distinguer probabilité calculée et fréquence observée. La correction accepte les fractions, décimaux et pourcentages exactement équivalents. Les instructions N, E, S et O servent à exécuter des séquences, dérouler des répétitions et vérifier plusieurs chemins de longueur imposée. L’activité contrôle uniquement des déplacements sur quatre colonnes et quatre lignes, avec huit instructions au plus.

Les **3 notions, 17 modèles et 21 banques** ajoutent **948 entrées et 721 signatures distinctes**. Les questions rejoignent les leçons, les trois modes de séance, les devoirs et les fiches imprimables. Les tableaux, graphiques et plans réutilisent le dessin commun à l’écran et à l’impression, avec une description textuelle. Les neuf ateliers sont accessibles dans Mes leçons. Les relevés réels, la manipulation et la justification se font avec un adulte, sans note automatique. [Inventaire](Banques-13C3.csv) · [Ateliers](Ateliers.md) · [Fiches A4 et corrigés](Exemples-A4.pdf)

## Contrôles et reproductibilité

- `node scripts/data-cycle.mjs --check` vérifie les rattachements, les trois paliers, la reprise des questions, les indices et les exports. Il retrouve les **62 699 entrées**, les 1 233 banques et les leçons de référence de `4430be1`, avec la même empreinte SHA-256.
- `node scripts/data-cycle.mjs --oracle | python3 scripts/check-data-cycle.py` contrôle indépendamment les **948 réponses**, les **663 figures** et l’existence de chemins équivalents dans les **29 exercices de production de chemins**. Il vérifie notamment les graduations, les secteurs des diagrammes, la distinction fréquence/probabilité, les listes sans doublon et les cases traversées.
- `node scripts/export-data-cycle-pdf.mjs` produit le livret avec la pagination et les polices existantes. Les fiches et les corrigés sont sur des pages séparées. La régression complète inclut la reprise et la concurrence de 13C.1 ainsi que les nouveaux parcours hors connexion. [Exemples en texte](Exemples.md) · [Tests navigateur](../../v2/tests/browser/data-cycle.spec.js)

## Réserves et reprise

Les réserves précédentes restent ouvertes, notamment les essais sur appareils physiques, avec lecteurs d’écran et à l’impression réelle, la voix locale, le stockage et la restauration en conditions réelles, les visas enseignants et l’exhaustivité historique de 13A. Les expériences et relevés réels restent à observer en atelier. Budget engagé de **0 €**. La PR nº 5 reste en brouillon. La production 13C.4 attend la validation du chef de projet. [Réserves et recette](../lot-13b5/Recette-cycle2.md)
