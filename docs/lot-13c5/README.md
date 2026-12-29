# Lumélan V2 · 13C.5 · Lecture, écriture, oral et culture littéraire

La mission traite **159 des 666 lignes** du cycle 3. Le périmètre couvre les pages 3 à 13 de l’annexe de français. L’arrêté s’applique au CM1 et en 6e depuis la rentrée 2025 et au CM2 depuis la rentrée 2026. La matrice conserve, à la ligne, les références et les visas enseignants. [Feuille de route 13C.0](../lot-13c0/Feuille-de-route.md) · [Arrêté, art. 3](https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A) · [Annexe de français](https://www.education.gouv.fr/sites/default/files/programme-de-fran-ais-pour-le-cycle-3-439824.pdf#page=3)

| Domaine | CM1 | CM2 | 6e | Directs | Partiels | Atelier accompagné |
|---|---:|---:|---:|---:|---:|---:|
| Lecture | 19 | 17 | 27 | 15 | 10 | 38 |
| Écriture | 12 | 12 | 14 | 0 | 29 | 9 |
| Oral | 14 | 14 | 13 | 0 | 0 | 41 |
| Culture littéraire et artistique | 6 | 6 | 5 | 0 | 17 | 0 |
| **Total** | **51** | **49** | **59** | **15** | **56** | **88** |

Un objectif **directement outillé** est exercé par une réponse vérifiable sur un support délimité. Un objectif **partiellement outillé** associe un exercice préparatoire à un atelier. Les **88 objectifs sans correction automatique** disposent de supports et de critères d’observation. Il reste à observer les lectures intégrales, la fluence, la copie manuscrite, les productions libres, l’écoute et les prestations orales. [Matrice par objectif](Objectifs-13C5.csv) · [Bilan par classe et domaine](Bilan-13C5.csv)

## Corpus et progression

- **CM1.** Les pratiques du CE2 sur les reprises, l’ordre du récit et les indices mènent au repérage de la source, aux inférences simples et à la distinction entre récit, théâtre et poésie. Les activités d’écriture travaillent le tri d’informations, le brouillon et les premières relectures raisonnées. Le carnet de lecteur prévoit au moins deux œuvres du patrimoine et cinq ouvrages de jeunesse.
- **CM2.** Les textes et documents composites demandent de combiner des informations et de restituer l’essentiel. Les ateliers ajoutent la comparaison, le dialogue, la précision des reprises et le retour d’un pair. Le carnet prévoit au moins trois œuvres du patrimoine et quatre ouvrages de jeunesse.
- **6e.** Les passages originaux couvrent les récits des origines, la poésie, les ruses au théâtre, l’aventure et la rencontre avec les monstres. Ils font travailler le croisement de documents, l’inférence, l’interprétation justifiée et la synthèse. Le carnet prévoit trois œuvres du patrimoine étudiées intégralement en classe et au moins trois œuvres complètes en lecture cursive choisies avec le professeur.

Les **19 supports originaux** regroupent récits, contes, fable, poèmes, théâtre et documents composites fictifs. Les ateliers réutilisent une scène originale de 13B.4 et sa description pour travailler l’image fixe. Les extraits et la scène sont versionnés avec leurs sources. Les œuvres complètes du parcours de lecteur sont choisies en classe. [Inventaire et origine des textes](Corpus-13C5.csv) · [Corpus CM](../../v2/src/content/reading-passages-cm.js) · [Corpus 6e](../../v2/src/content/reading-passages-college.js)

Les deux notions ajoutent **222 entrées, 186 signatures distinctes, 9 modèles et 18 banques**. Les trois paliers sont disponibles dans les trois modes, le parcours par classe, les leçons, les devoirs et l’impression A4. Les questions distinguent le repérage explicite, l’inférence et l’interprétation. Les réponses courtes admettent des variantes défendables, tandis que les transformations préservent les accents et la casse demandés. Les interprétations ouvertes accueillent en atelier plusieurs lectures appuyées sur des indices. [Inventaire des banques](Banques-13C5.csv)

Les **28 ateliers** proposent notamment des modèles de copie, des grilles de relecture, un carnet de lecteur, une mise en voix et un débat. Les repères de fluence de 110, 120 et 130 mots correctement lus par minute sont proposés à l’adulte pour observation au CM1, au CM2 et en 6e. Les ateliers d’écoute et de dictée reprennent la lecture par un adulte prévue en 13B.4. La feuille élève est séparée du texte réservé à l’adulte, à l’écran et à l’impression. Les exercices et ateliers sont réalisables hors connexion et la voix française locale reste une fonction existante, facultative pour ce lot. [Ateliers et grilles](Ateliers.md) · [Fiches et corrigés A4](Exemples-A4.pdf) · [Exemples de copie et dictée A4](Ateliers-A4.pdf)

## Contrôles et reprise

- `node scripts/reading-cycle.mjs --check` vérifie les 159 rattachements, les 222 réponses, les 98 variantes et les 304 distracteurs, ainsi que l’accès aux banques, la reprise et la pagination. Les 114 questions sur texte disposent d’un appui vérifié dans leur passage. Le contrôle retrouve les **64 686 entrées**, les 1 290 banques et les leçons de référence de `4a2196a`, avec la même empreinte SHA-256.
- `node scripts/reading-cycle.mjs --oracle | python3 scripts/check-reading-cycle.py` compare 38 cas à des clés et justifications relues séparément, deux sur chacun des 19 supports. La revue cible les références à plusieurs documents, les reprises, les inférences et les interprétations. [Contre-audit](Contre-audit.tsv)
- Les tests ciblés couvrent la projection des supports sans corrigé, les variantes, les graphies, le parcours clavier de l’adulte, la séparation des pages imprimées et le retour au texte dans le corrigé. Les exemples A4 se régénèrent avec `node scripts/export-reading-cycle-pdf.mjs`. [Tests ciblés](../../v2/tests/unit/reading-cycle.test.js) · [Tests navigateur](../../v2/tests/browser/reading-cycle.spec.js)

Les visas enseignants, l’exhaustivité historique de 13A, la voix française locale réelle, la recette sur appareils physiques, sur imprimantes et avec lecteurs d’écran, ainsi que la recette physique du stockage et de la restauration restent ouverts. Le geste manuscrit, les œuvres lues en entier et la qualité des prestations s’observent en situation. Les originaux Excel et CSV de 13A et la V1 sont conservés. [Réserves et recette](../lot-13b5/Recette-cycle2.md)

Le budget engagé est de **0 €**. Le chantier reste sur la branche de travail de la PR nº 5 en brouillon. La mission 13C.6 attend la validation du chef de projet. [Vérifications GitHub](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks)
