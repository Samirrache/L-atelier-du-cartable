# Lot nº2 — Design et navigation

Branche `feat/v2-lot-2-design-navigation` créée depuis le commit d’intégration
`cccb09c49ffa0b58b263f36c207bf5b11bb08bfb`. Recette locale du 14 décembre 2026.
Références relues intégralement : [cahier des charges, notamment §7](CAHIER_DES_CHARGES_V2.md)
et [socle](LOT_1.md). La V1 et le cahier des charges restent inchangés.
La branche main a été vérifiée à `41cc581d6a8030291be467c74ab842d01c9a6ce7`.

## Captures de référence

| Téléphone | Téléphone | Tablette | Ordinateur |
|---|---|---|---|
| [360 × 800](lot-2/accueil-360x800.png) | [390 × 844](lot-2/accueil-390x844.png) | [768 × 1024](lot-2/accueil-768x1024.png) | [1440 × 900](lot-2/accueil-1440x900.png) |

![Accueil du profil fictif Lilo](lot-2/accueil-390x844.png)

Ces PNG proviennent du build local dans Chromium Linux. Ils servent de première référence
pour les régressions futures. Le dépôt ne contient pas la source graphique cotée du 13 décembre.
Aucune équivalence pixel par pixel avec cette source ne peut être démontrée.

## Parcours livré

- Le profil fictif Lilo, CE2, illustre l’accueil. Aucun formulaire de profil, historique,
  résultat ou récompense simulé. Les six cartes dans l’ordre prescrit ouvrent chacune un
  écran d’attente nommé. La carte blanche ouvre Réussites.
- Quatre liens de navigation inférieure. L’onglet courant se distingue par la couleur,
  un repère supérieur et aria-current. Aucune entrée n’est faussement marquée courante
  dans les six rubriques secondaires. Retour à l’accueil explicite et historique du navigateur.
- La rubrique Parents annonce sa disponibilité future et garde accessibles l’état hors ligne,
  la persistance facultative et la notice du lot 1. Les diagnostics sont consultables sur
  cet écran, sans ajouter d’éléments à l’accueil. Le profil fictif ne donne accès à aucune donnée.
- La navigation locale repose sur une liste fermée de liens et des fragments d’URL.
  Les intitulés sont copiés via textContent. Le focus rejoint le titre de destination.
  Les pictogrammes redondants sont ignorés par les lecteurs d’écran.
- Deux colonnes à toutes les tailles. Les pictogrammes sont au-dessus du texte sur téléphone
  et tablette, à gauche à partir de 860 px. Largeur maximale 880 px. La classe passe à droite
  dès 640 px. Ces dimensions, les arrondis, l’avatar lion, la typographie et les espacements
  sont des propositions de réalisation à valider sur les captures. Les trois apostrophes de
  « Apprendre en s’amusant », « M’entraîner » et « M’évaluer » suivent la consigne du lot
  avec une apostrophe typographique là où le §7 utilise une apostrophe droite.

## Fichiers et dépendances

- v2/index.html, src/style.css, src/app/main.js et src/app/navigation.js pour la structure,
  les styles adaptatifs et la gestion des vues. Les polices Fredoka et Nunito restent locales.
- v2/public/icons contient onze SVG Noto Emoji de Google via @iconify-json/noto 1.2.10,
  leur notice et les licences. Les quatre SVG Lucide 1.91.0 sont intégrés dans le HTML.
  Les ressources passent par le mécanisme de précache avec contrôle d’intégrité du lot 1.
- v2/package.json et son verrou ajoutent uniquement axe côté tests. playwright.config.js
  définit le chemin des captures. tests/browser/navigation.spec.js ajoute huit tests.
- docs/LOT_2.md et docs/lot-2/ regroupent ce rapport et les quatre références.
- Aucun changement des modules IndexedDB, migrations, service worker, manifeste, CSP,
  configuration d’origine, tests du lot 1 ou workflow. Aucune collecte, aucun service
  créé, aucun déploiement. Coût engagé 0 €.

## Reproduction et recette

Depuis v2, avec Node 24, npm et Chromium installé :

```sh
npm ci --no-audit
npm audit
CHROMIUM_PATH=/usr/bin/chromium npm run check
```

En CI, Playwright installe sa version de Chromium et CHROMIUM_PATH reste absent.
Pour l’inspection manuelle après les tests, lancer `npm run preview` dans v2 et consulter
l’origine dédiée 127.0.0.1 sur le port 4174. Ne pas utiliser cette origine pour la V1.

Les quatre tests visuels utilisent un facteur d’échelle de 1, la locale fr-FR, des animations
réduites, les polices chargées et les images décodées. La tolérance Playwright est de 0,5 %
de pixels différents pour absorber de petits écarts de rendu. Les couleurs et textes font
l’objet d’assertions séparées. Toute mise à jour des références doit donner lieu à une
revue des différences. Après validation graphique seulement, régénérer depuis le build
avec `CHROMIUM_PATH=/usr/bin/chromium npx playwright test navigation -g "référence visuelle" --update-snapshots=all`.

| Vérification locale | Résultat |
|---|---|
| npm ci, audit, compilation | Succès, aucune vulnérabilité connue signalée |
| Vitest du lot 1 | 9/9, dont migrations, quota simulé, conflits et isolation |
| Playwright du lot 1 | 6/6, dont IndexedDB natif, réseau, CSP, mise à jour différée, intégrité et hors connexion |
| Playwright du lot 2 | 8/8, dont quatre comparaisons PNG, charte, navigation hors ligne, clavier et axe |
| Axe sur accueil, leçons en attente et parents | Aucune violation signalée par les règles WCAG A et AA sélectionnées |
| Erreurs JavaScript non interceptées | Aucune dans les parcours contrôlés |
| Tailles et débordements | Cibles d’au moins 44 px aux quatre formats, absence de débordement horizontal, contrôle complémentaire à 320 px |

Le premier passage axe attendait le lien de retour masqué de l’écran secondaire.
Le test sélectionne désormais le lien visible. Les 23 tests ont été rejoués après correction.
Environnement local Chromium 156.0.8078.79, Linux sans interface graphique.

## Contre-audit et réserves

Une seconde revue indépendante en lecture seule a inspecté le code, la palette et les quatre
premières captures. Elle a confirmé l’ordre et la structure, relevé les apostrophes ci-dessus
et un décalage d’environ 8 px dû aux descriptions sur deux lignes à 360 px. La hauteur de
description a été harmonisée sur les petits écrans avant de produire les références finales.
La visibilité du focus sous la barre inférieure a fait l’objet d’un test clavier complémentaire.

Les essais automatisés contrôlent les noms accessibles, le focus et des règles axe.
Une recette sur appareils physiques avec VoiceOver, TalkBack ou NVDA reste à réaliser.
Les captures sont des formats de navigateur, pas des photographies d’appareils.
Les variations de moteur ou de système peuvent influer sur le rendu.
Aucune gestion de profils du lot 3, aucune fusion ni publication en production.
