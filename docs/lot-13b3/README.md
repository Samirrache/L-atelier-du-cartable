# Lumélan · 13B.3 — Étude de la langue au cycle 2

La mission rattache 72 objectifs du CP au CE2. Une tâche fermée sollicite directement le résultat attendu pour 28 objectifs. Les 42 objectifs partiels associent un exercice à un complément proposé à l’enseignant. Deux objectifs du CE2 relèvent d’un suivi en classe. Tous les visas restent à renseigner.

## Périmètre et sources

La sélection reprend les lignes de français du CP, du CE1 et du CE2 classées « Grammaire et orthographe » ou « Vocabulaire » dans la matrice de 1 967 lignes au commit `f4a65fc`. Les 72 formulations correspondent à celles des pages PDF 16–19 et 20–22 de l’annexe 3 après normalisation des césures, espaces, signes et accents pour le rapprochement documentaire. Les exercices conservent l’orthographe des mots. Le programme du BO nº 41 du 31 octobre 2024 s’applique depuis la rentrée 2025. La matrice indique la classe, l’identifiant d’origine, la page et le lien direct. [BO MENE2415135A](https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A) · [Annexe 3](https://www.education.gouv.fr/sites/default/files/document/Annexe%203%20%E2%80%93%20Programme%20de%20fran%C3%A7ais%20du%20cycle%202-403818.pdf#page=16)

| Domaine 13B.3 | CP | CE1 | CE2 | Total |
|---|---:|---:|---:|---:|
| Grammaire | 8 | 5 | 6 | 19 |
| Conjugaison | 2 | 2 | 2 | 6 |
| Orthographe lexicale et grammaticale | 5 | 5 | 4 | 14 |
| Vocabulaire | 9 | 10 | 14 | 33 |
| **Total** | **24** | **22** | **26** | **72** |

Onze objectifs de la section officielle « Vocabulaire » relèvent ici de l’orthographe, notamment la mémorisation de graphies et les accents. Le total d’orthographe comprend aussi les accords dans le groupe nominal. La matrice conserve le libellé du domaine 13A, ce qui permet de vérifier cette ventilation. Les 110 lignes de lecture, d’écriture et d’oral restent hors périmètre. Trois identifiants de grammaire étaient déjà abordés par le pilote 13B.0. Les nouveaux exercices complètent ces usages.

| Classe | Directs | Partiels | Non outillables | Activités | Banques | Entrées |
|---|---:|---:|---:|---:|---:|---:|
| CP | 7 | 17 | 0 | 13 | 39 | 380 |
| CE1 | 10 | 12 | 0 | 14 | 42 | 578 |
| CE2 | 11 | 13 | 2 | 14 | 42 | 816 |
| **Total** | **28** | **42** | **2** | **41** | **123** | **1 774** |

Le répertoire lexical personnel (`CE2-F2-19.00`) et la restitution orale du corpus étudié (`CE2-F2-19.16`) sont documentés avec une modalité d’observation en classe. La mémorisation orthographique, le réemploi libre, la dictée, certaines transformations et la consultation d’un dictionnaire demandent la tâche complémentaire indiquée dans la matrice.

## Exercices et relecture

Les 14 modèles produisent **1 058 signatures distinctes** après regroupement interclasses. Les signatures représentent des situations d’exercice. Par exemple, conjuguer un même verbe avec deux personnes différentes produit deux entrées. Le plus petit ensemble compte six variantes. Limiter la taille des séries sur ces ensembles.

- Au CP, la conjugaison évaluable porte sur « être » et « avoir » au présent. La relation sujet-verbe s’exerce avec des transformations simples. Le classement de mots et les exemples concrets soutiennent le vocabulaire.
- Au CE1, « être », « avoir » et quatre verbes du premier groupe sont travaillés au présent, à l’imparfait, au futur et au passé composé. Le premier groupe s’étudie aussi par le radical, la terminaison et l’infinitif.
- Au CE2, les quatre temps comprennent les huit verbes irréguliers attendus. Le passé composé d’« aller » et de « venir » indique le genre du sujet quand la forme du participe en dépend. Les accords irréguliers et les usages lexicaux en contexte complètent les activités.
- Les exercices incluent QCM, réponses libres cadrées, textes à trous, associations, classements, remises en ordre et corrections. Les trois indices sont réservés à l’apprentissage et à l’entraînement. Les propositions de QCM figurent sur la fiche. Les ensembles à associer ou ordonner restent réalisables au crayon.
- La correction accepte les variantes documentées, par exemple « je peux » et « je puis », ainsi que les apostrophes clavier ou typographiques et les accents saisis sous forme décomposée. Les accents et marques d’accord restent exigés. Les corrections de phrases entières contrôlent explicitement la majuscule et le signe final. Pour un énoncé ouvert, la matrice renvoie à l’observation enseignante.

## Contrôles et reprise

L’oracle indépendant reconstitue les formes verbales du CE1 et du CE2 à partir des radicaux, terminaisons et auxiliaires. Il contrôle aussi le nombre de solutions des QCM, la ponctuation des transformations, la bijection des associations et l’ordre alphabétique. La revue des exemples a vérifié le contexte des graphies et le caractère univoque des consignes fermées. Les contrôles ciblés couvrent aussi les variantes de saisie, le carnet d’erreurs, la reprise de séance, les interactions au clavier et les fiches A4. [Oracle](../../v2/tests/unit/oracle-french.js) · [Tests unitaires](../../v2/tests/unit/french-cycle.test.js) · [Parcours navigateur](../../v2/tests/browser/french-cycle.spec.js)

Les 858 banques préexistantes, leurs notices, leurs leçons et leurs 52 677 entrées donnent la même empreinte de contrôle à la révision `76065c0` et après intégration. Empreinte du corpus sérialisé dans l’ordre du catalogue interactif, `60c97613f83216e2e0e63493a4bd750986aa0f92ecb7ef632a5ac0ba2aacdc9d`.

- Matrice, banque d’exercices et sources archivées conformément à `AGENTS.md`. Les PDF exemples sont reproductibles à partir du parcours A4. [Matrice des objectifs](Objectifs-13B3.csv) · [Banques](Banques-13B3.csv) · [Données de rattachement](../../v2/src/content/french-cycle.js) · [Grammaire et conjugaison](../../v2/src/content/french-grammar.js) · [Orthographe et vocabulaire](../../v2/src/content/french-words.js)
- Depuis `v2`, exécuter `node scripts/french-cycle.mjs --check` pour vérifier les exports. Pour régénérer les deux CSV et le catalogue, utiliser `node scripts/french-cycle.mjs` puis `node scripts/catalogue.mjs`.
- La relecture enseignante reste à consigner. Tester le réemploi avec d’autres textes, la dictée réelle, la fluence orale, l’impression physique et les conditions d’usage avec un lecteur d’écran. La réserve sur l’exhaustivité historique de 13A et les réserves des missions précédentes restent ouvertes.
- Régression complète dans la PR nº 5 en brouillon. Budget engagé de 0 €. Jalon soumis à la validation du chef de projet avant 13B.4.
