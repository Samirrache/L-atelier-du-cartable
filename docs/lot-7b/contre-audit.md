# Mission 7B — Rapport de contre-audit

[Rapport de livraison](../LOT_7B.md) · [Recette](recette.md) · [État de reprise](../REPRISE_7B.md)

Une seconde instance de revue a examiné les modifications en lecture seule. Elle a exécuté des sondes Node distinctes de la suite du projet et relu le code des interfaces. La recette principale a pris en charge Playwright et la CI. Les sondes ponctuelles de contre-audit ne sont pas ajoutées au total Vitest et Playwright. Il s’agit d’un contrôle logiciel, sans relecture enseignante.

## Résultats après corrections

| Objet | Méthode et volume | Résultat |
|---|---|---|
| Espacement | Reconstruction indépendante des fenêtres sur 6 000 historiques de 12 séances, 251 564 réponses, 49 524 erreurs comparables dont 22 619 actives. 48 000 configurations d’intervalles | Concordance. 4 043 historiques en rappel rapproché, 1 727 en consolidation et 230 en entretien |
| Chronologie 7A | Rejeu du moteur 6f223f7 après chaque clôture sur 3 000 autres historiques, 202 057 réponses, 35 602 erreurs dont 12 516 retirées | Première clôture de retrait identique dans chaque cas. Archives non datées et nouveau départ inclus |
| Rentrée | 4 043 configurations CP vers CE1 en phase rapprochée | Ancienne activité accessible au palier pertinent, classe inchangée |
| Reports | 173 couples classe-notion, neuf classes, 1 211 contrôles de bornes et neuf courses de double annulation, IndexedDB simulée | Une seule écriture acceptée par course. Profil changé ou supprimé, suggestion désactivée, séance en cours et état périmé refusés |
| Notation | 1 557 paires de séances à germe identique, deux questions chacune, trois paliers et trois modes | Questions, notes et projections identiques avec ou sans marqueur. Aucune évaluation marquée comme révision |
| Matières | Cent graines et trois paliers, archives altérées contenant une addition déclarée en culture générale | 300 concordances sur l’indicateur de récurrence en mathématiques et toutes matières |
| Invalidation | Inspection et exécution isolée des gestionnaires sur 32 configurations avec ou sans canal de diffusion | Relecture de la préparation et des résultats, préservation de la saisie active. Vérifications Chromium complémentaires dans la recette principale |

## Anomalies et contre-épreuves

1. **Réapparition prématurée.** L’existence d’une ancienne erreur retirée suffisait à traiter toute autre erreur active comme postérieure au retrait. Une erreur produite durant la clôture décisive pouvait être mal classée. La projection associe maintenant chaque retrait à la première séquence qui le permet. Seule une erreur active strictement ultérieure déclenche ce signal. Sur le jeu initial de l’oracle, 482 cas ambigus exclus et 3 483 réapparitions strictes conservées.
2. **Conseils incompatibles.** Après une nouvelle erreur, quatre réussites sur cinq pouvaient à la fois susciter une reprise rapprochée et une hausse du niveau. Le niveau proposé est désormais maintenu si une hausse ou un message de maintien des acquis entre en conflit avec une reprise rapprochée. Aucun saut vers le haut sur les cas rapprochés du contre-audit. La règle de notation et le calcul du cahier sont inchangés.
3. **Rentrée.** Deux erreurs distinctes sur deux séances antérieures pouvaient rester sans proposition de rentrée tant que cinq observations n’étaient pas disponibles. La transition reconnaît aussi le besoin de reprise rapprochée. Aucune baisse de difficulté sur ces deux observations seules.
4. **Croisement de profils à révisions identiques.** L’appel direct de stockage avec le cliché A et la cible B pouvait copier les reports si leurs révisions coïncidaient. L’interface capturait déjà le profil de la carte. Le stockage vérifie désormais aussi l’identité et la révision du profil d’origine. Même sonde rejouée, conflit explicite et aucune écriture croisée. Test de régression permanent dans delays.test.js.
5. **Archive altérée.** En sélection de plusieurs matières, un nom de notion identique suffisait à rattacher des erreurs d’une autre matière. Le filtre vérifie explicitement la matière, le palier et la séquence. Contre-épreuve sur 300 cas.
6. **Ancien corrigé visible.** Au démarrage d’une évaluation dans une autre fenêtre, une correction de révision déjà ouverte pouvait rester affichée. Les résultats et les idées sont maintenant invalidés à la notification de démarrage. Sans canal de diffusion, une vérification à la reprise du premier plan complète le verrou transactionnel. Le test navigateur sans canal simule l’événement de focus.

## Limites du contrôle

Aucune garantie de confidentialité contre une personne disposant d’un accès direct au stockage de l’appareil. Sans canal de diffusion, deux fenêtres laissées simultanément visibles peuvent attendre une reprise de focus pour actualiser leur affichage. L’évaluation reste un mode pédagogique local. Les tests d’accessibilité automatisés et l’émulation des dimensions ne remplacent pas la vérification sur les appareils et lecteurs d’écran ciblés. Les règles d’espacement demandent une appréciation pédagogique qualifiée.
