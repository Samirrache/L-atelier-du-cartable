# Preuves, conservation et corrections · 13D.6

Référence `d2fae1e` au 29 décembre 2026. Vérifications locales sur les données du dépôt et Chromium automatisé. La CI de livraison porte la régression complète. Les exercices et les ateliers préexistants ont été conservés.

## Patrimoine

| Ensemble | Banques | Entrées | Signatures distinctes du lot | Modèles du lot | Ateliers ajoutés |
|---|---:|---:|---:|---:|---:|
| V2 avant 13D | 1 308 | 64 908 | — | — | — |
| 13D.1 | 45 | 2 041 | 1 165 | 25 | 13 |
| 13D.2 | 36 | 1 463 | 1 179 | 30 | 12 |
| 13D.3 | 36 | 2 379 | 1 063 | 27 | 11 |
| 13D.4 | 45 | 717 | 537 | 18 | 12 |
| 13D.5 | 18 | 138 | 108 | 8 | 18 |
| **Ajouts 13D** | **180** | **6 738** | **4 052** | **108** | **66** |
| **V2 finale** | **1 488** | **71 646** | — | — | — |

Une banque correspond à une classe, une notion et un palier. Le modèle est identifié dans son lot. Les 60 couples classe–notion ajoutés donnent 180 banques. Les signatures sont dédupliquées sur la campagne avant décompte. Les sommes des signatures locales de l’inventaire peuvent compter les réemplois plusieurs fois. Aucun conflit de réponse nominale pour une signature identique au cycle 4.

Le cycle 4 contient 20 339 entrées et 354 banques, dont 20 231 entrées scolaires sur 336 banques et 108 entrées de culture générale hors progression sur 18 banques. Les 156 banques scolaires antérieures restent disponibles. Les 5 098 signatures historiques et les 4 052 de 13D donnent 9 150 signatures distinctes. Les 118 couples actifs de l’inventaire comportent 109 fiches autonomes et neuf activités accessibles au papier par les devoirs. Les 66 ateliers s’ajoutent aux 118 couples sans créer de banque.

| Classe | Entrées initiales | Ajouts | Total | Ateliers |
|---|---:|---:|---:|---:|
| 5e | 3 483 | 2 018 | 5 501 | 22 |
| 4e | 5 059 | 2 154 | 7 213 | 21 |
| 3e | 5 059 | 2 566 | 7 625 | 23 |

Le recomptage indépendant d’« À propos » retrouve 455 notices de fiches, 109 notions distinctes de mathématiques, 43 de français et deux thèmes de culture. Le compteur annuel **du CP à la 5e** porte sur 332 acquisitions et 33 révisions. Son périmètre exclut les activités réservées aux séances, les ateliers, la culture et les fiches de cycle de 4e et 3e.

### Intégrité

- Les originaux de 13A concordent sur 1 967 × 42 cellules selon le contrôle de préparation. SHA-256 du CSV `e800d443dcbc624041728048a63ad75b3ada59149fa3918c5cea5023cc8ecf04` et du XLSX `c932a8382bf865dbe325c69e24e20e76c85dab092d97872d3996cddd837e0f73`.
- Les audits historiques retrouvent les 411 et 666 lignes des cycles précédents et les instantanés cumulatifs de 55 169 et 64 908 entrées. L’audit lecture 13D.5 retrouve 71 508 entrées et 1 470 banques avant ses ajouts.
- SHA-256 global de référence `14069892a45f71e6bde530d9ea5504770a997dd4e06bb76b4582b5719ae807db`. Le script hache en ordre de catalogue le couple notion–leçon puis les trois banques sérialisées de chaque classe, signatures incluses. Les guides sont vérifiés séparément. Le code des contenus, du moteur et du stockage est inchangé depuis `d2fae1e`. La comparaison V1 depuis `41cc581` ne signale aucun écart hors périmètre V2 autorisé.
- Les 18 colonnes initiales du registre se reconstituent à l’identique, empreinte `a7ba0f6efc7c2aebdd9f3f60e40dcb2322baf96cd7d15cb810c337b69c09408c`. La génération du registre ajoute les décisions de [review4.py](../../v2/scripts/review4.py) après les contrôles historiques.

## Contrôles et contre-audit

1. **Rattachements.** Les cinq exports par mission se régénèrent en mode vérification. La jointure indépendante contrôle identifiant, source, texte, rubrique, matière, classe, année, pages, statut, modèles, existence et sens inverse des 533 liens de catalogue et des 578 liens d’ateliers. Les huit plages sur deux pages ouvrent leur première page. Les renvois aboutissent à des preuves de la classe et de la matière, hors suspension et sans chaîne circulaire.
2. **Mathématiques.** Les trois oracles Python distincts des générateurs JavaScript ont revérifié 5 883 entrées et 1 686 représentations, dont 36 droites, 687 figures de géométrie ou mesures et 963 représentations du lot données. Contrôles par calcul exact, substitution, unités, arrondis, lectures d’axes et alternatives. Les cas limites comprennent 23 probabilités nulles, 15 certaines et 12 répétitions nulles. En atelier, pour 3x + 4 = 2x + 11, x = 7 donne 25 de chaque côté. Pour le papillon de 3e, 3/6 = 4/8 ne suffit qu’avec les alignements et l’ordre indiqués. Le disque central d’une boule de rayon 4 cm garde ce rayon. La preuve reste humaine.
3. **Français.** L’oracle linguistique vérifie les 717 réponses, dont 372 formes et 27 participes, avec 166 clés rédigées. Le contrôle lecture confronte les 84 réponses à 14 textes et aux passages cités et vérifie 54 réponses d’écriture bornée. Le moteur accepte les 180 variantes déclarées et testées sur la campagne. Les interprétations ouvertes, lectures intégrales, écrits libres, débats, gestes et preuves ne reçoivent pas de note automatique. La [provenance des textes et les droits des supports](../lot-13d5/Droits-et-sources.md) distinguent créations intégrées, références et éditions à fournir localement. Les figures et phrases d’exercice sont produites dans le dépôt. Aucun nouvel extrait tiers.
4. **Parcours.** Les 112 couples scolaires passent par les trois niveaux et les trois modes, soit 1 008 simulations de devoir, reprise, correction et historique. Les 336 erreurs d’entraînement alimentent le carnet, le nouvel essai et la recommandation sans écraser la note. Les indices sont contrôlés sur toutes les entrées du cycle. Les six nouveaux tests Chromium vérifient les offres exactes des deux parcours, de la bibliothèque et des devoirs, le démarrage de l’apprentissage au clavier, le repli sans voix locale, le hors connexion après mise en cache et les ateliers à 320 px. Les contrôles axe portent sur le volet bibliothèque des trois ateliers d’écoute à 200 % et contraste renforcé. Les suites historiques de CI couvrent notamment les conflits IndexedDB entre onglets, les profils, les sauvegardes, les révisions et les protections du corrigé en évaluation.
5. **Limites.** La contre-vérification utilise des calculs et clés distincts, sans visa d’un second enseignant. Les tests de cohérence structurelle ne prouvent pas que chaque indice est optimal ni que toutes les formulations libres sont reconnues. Les comparaisons de progression sont ciblées. Les réglages vocaux et réseau sont simulés. Le stockage navigateur de test ne constitue pas un transfert entre appareils physiques.

## Anomalies et corrections

| Constat | Traitement | Vérification |
|---|---|---|
| Deux ateliers de comparaison en 4e et 3e plaçaient le lignage seul en page 2 avant le guide page 3 | Classe CSS réservée à l’impression des six ateliers comportant plusieurs textes. Interligne et espaces ajustés, taille de caractères et lignes conservées | Les 66 ateliers passent à deux pages chacun. Extraction des consignes, modèles et critères, absence du corrigé sur la feuille élève, contrôle des dimensions et limites des mots. Relecture visuelle des deux cas signalés |
| Deux gestes repris en lecture et écriture par classe | Quatre renvois vers l’atelier commun | Aucun double crédit ni suppression de ligne |
| Portée ambiguë de 3e-O-32.50 et réemploi de 3e-O-130.39 | Précisions dans la matrice finale | Aucun placement annuel ajouté pour la droite historique |
| Justifications génériques de suspension malgré des composantes annuelles identifiables | Réexamen des 91 dossiers, 38 levées limitées et 53 maintiens | [Décisions par ID](../lot-13d3/Registre-suspensions-cycle4.csv) et conditions de réexamen |

[Atelier corrigé de 4e](Atelier-4e.pdf) · [Atelier corrigé de 3e](Atelier-3e.pdf). Les 34 pages des exemples archivés ont aussi été contrôlées pour le format, les limites du texte et la succession fiche–corrigé par classe. [Calcul](../lot-13d1/Exemples-A4.pdf) · [Géométrie](../lot-13d2/Exemples-A4.pdf) · [Données](../lot-13d3/Exemples-A4.pdf) · [Langue](../lot-13d4/Exemples-A4.pdf) · [Lecture](../lot-13d5/Exemples-A4.pdf).

## Reproduire depuis v2

Avec Node 24, dépendances du projet, Python, openpyxl et PyMuPDF dans l’environnement de contrôle. Aucun ajout de dépendance à l’application. Les cinq oracles lisent les sorties JSON de leurs audits. Les scripts de couverture de langue et de lecture vérifient aussi le registre commun. Pour régénérer les exports finaux, omettre uniquement le dernier `--check` du contrôle de cycle. Lancer la vérification papier avant un autre passage Playwright qui remplacerait les PDF locaux.

```bash
set -eo pipefail
export PYTHONDONTWRITEBYTECODE=1
python3 scripts/prepare-cycle4.py --check
python3 scripts/position-cycle4.py --check
for c in 2 3; do node scripts/audit-cycle$c.mjs --check; done
for s in numbers space data language reading; do
  node scripts/audit-${s}4.mjs | python3 scripts/check-${s}4.py
  python3 scripts/coverage-${s}4.py --check
done
node scripts/audit-cycle4.mjs | python3 scripts/check-cycle4.py --check
npm run build
npx playwright test cycle4.spec.js
node scripts/audit-cycle4.mjs | python3 scripts/check-paper4.py
```

La régression de livraison utilise le [workflow V2 existant](../../.github/workflows/v2.yml), incluant l’audit de dépendances et `npm run check`. Le journal GitHub attaché au commit est la preuve de son résultat.
