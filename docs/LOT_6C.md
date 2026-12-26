# Lot 6 — Intégration et recette globale

**Mission 6C soumise à la validation du chef de projet.** La [PR nº5](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) reste en brouillon vers `feat/v2-socle-technique`. Sa description associe le SHA de livraison au contrôle GitHub Actions correspondant. Point de départ [4e3a21a](https://github.com/Samirrache/L-atelier-du-cartable/commit/4e3a21aa683805f33b6c1a5d4285a8d21b06e981), [CI initiale réussie](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/50744417739). Dépôt initialement propre, branche `feat/v2-lot-5a-moteur-interactif`.

[Recette détaillée](lot-6c/recette.md) · [Contre-audit indépendant](lot-6c/contre-audit.md) · [Revue des banques et des compétences](lot-6c/pedagogie.md) · [173 rattachements](lot-6c/rattachements.csv) · [Bilan A4 réel](lot-6c/bilan.pdf)

## Bilan consolidé

| Mission | Résultat intégré | Référence |
| --- | --- | --- |
| [6A](LOT_6A.md) | Cahier, historique et corrigés, filtres, aides, estimations à la demande, fenêtres comparables, impression, nouveau départ confirmé sans effacement | `26f8ae3`, 172 contrôles à la livraison |
| [6B](LOT_6B.md) | Suggestions explicables, libres et désactivables par profil, sans effet sur la note. Réglages manuels, isolation et exclusions en séance | `4e3a21a`, 194 contrôles rejoués avant modification |
| 6C | Fenêtre commune après changement de difficulté, accès aux idées depuis le cahier, périodes, atelier facultatif, rentrée, observations, enrichissement CP, durcissement des archives et recette globale | 13 nouveaux tests unitaires et 3 nouveaux parcours navigateur |

L’accueil officiel conserve ses six cartes et ses quatre entrées. Depuis **Progression**, le bouton « Demander des idées » transmet la classe et la matière indiquées. Pour toutes les classes, la classe du profil est proposée. Les autres filtres restent propres au bilan. La demande existe en mémoire pour une navigation. La séance en cours reste prioritaire et la lecture des idées vérifie le profil actif, sa révision et l’autorisation parentale. En cas de refus, l’enfant conserve la préparation manuelle. L’invité n’a ni cahier personnel persistant ni suggestions.

| Capture réelle, profil fictif | Fenêtre de test | Ce qui est montré |
| --- | --- | --- |
| [Téléphone](lot-6c/atelier.png) | 320 × 740 | Idées de période 4 et atelier modifiable |
| [Tablette](lot-6c/calendrier.png) | 768 × 1 024 | Choix parental de zone et de période |
| [Tablette](lot-6c/rentree.png) | 768 × 1 024 | Activités CP et CE1 distinguées |
| [Ordinateur](lot-6c/cahier.png) | 1 440 × 900 | Trois modes, estimation volontaire et corrigé ouvert |

Les captures Chromium couvrent toute la hauteur défilable. Les quatre images de référence du lot 2 sont conservées.

## Matrice de conformité du lot 6

Le [cahier historique](CAHIER_DES_CHARGES_V2.md), les [améliorations](ADDENDUM_AMELIORATIONS_V2.md) et l’[addendum pédagogique](ADDENDUM_LOT_4.md) ont été relus intégralement. Les réserves ou échéances ultérieures sont explicites ci-dessous.

| Décisions et sections | Couverture | Contrôle ou échéance |
| --- | --- | --- |
| 1–4, §6 | Trois modes sur le moteur partagé. Difficulté et notions modifiables avant départ. Aucune adaptation ni aide pendant une évaluation. Corrigés différés et maintien du barème | Tests des sessions, de la reprise, des brouillons et des 27 combinaisons classe/mode |
| 5–6, A16 | Victoires factuelles, résumé par mode, acquis provisoires, évolution, chronologie, ancien corrigé, prochain pas et impression A4. Pas de classement | Progression, capture et PDF. Récompenses au lot 9 |
| 6, 10, 14, §5 | Classe active et exploration libre, choix des parents, PIN facultatif, conservation du parcours, redémarrage volontaire par profil | Transactions familiales et multi-onglets. Import/export par fichier au lot 11 |
| 7–9, 15, §8 | Lecture réutilisable des observations et des corrections figées | Interfaces uniquement. Révisions, carnet, leçons, audio et devoirs restent ultérieurs |
| 11–12, 16, A06 | Séance interrompue, abandon neutre, reprise unique, aide et réponses partielles isolées. Invité éphémère. Jeux séparés de l’école | Sessions, jeux, IndexedDB et redémarrage du navigateur hors ligne |
| 13, 20, §9 | Charte préservée, largeur minimale 320 px, clavier, focus, cibles tactiles, réduction des animations, audit axe | Quatre comparaisons aux seuils historiques, dont 0,5 % de pixels différents au maximum. Options supplémentaires du lot 11 et lecteurs réels en réserve |
| 17, 19, addendum du lot 4 | Exploration libre des neuf classes, références, signature et philosophie conservées. Aucune restriction par période | Quatre banques CP revues, 14 familles internes documentées. Couverture partielle et avis enseignant attendu |
| 18 | Bilan et fiches séparés. Aucune incidence des fiches sur les statistiques | PDF local, mode impression, A4 couleur et noir et blanc, pagination et corrigés. Imprimantes physiques en réserve |
| 21–22, §4–5 et §9 | PWA locale, précache intègre, mise à jour différée, fichiers historiques préservés | Comparaison V1 et main, CSP et réseau. Aucun compte, serveur de données, service payant ou IA distante. 0 € engagé |
| A01 | Zone A/B/C et période manuelle facultatives par profil, horaires locaux, calendrier hors connexion | Dates et limites ci-dessous. Contrôle direct de la publication ministérielle à compléter |
| A02 | Atelier du jour dans les suggestions d’Entraînement, durée approximative, choix libre et sans minuterie | Présélection à valider. Aucun nouvel accès sur l’accueil. Les révisions personnalisées complètes attendent le lot 7 |
| A13–15 | Aides reconnues, étapes conservées sans double notation, observation des réponses à revoir sur essais comparables uniquement. Échantillon insuffisant signalé | Aucune déduction sur la cause d’une erreur. Explications parentales spécialisées et conseils au lot 10 |
| A17 | Après enregistrement de la nouvelle classe par le parent, proposition facultative d’un ancien besoin et d’une découverte du niveau courant | Deux choix de classe distincts, sans transfert automatique de maîtrise ni nouveau profil |

## Règles de lecture et recommandations

1. **Une source locale.** Le [lecteur](../v2/src/storage/progress.js) projette les archives terminées du profil actif. Le [calcul](../v2/src/engine/progress.js) déduplique les identifiants, isole les séquences de clôture en conflit et utilise l’ordre de validation, indépendamment de l’horloge. Les archives incompatibles sont signalées et conservées. Les séances sans date restent dans le journal et les totaux applicables, sans date inventée ni effet sur les repères chronologiques.
2. **Totaux et estimation.** Chaque réponse validée d’une séance terminée compte une fois dans les totaux, y compris les reprises. Les indices et étapes intermédiaires non vides signalent une aide. L’estimation est masquée par défaut. Elle exige les cinq signatures autonomes distinctes les plus récentes pour une même classe, matière, notion et difficulté, réparties sur au moins deux séances datées, au maximum quatre par séance. Les deux séries comparées pour l’évolution ne partagent aucune séance.
3. **Seuils approuvés à titre provisoire.** Quatre ou cinq réussites réparties sur plusieurs séances donnent « Acquis probable ». Zéro à deux réussites avec erreurs sur plusieurs séances donnent « À travailler ensemble ». Les autres fenêtres suffisantes donnent « En cours d’acquisition ». Sinon aucune conclusion. Un résultat isolé ne suffit pas. Ni vitesse, ni absence, ni réglage d’accessibilité dans le calcul. Les résultats des évaluations terminées contribuent au même titre que les autres modes sans modification des notes.
4. **Palier courant.** Le cahier et les suggestions utilisent les essais postérieurs au dernier changement de difficulté pour cette notion. Le filtrage par mode ou difficulté ne peut pas faire disparaître cette limite. Les totaux historiques, anciens paliers et corrigés restent accessibles. Une séance entièrement accompagnée maintient le niveau. Une progression ou un allègement ne dépasse jamais un palier. Le choix reste modifiable.
5. **Entretien.** La [règle de rotation](../v2/src/engine/adaptive.js) reste injectable, par défaut trois autres séances dans le périmètre ou 21 jours écoulés. Le rappel ne retire aucun acquis. Les priorités de [6B](LOT_6B.md) demeurent, avec au plus trois idées. Le calendrier intervient uniquement sur la découverte documentée ci-dessous. Aucun score composite, aucun coefficient de vitesse ou de mode.
6. **Nouveau départ.** La confirmation enregistre la révision courante sous transaction. Les séances antérieures restent consultables et signalées. Elles ne nourrissent plus les observations actives, les idées ou la rentrée. La mémoire anti-répétition reste conservée.

## Calendrier et arbitrages proposés

### A01 — Périodes locales

Dans Parents, ouvrir **Suivi de la progression → Périodes scolaires**. Aucun lieu déduit ou demandé en dehors du choix volontaire d’une zone. Sans zone, hors année, pendant une interruption ou pour un calendrier particulier, pas de période automatique. La période manuelle 1 à 5 prévaut jusqu’au retour au réglage automatique ou au changement de classe. La zone reste conservée. Le réglage n’a pas d’effet quand les suggestions sont désactivées.

[Dates civiles utilisées](../v2/src/domain/periods.js) pour la métropole 2026–2027, début inclus, fin exclue. Les cinq périodes sont des repères indicatifs, sans calcul de jours de présence.

| Période | A | B | C |
| --- | --- | --- | --- |
| 1 | 01/09–17/10 | 01/09–17/10 | 01/09–17/10 |
| 2 | 02/11–19/12 | 02/11–19/12 | 02/11–19/12 |
| 3 | 04/01–13/02 | 04/01–20/02 | 04/01–06/02 |
| 4 | 01/03–10/04 | 08/03–17/04 | 22/02–03/04 |
| 5 | 26/04–03/07 | 03/05–03/07 | 19/04–03/07 |

Le pont de l’Ascension suspend la présélection du 6 au 9 mai inclus, jusqu’au lundi. Les autres week-ends à l’intérieur d’une période ne sont pas exclus. Les dates ne déclenchent aucune obligation. Une famille peut toujours choisir manuellement une autre période. Corse et outre-mer restent en choix manuel.

**Provenance et limite.** Le [calendrier du ministère](https://www.education.gouv.fr/calendrier-scolaire-100148) a refusé la consultation directe depuis cet environnement (HTTP 403). La source P1 datée de juillet 2026 traite de l’entrée en vigueur des programmes. Elle ne donne pas les dates de congés. Le calendrier de vacances a été reconstitué localement à partir des données publiques suivantes, sans dépendance réseau à l’exécution.

- [Antoine Augusti, vacances scolaires, mise à jour 2026–2027 du 14 novembre 2025](https://github.com/AntoineAugusti/vacances-scolaires/blob/2d13238e6c278c7655b9eccce03da70a34d294f2/data.csv), Licence Ouverte. SHA-256 du CSV consulté `4177d9a4b773b58fc86bc0a3d162bc2a1810702449d8ebd1c5d097245efdb464`. Le 9 mai est un dimanche, inclus dans la pause par convention jusqu’à la reprise.
- [Copies des enregistrements Versailles et Strasbourg](https://github.com/Le-Syl21/calendrier_scolaire_fr/tree/022955d1fdbd157e2c14f067939cc0194037e2c4/tests/fixtures), zones C et B. Relecture des dates locales après conversion des instants UTC.
- [OpenHolidays, France](https://github.com/openpotato/openholidaysapi.data/blob/a42b397470b265d3f588fe4d8ec59db04e1e9678/src/fr/holidays/holidays.school.csv). Les fins des congés d’hiver et de printemps concordent dans les trois zones. Les premiers jours complets y sont les dimanches, le réglage de l’application retient les samedis de départ. Le pont s’étend au dimanche inclus. La vérification directe du texte officiel reste ouverte pour les trois zones.

**Seul ajustement de contenu calendaire retenu.** L’addition posée est introduite en période 4 ou 5 au CP selon M2 p. 5. Aux périodes 1 à 3, elle n’est pas proposée en découverte. Aux périodes 4 et 5 elle a priorité en découverte, y compris si une autre notion de calcul est connue. La sélection libre et les activités déjà pratiquées restent possibles. Ailleurs, aucune progression de programme par période n’a été supposée.

### A02 et A17 — Choix à valider

- En Entraînement, ouvrir **Des idées pour ma séance → Mon petit atelier du jour**. Les durées de 5, 10 et 15 minutes préparent respectivement 3, 6 et 9 questions. Ce sont des quantités initiales modifiables, sans compte à rebours. La sélection conserve la classe et le palier de la priorité, puis ajoute les autres idées compatibles. Un entretien et une découverte peuvent ainsi accompagner la consolidation. Une seule notion reste possible. L’ensemble ne crée ni plan quotidien persistant ni série de jours. L’atelier complet de révisions dépend du lot 7.
- Le changement de classe enregistré dans Parents mémorise uniquement la classe précédente. Aucun ancien changement n’est déduit des archives. Depuis la classe du profil, cocher **Je prépare ma rentrée** dans les idées. Une activité précédente de soutien, d’entraînement à consolider ou de reprise avec aide est proposée si elle figure parmi les priorités de la matière. Une découverte actuelle est proposée séparément, ou une priorité du niveau actuel si tout a été essayé. Choisir l’ancien niveau modifie la préparation, jamais le profil. Le volet remplace les idées ordinaires et masque l’atelier. L’absence de difficulté repérée n’entraîne aucune invention de difficulté.
- À confirmer par le chef de projet, le placement dans M’entraîner, les quantités indicatives, la priorité saisonnière, le maintien de la zone avec réinitialisation de la dérogation au changement de classe et le choix de la dernière transition seulement. Ces propositions n’altèrent ni les seuils validés ni la maquette d’accueil.

## Parcours réellement exécutés

1. **Milo, CP, sans réseau.** Création fictive, une réponse en apprentissage puis deux séries de trois additions réussies. La montée d’un palier est proposée, acceptée puis modifiée manuellement. Évaluation séparée de deux questions, note 20/20. Le cahier restitue quatre séances, neuf réponses, neuf réussites et un repère autonome sur cinq signatures. Ouverture d’un ancien corrigé, export A4 puis demande d’idées en français. Après nouveau départ, les quatre séances restent dans le journal et les compteurs actifs sont vides.
2. **Fin du CP.** Enregistrer zone B et période 4, recharger hors connexion, vérifier l’addition posée. Choisir dix minutes, vérifier deux notions et six questions, passer en intermédiaire, interrompre et reprendre. Pause et abandon confirmé. Vérifier que l’évaluation indépendante repart au réglage initial et qu’un deuxième profil ne reçoit aucune préférence.
3. **Rentrée en CE1.** Deux séries d’additions CP avec obstacles répétés. Le parent modifie la classe. L’enfant peut choisir la reprise CP ou la découverte CE1, toutes deux identifiées au clavier. Le choix CP laisse le profil en CE1. Désactivation parentale, contrôle de disparition des idées, réactivation et rechargement sans sélection imposée.
4. **Autres scénarios rejoués.** Six séances successives hors réseau avec rechargements, interruptions pendant la saisie dans les trois modes, redémarrages du navigateur, bascule entre deux enfants, invité, jeux, aides, évaluations interrompues, séquences concurrentes et quota simulé. Le temps long des rappels est simulé en injectant les dates, sans attendre plusieurs semaines réelles.

## Architecture et préparation technique du lot 7

La [projection validée](../v2/src/engine/progress.js) et le [chargement à la demande](../v2/src/storage/progress.js) constituent le contrat interne. Pour le profil actif, appeler `readProgress(profile)`, appliquer `progress(source,filter)`, puis parcourir `observations(report)` à la demande. L’itérateur restitue classe, palier, mode, matière, famille, notion, signature, issue, nombre d’indices, présence d’étapes renseignées, date et séquence si connues. Il conserve les répétitions réellement présentées et les aides. La sélection et le marqueur de nouveau départ s’appliquent en amont.

L’adresse d’une réponse est le triplet profil, identifiant de séance et index de question à partir de zéro. Pour une consultation autorisée, utiliser `readCorrections(profile,id)` puis `corrections[index]` afin de retrouver l’énoncé, la réponse, les étapes, le corrigé et les points figés. Une signature peut révéler la solution et ne doit pas sortir du moteur vers l’interface d’évaluation. Aucun doublon des saisies, aucune table nouvelle, aucune extraction automatique de causes ou décision de retrait. Les rubriques de révision et de carnet restent inchangées.

Les seuls nouveaux champs familiaux sont facultatifs, `zone`, `period` et `previousGrade`. Les sauvegardes futures devront contrôler ces valeurs, les clés enfant et séance, les séquences et le marqueur de redémarrage. L’import/export complet est réservé au lot 11.

## Mesures et contrôles techniques

Les valeurs de 5C et 6A sont les [mesures publiées en 6A](LOT_6A.md). Les tailles de 6B et 6C ont été contrôlées directement avec le [même outil](../v2/scripts/measure-games.mjs). Gzip représente la somme des fichiers compressés individuellement au niveau 9, sans en-têtes HTTP.

| Octets | 5C | 6A | 6B | 6C | Écart 6C − 6B |
| --- | ---: | ---: | ---: | ---: | ---: |
| Production, worker compris | 1 614 004 | 1 636 897 | 1 646 171 | 1 655 904 | +9 733 (+0,59 %) |
| Somme gzip | 768 163 | 775 044 | 778 034 | 781 293 | +3 259 |
| Précache, 38 ressources | 1 593 627 | 1 614 675 | 1 623 092 | 1 631 913 | +8 821 |
| JavaScript principal | 162 252 | 178 816 | 185 473 | 191 483 | +6 010 |
| CSS principal | 30 400 | 34 001 | 35 172 | 36 340 | +1 168 |

**PDF.** Vite signale toujours un module de plus de 500 kB. Le fichier PDF minifié reste à 1 131 517 octets sur les deux builds, soit environ 505 kB gzip. Le [chargement dynamique](../v2/src/app/sheets.js) évite son exécution initiale. Il reste dans le précache pour garantir l’export hors connexion, soit environ 69 % des octets précachés. La fusion dans le module principal, le retrait du précache ou le relèvement du seuil d’avertissement ne résoudraient pas le coût d’installation. Aucune refonte de la typographie, du rendu ou des dépendances. Les bilans utilisent l’impression native du navigateur. Le [bilan produit](lot-6c/bilan.pdf) comporte une page A4 de 594,96 × 841,92 points. Extraction du texte contrôlée, sans journal, détail des réponses ni bouton de navigation.

**Intégrité.** Empreintes SHA-256 recalculées sur les 38 entrées, aucune annexe officielle ni ressource du dossier documentaire. Installation initiale connectée nécessaire. Les essais PWA couvrent le démarrage sans réseau, la corruption, l’attente multi-onglets et les caches tiers. Aucune nouvelle dépendance. Audit npm au moment de la livraison, zéro vulnérabilité signalée sur 106 dépendances. Aucun changement de workflow.

**Stockage et temps de calcul.** Les mesures simulées ci-dessous ont été faites sur le poste cloud pendant la recette. Ce sont des ordres de grandeur, sensibles à la charge de la machine. Les octets JSON UTF-8 excluent les index et surcoûts du moteur de stockage.

- [Reprise 5C](../v2/scripts/measure-progress.mjs) de 27 archives et d’une séance active. Sur 1 000 archives de dix réponses, 10 000 essais et 7 000 réussites attendus, 4 167 343 octets dont 43 992 pour les métadonnées chronologiques. Médianes sur cinq lectures, 579,38 ms de lecture et projection puis 18,78 ms de calcul.
- [Reprise 6B](../v2/scripts/measure-adaptive.mjs) de 1 000 archives de cinq réponses sur neuf classes et trois modes, soit 2 247 755 octets. Vérification des lignes et du profil inchangés. Médianes sur sept lectures, 514,88 ms de lecture et projection puis 10,84 ms de calcul des idées. Désactivation des idées, +20 octets, puis retour au volume initial. Les mesures sur Chromium et IndexedDB natif figurent dans la [recette](lot-6c/recette.md).
- Pour un profil fictif CP avec révision à un chiffre, zone B et période 4 ajoutent 22 octets. Au passage en CE1 avec zone conservée et dérogation retirée, le profil occupe 33 octets supplémentaires par rapport à l’origine. Une nouvelle dérogation porte le total à +44 octets. Aucune ligne de recommandations, aucun journal de clics.
- Lecture proportionnelle au volume des archives et tri des séances en mémoire. Le journal affiche six séances à la fois. Un grand historique sur un téléphone peu doté reste à mesurer.

### Reproduire les contrôles

Node 24, Chromium et Poppler. Les répertoires de référence doivent rester hors du dépôt. Les commandes suivantes décrivent une reproduction depuis une copie propre, avec installation initiale des dépendances. La recette locale a réutilisé les dépendances verrouillées déjà installées.

```sh
ref=$(mktemp -d)
git archive 4e3a21a v2 docs | tar -xC "$ref"
mkdir "$ref/5c"
git archive ced2959 v2/src v2/package.json | tar -xC "$ref/5c"
export CHROMIUM_PATH=/usr/bin/chromium
(cd "$ref/v2" && npm ci --no-audit && npm run check)
cd v2
npm ci --no-audit
npm audit --audit-level=moderate
npm run check
node scripts/skills.mjs
node scripts/catalogue.mjs
node scripts/measure-games.mjs "$ref/v2/dist" "$ref/v2"
node scripts/measure-progress.mjs "$ref/5c/v2"
node scripts/measure-adaptive.mjs "$ref/v2"
python3 scripts/check-maths.py
python3 scripts/check-examples.py
```

## Protocole physique à exécuter avant recette finale

Utiliser des profils fictifs sur téléphone Android, iPhone, tablette et ordinateur, avec les navigateurs réellement ciblés. Noter appareil, version du système, navigateur, version de l’application et espace disponible. Aucun enfant réel ni donnée personnelle.

1. Installer depuis une origine sécurisée autorisée lors de la future recette. Vérifier la fin du précache et la réouverture en mode avion après fermeture complète. Contrôler la coexistence avec la V1 et le retour en ligne sans changement en pleine séance.
2. Tester à une main, portrait, paysage, texte agrandi, zoom 200 %, animations réduites, clavier virtuel et clavier externe. Avec TalkBack, VoiceOver et NVDA, vérifier les noms des idées homonymes, le focus après sélection, la lecture des résultats, des repères et des états repliés.
3. Rejouer les trois parcours ci-dessus. Comparer les compteurs avant et après retour d’arrière-plan, fermeture, redémarrage, choix d’un autre profil et conflit entre deux onglets. Contrôler le PIN, la désactivation, l’invité et le refus d’une action périmée.
4. Essayer les limites de période en date locale, les cas particuliers et les vacances. Vérifier le retour au mode automatique et la priorité de l’enseignant. Faire relire les consignes, les corrigés, les aides et les seuils par des enseignants de plusieurs cycles.
5. Avec une imprimante réelle, contrôler le bilan avec et sans estimations, les fiches et les corrigés, couleur et niveaux de gris. Vérifier marges, coupures, lisibilité, accents et absence de détails personnels superflus.
6. Sur un appareil de test, mesurer le démarrage avec un historique volumineux et un quota réduit. Documenter les limites d’éviction. Refaire la conservation des identifiants, dates inconnues, préférences et marqueurs après export et restauration lorsque le lot 11 sera disponible.

**Réserves maintenues.** Validation enseignante des seuils, du rythme des rappels et des contenus, limites documentaires P2 et annuelles, calendrier officiel à contrôler directement, matériel réel, lecteurs d’écran, imprimantes, capacité locale et sauvegarde/restauration finale. Le stockage navigateur peut être effacé ou évincé, le PIN local ne chiffre pas les données. Aucun acte de fusion, aucun déploiement, aucun démarrage fonctionnel du lot 7. Arrêt après livraison pour validation du chef de projet.
