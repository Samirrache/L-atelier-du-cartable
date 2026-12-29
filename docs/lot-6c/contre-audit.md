# Contre-audit indépendant de la mission 6C

[Retour au bilan du lot 6](../LOT_6C.md) · [Liste des contrôles de recette](recette.md)

Le contrôleur indépendant est un deuxième agent de revue technique. Il a travaillé en lecture seule sur les changements depuis `4e3a21a`, par inspection et sondes Node en mémoire. Les sondes ont été exécutées indépendamment de la suite de livraison. Les décomptes de ces sondes ne sont pas inclus dans le total Vitest et Playwright. Aucune conclusion de validation par un enseignant.

## Constats et revérifications

| Constat reproduit | Traitement | Vérification |
| --- | --- | --- |
| Deux idées d’additions en CP et CE1 pouvaient avoir le même nom accessible | Classe et palier inclus dans le nom du bouton | Inspection indépendante, scénario Playwright de rentrée et contrôle axe |
| Après des additions, la priorité aux compétences inédites pouvait écarter systématiquement la pose en périodes 4 et 5 | Le repère documenté s’applique avant le critère secondaire de diversité | L’auditeur obtient additions et comparaison aux périodes 1 à 3, additions et pose aux périodes 4 et 5. Les choix manuels restent disponibles |
| Liste de réponses QCM vide, dupliquée ou incompatible encore comptée | Vérifier le format, la présence du choix soumis et du corrigé et l’unicité des choix avant toute projection | 1 814 archives valides acceptées et 13 014 mutations refusées |
| Deux cas supplémentaires au second passage, liste absente ou emplacement lacunaire | Vérifier les familles à choix présentes depuis 5A et chaque emplacement, y compris les trous | Nouvelle passe sur 1 814 suppressions de liste et 1 814 tableaux lacunaires, tous refusés. Les 1 814 archives de contrôle valides et les autres mutations restent conformes |
| Le parcours clavier historique s’arrêtait à dix tabulations | Contrôler explicitement les onze arrêts, dont le calendrier replié à la septième position | Ordre revu indépendamment par inspection. Rejeu ciblé Chromium réussi |

Les archives invalides restent intactes dans le stockage. La vérification protège la cohérence de la lecture, sans certifier l’authenticité d’une archive modifiée. Les choix complets appartiennent au format du moteur de 5A. L’auditeur a vérifié la rétrocompatibilité sur 81 séances du commit `247705d`, soit 2 358 réponses dont 360 QCM.

## Autres observations du contrôleur

- Recalcul de 28 compléments et 36 horloges. Les 519 banques produisent un écart nul entre deux fenêtres après quatre séries parfaites. Les 3 114 scénarios moteur et 9 342 configurations d’atelier contrôlés respectent les bornes testées.
- 180 paires de départ sur 180 contiennent deux notions distinctes. Les 45 départs multi-matières sur 45 en proposent deux. Avec une activité déjà connue, deux matières apparaissent dans 841 simulations sur 865. Les 24 exceptions concernent la priorité de fin de CP. Ce compromis est soumis à validation.
- Sondes sur les trois zones et les dérogations parentales, refus de révision périmée, profil actif, protection locale, suppression, changement de classe et exclusion en cours de séance avec IndexedDB simulée.
- Vérification de 4 406 références d’observations sur six sélections, avec rapprochement des questions et des corrections. Transfert de classe et matière relu, sans passage des autres filtres. Les signatures restent internes.
- Registre documentaire vérifié par inspection et décompte indépendant. Les 173 lignes, 42 notions, 14 familles et pages citées existent. Le renvoi au rapport en cours de rédaction a été complété.

## Limites et contrôles complémentaires de l’équipe de livraison

Le contrôleur indépendant n’a lancé ni navigateur ni serveur. Le contrôle visuel des captures, les impressions simulées, la compilation, les tests Chromium et le recoupement des sources de calendrier relèvent de la recette principale. Les trois parcours de 6C ont été exécutés sur le build de production en mode hors connexion.

La première recette complète a identifié également une dépendance absente de la liste de modules du test isolé de stockage. Seul le fichier local `/domain/periods.js` a été autorisé en complément pour charger `family.js`. Les vérifications de conflits et d’isolation restent identiques. Les autres ajustements de tests et le résultat de la reprise figurent dans la [recette](recette.md).

Les sources officielles d’origine du calendrier des vacances restent à contrôler directement. L’avis pédagogique, les essais de matériel, les technologies d’assistance réelles et la restauration finale sont hors de portée de ces contrôles.
