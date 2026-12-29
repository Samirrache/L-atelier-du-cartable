# Lumélan V2 · 13D.1 · Nombres, calcul et problèmes

Le prérequis a été archivé avant la production dans le commit `3f484c7`. Les 606 projections du BO 2020 ont été qualifiées par classe en recoupant repères, attendus et formulation du BO. **157 placements sont établis, 234 portent sur une composante annuelle, 41 sur un réinvestissement et 174 restent des formulations de cycle sans placement autonome.** Le texte 2026 s’applique à la 5e en 2026–2027 et aux rentrées 2027 pour la 4e et 2028 pour la 3e. Le refus HTTP 403 constaté en 13D.0 et les sources Éduscol consultées sont tracés. [Positionnement et sources](Positionnement.md) · [Matrice des 606 lignes](Positionnement-606.csv)

| Classe et domaine | Objectifs | Tâches directes | Appuis partiels | Atelier accompagné seul | Suspendus |
|---|---:|---:|---:|---:|---:|
| 5e · Nombres, calcul et problèmes | 70 | 18 | 32 | 20 | 0 |
| 4e · Nombres, calcul et problèmes | 49 | 4 | 35 | 6 | 4 |
| 3e · Nombres, calcul et problèmes | 49 | 5 | 36 | 8 | 0 |
| **Total** | **168** | **27** | **103** | **34** | **4** |

Les 27 tâches directes vérifient un résultat borné. Les 103 appuis partiels entraînent une composante et laissent à observer méthode, transfert ou situations complémentaires. Les 34 lignes accompagnées seules sont reliées à des ateliers de preuve, de modélisation, de recherche ou de contrôle. Les quatre projections suspendues en 4e portent sur l’irréductibilité comme attendu complet, le produit nul et deux formulations sur la différence de carrés. Leur placement en 3e permet un appui ou un atelier à ce niveau. L’atelier de 4e peut faire justifier une simplification. [Couverture et limites par ligne](Objectifs-13D1.csv) · [Bilan](Bilan-13D1.csv)

## Exercices et réemploi

Les 156 banques scolaires historiques du cycle 4 sont préservées. Les clés reprises dans les rattachements de 13D.1 comprennent notamment `fraction`, `priorites`, `relatifs`, `associer`, `droite`, `somme`, `equation`, `developper`, `puissances` et `scientifique`. Les autres banques du cycle gardent leur périmètre. La génération adopte les mêmes séances, devoirs, figures, indices, historique et impression que les cycles précédents.

**5 nouvelles notions, 25 modèles, 45 banques, 2 041 entrées et 1 165 signatures distinctes.** La répartition des entrées est de 648 en 5e, 648 en 4e et 745 en 3e. Les 13 ateliers avec adulte se trouvent dans Leçons, Mathématiques, avec feuille élève et repères adulte séparés et une observation sans score. [Inventaire des nouvelles banques](Banques-13D1.csv) · [Exemples A4](Exemples-A4.pdf)

- **Continuité 6e–5e.** Réinvestir le quotient, les fractions, les égalités, la droite et l’estimation de 6e. Étendre aux relatifs décimaux, à la division par un décimal, aux carrés et cubes simples et aux équations à une opération résolues par opérations inverses.
- **4e.** Calculer sur les rationnels signés. Introduire les racines dans le champ des carrés parfaits et les encadrements, les écritures scientifiques et les équations du premier degré. La distributivité simple prépare la double distributivité.
- **3e.** Réinvestir le calcul sur les rationnels, approfondir les puissances, compléter la simplification irréductible et développer les équations produits et `x² = a`. La réponse distingue aucune solution, une solution et plusieurs solutions. Les preuves entières, les paramètres d’une modélisation et le jugement sur une stratégie se travaillent avec un adulte.

Le correcteur accepte les formes fractionnaires et décimales de même valeur quand la réponse exacte est demandée. Il refuse un dénominateur nul, vérifie l’irréductibilité quand la consigne l’exige et accepte les solutions dans un ordre quelconque sans compter deux fois une même valeur. Le développement interactif demande les coefficients du polynôme dans l’ordre indiqué. La production ou la démonstration libre d’une expression se relit en atelier. Une éventuelle correction générale d’expressions libres resterait à arbitrer séparément.

## Contrôles et reprise

- L’oracle Python recalcule les 2 041 réponses sur 25 modèles au moyen de fractions exactes, de divisions euclidiennes, de carrés entiers et d’une vérification algébrique des coefficients par substitutions distinctes. Il contrôle les 36 figures de droite graduée et leurs descriptions. Le contrôle de publication vérifie les réponses nominales, le rejet des formats parasites, la reprise et 135 simulations de devoirs couvrant les trois paliers et les trois modes.
- Deux nouveaux tests unitaires vérifient les variantes exactes, l’irréductibilité et les ensembles de solutions. Deux tests navigateur vérifient le parcours hors connexion, la figure, les réponses équivalentes, les protections de l’évaluation et la feuille adulte. Les six pages PDF ont été contrôlées numériquement, avec relecture visuelle de l’exemple en 5e et séparation de chaque fiche de son corrigé.
- Le passage ciblé de l’audit d’intégrité a isolé deux énoncés déjà utilisés en cycle 3. La nouvelle banque travaille désormais multiplication et division avec deux décimales dans ce palier, en gardant les 64 908 entrées de référence et leurs signatures intactes. Les nouveaux compteurs du catalogue ont été répercutés dans les tests qui vérifient les effectifs. L’empreinte historique de `d09e0db` retrouve **64 908 entrées et 1 308 banques**. Le nouveau total est de **66 949 entrées et 1 353 banques**. Le premier passage de CI a relevé deux compteurs anciens dans les tests des leçons et du référentiel. Les valeurs attendues ont été ajustées pour les 15 associations ajoutées. Un autre passage a détecté que le document de test du scénario IndexedDB ne chargeait pas le module numérique du cycle 4. La liste des modules chargés par le test a été étendue. Le scénario de concurrence et ses assertions restent identiques. [Premier passage CI](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/52413905641) · [Test de concurrence avant ajustement](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/52414226876)
- Les réserves restent ouvertes pour les visas enseignants, la recette physique, l’impression, les lecteurs d’écran, la voix française locale, la persistance et la restauration réelles et l’exhaustivité historique de 13A. Les PDF et essais Chromium constituent des preuves numériques. Les programmes annuels futurs feront l’objet d’un relevé distinct. [Recette antérieure](../lot-13c6/Recette-cycle3.md)

Depuis `v2`, reproduire les exports et contrôles avec les commandes suivantes.

```bash
set -eo pipefail
python3 scripts/position-cycle4.py --check
python3 scripts/coverage-numbers4.py --check
node scripts/audit-numbers4.mjs | python3 scripts/check-numbers4.py
python3 scripts/prepare-cycle4.py --check
node scripts/audit-cycle2.mjs --check
node scripts/audit-cycle3.mjs --check
node scripts/export-numbers4-pdf.mjs
```

Le retrait de `--check` sur les scripts de positionnement et de couverture régénère leurs exports. La régression complète est disponible sur la PR nº 5 en brouillon. Budget engagé **0 €**. V1 et originaux de 13A préservés. La mission 13D.2 attend la validation du chef de projet. [Vérifications GitHub](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks)
