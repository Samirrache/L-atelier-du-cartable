# Lumélan · Lot 12 · RC1

**Avis favorable pour une recette privée sur matériel avec données fictives. Publication suspendue.** Socle d2ddacf, [PR nº5](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) en brouillon. Le SHA candidat est celui du commit livrant ce dossier. [Contrôles GitHub par commit](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks). Aucune fusion, dépense, réservation ou diffusion publique. Budget engagé de 0 €.

[Guide A4 et grille remplissable](recette-physique.pdf) · [Grille CSV](grille.csv) · [Matrice détaillée](couverture.csv) · [Compilation, publication, maintenance et retour arrière](exploitation.md) · [Manuel des familles](../../v2/public/guide-parents.pdf)

## Registre des anomalies et contre-audit

| Priorité | Constat et décision | Preuve ou suite |
|---|---|---|
| P0 | Aucun incident bloquant de perte ou défaut de sécurité critique reproduit sur les parcours contrôlés. Un repli incompatible exposerait les archives à une disparition du bilan. | Repli brut interdit, contrôle négatif et lecture compatible décrits ci-dessous. |
| P1 corrigée | Le contre-audit a retrouvé la réponse d’une horloge CP en évaluation dans les corrigés historiques après 20 exercices. Une fiche générée pouvait aussi exposer une solution via son aperçu, la lecture, le PDF ou le rapport. | Lecture du journal et vérification de la séance dans la même transaction. Invalidation inter-onglets. Les notes restent consultables. Fiches suspendues le temps de l’évaluation du profil. Réouverture à la fin ou après abandon. Aucune restriction des autres profils. |
| P1 corrigée | En 4e, pour 3(3x − 2), −6 + 9x était refusé. | Générateur developper v4, termes permutables et facteur imposé accepté à droite ou à gauche. Comparaison bornée des formes proposées, sans exécution ni calcul symbolique général. Les nouvelles réponses utilisent v4, y compris après reprise. Les anciennes notes restent figées. Faire arbitrer les éventuelles contestations anciennes. |
| P1 préparation | PWA réservée au port local. Une seule origine HTTPS exacte peut désormais être choisie à la compilation de la page et du worker, avec maintien du réglage local par défaut. | Compilation de contrôle sur une origine fictive réservée. Aucune origine publique configurée. Hébergement et certificat réels à vérifier. |
| P1 avant publication | Couverture scolaire partielle, relecture enseignante, calendrier, droits et périmètre des décisions non soldées. | Arbitrage du chef de projet et vérifications spécialisées ci-dessous. Ne pas annoncer de programmes complets. |
| P1 avant publication | Android, installation et mise à jour réelles, TalkBack, voix françaises, autres lecteurs, stockage limité, interruption système, réinstallation, transfert, impression sur matériel. | 16 essais ouverts. Aucune validation physique enregistrée. |
| P2 | Avertissement du module PDF et formats de réponse limités aux conventions prises en charge. | Conserver le chargement différé. Revoir les formulations demandant un ordre, notamment la décomposition par rang. |
| P3 | Réexaminer le fractionnement du PDF si un problème mesuré apparaît sur les téléphones de recette. | Aucun changement de dépendance ni de seuil d’avertissement. |

**Contre-audit indépendant ciblé** sur d2ddacf puis relecture des correctifs. Deux P1 reproduites sur le journal et la distributivité, corrigées et revérifiées. Les 39 312 questions illustrées et à choix avec graine 12 ont accepté leur réponse canonique et le contrôle de reprise. Simulation séparée avec IndexedDB en mémoire, deux profils fictifs, quatre lignes et 3 791 octets exportés. Une seule validation concurrente retenue, profil inactif refusé, remplacement périmé refusé après modification du brouillon, ancienne connexion invalidée après remplacement, égalité JSON et reprise de deux réponses sur trois plus brouillon sans fuite de note. Relecture de la garde des fiches et du partage de l’origine. Les essais navigateur et la vérification des variantes factorisées complètent cette revue. Aucune expertise enseignante ou certification de sécurité engagée.

## Périmètre et preuves de recette

[Décisions](../CAHIER_DES_CHARGES_V2.md) · [Addendum](../ADDENDUM_AMELIORATIONS_V2.md) · [Tests unitaires](../../v2/tests/unit) · [Parcours navigateur](../../v2/tests/browser). Les noms ci-dessous désignent les familles de tests. Les comptes sont ceux découverts pour le commit, le verdict d’exécution complet relève de la CI, sans double campagne locale.

| Domaine | Contrôle et limite |
|---|---|
| Accueil, installation, navigation, AB1 | navigation, shell, about. Quatre couples de références figées à 360 × 800, 390 × 844, 768 × 1024 et 1440 × 900, comparaison hors marque puis capture AB1. 12 ressources distribuées identiques par SHA-256 au kit. [Visuels de référence](../lumelan/README.md). Aucun changement d’accueil. |
| Profils, invité, PIN et persistance | parents, storage, drafts, backup. Contrôles d’accès au changement d’enfant, suppression et conflits, sauvegarde et brouillons, fermeture d’onglet, profil temporaire, classe et historique. PIN et clé de secours locaux, exclus des copies. |
| Fiches, impression et leçons | sheets, lessons, accessibility. Quantités de 1 à 100, banques épuisées, sélection, fiches et corrigés séparés, pagination A4, impression simulée et PDF, 155 rattachements de leçons. |
| Séances, aides et jeux | interactive, session-ui, workshop, games. Apprentissage immédiat, correction finale en entraînement, aucune aide en évaluation, réponse finale seule notée pour les étapes. Horloges, unités, dessins, fractions, figures, classement, associations et manipulation avec alternatives. [Huit jeux indépendants](../LOT_5C.md). |
| Progression, révisions et motivation | progress, consolidated, adaptive, notebook, reviews, rewards. Une archive par séance terminée. Tentatives du carnet, jeux, brouillons et abandons hors notes. Estimations sur cinq observations autonomes distinctes, au moins deux séances. Rotation à trois autres séances ou 21 jours, rappels 1/7 et 2/14 à confirmer. Badges sans doublons, régularité sur trois dates sans délai. |
| Parents et devoirs | homework, parents, backup. Préparation pour un enfant, reprise et correction protégée. Copie, annulation, aperçu, restauration atomique, manuel de 12 pages, contact par copie volontaire. |
| Accessibilité | accessibility, speech et contrôles axe distribués. Thèmes clair, doux et sombre, texte à 200 % à 320 px, OpenDyslexic, espacements, contraste, focus et clavier, cibles tactiles, concentration, réduction des animations. Voix et annonces simulées, aucune certification WCAG. |

Le [premier contrôle CI](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/52085352838) a interrompu la campagne avant les parcours navigateur. Le catalogue reproductible du lot 4 mentionnait encore le générateur 3. Régénération par le script du projet, comparaison cellule par cellule et test documentaire ciblé réussi. Seules les versions de developper en 4e et 3e passent à 4. Aucun changement du build.

**Régression unique** prévue avec le workflow V2 inchangé sur le SHA livré. 347 tests conservés, sept ajouts, soit 206 Vitest et 148 Playwright. L’assertion de version du message de contact suit le lot 12. Tests ciblés locaux réussis sur les protections, la notation et l’import, dont quatre parcours Chromium (trois modes sans réseau, deux conflits d’accès aux corrigés et PDF hors ligne). Les simulacres de quota et d’écriture interrompue, fermeture d’onglet pendant restauration, fichiers tronqués, incohérents ou trop volumineux, et mise à jour corrompue relèvent de la suite automatisée. Le rapport de livraison joint le verdict CI au SHA final.

## Couverture pédagogique 2026–2027

La [matrice CSV](couverture.csv) comporte 198 lignes de contenu, dont 173 associations classe-notion utilisables et 25 pistes non ouvertes. Les trois matières comptent les associations interactives. Les fiches et les leçons en reprennent certaines, sans additionner ces colonnes. Chaque entrée de banque correspond à une classe et un palier. Les répétitions entre classes expliquent la différence avec les signatures distinctes.

| Classe | Maths | Français | Culture | Papier | Interactif | Leçons | Indisponibles | Entrées |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| CP | 13 | 2 | 2 | 10 | 17 | 15 | 1 | 2385 |
| CE1 | 13 | 3 | 2 | 12 | 18 | 16 | 3 | 2928 |
| CE2 | 13 | 3 | 2 | 12 | 18 | 16 | 3 | 3666 |
| CM1 | 16 | 3 | 2 | 16 | 21 | 19 | 3 | 5671 |
| CM2 | 16 | 3 | 2 | 16 | 21 | 19 | 3 | 5713 |
| 6e | 16 | 2 | 2 | 16 | 20 | 18 | 3 | 5348 |
| 5e | 12 | 2 | 2 | 13 | 16 | 14 | 3 | 3483 |
| 4e | 17 | 2 | 2 | 18 | 21 | 19 | 3 | 5059 |
| 3e | 17 | 2 | 2 | 18 | 21 | 19 | 3 | 5059 |
| **Ensemble** | **133** | **22** | **18** | **131** | **173** | **155** | **25** | **39 312** |

- 42 identifiants disponibles, 519 banques par classe et palier, 16 571 signatures distinctes. Les 35 notions du papier couvrent 29 mathématiques, 4 français et 2 thèmes de culture. Sept supports supplémentaires en interactif. Analyse grammaticale et homophones à contrôler sur huit classes, compréhension orale à produire sur neuf. La synthèse vocale sert à lire les contenus.
- Décision 3 respectée dans sa distinction entre trois paliers fixes et adaptation interactive facultative. Aucun quatrième palier fixe. Suggestions modifiables, au plus un palier de variation. Pas de modification d’une évaluation commencée. Durée indicative des ateliers, sans chronomètre. Faire confirmer l’adéquation des seuils, l’espacement, les transitions, les quantités et les récompenses, sauf arbitrages déjà actés.
- [P1 documentaire](../LOT_4_P1.md) et [index des sources](../programmes/2026-2027/README.md). Huit empreintes vérifiées et 289 pages exploitables, lecture antérieure réutilisée. BO du 31/10/2024 pour CP à CE2, du 17/04/2025 pour CM1 à 6e (entrée CM2 en 2026), du 05/03/2026 pour la 5e, cycle antérieur de 2020 en 4e et 3e. Sur les 131 associations papier, 48 objectifs annuels documentés, 33 révisions, 32 de cycle sans attribution annuelle certaine et 18 de culture générale hors progression. Les 42 associations interactives supplémentaires indiquent leur ancrage et leurs pages, sans validation annuelle autonome. Les [14 regroupements](../lot-6c/pedagogie.md) sont internes.
- Contrôler les sept annexes P2, les repères annuels et le calendrier ministériel, notamment l’histoire-géographie et les sciences en CP et CM1. Ne pas redistribuer les originaux ministériels sans clarification des droits. Aucune nouvelle consultation en ligne présumée.
- Contrôles locaux. 30 398 réponses de 29 notions recalculées depuis les énoncés par Python. Contrôle des 39 312 entrées incluant la rejouabilité, les signatures, 749 questions à choix avec une seule solution acceptée, trois indices en apprentissage et entraînement et zéro en évaluation. Test indépendant des 5 150 couples possibles score/effectif de 1 à 100 par quotient entier, arrondi sur 20 au dixième. La CI reprend les oracles des 34 136 entrées de base et des 5 176 entrées interactives supplémentaires, avec contrôles spécifiques selon les familles.
- Les vérifications de structure, variantes et calcul ne prouvent pas l’absence de toute ambiguïté. Relire les formulations, les distracteurs, la difficulté, les unités, les dessins, les explications, les indices, la prononciation et les exemples par niveau avec des enseignants. Ne pas généraliser la validation mathématique aux textes.

### Écarts de périmètre à arbitrer

A01, A02, A06, A13, A14 interactif, A16, A17, A21 et A23 ont des parcours existants. A09, A11 et A22 ont été refusés. Restent à qualifier avant tout engagement de couverture complète les décisions 7 et 9 (fiches personnalisées depuis les révisions et erreurs) et 19 (parcours unifié « Mon année scolaire »). Les outils de sélection libre ne démontrent pas ces parcours. A04, A07, A08, A10, A12, A15 et A18 ne sont pas intégralement établis, notamment méthodes alternatives, conseils ciblés, dossiers familiaux groupés, préparation de contrôle et révision à deux. Les extensions papier A03, A05, A14, A19 et A20 nécessitent une décision séparée. A24 prépare un message local, l’adresse et le courriel volontaire restent à valider. A25 attend une URL publique approuvée. Aucun nouveau parcours engagé.

## Sécurité, compatibilité et performances

- Audit npm local sans alerte (107 dépendances dénombrées par npm). Vérification ciblée de l’arbre de travail et des 68 fichiers du build par motifs de clés privées, jetons usuels et secrets affectés en clair, sans signal. Ce contrôle ne couvre pas l’historique Git ni les secrets arbitraires obfusqués. Aucun puits HTML dynamique ou évaluation de code repéré dans src et pwa. Textes rendus par les API DOM, CSP restrictive, validation du contenu et des relations des copies, taille de 32 Mio, profondeur 24. L’empreinte SHA-256 détecte la corruption accidentelle. Le fichier reste lisible en clair, sans preuve d’origine. Le PIN évite des manipulations accidentelles et ne chiffre rien.
- Mesure réseau sur le parcours de performance, uniquement des GET de même origine sans paramètres. Aucune collecte scolaire, publicité, API ou traceur détecté. Synthèse limitée aux voix françaises déclarées locales. Liens éducatifs externes à ouverture volontaire. Mentions de licences Noto Emoji, Lucide, polices et third-party.txt présentes. Droits à confirmer avant publication.
- Sur Chromium Linux 156.0.8078.79, deux profils fictifs pour le transfert. Passage d2ddacf → RC1 → d2ddacf → RC1 avec activation différée et redémarrage hors ligne à chaque changement. Égalité du registre, du schéma et de sept lignes, récompense identique, thème doux, devoir, séance terminée, évaluation avec « 17 » et carte Mémoire retournée retrouvés. Même résultat après restauration de l’ancienne copie. **Limite reproduite** sur un autre jeu de données, d2ddacf refuse une copie RC1 contenant une écriture algébrique nouvellement acceptée. L’ancien lecteur avec le correcteur adapté retrouve 20/20. Ne jamais rétrograder à l’aveugle.
- Deux builds locaux de même contenu binaire. 3 504 651 → **3 506 564 octets** (+1 913, +0,055 %). 67 empreintes et chemins de précache vérifiés, 3 465 435 octets hors worker. Le module PDF pèse 1 131,75 ko (505,48 ko gzip). Précaché pour le hors ligne, importé dans la page à l’export. L’avertissement Vite reste visible. Aucun gain sûr démontré pour une refonte.
- [Mesures brutes](mesures.json) en millisecondes, un seul environnement local à 390 × 844 avec automatisation et données fictives. Parents, chargement initial avec installation et polices 718 ms, cinq réouvertures hors connexion de 208 à 296 ms, médiane 256. Première question 76 ms, médiane 77 ms entre questions, aperçu 20 questions 108 ms, PDF 522 puis 223 et 212 ms. Tas JavaScript de page 15,02 à 19,46 Mo sur le parcours, hors processus et sans conclusion sur les fuites. Estimation Chromium après un profil, dix exercices et une fiche, IndexedDB 73 728 octets, caches 4 937 615, worker 41 129. Sur IndexedDB simulé, 1 000 séances de cinq questions, JSON 2 326 934 octets, médianes sur sept lectures 379,53 ms puis calcul des révisions 25,62 ms. Un report de 75 octets. Quotas matériels et éviction restent dépendants de l’appareil.

## Reprise

Depuis v2 après compilation, utiliser si nécessaire les commandes ci-dessous sur une machine de mesure. Le [guide d’exploitation](exploitation.md) couvre les essais de transfert et de repli. Les procédures concernent exclusivement la V2. Reprise après décision du chef de projet avec la grille physique et le registre des réserves précédentes [11B/11C](../LOT_11BC.md), [11A](../LOT_11A.md), [10A](../LOT_10A.md) et [AB1](../lumelan/README.md). Aucun essai sur téléphone réel, aucune diffusion.

```sh
node scripts/coverage-rc.mjs > /tmp/couverture.csv
cmp /tmp/couverture.csv ../docs/lot-12/couverture.csv
python3 scripts/check-maths.py
node scripts/measure-reviews.mjs
node scripts/measure-rc.mjs
```
