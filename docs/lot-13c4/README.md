# Lumélan V2 · 13C.4 · Étude de la langue au cycle 3

La mission traite **122 des 666 lignes** de la matrice du cycle 3. Elle suit les pages 14 à 21 de l’annexe de français de l’arrêté du 10 avril 2025. Le programme s’applique au CM1 et en 6e depuis la rentrée 2025, et au CM2 depuis la rentrée 2026. La production porte sur la grammaire, la conjugaison, l’orthographe et le vocabulaire. [Feuille de route 13C.0](../lot-13c0/Feuille-de-route.md) · [Arrêté, art. 3](https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A) · [Annexe de français](https://www.education.gouv.fr/sites/default/files/programme-de-fran-ais-pour-le-cycle-3-439824.pdf#page=14)

| Classe | Domaine de la matrice | Objectifs | Directs | Partiels | Non outillés |
|---|---|---:|---:|---:|---:|
| CM1 | Grammaire et orthographe | 41 | 34 | 7 | 0 |
| CM1 | Vocabulaire | 9 | 6 | 3 | 0 |
| CM2 | Grammaire et orthographe | 32 | 28 | 4 | 0 |
| CM2 | Vocabulaire | 8 | 5 | 3 | 0 |
| 6e | Grammaire et orthographe | 23 | 20 | 3 | 0 |
| 6e | Vocabulaire | 9 | 4 | 5 | 0 |
| **Total** | | **122** | **97** | **25** | **0** |

Un objectif directement outillé dispose d’une tâche fermée qui l’exerce. Un objectif partiellement outillé dispose d’un entraînement ciblé et d’un atelier pour observer le transfert, le réemploi durable, les stratégies autonomes ou la production libre. Les 25 lignes partielles indiquent chacune ce que l’adulte doit encore observer. Les résultats d’une séance estiment la réussite sur les seules tâches proposées. [Matrice des rattachements](Objectifs-13C4.csv) · [Bilan par classe et domaine](Bilan-13C4.csv)

## Progression

- **CM1.** Des acquis du CE2 sur le sujet et le verbe, les accords courants et les familles de mots, on passe aux types et formes de phrases, aux manipulations, au COD et au COI prototypiques, à la chaîne d’accords et au passé composé. Les verbes fréquents sont aussi travaillés au présent, à l’imparfait et au futur.
- **CM2.** Le sujet inversé, les compléments circonstanciels de temps, de lieu et de cause, l’attribut, les expansions du nom et les phrases à plusieurs verbes conjugués élargissent l’analyse. Les exercices introduisent le passé simple et le plus-que-parfait. L’accord avec avoir s’exerce avec un COD postposé, un pronom personnel antéposé ou un antécédent simple repris par « que ».
- **6e.** Les exercices distinguent juxtaposition, coordination et subordination, précisent les reprises pronominales et raisonnent sur les accords. Ils réinvestissent les temps composés, travaillent les valeurs temporelles et introduisent le conditionnel et l’impératif présents. Pour l’accord avec avoir, les cas antéposés se limitent au pronom personnel. Les textes courts sont originaux.

Les **4 notions, 25 modèles et 36 banques** ajoutent **1 039 entrées et 876 signatures distinctes**. Les trois paliers combinent QCM, identification de groupes, lacunes, corrections et transformations bornées. Les 14 verbes des paradigmes comprennent les irréguliers cités par le programme, être et avoir, ainsi que deux verbes de chacun des premier et deuxième groupes. Les exercices sur pouvoir prennent en compte l’absence d’impératif. Pour vouloir, la consigne indique la forme de politesse à produire. [Inventaire des banques et paliers](Banques-13C4.csv) · [Pouvoir, Académie française](https://www.dictionnaire-academie.fr/article/A9P3829) · [Vouloir, Académie française](https://www.dictionnaire-academie.fr/article/A9V1230)

Les banques rejoignent le parcours par classe, l’exploration, les leçons, l’apprentissage, l’entraînement, l’évaluation, les fiches et les devoirs. Les neuf ateliers avec un adulte sont consultables et imprimables depuis Mes leçons. Ils couvrent notamment l’intonation interrogative, la recherche en dictionnaire, le réemploi des mots et la relecture. Le vocabulaire peut s’appuyer sur un dictionnaire papier ou local. Aucune ressource distante ou audio n’est requise pour ces tâches. [Ateliers et repères de relecture](Ateliers.md) · [Trois fiches A4 et leurs corrigés](Exemples-A4.pdf)

## Contrôles et reproductibilité

- `node scripts/language-cycle.mjs --check` vérifie les 122 rattachements, les leçons, les trois paliers, la reprise, les devoirs et la pagination. Les 63 647 entrées, les 1 254 banques et les leçons de référence de `17ebb09` sont identiques, avec la même empreinte SHA-256. Les 1 039 corrigés, les 44 variantes et les 363 distracteurs sont contrôlés, avec rapprochement des signatures partagées entre niveaux scolaires. Le script régénère les pièces de synthèse lorsque l’option est omise.
- `node scripts/language-cycle.mjs --oracle | python3 scripts/check-language-cycle.py` compare 627 formes à une table de formes entières indépendante du générateur. Le contrôle porte sur les six personnes des temps étudiés, les trois personnes de l’impératif, le choix des auxiliaires et les accords avec être. [Table de référence](Paradigmes-de-controle.tsv)
- Les tests ciblés couvrent les variantes admises, l’exigence des accents, les espaces typographiques, le point d’interrogation et les accords. Les tests navigateur couvrent une évaluation hors connexion, un atelier accessible au clavier et l’export de fiches et corrigés séparés dans les trois classes. Le livret de six pages A4 est reproductible avec `node scripts/export-language-cycle-pdf.mjs`. [Tests ciblés](../../v2/tests/unit/language-cycle.test.js) · [Tests navigateur](../../v2/tests/browser/language-cycle.spec.js)
- Références lexicales pour les exemples d’étymologie et de changement de sens. [Chronomètre, Académie française via le CNRTL](https://www.cnrtl.fr/definition/academie9/chronom%C3%A8tre) · [Souris, Académie française](https://www.dictionnaire-academie.fr/article/A9S2321)

## Réserves et reprise

Les visas enseignants, l’exhaustivité historique de 13A, la voix française locale réelle, les essais sur appareils physiques, avec lecteurs d’écran et à l’impression réelle restent ouverts. La recette physique du stockage et de la restauration est également maintenue. L’oral, l’écriture libre, le réemploi durable et les justifications ouvertes restent à apprécier par une personne. [Recette et réserves précédentes](../lot-13b5/Recette-cycle2.md)

Le budget engagé est de **0 €**. Les originaux de 13A, la V1 et les tests de concurrence de 13C.1 sont conservés. Le chantier reste sur la branche de travail de la PR nº 5 en brouillon. La mission 13C.5 attend la validation du chef de projet. [PR nº 5 et vérifications](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks)
