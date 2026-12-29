# Lumélan · 13B.4 — Lecture, écriture et oral au cycle 2

La mission rattache 110 objectifs du CP au CE2. Elle livre 10 modèles d’exercices interactifs et 8 modèles d’ateliers avec un adulte. Chaque modèle est décliné dans les trois classes.

## Référentiel et couverture

La sélection repose sur les 1 967 lignes de la matrice consolidée de `f4a65fc`. Elle retient les lignes de français du cycle 2 dans les domaines Lecture, Écriture et Oral. Les 110 formulations ont été rapprochées du texte de l’annexe 3 après normalisation des césures, espaces, accents et signes pour ce contrôle documentaire. Les références PDF sont conservées à la ligne. Le BO nº 41 du 31 octobre 2024 s’applique depuis la rentrée 2025. [Matrice consolidée](../lot-13a/README.md) · [BO MENE2415135A](https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A) · [Annexe 3](https://www.education.gouv.fr/sites/default/files/document/Annexe%203%20%E2%80%93%20Programme%20de%20fran%C3%A7ais%20du%20cycle%202-403818.pdf)

| Domaine | CP | CE1 | CE2 | Total | Outillés | Partiels | Non outillables automatiquement |
|---|---:|---:|---:|---:|---:|---:|---:|
| Lecture et compréhension | 24 | 17 | 17 | 58 | 9 | 28 | 21 |
| Écriture | 16 | 16 | 4 | 36 | 0 | 31 | 5 |
| Langage oral | 6 | 5 | 5 | 16 | 0 | 3 | 13 |
| **Total** | **46** | **38** | **26** | **110** | **9** | **62** | **39** |

Une ligne outillée sollicite directement un résultat vérifiable, comme identifier un référent ou interpréter un indice. Une ligne partielle dispose d’une tâche fermée et précise la dimension à travailler avec l’enseignant. Les 39 autres lignes disposent de consignes ou de critères d’observation, par exemple pour le geste cursif, le choix d’œuvres intégrales, la lecture à voix haute ou la prise de parole. Les trois objectifs d’écoute du pilote 13B.0 sont complétés par de nouveaux messages, sans remplacer le pilote. Les visas pédagogiques restent à renseigner.

| Classe | Activités notables par le moteur | Banques | Entrées | Ateliers avec un adulte |
|---|---:|---:|---:|---:|
| CP | 10 | 30 | 240 | 8 |
| CE1 | 10 | 30 | 241 | 8 |
| CE2 | 10 | 30 | 237 | 8 |
| **Total** | **30** | **90** | **718** | **24** |

Les 718 entrées représentent **494 signatures distinctes** après regroupement interclasses. Les signatures distinguent les séries, les questions ou les stimuli, y compris les textes de dictée. Des situations de même structure peuvent partager une partie du vocabulaire et certains textes servent à plusieurs questions. Les banques comptent de 7 à 11 entrées. Des séries courtes facilitent la variation.

## Supports et limites de la correction

- **Lecture.** Lettres scriptes, graphies dans des mots, assemblage écrit de syllabes, lettres muettes, lecture de récits, consignes et documentaires. Au CE2, des textes théâtraux et poétiques complètent le corpus. Les reprises pronominales, la chronologie et les indices d’inférence sont travaillés sur des textes originaux. Au CP, les très courts modèles et les lettres ne couvrent qu’une partie de la progression des CGP. L’adulte choisit les mots déjà déchiffrables et utilise les récits en lecture accompagnée si nécessaire. La matrice signale les longueurs à observer dans les textes de fin d’année. La fluence, l’expression et les liaisons sont observées par un adulte.
- **Écriture.** La copie et la dictée évaluent la transcription du modèle, les accords et les signes demandés. Les apostrophes usuelles, les espaces typographiques et les accents Unicode équivalents sont acceptés. Les accents, les lettres et la casse explicitement demandée restent contrôlés. Des exercices ordonnent des groupes, transforment une phrase prototypique ou insèrent un connecteur. Les ateliers imprimables proposent des exemples de gestes cursifs, des lignes de copie, des consignes de production progressive et des repères d’autocorrection. L’enseignant montre le geste, le lignage et les majuscules de la classe. La lisibilité et la qualité d’un texte libre relèvent de la relecture humaine.
- **Oral.** Les questions vérifient le repérage d’une consigne ou l’interprétation d’un court message. Les ateliers avec un adulte prévoient l’exécution de consignes, la reformulation, une illustration à décrire, la récitation et des échanges. Leur réalisation et la qualité de l’expression font l’objet d’un retour humain, sans note automatique. Allonger progressivement les temps d’écoute en classe, jusqu’au repère de cinq minutes au CE2.

Le lecteur reprend le mécanisme local préexistant. Une voix française déclarée locale par le navigateur est nécessaire pour écouter en autonomie. Dans les trois modes, le texte dicté ou entendu est réservé à la synthèse pendant la séance, et la validation reste verrouillée jusqu’à la fin de la lecture et la confirmation. À la reprise, une nouvelle écoute est demandée. Le moteur corrige la réponse saisie ou le choix, sans mesurer le volume, l’attention ni la voix de l’enfant. Sur papier, l’adulte lit le texte du corrigé en le gardant hors de vue. Les tests ont simulé une voix locale et un appareil ne proposant que des voix distantes ou non françaises. Dans le Chromium de contrôle en mode hors connexion, aucune voix française locale réelle n’était disponible. Un essai d’écoute physique sur les appareils utilisés en classe reste nécessaire.

## Contrôles et reprise

L’oracle ciblé contrôle les associations graphies-mots, l’assemblage des syllabes, la position des actions dans les consignes, les clés de correction et la cohérence des étiquettes d’ordre. La revue des textes a vérifié le vocabulaire, l’unicité de la réponse dans les choix et les liens entre questions et passages. Les tests vérifient l’absence de divulgation préalable du texte dicté, la confirmation attachée à la vue de séance, le refus d’une voix distante, les variantes de saisie et les PDF A4. Les ateliers s’ouvrent dans **Leçons → Français → Ateliers avec un adulte**. Ils s’impriment via le bouton A4 ou la fonction d’impression du navigateur. [Oracle](../../v2/tests/unit/oracle-literacy.js) · [Tests unitaires](../../v2/tests/unit/literacy.test.js) · [Parcours navigateur](../../v2/tests/browser/literacy.spec.js)

Les 981 banques, 54 451 entrées antérieures, notices et leçons ont la même empreinte sérialisée à `c83c8ce` et après intégration, `821898496cbcfa71efc0f0580466345e5bafb89f0be87f96adbcad7f043cf968`. Les fichiers originaux de 13A et les référentiels des lots précédents ont été conservés.

- Les exports durables sont reproductibles. Depuis `v2`, utiliser `node scripts/literacy.mjs --check` pour les vérifier et `node scripts/literacy.mjs` pour les régénérer. [Matrice par objectif](Objectifs-13B4.csv) · [Banques et corrigés](Banques-13B4.csv) · [Ateliers et critères](Ateliers-13B4.csv)
- Les textes, dessins et consignes sont originaux et versionnés avec leurs sources. Les exemples PDF se régénèrent par les parcours A4. [Textes](../../v2/src/content/literacy-texts.js) · [Banques](../../v2/src/content/literacy-bank.js) · [Ateliers](../../v2/src/content/literacy-workshops.js) · [Illustrations et impression](../../v2/src/app/literacy-workshops.js)
- La relecture enseignante, les voix et conditions d’écoute réelles, les gestes, les lectures d’œuvres intégrales, l’impression physique, les usages avec lecteur d’écran et l’exhaustivité historique de 13A restent à vérifier. Les réserves des missions antérieures restent ouvertes.
- Budget engagé de 0 €. Régression sur la PR nº 5 en brouillon. Jalon soumis à validation du chef de projet avant 13B.5.
