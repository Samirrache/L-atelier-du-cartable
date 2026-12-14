# Lot 4 — Moteur et fiches A4

> **Historique.** Le [rapport P1](LOT_4_P1.md) actualise la couverture, les exercices, les preuves et les essais après réception des huit PDF. Les liens relatifs ci-dessous ouvrent les exemples actuels. Pour les tirages et les chiffres antérieurs, voir [l’état avant P1](https://github.com/Samirrache/L-atelier-du-cartable/tree/2f60d04718a13490338d0af87929f01a21037dac/docs/lot-4).

Brouillon issu de 6c88e696db2d0bbba5e13027bbc4192ff0874f5f. Budget 0 €. Aucun déploiement, service externe, compte, résultat scolaire ni début du mode interactif. Les références graphiques, le cahier et la V1 restent inchangés.

## Audit statique de la V1

Base main 41cc581d6a8030291be467c74ab842d01c9a6ce7, index.html. Les trois fonctions generateMathBlocks, generateFrenchBlocks et generateCultureBlocks alimentent generateWorksheet. Réemploi des modèles de calcul et d’une sélection de tables de conjugaison après inspection. Réécriture sans DOM, pas de chargement du code V1.

| Banque V1 | Couverture observée | Migration et écarts V2 |
|---|---|---|
| CP cp_calc, cp_comp, cp_cmp, cp_prob, cp_file | additions, soustractions, compléments à 10/20, comparaison, collections, suites de pas 1/2/5 | cinq familles reprises, ajout du complément à 5 et reformulation des collections |
| CE1–CE2 ce_calc, ce_num, ce_dbl, ce_prob, mesures | opérations, tables, décomposition, doubles et moitiés, achats, longueurs, temps, masse, monnaie | bornes ordonnées même au CE1 facile (35 pouvait dépasser le maximum), rendu non négatif garanti, contrairement à cinq articles à 12 € payés avec 50 €. Conversions partielles, mm vers cm absent |
| CM1–CM2 cm_calc, cm_frac, cm_div, cm_prob, géométrie | décimaux, multiples de 10, produits, fractions, divisions, train, tartes, roman, rectangles | reprise des calculs et de la proportionnalité via prix unitaires, longueur supérieure à la largeur. Pas de vitesse ni de roman au reste constant |
| Collège col_calc, col_frac, col_alg | priorités en 6e, relatifs ensuite, fractions en 6e–5e, équations à un ou deux membres, développement et factorisation en 4e–3e | familles reprises, produits de négatifs réservés aux 4e–3e, addition de fractions à dénominateurs multiples, catalogue étendu sans prétention d’exhaustivité |
| col_prob, col_angle, col_pyth, col_duree, col_pow | remises, angles et durées en début de collège, triplets, puissances, notation scientifique en fin de collège | modèles repris, puissances limitées à la base 10, durées décimales exactes, arrondis ajoutés |
| CONJ_ENGINE, GN_ENGINE | 17 verbes avec temps inégalement renseignés, 8 pronoms, groupes nominaux combinés | six personnes, présent/futur/imparfait du CE1 à la 6e, imparfait/passé simple/conditionnel ensuite selon tables. Pas de conjugaison CP, passé composé ni subjonctif (« que il » évité). Accords limités à cinq adjectifs |
| Français DB | CP sons, ordre alphabétique, copie. CE–CM grammaire, orthographe, vocabulaire. Collège figures, propositions, voix, valeurs, orthographe et étymologie | mots à trous et alphabet repris, crayon et éléphant corrigés. Copie, lexique et analyse détaillée non repris. Écartés les homophones ces/ses sans contexte et les graphies concurrentes événement/évènement |
| Culture DB | quiz par cycle et cinq énigmes (course, escargot, animaux, fruits, chiffres) | sélection réécrite, 36 faits, deux questions par cycle, notion et difficulté. Soleil qualifié d’étoile, pays explicite, accord de « quelles couleurs ». Énigmes non reprises |

Découverte, entraînement et défi modulaient certaines bornes (0,7 / 1 / 1,5), compléments, suites et problèmes, sans échelonnement systématique du français ni de la culture. La V1 pouvait consommer des éléments non affichés, tronquer la culture du mode mixte ou livrer seulement quatre questions en culture. Après 40 essais, le secours mathématique pouvait répéter. Le compteur additionnait les questions affichées sans distinguer les reprises.

## Couverture effective et validation

Année visée 2026–2027. Repères bibliographiques du catalogue, BO 41 du 31/10/2024 (cycle 2 français et maths), BO 16 du 17/04/2025 (cycle 3), BO 25 du 22/06/2023 (sciences cycle 3), BO 31 du 30/07/2020 (socle documentaire historique des cycles). L’accès aux sites du ministère et à Éduscol a renvoyé HTTP 403. **Alignement annuel non certifié**. Vérifier les textes modificatifs et leur calendrier, particulièrement la 5e à la rentrée 2026. Les repères historiques et scientifiques communs par cycle peuvent anticiper une classe ultérieure. Relecture enseignante requise avant validation de chaque affectation, palier et réponse rédactionnelle. Disponible signifie générable. Analyse et homophones à vérifier, audio à développer. Aucun programme complet revendiqué.

Inventaire généré par catalogue puis bank pour chaque difficulté. Les comptes incluent les recouvrements entre classes. Les trois paliers fixes varient les bornes, opérations, contraintes linguistiques ou faits proposés, sans estimation du niveau personnel.

```text
CP 10 addition, soustraction, complement, comparaison, suite, billes, graphie, alphabet, reperes, sciences
CE1 12 addition, soustraction, produit, decomposition, double, monnaie, conversion, alphabet, accord, conjugaison, reperes, sciences
CE2 12 addition, soustraction, produit, decomposition, double, monnaie, conversion, alphabet, accord, conjugaison, reperes, sciences
CM1 16 addition, soustraction, produit, conversion, decimaux, echelle, fraction, division, proportion, rectangle, duree, alphabet, accord, conjugaison, reperes, sciences
CM2 16 addition, soustraction, produit, conversion, decimaux, echelle, fraction, division, proportion, rectangle, duree, alphabet, accord, conjugaison, reperes, sciences
6e 16 decimaux, echelle, fraction, division, proportion, rectangle, priorites, somme, duree, remise, angle, arrondi, accord, conjugaison, reperes, sciences
5e 13 fraction, proportion, priorites, somme, duree, remise, angle, relatifs, arrondi, accord, conjugaison, reperes, sciences
4e 18 fraction, proportion, priorites, somme, duree, remise, angle, relatifs, equation, developper, pythagore, puissances, scientifique, arrondi, accord, conjugaison, reperes, sciences
3e 18 fraction, proportion, priorites, somme, duree, remise, angle, relatifs, equation, developper, pythagore, puissances, scientifique, arrondi, accord, conjugaison, reperes, sciences
{
  addition: 2882,
  soustraction: 3153,
  complement: 32,
  comparaison: 388,
  suite: 76,
  billes: 288,
  graphie: 15,
  alphabet: 120,
  reperes: 54,
  sciences: 54,
  produit: 1530,
  decomposition: 810,
  double: 180,
  monnaie: 48,
  conversion: 544,
  accord: 600,
  conjugaison: 1548,
  decimaux: 2160,
  echelle: 729,
  fraction: 900,
  division: 1110,
  proportion: 144,
  rectangle: 1152,
  duree: 576,
  priorites: 2880,
  somme: 1600,
  remise: 768,
  angle: 696,
  arrondi: 2880,
  relatifs: 704,
  equation: 1088,
  developper: 1152,
  pythagore: 72,
  puissances: 328,
  scientifique: 384
} {} 31645 12262
```

La dernière ligne indique zéro énoncé associé à deux signatures différentes, 31 645 cas sur 393 banques et 12 262 textes distincts. Un même calcul commutatif peut partager une signature.

## Architecture et arbitrages

- v2/src/content décrit niveaux, matières, chapitres, notions et versions. engine produit des objets sérialisables, un point par question, explication et réponse uniques pour les sorties. Les types futurs sont déclarés sans interface interactive. Le papier propose une réponse modèle, les formulations équivalentes restent à apprécier humainement.
- Une fiche accepte 1 à 100 questions et au moins une par notion. Plafond de rendu à valider. Chaque tirage parcourt des listes finies, même avec un hasard constant. Après couverture des notions, priorité aux inédites puis équilibre des occurrences sur la fiche et dans l’historique.
- storage/sheets utilise le magasin existant, clé paper-v1 par profil, révision et profil actif contrôlés dans la transaction, trois tentatives au maximum. Seules les signatures et fréquences persistent. Aucun score. Session invitée en mémoire, effacée au rechargement ou changement de profil. Une interruption entre validation et affichage peut compter une fiche non vue.
- app/sheets et index.html pilotent le formulaire, le rapport copiable et la lecture agrandie. print partage les coordonnées entre SVG, impression et PDF vectoriel local. Polices et modules embarqués via Vite et le verrou npm. Le module PDF différé augmente le précache et déclenche un avertissement de taille. Les caractères non couverts de l’en-tête nécessitent l’impression navigateur. Les PDF téléchargés peuvent contenir le prénom saisi, à conserver localement avec soin.
- Fiche seule sépare les sorties papier. Le rapport volontaire peut révéler le corrigé à l’écran. Aucun usage d’examen sécurisé.

## Recette et contre-audit

Dans v2, Node 24, npm ci, npm audit puis npm run check. Le test engine.test.js énumère chaque entrée, vérifie les calculs par opérations inverses, substitutions, identités, puissances entières et conversions, et contrôle la structure des contenus rédactionnels. Ces derniers contrôles ne prouvent ni la justesse historique ni toutes les conjugaisons. Les tests navigateur couvrent les anciens parcours, l’accueil de référence, l’isolation, deux onglets concurrents, suppression, invité, hors ligne, réseau, clavier, axe, A4, noir et blanc, pagination sur 100 questions et séparation des sorties. Les PDF et PNG sont produits dans test-results par sheets.spec.js avec tirage variable.

Le contre-audit indépendant initial a contrôlé 20 080 calculs sur 19 notions et examiné trois captures et quatre pages de deux PDF de travail (17 réponses). Il a révélé une variété insuffisante des opérandes et tables, des doublons évitables sur historique inégal et une session invitée insuffisamment réinitialisée. Corrections intégrées, tests de diversité et d’épuisement ajoutés. Lecture agrandie ajoutée pour petits écrans. PDF non balisés, aucun test sur imprimante physique ni certification lecteur d’écran. Un premier passage complet a dépassé le délai d’activation du worker lors de rechargements rapprochés. Le scénario de navigation attend maintenant sa prise de contrôle avant de quitter la première page.

[Création](lot-4/creation-fiche.png) · [Aperçu](lot-4/apercu-fiche.png) · [Téléphone](lot-4/mobile-fiche.png)

[Français CE2](lot-4/ce2.pdf) · [Mathématiques CM2](lot-4/cm2.pdf) · [Mathématiques 4e noir et blanc](lot-4/4e.pdf)

Les résultats d’exécution définitifs et le lien CI sont consignés dans la PR.
