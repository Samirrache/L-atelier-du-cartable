# Mission 7B — État de reprise

Branche `feat/v2-lot-5a-moteur-interactif`, [PR 5 en brouillon](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) vers `feat/v2-socle-technique`. Départ 6f223f7d811c0e8e89a9cc12865ea71eec4fee84, [CI réussie](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/50850790354). Main à 41cc581d6a8030291be467c74ab842d01c9a6ce7. Ne toucher ni à la V1, ni à l’accueil, ni aux textes contractuels. Aucune fusion, aucun déploiement, aucun achat. Pas de 7C.

## Jalon 1 — Lecture et architecture

Seul fichier de ce jalon, ce journal. Relecture intégrale des [22 décisions](CAHIER_DES_CHARGES_V2.md), de [l’addendum fonctionnel](ADDENDUM_AMELIORATIONS_V2.md) et de [l’addendum documentaire](ADDENDUM_LOT_4.md). Inspections de la projection 7A, du moteur adaptatif 6B, du calendrier, des suggestions, des transactions, du formulaire et de la navigation. Pas de nouveau mode de notation. Une révision volontaire est une nouvelle séance d’entraînement ou d’apprentissage. Les essais du carnet restent exclus.

| Exigences | Choix d’architecture et vérification attendue |
|---|---|
| Décisions 2, 3, 6, 7, 9, §6 | Réutiliser progress, sample et les erreurs actives de notebook, même palier et après nouveau départ. Détecter une nouvelle erreur après retrait sans rouvrir l’ancienne. Vérifier indépendamment les seuils. |
| A01, A02, A16, A17 | Un seul calcul de priorités pour les idées, l’atelier et les révisions. Ne changer ni classe ni période. Préserver la découverte et les choix manuels. |
| Décisions 4, 5, 10, 12, A13, A14 | Même formulaire multi-matières, mêmes signatures et tirage borné. Aucun chrono, aucune incidence sur une ancienne note, aucun accès pendant une évaluation. |
| Décisions 11, 14, 16, §5 | Projection en lecture seule, reports volontaires bornés par profil, protection transactionnelle contre conflits et désactivation. Invité manuel, brouillons et reprise existants. |
| Décisions 13, 20, 21, 22, §7–9 | Carte existante Mes révisions. Clavier, tactile, axe, 320 px, quatre références intactes. Build, PWA, mesures, npm, revue indépendante, CI. |
| Décisions 7, 9, 18, A04, A10, A12, A18 | La mission porte sur la sélection personnalisée et l’espacement. Préparer les entrées réutilisables. Les parcours spéciaux, cartes à deux, impression ciblée et compléments de leçons restent à autoriser séparément. |

Hypothèses à faire valider. Proposer des rappels à 1 séance ou 7 jours lors d’une difficulté persistante ou qui réapparaît, 2 ou 14 lors de la consolidation, 3 ou 21 en entretien. Aucune sanction, aucun compteur de retard. Report volontaire de 24 heures annulable. Durées écoulées, ordre des clôtures par séquence. Toujours distinguer les archives non datées.

### Suite du travail

1. Moteur pur, règles paramétrables, tests des intervalles et des parcours.
2. Persistance des reports et interface. Tests de conflits et de reprise. Ne jamais stocker de second historique.
3. Recette complète, captures, mesures, contre-audit et revérification, documentation et CI de livraison.

Rejeu du socle sur copie isolée de 6f223f7. 137 tests unitaires réussis, build réussi, 97 parcours navigateur en cours. Si le même espace est disponible, consulter /workspace/check7b/baseline.log. Reproduction depuis v2 avec Node 24 et CHROMIUM_PATH=/usr/bin/chromium, npm run check. Voir git log --oneline 6f223f7..HEAD et git diff --stat 6f223f7 pour les jalons et fichiers exacts. Avant livraison, reprendre toutes les réserves de [7A](LOT_7A.md).

## Jalon 2 — Calcul partagé

Après le cadrage 7667d6d, ajout de v2/src/engine/reviews.js et de v2/tests/unit/reviews.test.js. Adaptation de adaptive.js et notebook.js pour partager la récurrence, le retrait et le calcul des intervalles. Le moteur ne produit aucune écriture. Toute séance avec un historique comparable garde le calcul de palier 6B. La nouvelle règle change la priorité et le moment du rappel. Les succès accompagnés et les répétitions ne suffisent pas pour conclure.

Contrôles locaux de cette étape, 51 tests ciblés puis 144/144 unitaires et compilation réussie avec avertissement PDF historique. Sept nouveaux scénarios incluent les bornes, changements d’heure, répétitions, transition et neuf classes. Rejeu navigateur initial toujours en cours. Revue indépendante des règles demandée. Prochaine étape, report facultatif transactionnel, entrée Mes révisions et tests. Finir ensuite la recette globale et compléter les preuves.

## Jalon 3 — Reports locaux

Après 1bbcf88, ajout de v2/src/storage/reviews.js et de v2/tests/unit/delays.test.js. Modifications de storage/database.js et engine/{adaptive,reviews}.js. Une seule enveloppe review-delays-v1 par profil, aucune écriture à la consultation. Vérification du profil actif, du consentement, de la révision des reports et de la séance sous le même verrou. Annulation par classe et extinction logique au nouveau départ.

Socle initial terminé, 137 + 97 = 234 succès. À ce jalon, 148/148 unitaires et build réussis. Reste à corriger les cas soulevés par la revue du jalon 2 (chronologie de la réapparition, hausse simultanée et transition), à intégrer l’écran, à terminer les tests et la revue. Aucun changement distant pour l’instant.

## Jalon 4 — Chronologie et rentrée

Après e92a0a7, v2/src/engine/{notebook,reviews,adaptive}.js et tests/unit/reviews.test.js. Date de consolidation calculée par séquence, réapparition strictement ultérieure, maintien du palier en cas de rappel rapproché incompatible avec une hausse et ancien besoin de rentrée reconnu dès la récurrence. Un horodatage futur isolé ne bloque plus toute la chronologie. 151/151 unitaires et build réussis. Contre-épreuve demandée. Reste le raccordement de Mes révisions, les parcours navigateur, les preuves et la livraison.

## Jalon 5 — Contrôles d’intégrité

Après 9cac01a, v2/src/storage/{database,reviews}.js, v2/src/engine/adaptive.js et v2/tests/unit/{reviews,delays}.test.js. Un état de report lu pour un profil ne peut être réutilisé avec un autre profil de même révision ni après une modification du profil. Les observations comparées doivent être de la même matière même pour une sélection mixte. Cinq tests de stockage réussis. Le contre-audit a confirmé la liaison du profil, 1 211 bornes de report, neuf courses, 300 cas multi-matières, 48 000 configurations d’espacement et 35 602 erreurs historiques comparées à 7A.

L’interface et sa recette navigateur sont en cours dans le répertoire de travail. Branche locale uniquement à ce stade. Les 19 tests de navigation, d’adaptation et d’intégration 6C ciblés ont réussi. Contrôles supplémentaires à terminer sur la taille et la visibilité des cibles de Mes révisions. Rejouer npm run check sur le résultat final.

## Jalon 6 — Interface et recette navigateur

Après 3cb4838, v2/index.html, src/app/{interactive,navigation,parents,suggestions}.js, src/app/suggestions.css, src/engine/session.js, tests/browser/{navigation,reviews}.spec.js et scripts/measure-reviews.mjs sous v2. Entrée depuis la carte existante. Sélection libre ou personnalisée, report et annulation, atelier, navigation et reprise avec marqueur facultatif. Le profil invité reste en mémoire. Les corrigés de révision déjà affichés sont retirés lors d’une évaluation ouverte dans une autre fenêtre, au retour au premier plan si le canal de diffusion est absent.

Les huit parcours ciblés sont passés après corrections des tailles de cibles, des accès clavier et du contrôle de changement de question. Le test de mesure sur 1 000 anciennes archives et l’audit npm ont réussi. Le dernier ajustement évite de redemander les idées au démarrage, protège aussi les retours intermédiaires et ajoute deux captures. Recette globale après ces ajustements en cours, 153 tests Vitest et compilation réussis. Vérifier les 105 cas Playwright, l’ensemble des captures et le précache. Journaux temporaires dans /workspace/check7b. Compléter les rapports, vérifier le diff puis publier les commits sur la branche de travail et vérifier la CI du dernier SHA. Aucun lot ultérieur autorisé.

## Jalon 7 — Recette terminée et dossier de validation

Le code testé est au commit 3bb2eff. Le dernier jalon ajoute uniquement ce journal, le [rapport et sa matrice](LOT_7B.md), les [258 contrôles détaillés](lot-7b/recette.md), le [contre-audit et ses contre-épreuves](lot-7b/contre-audit.md) et six captures dans lot-7b. Après les 234 tests du socle, la recette complète a réussi avec 153 tests unitaires et 105 parcours navigateur, dont les 97 intitulés historiques. Compilation réussie, 38 ressources vérifiées, aucune vulnérabilité signalée par npm. Les liens du dossier et le bloc d’accueil ont été contrôlés.

Pour vérifier la livraison distante, comparer le SHA de tête de la PR nº5 au contrôle GitHub Actions lié dans sa description. Les résultats locaux sont indépendants de cette vérification. Aucun travail fonctionnel prévu avant arbitrage des intervalles, des priorités et du report par le chef de projet. Les limites documentaires, pédagogiques et matérielles restent consignées au rapport. Arrêt en 7B.
