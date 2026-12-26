# Mission 10A — Devoirs préparés par les parents

Socle `74c3cb2` · [PR nº5 en brouillon et contrôles de livraison](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks) · [Préparation](lot-10a/preparation.png) · [Mes devoirs](lot-10a/enfant.png) · [Suivi](lot-10a/suivi.png)

## Livraison et arbitrages

- Parents → Préparer et suivre les devoirs. Sélection d’un enfant sans changer le profil actif, classe libre, plusieurs matières et notions, trois modes et trois difficultés. De 1 à 100 questions avec au moins une par notion. La date souhaitée est facultative et n’entre dans aucun calcul.
- Modification et suppression confirmée uniquement avant le premier démarrage. Une modification de date seule conserve le tirage. Dupliquer reprend les réglages sans date, avec un nouveau tirage. Les sujets et corrigés A4 séparés sont accessibles aux parents avant le début ou après la fin. Les manipulations sont adaptées au crayon. L’impression n’attribue aucun résultat.
- Accès enfant par **M’entraîner** et **Progression**. L’ajout d’une carte à l’accueil attend la validation visuelle prévue au cahier des charges. L’accueil reste inchangé. Aucun accès aux devoirs en invité.
- En apprentissage et entraînement, la pause laisse le créneau disponible pour une autre séance. En évaluation, elle garde le verrou des corrigés, du carnet et des leçons jusqu’à la fin ou l’abandon confirmé. L’abandon ne crée aucune note et laisse le devoir à refaire avec un nouveau tirage. Aucune alerte de retard.

## Fiabilité et recette

- [Stockage](../v2/src/storage/homework.js) par profil dans le magasin IndexedDB existant. Contrôle du profil actif, de l’enfant sélectionné, des révisions et de la protection parentale sous verrou. Une entrée versionnée `task-…` conserve les paramètres et, selon son état, le tirage, la pause avec brouillon ou le lien vers la séance. La dernière réponse, l’unique archive et le passage au statut terminé partagent une transaction. Les modules de suivi consomment cette même archive.
- [Tests unitaires](../v2/tests/unit/homework.test.js) et [parcours Playwright](../v2/tests/browser/homework.spec.js). Contrôles ciblés des neuf classes, du PIN, des changements de profil et classe, de la simultanéité, de la fermeture, de la reprise hors connexion, des trois modes et des impressions A4 simulées. Contrôle automatisé d’accessibilité, formats dès 320 px et quatre références d’accueil. Build vérifié avec 40 empreintes de précache. Régression complète et audit npm confiés à GitHub Actions.
- Contre-audit indépendant ciblé. Deux cas reproduits puis revérifiés après correction. L’évaluation suspendue conserve ses protections et un tirage incomplet est refusé avant activation. Une date invalide est isolée. Cases de sélection agrandies après le contrôle tactile.

- [Première CI](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/52012654481) sur `e19b258`. Trois échecs Playwright corrigés. Le lien Mes devoirs passe après la zone de séance pour laisser visible l’explication. Le test IndexedDB autorise aussi le seul nouveau module local de stockage. Les six contrôles ciblés rejoués passent, sans retrait d’assertion. La suite de livraison recense 185 tests unitaires et 134 parcours navigateur.

## Réserves et reprise

Pour la future restauration, conserver ensemble les entrées du profil, leurs clés et révisions, les devoirs, les séances, les brouillons et les archives. Le PIN est une protection locale contre les manipulations involontaires. Les exemplaires déjà imprimés restent sous la responsabilité des parents. En l’absence de BroadcastChannel, actualisation au retour au premier plan.

Toutes les réserves antérieures restent ouvertes, notamment validation enseignante et conditions des récompenses hors régularité, annexes et calendrier, stockage et restauration finale, imprimantes, appareils et lecteurs d’écran réels. Essais Android physique, voix françaises locales et TalkBack obligatoires avant publication. Avertissement de taille du module PDF préexistant.

Reprise à la tête de la PR dans [l’interface](../v2/src/app/homework.js) et [la préparation des sujets](../v2/src/engine/homework.js). Budget engagé de 0 €. Aucune fusion ni aucun déploiement. Arrêt après 10A en attente de validation.
