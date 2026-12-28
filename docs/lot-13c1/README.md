# Lumélan V2 · Nombres, calcul, problèmes et proportionnalité au cycle 3

13C.1 traite les **198 lignes** affectées au lot par la matrice validée au commit `ee6e696`. La numération, les fractions, le calcul et les problèmes sont travaillés dans les trois classes. Les millièmes et les divisions décimales posées sont travaillés au CM2. La 6e traite notamment le quotient exact, la fraction opérateur, les produits décimaux, les pourcentages, les tableaux de proportionnalité et les échelles de plans. Les activités « Égalités, programmes et suites » se rapportent aux objectifs de nombres et d’algèbre du lot. Les synthèses de pensée informatique restent dans 13C.3. [Feuille de route validée](../lot-13c0/Feuille-de-route.md) · [Matrice de livraison](Objectifs-13C1.csv)

| Classe | Domaine | Objectifs | Directs | Partiels | Non outillés |
|---|---|---:|---:|---:|---:|
| CM1 | Nombres, calcul et problèmes | 65 | 45 | 20 | 0 |
| CM1 | Proportionnalité | 2 | 1 | 1 | 0 |
| CM2 | Nombres, calcul et problèmes | 69 | 51 | 18 | 0 |
| CM2 | Proportionnalité | 2 | 1 | 1 | 0 |
| 6e | Nombres, calcul et problèmes | 53 | 40 | 12 | 1 |
| 6e | Proportionnalité | 7 | 5 | 2 | 0 |
| **Total** | | **198** | **143** | **54** | **1** |

Un rattachement direct correspond à une tâche vérifiable disponible. Les rattachements partiels indiquent une composante exercée et ce qu’il reste à observer, par exemple la présentation d’une division posée, le choix d’une procédure ou la réutilisation dans une autre situation. Les 12 lignes d’automatismes de 6e sont repérées séparément. La justesse d’une réponse numérique permet d’exercer l’automatisme. Son aisance en situation reste à observer. L’invention d’un problème de fractions en 6e nécessite la lecture d’une production ouverte par un adulte. Une activité avec critères de relecture est fournie dans les exemples. Les visas enseignants restent à renseigner. [Bilan](Bilan-13C1.csv) · [Exemples commentés](Exemples.md) · [Fiches et corrigés A4](Exemples-A4.pdf)

## Programmes et continuité

La référence est l’arrêté du 10 avril 2025, BO nº 16 du 17 avril, applicable au CM1 et à la 6e depuis la rentrée 2025 et au CM2 depuis la rentrée 2026. Les objectifs du lot sont ancrés aux pages 5 à 16 et 26 à 27 de l’annexe de mathématiques. Le champ « Rentrée » et chaque lien de la matrice sont repris de 13C.0. [Arrêté](https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A) · [Annexe mathématiques](https://www.education.gouv.fr/sites/default/files/programme-de-math-matiques-pour-le-cycle-3-439827.pdf)

- **CM1.** Prolonger les groupements et les droites du CE2. Le palier facile des grands nombres reste à quatre chiffres. Les autres paliers introduisent cinq et six chiffres. Étendre les fractions au-delà de l’unité, puis relier les fractions décimales aux écritures à virgule jusqu’aux centièmes. La proportionnalité s’appuie sur la linéarité multiplicative exprimée en langage naturel.
- **CM2.** Repartir du champ du CM1 au palier facile avant d’aller jusqu’à neuf chiffres. Étendre les décimaux aux millièmes et les fractions ordinaires aux dénominateurs prévus. Introduire les divisions à quotient décimal au champ demandé. En proportionnalité, associer multiplication et addition de grandeurs en contexte, avec les unités dans le raisonnement.
- **6e.** Réinvestir les nombres à virgule dans les opérations et problèmes. Distinguer les écritures finies des quotients exacts non décimaux. Appuyer les pourcentages sur des proportions et utiliser, selon la situation, les raisonnements additifs, multiplicatifs et le retour à l’unité. Le tableau nomme les grandeurs et leurs unités. L’échelle exprime un rapport entre distances. La banque historique d’arrondis reste utilisée pour l’objectif 14.12. Le module ajoute des arrondis de quotients non décimaux. [Passage CE2–CM1](../lot-13c0/README.md)

## Mise en œuvre et contrôles

Dix notions disponibles donnent accès à **43 modèles, 90 banques, 5 159 nouvelles entrées et 3 471 signatures distinctes**. Les activités passent par les parcours scolaires, la bibliothèque, les trois modes de séance, les devoirs parents et les fiches imprimables existants. Les paliers font varier champs, découpages, opérations et étapes. Les figures de bandes, graduations et tableaux reprennent le même rendu sur écran et en A4, avec une description textuelle. Les réponses acceptent des fractions équivalentes ou des écritures décimales équivalentes quand la consigne le permet. Une fraction à dénominateur imposé conserve la forme demandée. Les procédures posées peuvent être menées sur feuille ou accompagnées des étapes guidées de l’application. [Inventaire des banques](Banques-13C1.csv) · [Source des modèles](../../v2/src/engine/numbers3.js)

Depuis `v2`, les contrôles reproductibles sont les suivants.

- `node scripts/numbers3.mjs --check` relit les exports, contrôle les 198 lignes, les trois paliers, les signatures, les pages d’ancrage, les indices, l’intégration et la reprise de chaque question.
- `node scripts/numbers3.mjs --oracle | python3 scripts/check-numbers3.py` recalcule les 5 159 réponses en arithmétique exacte ou selon la règle d’arrondi indiquée. Le contre-audit a détecté puis vérifié la correction de l’ordre d’un modèle de classement de fractions en 6e. Les signatures des figures tiennent compte du stimulus.
- `node scripts/audit-cycle2.mjs --check` retrouve les **55 169 entrées historiques, 1 071 banques**, et leur empreinte validée `b7e73769e967277279e7d19e75182347739e78c38a458637cc1b9f64f78fb00b`. `node scripts/prepare-cycle3.mjs --check` retrouve les exports du jalon 13C.0. La comparaison Git contrôle les originaux 13A et la V1.
- `npm run check` couvre la suite de livraison et les nouveaux parcours automatisés hors connexion, dont la fraction en entraînement, l’évaluation de 6e, la génération A4 et la séparation des corrigés. [Tests navigateur](../../v2/tests/browser/numbers3.spec.js)

La première CI a mis en évidence deux préconditions manquantes dans les tests de reprise. La fixture IndexedDB autorise désormais les modules des deux cycles. Le test de concurrence sur les fiches attend l’activation du service worker avant d’ouvrir le second onglet. Les deux générations et écritures restent concurrentes. [Premier passage CI](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/52299690890)

## Réserves et reprise

Les réserves de 13B.5 et 13C.0 restent ouvertes. Elles concernent la voix française locale réellement audible, les essais sur appareils physiques, les lecteurs d’écran, l’impression physique, les visas enseignants, l’exhaustivité historique de 13A et les scénarios de terrain liés au stockage, à la restauration et au transfert. Les contrôles hors connexion et PDF sont réalisés en navigateur automatisé. Les parcours vocaux restent soumis à leur arbitrage préalable. Budget engagé de **0 €**. La PR nº 5 demeure en brouillon. La production 13C.2 attend la validation du chef de projet. [Réserves et recette](../lot-13b5/Recette-cycle2.md)
