# Lumélan V2 · 13D.4 · Étude de la langue au cycle 4

La mission reprend les **181 lignes** de la feuille de route 13D.0 pour l’année scolaire 2026–2027. Les 47 lignes de 5e relèvent du BO 2026. Les 134 projections de 4e et 3e relèvent du BO 2020 et conservent la qualification de 13D.1. Le nouveau programme s’applique à ces deux classes aux rentrées 2027 et 2028 respectivement. Sources et attendus recoupés le **29 décembre 2026**. Le refus HTTP 403 et les consultations de remplacement restent tracés. [Feuille de route](../lot-13d0/Feuille-de-route.md) · [Positionnement des 606 projections](../lot-13d1/Positionnement.md) · [Calendrier officiel](https://www.education.gouv.fr/bo/2026/Hebdo10/MENE2602912A) · [Français, BO 2026, p. 13–14 et 16–17](https://www.education.gouv.fr/sites/default/files/document/Annexe%201%20%E2%80%93%20Programme%20de%20fran%C3%A7ais%20pour%20le%20cycle%204-480713.pdf#page=13) · [Attendus en 4e, p. 6–9](https://eduscol.education.gouv.fr/sites/default/files/document/15-francais-4e-attendus-eduscolpdf-74679.pdf#page=6) · [Attendus en 3e, p. 6–8](https://eduscol.education.gouv.fr/sites/default/files/document/17-francais-3e-attendus-eduscolpdf-74685.pdf#page=6)

| Classe et domaine de la matrice | Lignes | Tâches directes | Appuis partiels | Atelier accompagné seul | Suspendues |
|---|---:|---:|---:|---:|---:|
| 5e · Vocabulaire | 19 | 3 | 14 | 2 | 0 |
| 5e · Grammaire et orthographe | 28 | 7 | 20 | 1 | 0 |
| 4e · Étude de la langue | 67 | 6 | 40 | 1 | 20 |
| 3e · Étude de la langue | 67 | 2 | 39 | 1 | 25 |
| **Total** | **181** | **18** | **113** | **5** | **45** |

Les 18 tâches directes vérifient un résultat borné. Les 113 appuis partiels entraînent une composante dont la limite est indiquée par ligne. Cinq lignes relèvent uniquement d’un atelier. Les 45 projections « Cycle seul » restent sans attribution annuelle. Le registre commun contient **88 suspensions**, dont les 43 décisions précédentes conservées à l’identique. Chaque suspension est exclue de la couverture et reste à réexaminer en 13D.6 selon ses sources et conditions. [Matrice et limites](Objectifs-13D4.csv) · [Bilan](Bilan-13D4.csv) · [Registre unique](../lot-13d3/Registre-suspensions-cycle4.csv)

## Progression, production et réemploi

**5 notions, 18 modèles, 45 banques, 717 entrées, 537 signatures distinctes et 12 ateliers.** Les banques ajoutent 250 entrées en 5e, 235 en 4e et 232 en 3e. Elles reprennent les banques historiques `accord` et `conjugaison`, les paradigmes du cycle 3, le correcteur des variantes et la composition des leçons, parcours et fiches. Les phrases, mini-textes et exemples sont originaux. Les lectures de classe et dictionnaires sont consultés par l’élève ou l’adulte avec leurs propres exemplaires. [Inventaire](Banques-13D4.csv)

- **5e.** Distinguer classe et fonction, repérer et relier des propositions, analyser des accords et des paroles rapportées. Travailler le futur antérieur et le passé antérieur par imitation. La ligne 5e-F4-16.44 reprend une formulation du BO qui annonce trois formes en nommant l’exclamative et la négative. Les activités portent sur les formes nommées.
- **4e.** Consolider les constituants, l’apposition et le discours direct ou indirect, dont l’interrogative indirecte. Entraîner les accords complexes, reconnaître le conditionnel passé et le subjonctif passé en contexte, construire le passif aux temps simples.
- **3e.** Analyser l’attribut du COD, la fonction du pronom relatif et le discours indirect libre. Approfondir les accords avec un pronom relatif, le passif aux temps composés et les formes littéraires du subjonctif.

Le correcteur accepte les variantes justifiées, par exemple `événement` et `évènement`, ainsi que les conventions de guillemets prévues par la consigne. Il vérifie les accents lorsqu’ils distinguent la forme attendue, par exemple `eût fallu`. Le moteur vérifie les tâches fermées dans les trois modes et aux trois paliers. Les analyses argumentées, la prise de parole et les réécritures se relisent avec un adulte, sans score automatique. Les supports utilisent le format papier et les composants locaux existants. [Exemples A4 et corrigés](Exemples-A4.pdf)

## Contrôles et réserves

- Le contre-audit indépendant vérifie **372 formes verbales, 27 participes et 166 clés rédigées**. L’audit JavaScript contrôle les distracteurs, les variantes, les collisions de signatures et la reprise de chaque entrée. Il a fait retirer une consigne identique sur « falloir » entre deux paliers. **135 simulations** vérifient devoirs, reprise et projection des réponses.
- Les contrôles ciblés portent sur le hors-ligne, la graphie admise, le circonflexe exigé, le clavier, la séparation entre feuille élève et repères adultes et la concurrence IndexedDB. La recette a détecté puis corrigé le raccordement des nouvelles leçons à la bibliothèque. Les six pages A4 d’exemple ont été relues à l’écran, avec contrôle des limites de page.
- L’empreinte des **70 791 entrées et 1 425 banques** de `a93891f` est retrouvée avec leurs signatures, leçons et notices. Le catalogue totalise **71 508 entrées et 1 470 banques**. Les cycles 2 et 3, les originaux de 13A, la V1, le stockage et le workflow de régression sont préservés.
- Les réserves demeurent pour les visas enseignants, les essais sur appareils physiques, la persistance et la restauration réelles, les lecteurs d’écran, l’impression physique, la voix française locale et l’exhaustivité historique de 13A. Les contrôles numériques n’ont nécessité aucun ajout audio. [Recette antérieure](../lot-13c6/Recette-cycle3.md) · [Réserves de 13D.3](../lot-13d3/README.md)

Depuis `v2`, reproduire les contrôles avec les commandes suivantes. Le retrait de `--check` sur `coverage-language4.py` régénère ses trois CSV et actualise le registre partagé.

```bash
set -eo pipefail
python3 scripts/position-cycle4.py --check
python3 scripts/coverage-language4.py --check
node scripts/audit-language4.mjs | python3 scripts/check-language4.py
node scripts/audit-cycle2.mjs --check
node scripts/audit-cycle3.mjs --check
node scripts/export-language4-pdf.mjs
```

Budget engagé **0 €**. La régression complète est associée au commit de livraison sur la PR nº 5 en brouillon. Aucune fusion ni aucun déploiement. La mission 13D.5 reste soumise à la validation du chef de projet. [Vérifications GitHub](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks)
