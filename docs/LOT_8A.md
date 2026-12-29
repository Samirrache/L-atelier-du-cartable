# Mission 8A — Bibliothèque de leçons

[PR nº5 en brouillon](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) · [Bibliothèque sur téléphone](lot-8a/bibliotheque.png) · [Exemple sur tablette](lot-8a/fraction.png) · [Exemple A4 de 3e](lot-8a/geometrie.pdf)

## Livraison

**40 notions, 155 rattachements aux neuf classes** du CP à la 3e, dont 133 en mathématiques et 22 en français. Plusieurs classes partagent une explication lorsque la méthode reste la même. La [bibliothèque versionnée](../v2/src/content/lessons.js) réemploie les chapitres, activités et références 2026–2027 du catalogue. Schémas locaux réalisés avec le code du projet, sans nouvelle ressource tierce. Chaque fiche présente une règle, un exemple illustré, des étapes, une erreur fréquente et un résumé « À retenir ».

Le bouton « Faire des exercices » prépare la notion en apprentissage. L’enfant peut changer la difficulté, le nombre et le mode. Lire la leçon pendant une question affiche le premier indice si nécessaire et conserve la trace d’aide existante. Consultation possible après correction, à la fin de l’entraînement et depuis le carnet. Bibliothèque suspendue pendant une séance, aucun accès depuis une évaluation. Aucun nouvel historique, stockage ou service distant.

## Vérifications et corrections

- Régression locale complète avec `npm run check`. Build réussi, 157 tests Vitest et 111 parcours Playwright réussis, soit 268 sur 268 dont 10 nouveaux. Aucune vulnérabilité signalée par `npm audit --audit-level=moderate`.
- [Contrôles pédagogiques](../v2/tests/unit/lessons.test.js) sur la structure, les sources et chaque lien vers un générateur, avec recalculs ciblés des exemples et comparaison des formes françaises. Le lecteur de nombres du test a été corrigé pour reconnaître le signe moins typographique.
- [Parcours Chromium](../v2/tests/browser/lessons.spec.js) hors connexion avec profils fictifs et invité, reprise avec aide, carnet, évaluation sur deux onglets, clavier, tactile simulé et axe. L’espace de lecture défile indépendamment de la barre basse après détection de boutons partiellement masqués. Les anciens tests de navigation et d’invité vérifient maintenant la rubrique disponible. Les quatre références d’accueil restent inchangées.
- Contrôle complémentaire hors ligne des 155 fiches à 320 px et par impression Chromium. Aucun débordement horizontal mesuré. Une page A4 par fiche, avec exemple, piège et résumé vérifiés dans le texte extrait, sans commandes de navigation. Les 38 empreintes du précache correspondent au build.
- [GitHub Actions sur les consignes](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/51942721986) a bloqué sur « Vérifier les fichiers historiques ». Le seul écart dans le périmètre de cette règle est `AGENTS.md` à la racine. Aucun workflow modifié et aucun contrôle désactivé. Le résultat du dernier commit est consultable dans la PR.

## Réserves et reprise

Couverture partielle. Les exercices de culture générale, les pistes non vérifiées et l’audio sont exclus. Le volet adulte indique les pages de référence et la version. En 4e et 3e, l’attribution annuelle reste à confirmer. Ces contrôles ne constituent pas une validation enseignante. Réserves précédentes maintenues, notamment annexes P2, calendrier, lecteurs d’écran, appareils et imprimantes physiques, stockage et restauration. Sans canal de diffusion, le contrôle inter-onglets se fait au retour au premier plan. Avertissement de taille du module PDF existant conservé.

Reprendre à partir de la tête de la PR, dans [l’interface des leçons](../v2/src/app/lessons.js) et le catalogue. Audio réservé à 8B. Consignes de quotas publiées au commit 6d3edf9. Budget engagé de 0 €. Aucune fusion ni aucun déploiement.
