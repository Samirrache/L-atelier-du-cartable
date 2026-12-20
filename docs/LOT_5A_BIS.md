# Mission 5A bis — Reprise des saisies en cours

Intervention corrective sur la [PR nº5 en brouillon](https://github.com/Samirrache/L-atelier-du-cartable/pull/5), à partir de `abe20a88330cc1173d55e54ebf32c2b6b14aeb41`. La branche cible est `feat/v2-socle-technique`. Cette livraison actualise la règle de conservation décrite dans le [rapport initial](LOT_5A.md).

## Comportement observable

Avec un profil, commencer à écrire une réponse ou sélectionner une proposition suffit à déclencher la sauvegarde locale. La mention « Brouillon enregistré sur cet appareil. » apparaît après la fin de la transaction. La reprise par « M’entraîner » ou « M’évaluer » retrouve la question de la séance et remplit les champs. L’élève peut continuer, modifier ou effacer sa saisie. Seule l’action « Valider ma réponse » soumet le contenu au moteur.

Cette règle s’applique à l’apprentissage, à l’entraînement et à l’évaluation. Aucun point, correction, compteur de réponse ou nouvelle présentation ne résulte d’une sauvegarde. Le moteur de correction, le calcul des notes et les générateurs sont inchangés. En évaluation, les données de calcul, les explications et le résultat restent absents de l’écran jusqu’au bilan.

En mode invité, le brouillon reste en mémoire pendant la pause et la navigation dans le même onglet. Il disparaît à la sortie du mode invité, à la fermeture ou au rechargement. Cette limite préserve la décision nº16 sur l’absence de conservation personnelle des données invitées.

## Architecture et garanties

| Fichiers sous `v2/` | Fonction |
| --- | --- |
| `src/app/drafts.js` | Liaison du formulaire à la séance, restauration exacte des champs, regroupement des événements et indicateur d’état |
| `src/app/interactive.js` | Reprise, pause, transitions, gestion des conflits et détachement des écouteurs |
| `src/storage/drafts.js` | Clés et validation commune des données admises par la page et le service worker |
| `src/storage/sessions.js` | Projection du brouillon uniquement sur sa question, sauvegarde par profil ou en mémoire invitée |
| `src/storage/database.js` | Vérification du profil actif, de la séance, de la révision et de l’ordre des saisies dans la transaction IndexedDB |
| `pwa/worker.js`, `pwa/build.js` | Relais local de fermeture, compilation autonome du worker avec le même code de stockage que la page |
| `tests/unit/session-storage.test.js`, `tests/browser/drafts.spec.js` | Tests de persistance, concurrence, limites, interruptions, notation et non-régression |

### Format et compatibilité

Le magasin `snapshots` du schéma 3 conserve sa structure. La clé composée du profil et de `interactive-draft-v1` accueille au maximum un brouillon par profil. L’enveloppe contient un identifiant de séance, sa révision, une marque temporelle de saisie et une liste de chaînes. La révision change à chaque transition de la séance. L’identifiant et la révision désignent ainsi la question affichée, même si deux énoncés sont identiques. La séance principale `interactive-v1` reste compatible avec la version antérieure. Une séance dépourvue de brouillon se rouvre normalement, sans migration.

- Le texte libre est restitué tel quel, espaces et caractères accentués compris, jusqu’à 256 unités UTF-16. Les caractères de contrôle et de format interdits sont refusés.
- Le quotient et le reste sont conservés séparément, jusqu’à 12 unités par champ. Une partie vide, un zéro ou des zéros initiaux sont préservés.
- Un choix doit appartenir aux propositions de la question. Les saisies sont rendues par les propriétés des champs, sans interprétation HTML.
- Un effacement conserve un marqueur vide jusqu’à la prochaine transition pour empêcher la réapparition d’un ancien texte. Le profil actif, la suppression éventuelle du profil, l’état de question et la révision sont contrôlés à l’écriture.

### Écritures et interruptions

La première frappe déclenche une écriture immédiate. En saisie continue, la page regroupe les suivantes par intervalles de 300 ms, avec écriture de la dernière valeur. Les choix sont enregistrés directement. Un événement sans changement n’entraîne aucune écriture. Les petits enregistrements sont distincts de la séance complète. Le passage en arrière-plan, la perte de focus, la navigation, la pause et la validation demandent l’écriture du dernier état disponible.

Lors d’une fermeture ou d’un rechargement, le navigateur peut détruire la page avant les rappels IndexedDB. Si une saisie reste sans accusé de sauvegarde, la page peut aussi la confier au contrôleur local `/sw-v2.js`. Le worker attend la transaction avec `event.waitUntil`, accepte uniquement le type de message prévu depuis une fenêtre de même origine et revérifie le profil, la question et les champs. Une livraison identique ne réécrit pas le brouillon. Une livraison tardive ne peut pas ressusciter une réponse déjà validée ou un profil supprimé. Aucun appel réseau, URL de réponse, cache de données pédagogiques ou journal de réponses n’est utilisé pour cette opération.

### Concurrence et suppression

En cas de saisies concurrentes pour la même question, une marque temporelle prise à la frappe et croissante dans la vue permet de rejeter les écritures retardées. À marque identique, seul un contenu identique est accepté. La validation et l’abandon vérifient la version du brouillon affiché à la relecture puis dans la transaction finale. Une modification plus récente impose une relecture explicite. Une réponse périmée n’est jamais renvoyée automatiquement.

La validation, la mise à jour de la séance, l’éventuel archivage final et la suppression du brouillon sont atomiques. L’annulation d’un abandon conserve le brouillon. Un abandon confirmé le supprime sans note. La suppression du profil supprime également cette clé. Une erreur de quota est signalée sans effacer le champ en cours. Aucun brouillon ne figure dans les archives.

## Captures réelles

Chaque capture provient d’une session Chromium avec des données fictives. Les saisies incomplètes sont intentionnelles. Le compteur reste à zéro.

| Parcours | Situation vérifiée | Capture |
| --- | --- | --- |
| Apprentissage | Reprise hors connexion après redémarrage du navigateur | [390 × 844](lot-5a-bis/learning.png) |
| Entraînement | Reprise hors connexion après redémarrage du navigateur | [390 × 844](lot-5a-bis/practice.png) |
| Évaluation | Saisie restituée sans correction ni résultat anticipé | [390 × 844](lot-5a-bis/assessment.png) |
| Division | Quotient partiel et reste vide après mise en arrière-plan | [768 × 1024](lot-5a-bis/division.png) |
| Choix unique | Proposition retrouvée après changement de profil | [1440 × 900](lot-5a-bis/choix.png) |

Pour reproduire la recette, exécuter `npm run check` dans `v2/` avec Node 24 et Chromium Playwright. Pour les seuls parcours de brouillons, exécuter `npm run build` puis `npm run e2e -- drafts.spec.js`. Les images de recette sont produites dans `v2/test-results/5a-bis/`. Les copies de revue restent sous `docs/`, en dehors du build et du précache. Le tirage des questions peut changer.

## Recette et contrôles complémentaires

**Résultat local de `npm run check` — 104 tests sur 104 réussis.** Les 56 tests Vitest, le build de production et les 48 scénarios Playwright ont réussi. L’avertissement Vite sur la taille du module PDF existant demeure. Les 86 tests précédents sont conservés. Neuf tests Vitest et neuf scénarios Playwright s’ajoutent à la recette. Les contrôles ponctuels et le contre-audit ci-dessous ne sont pas ajoutés au décompte de la suite.

| Contrôle | Vérifications |
| --- | --- |
| Vitest | Reprise dans les trois modes, compatibilité sans brouillon, saisies partielles et invalides, effacement, invité, isolation, suppression, double livraison, conflits entre lecture et écriture, annulation de la purge si l’archive échoue |
| Chromium, trois parcours | Rechargement en ligne dans la même tâche que les frappes, fermeture puis réouverture d’onglet hors ligne, redémarrage du navigateur avec un répertoire temporaire persistant hors connexion, changement de réponse et résultat final |
| Autres parcours Chromium | Mise en arrière-plan avec gel de la page, division incomplète, annulation et confirmation d’abandon, choix unique, changement de profil, quota simulé, mode invité, deux onglets concurrents, navigation clavier et vérification automatisée avec axe |
| Regroupement | 80 événements de saisie successifs dans une tâche, au plus deux révisions écrites pour le brouillon, contenu complet à la reprise |
| Arrêt brutal de l’onglet | Essai ponctuel avec la commande Chromium `Page.crash` après confirmation de sauvegarde. Dans les trois modes, « 00017 » est retrouvé hors ligne et le compteur reste à zéro |
| Anciennes séances | Essai ponctuel avec Node 24 et fake-indexeddb. Séances créées et commencées avec les modules extraits de `abe20a8`. Reprise identique avant toute modification dans la version 5A bis, ajout d’un brouillon, validation, puis relecture du même bilan par les anciens modules dans chacun des trois modes |
| Contrôles indépendants existants | `python3 v2/scripts/check-maths.py` a recalculé 30 392 réponses sur 29 notions. `python3 v2/scripts/check-examples.py` a vérifié 29 couples exercice-corrigé dans trois PDF A4. `npm audit --audit-level=moderate` n’a signalé aucune vulnérabilité |
| Protection de l’existant | Comparaison Git avec la V1 de référence et le commit initial de la PR. Aucun changement de l’accueil, de son HTML, de sa feuille de style ou des quatre références graphiques. Aucun changement des cahiers des charges, du moteur de notation ou des dépendances |

## Anomalies constatées et corrections

1. **Fermeture immédiate.** Lors du premier essai, la dernière saisie était perdue six fois sur huit avec la seule transaction de page. Le relais du service worker a permis de retrouver la dernière valeur dans les huit répétitions du même protocole, alternant rechargement et fermeture d’onglet.
2. **Version périmée.** Le premier contrôle de révision protégeait les changements de question, mais une validation ou un abandon pouvait écraser une saisie plus récente sur la même question. Le contrôle de version du brouillon est désormais répété dans la transaction finale. Un bouton de relecture permet de sortir du conflit.
3. **Stockage lent.** Une frappe pendant la mise en pause pouvait être perdue si l’écriture précédente se terminait avant le prochain enregistrement. Les champs et boutons sont verrouillés pendant cette transition. Un essai avec confirmation IndexedDB retardée a vérifié leur déverrouillage et la restitution du contenu.
4. **Données du relais.** Le tableau de champs est recopié après validation pour exclure d’éventuelles propriétés supplémentaires. Le gestionnaire du worker a été testé avec des messages simulés de différentes origines, sources et révisions.
5. **Recette de division.** Après abandon et rechargement, une première assertion cherchait un champ de division dans la nouvelle séance par défaut du profil CP. Le test sélectionne de nouveau la division en CM2 avant de vérifier que le champ est vide.
6. **Compilation du service worker.** La première intégration du code compilé au préambule du worker interrompait son démarrage. La séparation explicite des deux instructions a rétabli son installation. Le démarrage hors ligne, l’intégrité des ressources et le report des mises à jour ont été rejoués avec succès.
7. **Synchronisation du test de changement de profil.** La [première CI](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/50633074033) sur `70c4c69` a signalé un échec parmi les 48 scénarios Playwright. Le test ouvrait directement la rubrique pendant le changement de profil. Il attend désormais l’accueil et vérifie le pseudonyme sélectionné avant d’emprunter la carte. Cinq répétitions locales consécutives du scénario corrigé ont réussi. Cette correction concerne uniquement le test et la documentation.

### Contre-audit indépendant

Une seconde instance de Codex a analysé les modifications et mené des essais indépendants en lecture seule. Elle a signalé le risque de validation périmée, la saisie pendant la pause et la copie des propriétés supplémentaires. Après correction, elle a confirmé le verrouillage pendant la pause et la restriction du relais aux seules valeurs prévues. Ses douze essais de concurrence avec deux connexions à une base simulée ont réussi. Ils combinent réponse intermédiaire, dernière réponse avec archivage ou abandon, avec ou sans brouillon initial, et écriture concurrente avant lecture ou juste avant le commit. Aucun résultat ni archive parasite n’a été observé. Avis final favorable sur les corrections.

## Registre des réserves

- Le navigateur doit avoir installé les ressources de la PWA avant un démarrage hors connexion. Un arrêt du système avant la fin d’une transaction, un espace saturé ou l’effacement du stockage par le navigateur peuvent empêcher la restauration de la toute dernière frappe. L’indication de sauvegarde correspond à une transaction terminée. Les essais ne garantissent pas la survie à une coupure matérielle.
- Les essais utilisent Chromium avec profils fictifs et formats simulés. Les essais physiques iOS et Android, notamment lors de la fermeture forcée d’une application, et la vérification manuelle avec lecteur d’écran restent à effectuer.
- La validation enseignante des contenus et variantes de réponses reste ouverte. La mission ne modifie aucun contenu pédagogique.
- Aucun service payant ni déploiement. La PR nº5 reste en brouillon. Aucune fusion et aucun démarrage des missions 5B ou 5C.
