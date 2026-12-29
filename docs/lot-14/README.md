# Lumélan V2 · Finitions et audit de prépublication

La mission 14 reprend le commit `9561e62`. Les corrections sont limitées aux textes de l’interface et au guide des parents. Les parcours existants et l’intégration graphique AB1 font l’objet de vérifications ciblées et de la régression V2. Budget engagé de 0 €. La décision de recette réelle et la décision de publication reviennent au chef de projet. La suite ciblée a réussi 21 tests sur À propos, la sauvegarde, le contact, l’identité et le service worker.

## Finitions et anomalies

| Constat | Correction ou suite | Vérification |
|:--------|:--------------------|:-------------|
| « 1 activités » dans les rubriques de parcours à activité unique | Appliquer le singulier à un élément et le pluriel aux autres rubriques. | Comptage des cartes et du libellé dans Mon année scolaire et J’explore librement. |
| « À propos » affichait encore Lot 12 et présentait la relecture des repères 4e et 3e comme entièrement à faire | Identifier la prépublication. Présenter le calendrier 2026–2027, la couverture partielle, l’observation des productions ouvertes et les vérifications restantes. Regrouper les mentions de l’application indépendante. | Sources et compteurs consultables hors connexion. Tests de texte et de focus conservés et complétés. |
| Le message de contact incluait RC1, et le guide se référait au lot 11 | Indiquer la prépublication dans le texte copié. Mettre à jour le guide pour les deux parcours, les limites pédagogiques et le repli audio. Conserver les douze pages et onze liens du sommaire. | Contact volontaire, sans envoi par l’application. Contrôle du guide HTML et du PDF A4 régénéré. |
| Les mesures du lot 12 précèdent l’enrichissement des trois cycles | Actualiser les mesures de chargement, de poids et d’export, puis utiliser le même scénario en recette réelle. | [Mesures](Mesures.json) · [Inventaire du build](Build.json). |

Les compteurs de fiches dans « À propos » restent 109 notions de mathématiques, 43 de français et deux thèmes de culture générale. Les 455 notices de fiches comprennent 332 acquisitions et 33 révisions pour le compteur qui porte du CP à la 5e. Ces compteurs ont un périmètre propre. La [couverture des 1 967 lignes](../lot-13d6/Synthese.md) reste consultable dans le dépôt. [Manuel parents HTML](../../v2/public/guide-parents.html) · [Manuel A4](../../v2/public/guide-parents.pdf).

## Conformité AB1

Les **12 ressources de marque distribuées** correspondent octet pour octet au [kit AB1](../lumelan/Lumelan-AB1.zip). Le slogan « Éclairer chaque esprit. » et la signature « Créé par Samir RACHEDI » sont présents. Les contrôles visuels historiques d’accueil couvrent 360, 390, 768 et 1 440 px et gardent les références figées du lot 12. Les versions claire, douce et sombre utilisent les variantes déjà approuvées. Le chargement des illustrations et des polices reste local.

Le [relevé Chromium](Revue-interface.json) couvre les 15 routes sur quatre configurations, du mobile sombre à 320 px et texte à 200 % jusqu’à l’ordinateur à 1 440 px, en passant par le mobile clair et la tablette douce. Aucun débordement horizontal ni problème axe WCAG A/AA détecté pour les états visités. Les contrôles d’interactions, de clavier et d’animations réduites sont complétés par la suite historique. La lisibilité ressentie selon l’âge et l’usage d’un lecteur d’écran physique restent à observer.

| Format | Captures de profils fictifs |
|:-------|:----------------------------|
| Smartphone 390 × 844, clair | [Accueil](captures/accueil-mobile.png) · [Séance CP](captures/seance-mobile.png) |
| Tablette 768 × 1 024, doux | [Exploration 4e](captures/exploration-tablette.png) · [Bibliothèque](captures/lecons-tablette.png) |
| Ordinateur 1 440 × 900, sombre | [Progression](captures/progression-ordinateur.png) · [Parents et À propos](captures/parents-ordinateur.png) |

## Intégrité pédagogique

La jointure des trois matrices retrouve 1 967 identifiants distincts et les mêmes lignes que l’original CSV de 13A. Les fichiers sources pédagogiques, les banques et les originaux Excel et CSV sont identiques au jalon approuvé. Le recomptage des banques et le SHA-256 du corpus retrouvent **71 646 entrées et 1 488 banques**. Les trois bilans totalisent **628 lignes directement outillées, 926 partielles et 348 accompagnées**. Suivre séparément les 53 suspensions, six lacunes, deux choix locaux et quatre renvois partagés. Les oracles et décisions de 13B, 13C et 13D restent les preuves pédagogiques et n’ont pas été rejoués dans leur intégralité. [Matrices et synthèse](../lot-13d6/Synthese.md) · [Décisions 13D](../lot-13d6/Decisions.md) · [Registre](../lot-13d3/Registre-suspensions-cycle4.csv).

## Audit technique et fonctionnel

| Périmètre depuis le lot 1 | Preuves réutilisées ou contrôlées |
|:-------------------------|:---------------------------------|
| Accueil, installation, navigation, thèmes et animations | Références d’accueil, tests navigation, shell et accessibilité, revue des 60 états. Le manifeste garde l’identifiant, la portée, le démarrage et le mode autonome. Dimensions des icônes et variantes maskables vérifiées. |
| Profils, invité, parents, périodes et devoirs | Suites parents, storage, drafts, homework et backup. Profils fictifs en mise à jour et transfert entre contextes navigateur, les appareils physiques restent à tester. |
| Leçons, trois modes, pauses, indices, notation, jeux et ateliers | Suites lessons, interactive, session-ui, games, workshop et cycle2–4. Indices et corrigés protégés selon le mode. Jeux et travaux libres séparés des notes. |
| Historique, progression, adaptation, carnet, révisions et réussites | Suites progress, adaptive, notebook, reviews, consolidated et rewards. Reprise des archives et récompenses après mise à jour. |
| Fiches, corrigés, documents adultes et guide | Suites sheets, cycle4, accessibility et backup. PDF hors connexion, contrôle A4 et pagination élève/adulte hérités de 13D.6 et rejoués en CI pour les ateliers. Guide A4 de douze pages contrôlé localement. |
| Mise à jour, migration, conflits entre onglets, restauration | Mise à jour locale entre deux builds complets, activation différée et reprise hors connexion. Égalité du schéma IndexedDB, du registre de deux profils et de sept enregistrements. Restauration de la copie du build `9561e62`. Les tests historiques couvrent les migrations, les copies invalides ou interrompues, les révisions concurrentes et l’isolation. |

Les preuves par fonctionnalité et les arbitrages antérieurs restent dans le [bilan du lot 12](../lot-12/README.md) et les [contrôles 13D.6](../lot-13d6/Controles.md). Les fonctionnalités contrôlées sont celles livrées sur cette branche. Le suivi des compléments de périmètre du lot 12 reste valable lorsque la livraison ultérieure n’établit pas le contraire.

### Sécurité et confidentialité

Les parcours instrumentés émettent uniquement des GET sans paramètres vers l’origine locale. Les références ministérielles s’ouvrent sur action volontaire. Le contact prépare un texte temporaire à copier et n’a pas d’adresse officielle déclarée. Pas de compte requis, de collecte distante intégrée, de publicité, de traceur ni de synchronisation. Un futur hébergeur peut disposer de journaux techniques de connexion. Les réglages, profils et réponses sont stockés localement. Le PIN protège les manipulations courantes, les copies exportées en clair doivent rester privées.

La CSP limite le chargement à l’origine et interdit notamment les formulaires sortants et les objets embarqués. Les 67 empreintes correspondent au précache complet. Le worker borne les requêtes à l’origine et aux chemins du build. Les données pédagogiques sources et matrices restent hors du build. La CI audite les dépendances avec le verrou existant et vérifie le scénario de mise à jour avec ressource corrompue. Le code de stockage, les migrations et les dépendances sont inchangés depuis 13D.6. Ces constats portent sur le code et l’origine de test, pas sur les futurs en-têtes et journaux d’hébergement.

### Performances

Le build final compte 68 fichiers, dont 67 dans le précache. Il pèse **4 211 746 octets**, contre 4 211 273 au départ de la mission, soit +473 octets. Les modules principaux sont d’environ 998 ko pour l’application et 1 132 ko pour le PDF. Le module PDF reste précaché pour permettre l’export hors ligne et chargé dans la page à la demande. L’avertissement de taille Vite reste visible.

Les [mesures brutes](Mesures.json) portent sur Chromium Linux et un profil fictif à 390 × 844. L’ouverture froide avec installation du worker et chargement des polices prend 2 780 ms, la médiane des cinq réouvertures hors ligne est de 576 ms. La première question s’ouvre en 176 ms et le passage à la suivante prend 125 ms en médiane. L’aperçu de 20 questions prend 173 ms. Les trois exports PDF prennent 666, 349 et 245 ms. Ce relevé local fournit un point de comparaison pour la mission 15. Il ne donne ni temps garanti sur téléphone ni mesure sous réseau limité.

## Réserves et décision de publication

| Réserve permanente | État après mission 14 |
|:-------------------|:---------------------|
| Visas enseignants | Ouverte. Les oracles et matrices sont des preuves techniques et documentaires. |
| Appareils physiques | Ouverte. Les quatre formats ont été contrôlés sur Chromium avec dimensions simulées. |
| Lecteurs d’écran | Ouverte. Clavier et axe automatisés, essais NVDA, VoiceOver et TalkBack à réaliser. |
| Impression physique | Ouverte. Contrôles de PDF A4 et média impression sans imprimante physique. |
| Voix française locale hors connexion | Ouverte. Replis et listes de voix simulés, audibilité à constater. |
| Persistance, restauration et transfert sur appareils réels | Ouverte. IndexedDB du navigateur de test et simulations de migration disponibles. |
| Exhaustivité historique de 13A | Ouverte. La matrice et le rapport initiaux restent à obtenir ou à remplacer par une preuve équivalente. |

**Avant publication**, le chef de projet doit statuer sur la recette réelle et le périmètre annoncé, confirmer les mentions, droits, éditeur et contact effectif, puis approuver l’origine et vérifier les conditions réelles d’hébergement et de mise à jour. L’adresse de contact reste en attente. Aucun incident bloquant de code n’a été observé sur les scénarios contrôlés. Les écarts pédagogiques identifiés et les limites physiques ci-dessus restent dans le suivi.

- [Protocole unique à imprimer pour la mission 15](Recette-mission-15.pdf) · [Source modifiable](Recette-mission-15.md).
- [Procédure d’essais privés, origine V2 et retour arrière](../lot-12/exploitation.md).
- [PR nº 5 et contrôles par commit](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks).

## Reprise

Depuis `v2`, après compilation, exécuter `node scripts/check-release.mjs`, `node scripts/review-interface.mjs` et `node scripts/measure-rc.mjs`. Avec un build `9561e62` conservé, utiliser `node tests/verify-lumelan.js /chemin/vers/dist-9561e62 --lumelan`. Ces trois scénarios navigateur utilisent tour à tour le port local 4174. Le manuel se régénère avec `node tests/print-guide.js`. Le protocole est produit avec `pandoc Recette-mission-15.md --pdf-engine=pdflatex -o Recette-mission-15.pdf`. Le workflow GitHub existant fournit la régression complète du commit de livraison. Attendre la validation du chef de projet avant la recette de mission 15 et avant toute publication.
