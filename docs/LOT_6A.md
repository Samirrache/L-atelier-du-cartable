# Mission 6A — Suivi de la progression et des compétences

[PR nº5 en brouillon](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) · [Détail des tests](lot-6a/recette.md) · [Cahier à 320 px](lot-6a/mobile.png) · [Bilan A4](lot-6a/bilan.pdf)

**Le cahier de progrès est accessible depuis l’onglet Progression et l’espace Parents.** Il s’appuie sur les séances scolaires terminées du profil actif. L’enfant peut consulter ses réussites et retrouver ses anciens corrigés. Les estimations de maîtrise sont proposées à la recette, désactivées par défaut et sans effet sur les notes. Leur validation pédagogique reste ouverte.

Point de départ vérifié sur `feat/v2-lot-5a-moteur-interactif`, [ced2959](https://github.com/Samirrache/L-atelier-du-cartable/commit/ced2959647f7af1bd9970e822f0a3ab8323ef3b6), [CI de référence réussie](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/50668682933/job/156347530594). Le lot 5 validé est encore dans la PR de travail. Celle-ci reste en brouillon vers `feat/v2-socle-technique`. Le SHA final et son contrôle GitHub Actions sont consignés dans sa description. Budget engagé de 0 €. Aucun déploiement ni fusion. Aucun moteur adaptatif.

## Matrice de conformité

Le [cahier historique](CAHIER_DES_CHARGES_V2.md), l’[addendum complémentaire](ADDENDUM_AMELIORATIONS_V2.md) et l’[addendum du lot 4](ADDENDUM_LOT_4.md) ont été relus intégralement avant modification. Ils ne définissent pas de seuil chiffré, de coefficient de mode ni de nomenclature de compétences propre au suivi. La répartition ci-dessous distingue le périmètre livré des propositions encore à arbitrer.

| Référence | Application en 6A | Preuve ou limite |
| --- | --- | --- |
| Décisions 2, 3, 4 et 6 | Tableau individuel, totaux, réussites, trois modes séparés, historique et corrigés complets, filtres par classe, matière, compétence, notion, mode et difficulté | [Tablette](lot-6a/tablette.png), [historique](lot-6a/historique.png). Aucune note générale calculée à partir des modes |
| Décisions 5 et 6, A16 | Petites victoires, résultats des dernières séances comparables, prochain objectif sans obligation, bilan A4 | [Ordinateur](lot-6a/ordinateur.png). Estimations facultatives, sans récompense attribuée |
| Décisions 6, 10, 14 et §5 | Classe du profil présélectionnée, exploration libre, conservation des autres classes, nouveau départ confirmé depuis Parents | Séparation des profils, protection PIN existante, corrigés conservés |
| Décisions 11 et 16, A06 | Reprise sans double compte, abandon neutre, invité sans historique, jeux et impressions exclus | [Début](lot-6a/debut.png), [invité](lot-6a/invite.png), essais concurrents |
| Décisions 12, 13, 20 et 21 | Affichage à 320 px, clavier, toucher simulé, accessibilité automatisée, reprise hors connexion, accueil préservé | Quatre références graphiques du lot 2 inchangées. Lecteurs d’écran réels à contrôler |
| §6, A13, A14 | Aides et étapes conservées, réponse finale seule notée, association entièrement correcte à un point. Temps et réglages d’accessibilité ignorés | Archivage 5B réutilisé, aucun deuxième barème |
| A15, A16 | Observations factuelles sur des exercices comparables, signalement des données insuffisantes, possibilité de consulter les étapes | Aucune cause attribuée à l’erreur. Conseils spécialisés et présentation parentale approfondie réservés au lot 10 |
| A01, A02, A17 | Conservation et consultation des acquis lors d’un changement de classe | Calendrier par zone, atelier du jour et parcours de rentrée non lancés. Leur affectation précise au sein du lot 6 reste à valider. Aucun changement de l’accueil |
| §5, §8, lots 6B et 7 à 11 | Contrat de lecture local réutilisable, identités stables, conservation des corrections et du marqueur de nouveau départ | Pas d’adaptation, carnet d’erreurs, audio, devoirs, récompenses ou import/export anticipés |

## Ce qui est compté

1. La validation de la dernière réponse enregistre la séance terminée, son archive et la suppression du brouillon dans la transaction du lot 5. Le suivi lit exclusivement les archives `session-<id>` du profil actif. Une séance en cours ne divulgue aucune correction ou note via le cahier. Une séance abandonnée ne crée pas d’archive.
2. Une réponse est identifiée par la séance et sa position. Une seconde lecture, un message entre onglets et la copie de la dernière séance dans `interactive-v1` n’ajoutent aucune réponse. Une nouvelle tentative réellement validée est un nouvel exercice réalisé, même si la signature est connue. Le calcul expérimental limite séparément la répétition d’une même signature.
3. Les compteurs indiquent les réponses correctes sur les réponses effectivement validées. Les modes sont visibles séparément. Une question vaut une observation, sans pondération de vitesse ou de mode. Seule l’évaluation possède une note sur 20, relue telle qu’archivée. Pour une séance mixte, le filtre réduit les observations. Le corrigé et la note demeurent ceux de la séance entière.
4. Une réussite avec indice ou étape de raisonnement renseignée figure dans les réussites et dans le détail des aides. La règle proposée l’écarte du seul échantillon autonome. Une étape erronée ne retire aucun point. Des champs laissés vides et les réglages d’accessibilité ne constituent pas une aide. L’absence d’aide enregistrée ne prouve pas que l’enfant était seul.
5. Les anciennes séances sans date sont comptées dans les totaux, avec le libellé « Date inconnue ». Aucune date ou chronologie n’est déduite de leur identifiant. Les nouvelles archives portent une date de fin locale et le numéro de révision à la clôture. Ce numéro fixe l’ordre même si l’horloge est modifiée. La date affichée dépend de l’appareil.
6. Les fiches, les activités invitées et les jeux n’interviennent pas. La dernière solution de jeu et la partie active conservent les règles approuvées du lot 5.

### Compétences et observations

Les [14 regroupements descriptifs](../v2/src/content/skills.js) rassemblent les 42 identifiants disponibles dans 173 rattachements classe-activité. Ils comprennent notamment le calcul avec les entiers, la représentation des nombres, le raisonnement sur les figures, la conjugaison et les repères culturels. Ils ne constituent pas une nomenclature ministérielle. Les résultats d’une notion ne sont pas extrapolés à toute une compétence. Le cahier montre les cinq dernières séances datées de chaque groupe et l’historique complet par pages de six, sans limite de conservation automatique.

### Estimations proposées au chef de projet

La case **Voir les estimations provisoires** ouvre un aperçu local. La décision n’est ni enregistrée ni réutilisée par le moteur scolaire. Le calcul est regroupé dans [progress.js](../v2/src/engine/progress.js). Les valeurs ci-dessous restent soumises à validation.

- Comparer une même classe, matière, notion et difficulté. Si le mode est filtré, le calcul ne retient que ce mode. Sinon, les trois modes contribuent sans coefficient.
- Parcourir les séances datées et les positions de la plus récente à la plus ancienne. Retenir cinq signatures différentes sans aide enregistrée, au plus quatre observations par séance. Chaque signature contribue une seule fois par fenêtre. Il faut au moins deux séances. En deçà, afficher les observations sans conclure.
- Quatre ou cinq réussites réparties sur au moins deux séances donnent « Acquis probable ». Deux réussites ou moins avec des erreurs dans au moins deux séances donnent « À travailler ensemble ». Dans les autres situations suffisamment documentées, afficher « En cours d’acquisition ».
- Comparer la fenêtre récente à la précédente seulement si chacune satisfait ces conditions d’effectif. La seconde fenêtre commence avant la plus ancienne séance retenue dans la première. Une même séance n’est jamais divisée entre les deux fenêtres. Les exercices peuvent revenir d’une fenêtre à l’autre. Le sens de variation correspond à la différence des deux nombres de réussites sur cinq. Aucune diminution automatique avec le temps.
- Quatre banques du CP ne proposent que quatre signatures chacune. Ce sont les compléments faciles et les trois paliers de l’horloge. Le cahier explique pourquoi aucune estimation n’est possible avec ces seuls contenus. Les réussites restent visibles.

### Exemples de calcul

| Séances comparables | Données observées | Lecture proposée |
| --- | --- | --- |
| Une seule réussite | 1/1 | Pas de conclusion |
| Deux séances de 2 et 3 exercices distincts | 2/2 puis 3/3 | 5/5, acquis probable |
| Une erreur isolée après ce parcours | 5 réussites en 6 réponses, 4 dans la fenêtre récente | L’acquis reste probable. Aucun retrait sur les notes précédentes |
| Deux séances de 2 et 3 exercices | 1/2 puis 2/3 | 3/5, en cours d’acquisition |
| Deux séances, erreurs réparties | 1/2 puis 1/3 | 2/5, à travailler ensemble |
| Une même question réussie douze fois | 12/12, une seule signature | Aucun acquis déduit de cette répétition |
| Quatre séances de la capture mobile | 2/5, 2/5, 5/5 et 5/5, soit 14/20 exercices réussis | L’échantillon de cinq passe de 1 à 5 réussites. Dans ce tirage, les quatre dernières positions de chaque deuxième séance et une position de la séance précédente sont retenues |

Le dernier exemple illustre la sensibilité de l’échantillon à l’ordre des exercices. Il justifie de montrer les totaux et le détail des séances indépendamment de l’estimation. Les seuils ne constituent pas un diagnostic.

## Données, sauvegarde et fonctionnement hors connexion

- [Stockage](../v2/src/storage/database.js) et [séances](../v2/src/storage/sessions.js). Le schéma IndexedDB 3 reste inchangé. La date `completedAt` et l’ordre `sequence` sont ajoutés à l’archive uniquement. Aucun compteur cumulatif ni copie des corrigés. Le curseur lit la plage du profil et vérifie le profil actif dans la même transaction. Le message entre onglets signale un changement sans transmettre de réponse. Les lectures périmées sont écartées lors d’une sortie ou d’un changement de profil.
- [Lecture du suivi](../v2/src/storage/progress.js). Les formes incohérentes ou de version inconnue sont écartées avec un compteur visible, sans écriture. Le contrôle réemploie le correcteur sur l’énoncé et la réponse figés. Il ne remplace pas une note passée. Une évolution incompatible du correcteur exigera un lecteur de version dédié. Les réponses libres restent dans l’archive, ouverte à la demande.
- [Nouveau départ](../v2/src/domain/family.js). Depuis [Parents](../v2/src/app/parents.js), seul le profil actif peut redémarrer après confirmation. Le contrôle de protection et de révision précède l’enregistrement de `progressAfter`, repère sur la révision de la séance. Toutes les classes du profil repartent de zéro. Les anciennes séances sont signalées dans l’historique et gardent leurs corrigés. Les séances achevées ultérieurement rejoignent le nouveau suivi.
- **Contrat pour les futurs lots.** La projection fournit mode, classe, compétence, matière, notion, palier, identifiant de séance, position, signature, réussite, indices, étapes renseignées et ordre. L’adaptation, la révision, les leçons, les récompenses et les devoirs pourront s’appuyer sur ces observations sans introduire un autre compteur. Le futur export devra conserver ensemble le profil, le marqueur éventuel, les clés, les révisions et les archives. Un import qui renuméroterait les révisions sans transposer le marqueur serait incompatible. Aucun essai d’import de fichier n’est revendiqué.
- [Navigation](../v2/src/app/navigation.js), [cahier](../v2/src/app/progress.js), [styles](../v2/src/app/progress.css), [corrigés partagés](../v2/src/app/interactive.js) et [structure](../v2/index.html). La rubrique réutilise l’onglet existant. L’impression garde le bilan sélectionné et exclut les filtres, le pseudonyme, la navigation et le détail des réponses. Désactiver les en-têtes ajoutés par le navigateur si nécessaire. Aucun nouveau service, compte, suivi externe, accès réseau pédagogique ou package.

## Recette et preuves

Six captures réelles de Chromium, avec profils fictifs et hauteurs de page complètes. Les deux modes de préparation des données sont des séances jouées par les commandes visibles et des archives fictives construites avec le moteur du lot 5.

| Parcours | Preuve |
| --- | --- |
| Premier accès et invité à 320 px | [Profil neuf](lot-6a/debut.png) · [Mode invité](lot-6a/invite.png) |
| Suivi à 320 px | [Quatre séances et estimation](lot-6a/mobile.png) · [Évaluation et corrigé déroulé](lot-6a/historique.png) |
| Tableau de bord avec filtres | [Tablette 768 px](lot-6a/tablette.png) · [Ordinateur 1 440 px](lot-6a/ordinateur.png) |
| Impression hors connexion | [Exemple de bilan A4](lot-6a/bilan.pdf) |

La [liste nominative de la recette](lot-6a/recette.md) réunit les **147 tests historiques inchangés** et les **25 nouveaux contrôles**. Les campagnes complémentaires et les répétitions de tests ne sont pas ajoutées à ce total.

| Vérification | Résultat |
| --- | --- |
| [Vitest](../v2/tests/unit/progress.test.js) | 93 réussites, dont 17 nouvelles. Correspondance des compétences, 32 répartitions de réponses sur deux séances comparées à une table de vérité, variations, répétitions, aides, note mixte, archives illisibles, concurrence et 20 000 réponses |
| [Playwright](../v2/tests/browser/progress.spec.js) | 79 réussites, dont 8 nouvelles. Trois modes hors ligne, rechargement, interruption, abandon, sélection, changement de classe et de profil, réinitialisation, suppression, deux onglets, invité, grande base, petite banque, clavier, tactile simulé et axe |
| Build et dépendances | Vite 8.4.2, Node 24.22.3, Chromium 156.0.8078.79. Compilation de production réussie. Audit npm sans vulnérabilité connue signalée. Avertissement préexistant du module PDF différé de 1,13 Mo |
| PWA, confidentialité, régression | 38 empreintes SHA-256 vérifiées, CSP, installation, mise à jour différée, caches tiers, redémarrage hors connexion. Surveillance des requêtes et erreurs JavaScript sur les nouveaux parcours. Quatre références de l’accueil inchangées |
| Fiches et pédagogie existantes | 30 392 réponses recalculées indépendamment pour 29 notions, 29 couples question-réponse des trois PDF du lot 4 revérifiés. Impression du bilan 6A contrôlée avec pdf-lib et Poppler, une page A4 sans URL, pseudonyme ni réponse personnelle dans cet exemple |
| Protection de l’existant | Différence vide avec la V1 hors dossiers V2, documentation et workflow V2. En-tête, accueil et navigation inférieure comparés à l’identique avec le HTML de 5C. Main distante vérifiée à `41cc581d6a8030291be467c74ab842d01c9a6ce7` |

Le premier scénario multi-mode du nouveau test tentait de rouvrir la même route avant la fin du retour à l’accueil. Le scénario attend désormais que le titre de l’accueil soit visible. La fixture de séance mixte choisit une véritable mauvaise proposition de QCM. Les tests historiques et leurs tolérances sont préservés.

## Contre-audit indépendant

Une seconde instance de Codex a examiné les sources et exécuté ses propres sondes en lecture seule. Les réserves ci-dessous ont été reproduites, corrigées puis revérifiées. Aucune validation humaine du contenu n’est déduite de cette revue.

| Constat initial | Correction et résultat de la seconde passe |
| --- | --- |
| Les cinq réponses de la dernière séance suffisaient à remplir la fenêtre. Après quatre séances parfaites de cinq, aucune des 519 combinaisons ne présentait une estimation suffisante. | Au plus quatre observations par séance. Sur 519 combinaisons, 515 deviennent « Acquis probable » avec une évolution stable. Les quatre petites banques CP restent en données insuffisantes et cette limite est expliquée dans le cahier. |
| Une matière non textuelle pouvait faire échouer l’ouverture du cahier entier. Des étapes incompatibles, une difficulté contradictoire ou une réponse altérée pouvaient être admises. | Validation avant projection et contrôle sur le corrigé figé. Six archives altérées écartées sans bloquer les douze corrigés valides du contrôle indépendant. |
| Le dialogue annulé pouvait conserver un pseudonyme caché et une référence au profil. | Effacement du titre, de l’identifiant et du gestionnaire à la fermeture. Après passage en invité, le contre-audit n’a retrouvé ni corrigé ni identité dans le dialogue. |

La seconde passe a également contrôlé 2 076 projections au format non daté et 2 076 datées, dix doubles validations donnant exactement dix archives ainsi qu’un nouveau départ conservant onze archives antérieures. Les contrôles indépendants d’interface ont utilisé Chromium à 320 px sur les sources de développement. La recette du build de production, du stockage natif et du hors connexion a été exécutée dans la suite principale.

## Poids, stockage et performances

Même environnement local, fichiers de production non compressés puis somme des tailles gzip au niveau 9. Le Service Worker est inclus dans le build et exclu du précache.

| Mesure en octets | 5C | 6A | Écart |
| --- | ---: | ---: | ---: |
| Build complet | 1 614 004 | 1 636 897 | +22 893 (+1,42 %) |
| Somme gzip | 768 163 | 775 044 | +6 881 (+0,90 %) |
| Précache, 38 ressources | 1 593 627 | 1 614 675 | +21 048 (+1,32 %) |
| JavaScript principal | 162 252 | 178 816 | +16 564 |
| CSS principal | 30 400 | 34 001 | +3 601 |

- **Reprise réelle du format antérieur, IndexedDB simulée.** Le [script de mesure](../v2/scripts/measure-progress.mjs) utilise les sources extraites de `ced2959` pour produire 27 archives, les neuf classes dans les trois modes, et une séance interrompue avec indice et saisie. Réouverture en 6A, égalité des 27 archives et de la séance, lecture des 27 corrigés puis validation de la saisie reprise. Aucun ajout de date aux anciennes séances. Les métadonnées supplémentaires de la nouvelle archive occupent 42 octets dans cet exemple.
- **Échantillon sérialisé.** Mille nouvelles archives de dix réponses, 7 000 réussites sur 10 000, occupent 4 167 343 octets en JSON UTF-8 hors enveloppes IndexedDB. Les deux champs supplémentaires représentent 43 992 octets, soit environ 44 octets par séance. Le marqueur facultatif de redémarrage dans le profil est distinct. Médianes locales de cinq lectures sur IndexedDB simulée, 381,35 ms pour la lecture et la projection, 8,93 ms pour le calcul filtrable.
- **Chromium natif.** Sur un autre jeu de données, 1 000 archives fictives de cinq réponses, dont le contenu est répété pour isoler le coût de lecture, l’estimation IndexedDB du navigateur passe de 73 728 à 1 183 744 octets. L’ouverture depuis le clic jusqu’au contrôle des compteurs prend 219,4 ms lors de la recette complète. Six séances sont rendues à la fois. Le rechargement conserve exactement 1 000 lignes. Cette mesure inclut les coûts du navigateur et les archives elles-mêmes. Elle ne mesure pas le seul surcoût 6A.
- Aucun objectif de latence universel déduit de ces chiffres. La lecture est proportionnelle à l’historique et les observations sont gardées en mémoire pendant la consultation. Le coût à très longue échéance, les limites de stockage et les appareils modestes restent à contrôler.

### Reproduction

Depuis `v2/`, utiliser Node 24 et Chromium. Le port local 4174 doit être disponible. Omettre la variable CHROMIUM_PATH avec le navigateur installé par Playwright. Les vérifications des exemples papier utilisent Poppler.

```sh
npm ci --no-audit
npm audit --audit-level=moderate
CHROMIUM_PATH=/usr/bin/chromium npm run check
python3 scripts/check-maths.py
python3 scripts/check-examples.py
reference=$(mktemp -d)
git -C .. archive ced2959 v2/src v2/package.json | tar -x -C "$reference"
node scripts/measure-progress.mjs "$reference/v2"
node scripts/measure-games.mjs
```

Pour reproduire la comparaison de poids, fournir à `measure-games.mjs` le dossier de production construit séparément à `ced2959`, puis le dossier des sources V2 de ce commit. Les captures et le PDF sont générés sous `v2/test-results/6a/`. Le dossier de preuves sous `docs/` est exclu du build et du cache.

## Arbitrages et réserves à maintenir

1. Les seuils, le choix de deux fenêtres de cinq, la limite de quatre par séance, le traitement des étapes, le regroupement des modes et le classement descriptif en 14 compétences sont soumis au chef de projet. La règle ne constitue aucune certification pédagogique. Les quatre petites banques restent à arbitrer séparément.
2. Confirmer la gestion des anciennes archives sans date, le redémarrage sans perte de corrigés et la répartition A01, A02, A15 et A17. Les données antérieures restent consultables. La sauvegarde/restauration complète par fichier attend le lot prévu.
3. La relecture enseignante, les réserves documentaires antérieures, les lecteurs d’écran réels, les imprimantes et les appareils physiques demeurent au registre. Rejouer le [protocole matériel du lot 5](LOT_5C.md#protocole-sur-appareils-physiques), puis contrôler les filtres, la reprise des anciennes séances, la chronologie, les grands historiques, le dialogue parent et l’impression du bilan à texte agrandi.
4. Installation initiale nécessaire avant usage hors ligne. L’éviction, l’effacement local, le quota, un arrêt avant confirmation et la perte d’appareil restent des risques. Le PIN local prévient les manipulations accidentelles. Les données ne sont pas chiffrées.
5. Arrêt en fin de mission 6A. La validation du chef de projet reste attendue avant tout développement de 6B.
