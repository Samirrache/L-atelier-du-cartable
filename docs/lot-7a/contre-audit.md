# Contre-audit indépendant du carnet d’erreurs

[Rapport de mission](../LOT_7A.md) · [Recette complète](recette.md)

Une seconde instance de revue a travaillé en lecture seule sur les changements de 7A, avant publication. Elle a comparé les règles à un modèle distinct, puis relancé ses sondes après correction. Les résultats ci-dessous sont ceux de cette revue logicielle. La recette Playwright, les vérifications visuelles et la CI relèvent de la livraison principale. Aucune validation enseignante ou matérielle n’est déduite des résultats.

## Contrôles indépendants

| Vérification | Échantillon et constat |
|---|---|
| Retrait du carnet | Oracle recalculant les fenêtres après clôture, 4 000 historiques de 12 séances, 264 503 réponses, 52 791 erreurs. Aucun écart sur l’ordre et le retrait. |
| Moteur courant | 173 couples notion-classe × trois paliers × trois modes, soit 1 557 situations. Les 3 114 reprises, à l’identique et par variante, ont abouti. |
| Compatibilité | Import en mémoire du moteur 5A au commit 247705d. 1 179 réponses non datées projetées, aucune date ni consolidation inventée, 2 358 reprises. Moteur 5B au commit 748c48b, 1 557 réponses et 3 114 reprises. Total des trois générations de moteur de 8 586 reprises. |
| Stockage simulé | Verrou d’évaluation, refus des doubles départs et doubles validations, restauration du brouillon et des aides, sélection et suppression de profil, rapport scolaire inchangé. |
| Collisions | Oracle supplémentaire sur 2 000 historiques et 68 876 tentatives dans les deux ordres de lecture. Aucun écart après correction. |

Les sondes exploratoires de la seconde instance ne constituent pas des tests additionnels dans le décompte de la CI. Le dépôt conserve des régressions reproductibles dans [Vitest](../../v2/tests/unit/notebook.test.js) et [Playwright](../../v2/tests/browser/notebook.spec.js).

## Anomalies reproduites et suites données

1. **Supports visuels altérés.** Une horloge de pas nul, mille objets, un calcul posé sans termes, une liste nulle et une association illisible pouvaient atteindre la séance active. Le moteur compare désormais le contenu au générateur, vérifie la signature, le propre corrigé de la question, les données et le support avant écriture. Les permutations autorisées restent possibles. Contre-épreuve réussie sur neuf altérations, dont deux supports manquants, une signature arbitraire et un corrigé falsifié. La lecture historique reste possible avec avertissement lorsque le texte passe la projection. Aucune relance dans ces neuf cas.
2. **Ancien lien après nouveau départ.** Une ancienne référence associée à la révision actuelle pouvait encore lancer un essai. La transaction contrôle la borne du nouveau départ en plus de la révision du profil. Refus vérifié avec l’ancienne et la nouvelle révision. Si le départ est demandé pendant un essai déjà lancé, l’essai peut être terminé mais reste hors du nouveau carnet.
3. **Autre onglet.** Un abandon ne signalait pas la libération de la séance. La notification actualise le carnet et invalide les suggestions. Au retour au premier plan, la vue recharge l’état, même sans canal de diffusion. La revue a vérifié le chemin par inspection. La recette principale teste deux onglets Chromium avec canal, y compris la disparition du résultat d’un essai lors du démarrage d’une évaluation.
4. **Traces contradictoires.** Deux essais portant le même numéro de clôture pouvaient être départagés par l’ordre des clés. Les traces concurrentes sont maintenant toutes ignorées. Une collision avec une séance scolaire laisse la séance prioritaire. En IndexedDB simulée, deux évaluations en séquences 2 et 4 ont conservé le même rapport sur deux lectures. Neuf traces inutilisables écartées, trois valides conservées, aucune suppression dans la base. Résultat confirmé par l’oracle supplémentaire.

## Limites

L’examen porte sur le comportement applicatif local. Le carnet ne certifie pas l’authenticité d’une base modifiée en dehors de l’application. Sans BroadcastChannel, un écran déjà affiché dans deux fenêtres simultanément visibles peut attendre le retour au premier plan pour se rafraîchir. La lecture d’un corrigé et le démarrage d’un essai restent contrôlés en base. L’évaluation est un cadre pédagogique local. Les observations ne constituent ni un examen sécurisé ni un diagnostic. Les réserves de la [mission 6C](../LOT_6C.md) sont maintenues.
