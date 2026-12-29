# Lumélan V2 · 13D.5 · Lecture, culture littéraire, écriture et oral

La mission reprend les **206 lignes** de la feuille de route 13D.0 pour l’année scolaire 2026–2027. La 5e suit le BO 2026 et la 4e et la 3e le BO 2020. Les **120 projections** concernées reprennent les décisions de 13D.1. Les 38 autres lignes de 4e et 3e sont des entrées littéraires, des questionnements au choix ou des attendus explicitement formulés pour chaque niveau par le BO 2020. [Feuille de route](../lot-13d0/Feuille-de-route.md) · [Sources datées](Droits-et-sources.md) · [Qualification documentaire](../lot-13d1/Positionnement-606.csv)

| Classe | Objectifs | Tâches directes | Appuis partiels | Atelier accompagné seul | À instruire | Suspendus |
|---|---:|---:|---:|---:|---:|---:|
| 5e | 48 | 0 | 20 | 28 | 0 | 0 |
| 4e | 78 | 0 | 31 | 44 | 1 | 2 |
| 3e | 80 | 1 | 31 | 46 | 1 | 1 |
| **Total** | **206** | **1** | **82** | **118** | **2** | **3** |

La tâche directe regarde la reconnaissance de fonctions d’un discours argumentatif dans des exercices bornés. Les appuis partiels couvrent un geste de compréhension, de préparation ou de révision. Les ateliers servent à observer la lecture intégrale, l’interprétation justifiée, l’écriture libre et la prise de parole. Les trois nouvelles suspensions, deux en 4e et une en 3e, restent hors couverture annuelle. Le registre conserve les 88 décisions précédentes et totalise **91 suspensions**. [Bilan par classe et domaine](Bilan-13D5.csv) · [Matrice et limites par ligne](Objectifs-13D5.csv) · [Registre unique](../lot-13d3/Registre-suspensions-cycle4.csv)

## Corpus, activités et droits

**2 notions, 8 modèles, 18 banques, 138 entrées et 108 signatures distinctes.** Le lot emploie **14 textes originaux** de 58 à 134 mots, avec 84 questions de lecture et 54 tâches de préparation ou de révision. Les banques ajoutent 42 entrées en 5e, 48 en 4e et 48 en 3e. Elles reprennent le rendu des textes et des choix de 13C.5, les variantes de réponse et les fiches du moteur existant. Les textes longs et les œuvres intégrales se travaillent en atelier avec les éditions choisies pour la classe. [Corpus](Corpus-13D5.csv) · [Inventaire des banques](Banques-13D5.csv) · [Droits et sources](Droits-et-sources.md)

- **5e.** Récit héroïque, poème de voyage, scène comique et fable. Le carnet distingue les quatre œuvres intégrales étudiées, les trois lectures cursives au moins et les deux groupements. Des exercices de préparation accompagnent la narration et un premier argument.
- **4e.** Poésie amoureuse, conflit dramatique, récit fantastique, métier de l’information et représentation de la ville selon le choix complémentaire. Les élèves recoupent les annonces d’une même passerelle, distinguent cadrage et fait, puis révisent un titre ou un paragraphe.
- **3e.** Récit de soi, satire, poésie de la nature, littérature et histoire, puis anticipation selon le choix complémentaire. Les activités distinguent une preuve dans le texte, une interprétation défendable et un avis à argumenter.

Les **18 ateliers** comportent une grille et des repères adultes séparés. Les réponses exactes, leurs variantes prévues et les choix bornés sont corrigés en apprentissage, entraînement et évaluation. L’élève peut défendre une autre interprétation avec un adulte s’il l’appuie sur des indices. Les prestations ouvertes ne reçoivent aucun score automatique. L’écoute se réalise par lecture adulte et les solutions de repli audio existantes sont conservées. [Fiches A4 et corrigés](Exemples-A4.pdf) · [Atelier d’écoute en deux feuilles](Atelier-ecoute-A4.pdf)

## Contrôles et éléments de reprise

- Le contre-audit indépendant vérifie les **138 réponses**, l’ancrage des indices et la distinction entre faits, inférences, preuves d’interprétation et opérations de révision. Il contrôle aussi les variantes et la protection des scripts d’écoute. L’audit de publication vérifie la reprise des questions, les distracteurs, les signatures et **54 simulations** de devoirs et de reprises dans les trois modes et aux trois difficultés.
- Les 76 tests unitaires et six scénarios Chromium ciblés ont réussi. L’environnement du test de concurrence IndexedDB charge désormais le module de rédaction ajouté par 13D.5, avec les mêmes assertions. Les contrôles portent sur le hors-ligne, le clavier, les variantes, l’absence d’indices avant correction, la concurrence IndexedDB, le format A4 et la séparation des feuilles élèves et adultes. Les six pages de fiches et les deux pages de l’atelier ont été relues à l’écran, avec contrôle des limites de page.
- L’empreinte des **71 508 entrées et 1 470 banques** de `7b0dd22` est retrouvée avec leurs signatures, leçons et notices. Le catalogue totalise **71 646 entrées et 1 488 banques**. Les cycles 2 et 3, 13D.1 à 13D.4, la V1, les originaux de 13A, le stockage et le workflow de régression sont préservés.
- Les deux questionnements libres de 4e et 3e restent **à instruire**. Les doublons documentaires de libellé Lecture–Écriture sont conservés avec des renvois vers les mêmes gestes ou ateliers, en attendant la consolidation. Pour les lectures intégrales et pratiques régulières, les preuves restent les titres, productions et observations effectivement consignés en classe. [Lignes à instruire](A-instruire.csv) · [Feuille de route de consolidation](../lot-13d0/Feuille-de-route.md)
- Restent ouverts les visas enseignants, l’essai sur appareils et imprimantes physiques, les lecteurs d’écran, la voix locale française réelle, la persistance et la restauration réelles et l’exhaustivité historique de 13A. Les contrôles numériques n’étendent pas l’usage de l’audio et ne lèvent pas ces réserves. [Réserves de 13D.4](../lot-13d4/README.md)

Depuis `v2`, reproduire les contrôles et les fiches avec les commandes suivantes. Le retrait de `--check` sur `coverage-reading4.py` régénère ses cinq CSV et actualise le registre partagé. L’exemple d’écoute se reproduit dans la bibliothèque de 4e, rubrique Français, depuis l’atelier « Écouter un reportage lu en 4e ».

```bash
set -eo pipefail
python3 scripts/position-cycle4.py --check
python3 scripts/coverage-reading4.py --check
node scripts/audit-reading4.mjs | python3 scripts/check-reading4.py
node scripts/audit-cycle2.mjs --check
node scripts/audit-cycle3.mjs --check
node scripts/export-reading4-pdf.mjs
```

Budget engagé **0 €**. La régression complète est associée au commit de livraison sur la PR nº 5 en brouillon. Aucune fusion ni aucun déploiement. La mission 13D.6 reste soumise à la validation du chef de projet. [Vérifications GitHub](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks)
