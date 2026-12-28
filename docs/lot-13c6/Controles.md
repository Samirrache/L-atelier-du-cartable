# Anomalies, corrections et preuves · 13C.6

## Écarts retenus

| Preuve de départ | Correction et contrôle de sortie |
|---|---|
| Dans 30 entrées CM1 et CM2 du modèle `optimize`, la consigne autorisait une lecture où les offres étaient cumulables. Pour 25 pinceaux, deux lots de 8 à 7 € et un de 9 à 8 € coûtent 22 €. Le corrigé compare les offres séparément et attend 24 €. | [Affichage commun](../../v2/src/content/editorial.js) précisant le choix d’une seule offre. Le [contre-calcul](../../v2/tests/unit/cycle3.test.js) énumère tous les achats depuis les nombres lus dans la consigne. Il confirme l’écart et le minimum à offre unique dans les 30 cas. Énoncé affiché identique en séance, corrigé, fiche et devoir. Les données figées, signatures et notes antérieures sont conservées. Revoir humainement une ancienne réponse qui aurait combiné les offres. |
| Pour `6e-M3-16.10`, la [production ouverte](../lot-13c1/Exemples.md) était limitée aux archives. | [Atelier de 6e](../../v2/src/content/number-workshops.js) accessible hors connexion dans Leçons, Mathématiques. La page élève laisse place au raisonnement. La page adulte fournit un exemple et les critères de relecture. Le statut historique « Non outillé » reste lisible. Aucun exercice autocorrigé ajouté. |
| Sur les supports en deux pages, le premier texte adulte commençait à environ 4 points du bord supérieur, avec un risque de coupe matérielle. | [Marge des fiches séparées](../../v2/src/app/lessons.css) portée à 12 mm sur les côtés, avec 12 mm en tête de la page adulte. Premier texte adulte à plus de 37 points dans les sept PDF Chromium. Contrôle physique à faire. |
| Le réglage de l’heure `6e-M3-20.09` était rapproché de `horloge` en 13C.0 puis uniquement du choix de cadran en 13C.2. | La [matrice finale](Couverture-cycle3.csv) réunit les deux appuis. Le réglage fait manipuler heures et minutes. Le choix du cadran inclut la trotteuse. Par prudence la ligne reste partielle pour le geste avec les secondes, dans le contexte des automatismes de la page 20. Le texte de cette ligne ne spécifie pas à lui seul le nombre d’aiguilles. |

**Régression de livraison.** Le [premier passage](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/52398240056) a signalé un échec sur 247 tests unitaires. Remplacer une phrase à l’affichage ne conservait pas l’intégralité du sujet figé sur le devoir imprimé. La précision est désormais placée avant le texte original. Le test historique des neuf classes est inchangé et les 30 cas vérifient également la présence du texte complet.

**Rattachements.** La jointure retrouve les 666 identifiants dans chacun des trois ensembles, original 13A, préparation et union des cinq lots. Aucun orphelin, doublon de clé, doublon de libellé normalisé dans une même classe ou divergence de classe, domaine, texte, entrée en vigueur, page ou source. Les 581 liens natifs des nouvelles notions sont rapprochés dans les deux sens. Les trois appuis historiques sont le réglage de l’heure en CM1 et 6e et les arrondis en 6e. Les huit synthèses informatiques du CM réutilisent des modèles déjà référencés en nombres ou géométrie. Les renvois conservent les identifiants cibles et ne multiplient pas les banques. Quinze lignes s’appuient sur plusieurs clés de séance.

**Points de vigilance.** Les clés historiques `analyse`, `homophones` et `audio` ne sont pas actives dans les trois classes. Les tâches d’étude de la langue utilisent les clés effectivement présentes de 13C.4. L’écoute de 13C.5 se fait avec un adulte. Le classement alphabétique de CM1 est une révision du cycle 2. La référence F2, page 16, reste distincte d’une acquisition F3. Les rapprochements RC1 ne sont pas additionnés aux résultats actuels.

## Progression et droits

| Axe | CE2 puis CM1 | CM2 puis 6e | Limite de la vérification |
|---|---|---|---|
| Nombres et problèmes | Entiers jusqu’à 10 000, puis 999 999. Fractions au-delà de l’unité et décimaux au centième. | Entiers jusqu’à neuf chiffres et millièmes, puis quotient, fraction opérateur, échelles et pourcentages. | Le milliard et le choix d’une procédure autonome appellent un accompagnement. Examiner la trace d’une opération posée. |
| Mesures, figures et données | Cadran en heures et minutes, angle droit et barres, puis pavage, comparaison d’angles, points et tirages. | Secondes, unités d’aire et deux tirages, puis volumes, rapporteur, fréquence et exécution de chemins. | La lecture d’un schéma ne démontre ni le geste ni la réalisation d’une expérience. |
| Langue | Accords, présent, futur, imparfait et passé composé, puis deuxième groupe, nature et fonction. | Passé simple, plus-que-parfait et sujet inversé, puis phrase complexe, conditionnel et impératif. | Vérifier le transfert sur un écrit inédit, y compris les accords en contexte. |
| Lecture, écriture et oral | Du repère de 90 mots correctement lus par minute à 110. Distinguer fait écrit et inférence. | Repères de 120 puis 130. Confronter les documents, justifier une hypothèse et réviser un texte. | L’adulte observe fluidité, expressivité, œuvres entières, manuscrit, débat et justification personnelle. |

[Passage depuis le CE2 et identifiants](../lot-13c0/README.md) · [Corpus de 19 textes](../lot-13c5/Corpus-13C5.csv) · [Exemples relus](../lot-13c5/Contre-audit.tsv)

Les textes du corpus sont déclarés originaux dans le registre. Les mentions internes sont fictives. Les exercices de langue, schémas générés et le dessin de la scène sont fournis par les sources du dépôt. Le nouvel atelier reprend le texte interne de 13C.1. Les œuvres complètes à choisir en classe ne sont pas distribuées. Vérifier les droits de l’édition, de la traduction et des images avant toute intégration ultérieure. Les programmes sont cités par référence et lien de page. Ce contrôle de provenance ne constitue pas un visa juridique externe.

## Contrôles reproduits

- **Intégrité.** Empreinte SHA-256 des notions actives, leçons et banques de la V2 avant et après intervention, `54b2ec25012dd48b65ce6ea227bfff73de38496b7a6c7ab89c419e0ed47a07d6`. L’audit 13B.5 retrouve aussi 411 lignes et l’empreinte des 55 169 entrées antérieures à 13C.1. Les deux originaux ont les empreintes attendues. La comparaison Excel–CSV porte sur les 42 colonnes des 1 967 lignes, en lisant les cibles des hyperliens. La V1 est identique à la référence du workflow. Stockage, restauration et scénarios de concurrence sont inchangés depuis `e7b6815`.
- **Banques.** 26 471 réponses nominales acceptées, explications présentes, trois indices distincts en apprentissage et entraînement, zéro indice en évaluation. Aucune réponse contradictoire à signature identique. Les contrôles 13C.4 et 13C.5 vérifient 142 variantes et 667 distracteurs. Le contrôle automatisé ne tranche pas toutes les interprétations linguistiques.
- **Contre-audit indépendant du générateur.** Les oracles Python recalculent 5 159 réponses de nombres, 2 371 de mesures et géométrie, 948 de données et informatique. Ils vérifient aussi 1 820 figures des deux derniers lots et les chemins équivalents de 29 tâches. Les clés externes au moteur vérifient 627 formes sur 14 verbes et 38 corrigés répartis sur les 19 supports. Les 114 questions sur texte ont un indice textuel retrouvé. Ce contrôle informatique ne remplace pas une seconde lecture enseignante.
- **Moteur.** 135 couples scolaires × trois paliers × trois modes, soit 1 215 devoirs simulés avec reprise, correction et projection dans l’historique et la progression. Pour les 405 entraînements, une erreur fictive entraîne une reprise dans le carnet et une proposition de révision à date simulée, sans modifier la note.
- **Navigateur.** Quatre nouveaux tests Chromium hors connexion. Présence des actions par chapitre et classe dans les deux parcours, listes de leçons, ateliers et sélecteur parent. Ouverture au clavier d’une leçon de lecture par classe puis passage à l’apprentissage. Voix distante seule ou API absente simulées. À 320 px, retour du focus, séparation adulte et largeur vérifiés sur les sept fiches. Texte à 200 %, contraste et analyse axe ciblée sur l’atelier de fractions. Ces essais n’exercent pas chaque bouton sur chaque appareil.
- **Impression.** 42 pages des exemples A4 des cinq lots et 14 pages Chromium. Contrôle des dimensions, des boîtes de mots et de l’ordre des pages. Un extrait réservé par support est retrouvé uniquement sur la seconde page des sept impressions. Relecture visuelle des deux pages de fractions après correction. Aucun débordement constaté sur cet échantillon. Le contrôle des mots ne prouve pas l’absence de toute coupe graphique dans toutes les configurations.
- **À propos.** Le recomptage des fiches autonomes confirme 95 notions mathématiques, 36 de français, 2 thèmes culturels et 395 notices toutes classes confondues. Du CP à la 5e, les 312 acquisitions et 33 révisions comptent chaque notion scolaire une fois par classe. Ces compteurs ne mesurent ni les 666 lignes ni les 64 908 questions. Le test [À propos](../../v2/tests/browser/about.spec.js) vérifie les valeurs rendues.

## Reproduction depuis v2

Les outils de contrôle locaux Python utilisent openpyxl et PyMuPDF pour les documents. Aucune dépendance de l’application n’est ajoutée. Retirer `--check` du seul audit final pour régénérer les trois CSV. Le PDF de fractions est la sortie `6e-inventer-fractions.pdf` du test des fiches. Les résultats du workflow sont consultables sur la révision livrée.

```bash
set -eo pipefail
node scripts/audit-cycle2.mjs --check
node scripts/prepare-cycle3.mjs --check
for lot in numbers3 space-cycle3 data-cycle language-cycle reading-cycle
do
  node "scripts/$lot.mjs" --check
  node "scripts/$lot.mjs" --oracle | python3 "scripts/check-$lot.py"
done
node scripts/audit-cycle3.mjs --check
npx vitest run tests/unit/cycle3.test.js
npm run build
npx playwright test cycle3.spec.js
python3 scripts/check-cycle3.py
```

[Audit final](../../v2/scripts/audit-cycle3.mjs) · [Contre-vérification documentaire et PDF](../../v2/scripts/check-cycle3.py) · [Parcours](../../v2/tests/browser/cycle3.spec.js) · [Régression complète GitHub Actions](../../.github/workflows/v2.yml)
