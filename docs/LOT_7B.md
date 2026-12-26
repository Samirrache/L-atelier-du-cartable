# Mission 7B — Révisions personnalisées et espacées

**Soumise à validation.** Depuis la carte **Mes révisions**, l’enfant peut choisir une idée, la modifier, la reporter ou sélectionner librement des exercices de plusieurs matières. Il peut aussi reprendre sa séance hors connexion. Aucun objectif quotidien, chronomètre, retard à rattraper ou classement.

[PR nº5 en brouillon et référence du commit final](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) · [Jalons et reprise](REPRISE_7B.md) · [Recette détaillée](lot-7b/recette.md) · [Contre-audit](lot-7b/contre-audit.md)

Point de départ [6f223f7](https://github.com/Samirrache/L-atelier-du-cartable/commit/6f223f7d811c0e8e89a9cc12865ea71eec4fee84), [CI du socle](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/50850790354). Branche `feat/v2-lot-5a-moteur-interactif`, cible `feat/v2-socle-technique`. Le SHA de la livraison documentaire et le contrôle exécuté sur ce SHA sont associés dans la description de la PR.

## Parcours et captures réelles

| Vue | Situation observée |
|---|---|
| [Téléphone, 320 × 800](lot-7b/telephone.png) | Première visite, découverte et accès à la sélection manuelle |
| [Téléphone, 390 × 844](lot-7b/report.png) · [Annulation du report](lot-7b/annulation.png) | Report conservé après rechargement hors connexion, retour possible avant son échéance |
| [Tablette, 768 × 1 024](lot-7b/tablette.png) | Deux additions différentes à reprendre et une activité de découverte |
| [Ordinateur, 1 440 × 900](lot-7b/ordinateur.png) · [Atelier](lot-7b/atelier.png) | Soutien ciblé, retour après d’autres séances et découverte en français. Atelier modifiable sans chronomètre |

Les images sont produites sur le build de production avec Chromium, des profils fictifs et le réseau coupé après installation locale du service worker. Les captures représentent des fenêtres de navigateur simulées.

## Matrice de conformité

Références relues intégralement avant intervention, [cahier V2](CAHIER_DES_CHARGES_V2.md), [addendum fonctionnel](ADDENDUM_AMELIORATIONS_V2.md), [addendum du lot 4](ADDENDUM_LOT_4.md). Les arbitrages de la [mission 7A](LOT_7A.md) sont conservés.

| Exigence | Réalisation et preuve |
|---|---|
| Décisions 2, 3, 4, 7 et §6 | Formulaire partagé, choix de classe, matière ou mélange, notions, quantité et difficulté. Suggestions facultatives avec justification. Modes Apprentissage et Entraînement conservés. Tests reviews et adaptive |
| Décisions 5, 6, 9 | Réemploi du cahier et du carnet. Les nouvelles erreurs réapparaissent indépendamment des anciennes. Consultation des corrigés et essais du carnet hors des observations. Tests notebook, reviews et contre-audit |
| Décisions 10 et 11 | Historique par classe, brouillon avec aide et retour à la bonne rubrique après fermeture. Abandon exclu, traversée de classe volontaire. Tests drafts, consolidated, session-ui et reviews |
| Décisions 13 et 20 | Accueil intact, cibles tactiles, clavier, retour du focus, préférences de mouvement réduit et contrôles axe. Quatre références de l’accueil et écrans de 320 à 1 440 px |
| Décisions 14, 16 et §5 | Désactivation parentale par profil. Mode invité sans lecture ni conservation du parcours personnel. Report isolé et annulable avec garde inter-onglets. Tests delays, parents et reviews |
| Décisions 17, 21, 22, §8–9 | Générateurs et sources versionnées inchangés. Build local, PWA autonome, intégrité, vérification des dépendances et garde V1. Aucun nouvel échange réseau de données |
| A01, A02, A17 | Les idées de séance, l’atelier et la préparation de rentrée utilisent le même calcul. Période de l’enfant pour sa classe. Calcul posé CP en découverte à partir de la période 4 si période connue. Aucun verrou de sélection |
| A04, A06, A13, A14, A16 | Les explications et aides restent celles du moteur. Aucune suggestion en évaluation. Jeux, essais du carnet et résultats scolaires séparés. Aucune pondération par rapidité |
| Décisions 1, 7, 9, 18, A10, A12 et A18 | Sélection et variantes interactives livrées. Les fiches et PDF existants restent testés. Impression ciblée depuis les révisions, contrôle blanc et cartes à deux restent des exigences du lot global, hors mandat 7B. Aucun développement anticipé de la suite |

## Algorithme reproductible

1. **Lire le bon périmètre.** À l’ouverture de Mes révisions avec personnalisation active, ou à la demande dans M’entraîner, une transaction lit les archives du profil actif, sa préférence, son marqueur de départ, les reports et la révision de séance. Aucune suggestion n’est calculée pour l’invité, en évaluation ou pendant une séance en cours. La consultation du carnet reste suspendue dans les mêmes conditions qu’en 7A.
2. **Construire les observations.** La [projection de progression](../v2/src/engine/progress.js) contrôle les archives, l’unicité et les séquences. Un résultat par position validée dans une séance terminée. Exclusion des doublons et des séquences contradictoires. Une archive non datée reste consultable dans le cahier. Elle ne donne ni ordre ni intervalle artificiel. Les corrections historiques n’ont pas besoin d’être recopiées dans le moteur.
3. **Comparer à niveau constant.** Pour chaque notion disponible, prendre la dernière plage continue de difficulté de cette classe et de cette matière. Une pratique à un autre palier coupe la fenêtre même si l’enfant revient au niveau antérieur. Le [carnet](../v2/src/engine/notebook.js) fournit les erreurs actives et les premières séquences de consolidation. Une nouvelle réponse incorrecte recrée sa propre entrée. Le retour est signalé si la nouvelle erreur est strictement postérieure au retrait d’une erreur comparable. L’ancienne entrée reste consolidée.
4. **Fixer le rythme.** La [règle d’espacement](../v2/src/engine/reviews.js) détermine une phase. Le premier seuil atteint, en nombre d’autres séances du périmètre ou en durée écoulée, signale un rappel. Le démarrage d’un exercice, la consultation d’une carte et le report ne constituent pas des observations. Le temps seul ne fait jamais varier une note, une estimation ou un niveau.
5. **Proposer une difficulté.** Le [moteur adaptatif](../v2/src/engine/adaptive.js) conserve les règles 6B. À l’issue d’une séance entièrement accompagnée, maintien du niveau. Un besoin de soutien documenté peut proposer un palier de moins. Un acquis probable peut proposer un palier de plus, sauf en phase rapprochée où l’enfant est invité à reprendre au même niveau. Toute proposition reste modifiable.
6. **Composer le choix.** Une priorité de travail, puis si possible une autre notion à revoir parmi les plus anciennes et une découverte. En l’absence de notion pratiquée éligible, jusqu’à deux découvertes faciles dans des compétences et matières diversifiées selon le catalogue. Trois cartes maximum. Aucune accumulation après une absence. Une carte « Pour continuer » peut être visible entre deux rappels sans échéance ni obligation.
7. **Exécuter la sélection.** L’enfant choisit une carte ou des notions manuellement. Le moteur scolaire privilégie les signatures inédites, puis répartit les reprises lorsque la banque s’épuise. Le choix de la question est aléatoire et injectable. La liste des propositions reste déterministe à données, période, options et horodatage constants. Une révision terminée donne une nouvelle séance scolaire comptée une fois. Le marqueur facultatif `review` assure le routage à la reprise. Il n’est jamais ajouté à une évaluation. Une tentative lancée depuis le carnet garde sa trace séparée.

### Paramètres et arbitrages

| Situation | Autres séances | Temps écoulé | Statut |
|---|---:|---:|---|
| Erreurs récurrentes ou nouvelle erreur après une consolidation et moins de deux réussites autonomes distinctes depuis la dernière erreur | 1 | 7 jours | Proposition 7B |
| Erreur encore active sans critère de rappel rapproché, reprise avec au moins deux réussites distinctes ou dernière séance comportant une aide | 2 | 14 jours | Proposition 7B |
| Entretien sans ces signaux | 3 | 21 jours | Repère 6B validé, ajustable |
| Report volontaire d’une idée déjà pratiquée | Sans seuil scolaire | 24 heures | Proposition 7B. Annulation par classe à tout moment |

- Un jour représente 86 400 000 ms. Un décalage saisonnier d’une heure ne modifie pas la durée. Les séquences transactionnelles restent prioritaires. Une date future, une date en recul par rapport à un repère antérieur fiable ou une heure courante invalide ne déclenche pas à elle seule le rappel. Le nombre d’autres séances reste utilisable. Un report situé dans le futur n’est pas appliqué. Un saut de l’horloge vers l’avant peut avancer un rappel, sans sanction.
- Les deux succès de reprise sont recherchés par le même échantillonnage que le cahier, uniquement dans les séances strictement ultérieures à l’erreur active la plus récente. Ils servent à espacer, sans suffire à démontrer la maîtrise. Une même signature répétée ne fournit qu’une observation dans l’échantillon. Les essais du carnet, y compris réussis après lecture du corrigé, ne fournissent aucune preuve scolaire.
- La récurrence reste à deux signatures et deux séances. Le retrait exige cinq signatures autonomes au même palier, quatre observations maximum par séance et au moins quatre réussites réparties sur deux séances ou plus. La plus ancienne séance retenue doit elle-même être postérieure à l’erreur. Le score est inchangé.
- Ordre de priorité croissant, 0 pour un soutien ou un rappel rapproché, 1 pour une dernière séance entièrement aidée, 2 pour une consolidation ou une fenêtre intermédiaire, 3 pour un acquis probable et 4 pour une poursuite libre. La consolidation plafonne la priorité numérique à 2. À égalité, choisir la notion pratiquée le moins récemment, puis l’ordre stable du catalogue. Aucun coefficient multiplicateur. Une priorité ne contraint jamais le choix de l’enfant.
- L’atelier propose 3, 6 ou 9 exercices pour 5, 10 ou 15 minutes indicatives. Une seule classe et un palier commun. Le passage de rentrée présente des choix séparés. Si l’enfant souhaite retravailler une autre classe, sa classe de profil ne change pas. Les réglages calendaires restent ceux de [6C](LOT_6C.md).

### Scénarios illustratifs

| Parcours simulé | Résultat vérifié |
|---|---|
| Premier profil, aucune archive exploitable | Découvertes faciles et modifiables sur les neuf classes. Sélection manuelle possible |
| Deux réponses incorrectes en deux séances sur des additions différentes | Phase rapprochée. Le premier rappel survient après une autre séance du périmètre ou sept jours. Maintien du niveau avec seulement ces deux réponses |
| Puis deux réussites distinctes sans indice, puis trois autres sur une nouvelle séance | Rythme intermédiaire après les deux premières. Les cinq observations suffisantes permettent ensuite le retrait et l’entretien |
| Nouvelle erreur ensuite sur une addition déjà corrigée | Une nouvelle entrée active, première erreur toujours consultable. Rappel rapproché et aucune hausse simultanée |
| Plusieurs répétitions de la même bonne réponse et indices | Aucune consolidation déduite de la répétition ou des aides. Les efforts restent visibles |
| Absence de plusieurs mois sur cinq notions | Deux rappels et une découverte dans le scénario, sans pénalité de palier ni liste à rattraper |
| Report, autre onglet, rechargement puis annulation | Les deux écrans partagent le choix. La notion reste librement accessible. Résultats inchangés |
| Nouvelle classe, autre profil, invité ou nouveau départ | Pas de transfert de maîtrise. Une rentrée volontaire peut proposer une reprise de la classe précédente. L’invité choisit manuellement |

## Données, architecture et reprise future

- [Lecture et écriture transactionnelles](../v2/src/storage/database.js) et [gestion du report](../v2/src/storage/reviews.js). Le carnet et les suggestions partagent la projection des réponses par profil. Aucun double historique, journal d’absences ou score de révision indépendant. Aucune écriture pour le simple affichage ou l’ignorance d’une proposition.
- Une seule clé `review-delays-v1` dans les snapshots d’un profil après son premier report. Sa valeur contient la version 1, le marqueur de départ éventuel et des entrées limitées au catalogue, au plus une par classe et notion. Chaque entrée contient la classe, la notion et l’instant du report. Les reports expirés sont ignorés puis écartés à la prochaine modification. L’annulation de classe est explicite. Une version inconnue reste intacte.
- Le cliché de lecture est lié au profil, à sa révision, à la séance et à la révision des reports. Une écriture concurrente ou une désactivation parentale invalide la demande. Deux fenêtres se préviennent par messages locaux sans réponse ou identifiant d’enfant. En l’absence de canal, le retour au premier plan revérifie l’état de séance. Une réponse en cours de saisie garde son brouillon.
- Les anciennes séances sans marqueur restent compatibles. La [gestion des séances](../v2/src/engine/session.js), [l’interface de révision](../v2/src/app/suggestions.js), [ses styles](../v2/src/app/suggestions.css), [le formulaire](../v2/src/app/interactive.js), [la navigation](../v2/src/app/navigation.js), [la synchronisation](../v2/src/app/parents.js) et [le document V2](../v2/index.html) constituent les points d’intégration. Aucun changement de version IndexedDB ni nouvelle dépendance.
- **Préparation technique 7C.** Les propositions de `plan` décrivent classe, matière, notion, compétence, niveau, motif, statut de rappel et éléments agrégés, sans réponse brute. Les phases sont disponibles dans `evidence.phase` pour les notions travaillées. Pour les usages papier futurs, vérifier la disponibilité de chaque notion dans le catalogue imprimable, conserver une sélection éditable et ne créer aucun résultat automatique. Le futur export devra inclure les reports, la borne du nouveau départ et les liens de séance. Aucun parcours 7C réalisé.

## Recette et mesures

| Indicateur | 7A | 7B | Variation |
|---|---:|---:|---:|
| Production, octets | 1 672 755 | 1 681 409 | +8 654 |
| Somme gzip niveau 9, octets | 785 854 | 788 459 | +2 605 |
| Précache hors worker, octets | 1 647 187 | 1 654 616 | +7 429 |
| Ressources précachées avec empreinte SHA-256 conforme | 38 | 38 | 0 |

- Fichier principal de 211 281 octets et CSS de 38 605 octets. Le module PDF de 1 131 517 octets conserve son avertissement de taille et son chargement à la demande. Il reste disponible hors connexion. Aucun PDF documentaire ou dossier de sources dans le précache. Audit npm au seuil modéré, zéro vulnérabilité signalée.
- [Mesure spécifique](../v2/scripts/measure-reviews.mjs) en IndexedDB simulée. 1 000 archives du moteur 7A, 5 000 réponses, quatre notions, 2 326 934 octets logiques. Sur sept lectures, 598,96 ms en médiane pour la lecture et la projection des archives et 28,44 ms pour le calcul des propositions. Résultat déterministe. L’affichage ne crée aucune ligne. Premier report de la notion pose, 75 octets JSON UTF-8 pour la valeur seule, hors clé, enveloppe et allocation du navigateur. Les archives avant et après report concordent. Aucun engagement de performance sur appareil physique.
- La relecture est proportionnelle à l’historique, avec tri des observations en mémoire. Les longs historiques restent à mesurer sur les téléphones les moins dotés. Les mesures natives Chromium issues de la [recette](lot-7b/recette.md) sont distinctes des mesures simulées.
- Les simulations de [contre-audit](lot-7b/contre-audit.md) sont indépendantes des tests permanents. En complément, 30 398 réponses recalculées sur 29 notions mathématiques, 29 couples question-corrigé contrôlés sur les trois PDF historiques CE2, CM2 et 4e. Les exemples comportent respectivement deux, deux et quatre pages A4. Les contrôles de compatibilité des jeux ont porté sur 216 configurations.

### Reproduire les contrôles

Node 24, Chromium et Poppler. Exécuter les deux suites successivement, sur le même port de test local. Les commandes ci-dessous partent d’une copie propre. La recette locale a réutilisé les dépendances verrouillées déjà installées.

```sh
ref=$(mktemp -d)
git archive 6f223f7 v2 docs | tar -xC "$ref"
export CHROMIUM_PATH=/usr/bin/chromium
(cd "$ref/v2" && npm ci --no-audit && npm run check)
cd v2
npm ci --no-audit
npm audit --audit-level=moderate
npm run check
node scripts/measure-reviews.mjs "$ref/v2"
node scripts/measure-games.mjs "$ref/v2/dist" "$ref/v2"
python3 scripts/check-maths.py
python3 scripts/check-examples.py
```

## Réserves et décisions attendues

À soumettre au chef de projet et à la relecture enseignante, les intervalles courts, le seuil de deux réussites de reprise, la priorité des phases, le maintien du palier en cas de rappel rapproché et le report de 24 h annulable par classe. La prise en compte d’une nouvelle erreur porte sur la notion au même palier et ne suppose pas une cause identique. Les anciennes règles d’estimation restent provisoires. Aucune certification de maîtrise ni validation enseignante revendiquée.

Les registres de [6C](LOT_6C.md) et [7A](LOT_7A.md) restent ouverts. Couverture partielle, annexes P2, repères annuels et programmes encore applicables, notamment en 4e et 3e. Calendrier ministériel à vérifier directement, accès HTTP 403 rapporté précédemment. Choix d’activités et quantités de l’atelier à relire. Téléphones, tablettes, imprimantes, navigateurs et lecteurs d’écran réels à tester. Capacité locale, navigation privée, éviction des données, export et restauration finale à vérifier. Le PIN protège l’interface et ne chiffre pas le stockage.

En recette physique, reprendre le [protocole 6C](LOT_6C.md#protocole-physique-à-exécuter-avant-recette-finale). Ajouter une révision en mode avion après fermeture forcée, un passage d’heure, une mise de côté sur deux onglets, une annulation au clavier et une révision avec TalkBack, VoiceOver ou NVDA. Vérifier les notes, les reports et la reprise après une future restauration. Utiliser exclusivement des profils fictifs.

Budget supplémentaire engagé de 0 €. Aucun achat, compte obligatoire, backend, service payant, IA distante, fusion ou déploiement. Arrêt avant la mission 7C.
