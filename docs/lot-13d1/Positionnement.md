# Positionnement annuel du BO 2020 · 606 projections

L’année scolaire de référence est **2026–2027**. Le BO 2026 sert déjà en 5e. La 4e et la 3e relèvent du BO 2020 jusqu’aux rentrées 2027 et 2028 respectivement. La date de consultation est le **28 décembre 2026 UTC**. [Arrêté 2026, article 3](https://www.education.gouv.fr/bo/2026/Hebdo10/MENE2602912A) · [Calendrier et dates](../lot-13d0/Calendrier-et-sources.md)

| Qualification pour 2026–2027 | 4e | 3e | Ensemble |
|---|---:|---:|---:|
| Établi | 78 | 79 | 157 |
| Composante annuelle | 125 | 109 | 234 |
| Réinvestissement | 8 | 33 | 41 |
| Cycle seul | 92 | 82 | 174 |
| **Total** | **303** | **303** | **606** |

La jointure se fait par identifiant de ligne de 13A. Les repères et attendus de la classe sont croisés avec le contenu du BO. « Établi » signifie que le placement d’une tâche du périmètre est attesté. « Composante annuelle » limite l’usage à la composante décrite. « Réinvestissement » indique un savoir déjà introduit dont l’usage reste pertinent. « Cycle seul » laisse la formulation sans placement autonome en 4e ou en 3e. Pour les compétences transversales, le lien s’établira lors de la consolidation à partir des activités pertinentes. [Matrice des 606 décisions](Positionnement-606.csv) · [Décisions par identifiant source](Rattachements-annuels.tsv)

## Sources et conditions de consultation

Le téléchargement des trois PDF officiels d’origine a renvoyé **HTTP 403** lors de 13D.0. Ce constat est conservé. Les annexes ont été consultées dans leur version paginée indexée. Pour 13D.1, le croisement annuel utilise les six PDF Éduscol indexés ci-dessous, accessibles depuis les pages officielles d’accompagnement. Les dates, URL et pages des références sont archivées. Les fichiers sources restent hébergés par le ministère. [Archive du constat 403](../lot-13d0/Calendrier-et-sources.md)

| Matière | Attendus | Repères |
|---|---|---|
| Mathématiques | [4e, 12 pages](https://eduscol.education.gouv.fr/sites/default/files/document/16-maths-4e-attendus-eduscol1114746pdf-74682.pdf) · [3e, 11 pages](https://eduscol.education.gouv.fr/sites/default/files/document/18-maths-3e-attendus-eduscol1114748pdf-74688.pdf) | [Progression du cycle 4, 13 pages](https://eduscol.education.gouv.fr/sites/default/files/document/26-maths-c4-reperes-eduscol1114756pdf-74694.pdf) |
| Français | [4e, 9 pages](https://eduscol.education.gouv.fr/sites/default/files/document/15-francais-4e-attendus-eduscolpdf-74679.pdf) · [3e, 8 pages](https://eduscol.education.gouv.fr/sites/default/files/document/17-francais-3e-attendus-eduscolpdf-74685.pdf) | [Progression du cycle 4, 13 pages](https://eduscol.education.gouv.fr/sites/default/files/document/25-francais-c4-reperes-eduscol1114755pdf-74691.pdf) |

## Arbitrages qui restent ouverts

- En 4e, la distributivité simple, le premier degré et le calcul rationnel sont attestés. Les formes produits, la double distributivité, l’identité de différence de carrés et l’attendu d’irréductibilité complet relèvent de la 3e. La 4e peut simplifier des fractions sans fournir à elle seule une preuve de l’attendu d’irréductibilité. Les lignes qui regroupent des formes de plusieurs niveaux sont qualifiées composante par composante.
- Les objectifs ouverts qui rassemblent plusieurs démarches, supports ou méthodes demandent une validation pédagogique du découpage avant leur outillage intégral. Cela concerne notamment les preuves libres, la production de programmes et les objectifs transversaux. Les lignes sans placement annuel autonome restent utilisables comme repères du cycle. Elles ne déclenchent aucune production autonome à ce jalon.
- La 5e suit le tableau du BO 2026, notamment ses pages 7 à 9 pour les nombres et le calcul littéral. Les équations à une opération y sont travaillées par opérations inverses. Les formulations du BO 2020 en 4e et 3e appellent le calcul algébrique progressif selon les attendus de chaque classe.
- Pour toute réédition couvrant 2027–2028 ou 2028–2029, faire une nouvelle jointure à partir des tableaux correspondants du BO 2026. La présente décision ne transpose pas les placements du texte 2020 aux programmes futurs.

Depuis `v2`, `python3 scripts/position-cycle4.py --check` vérifie la jointure et les 606 décisions. Sans `--check`, le script régénère l’export.
