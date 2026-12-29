# Mission 11A — Accessibilité

Socle `e2cd71b` · [PR nº5 en brouillon et CI de livraison](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks) · [Réglages sur téléphone](lot-11a/reglages.png) · [Leçon sombre](lot-11a/lecon-sombre.png) · [Lecture douce sur tablette](lot-11a/lecture-douce.png)

## Fonctionnalités et choix

- Depuis l’accueil, toucher l’avatar puis **Accessibilité**. Dans les autres rubriques, le bouton figure dans l’en-tête, sous forme de pictogramme sur petit écran dans les activités. Le dialogue s’ouvre sur place et se ferme avec Échap, la croix ou **Terminer**. Les choix prennent effet immédiatement, même pendant une évaluation.
- Trois thèmes, contraste renforcé, texte de 100 à 200 %, trois espacements des lettres et des lignes, mode concentration et arrêt des animations. OpenDyslexic est facultative, sans promesse d’effet thérapeutique. Les deux graisses et la licence SIL OFL 1.1 sont locales. La préférence système de réduction des mouvements reste prioritaire.
- Le lecteur vocal de la mission 8B conserve ses voix et vitesses. Ouvrir les réglages arrête la lecture. Les alternatives existantes sont conservées, notamment échange de deux étiquettes au clavier, sélecteurs de l’horloge, graduations et billes sous forme de boutons. Les grandes grilles peuvent défiler dans leur cadre à fort grossissement.
- Sur papier, l’option **Fiches A4 aérées** agrandit le texte et les espaces de réponse indépendamment du zoom écran. L’aperçu, les devoirs et l’export local des fiches utilisent les mesures de la police choisie. Dans Parents, l’affichage du profil actif pilote aussi l’impression des devoirs préparés pour un autre enfant.
- [Préférences](../v2/src/storage/accessibility.js) dans la clé versionnée `accessibility-v1` du profil actif, sans migration. Les changements concurrents sont réconciliés par champ, sans réécrire les séances. En invité, réglages en mémoire seulement. **Rétablir l’affichage par défaut** préserve la scolarité, les récompenses et les choix vocaux.

## Contrôles et corrections

- [Tests unitaires](../v2/tests/unit/accessibility.test.js) et [parcours Chromium](../v2/tests/browser/accessibility.spec.js). Contrôles axe sur les trois thèmes, clavier et focus, sélection sans glisser, lecture vocale, affichage à 320 px avec texte à 200 %, conservation d’une réponse en évaluation, profils, invité, PDF et impression A4 simulée hors connexion. Vérification visuelle des captures. Quatre références de l’accueil conservées.
- Contre-audit indépendant ciblé et revérification des corrections. Contraste des éléments sélectionnés, focus sur les pixels colorés, espacement des SVG et recalcul des pages uniquement en cas de modification utile. Les contrôles automatisés ont aussi conduit à corriger le nom accessible du bouton compact et les cibles masquées par la navigation. La barre basse suit désormais le contenu hors accueil. L’accueil par défaut reste inchangé.
- Build de production et 43 ressources de précache vérifiées. Suite de livraison de 190 tests Vitest et 141 tests Playwright, dont 12 nouveaux. La régression complète et le contrôle npm sont exécutés par GitHub Actions sur le commit de livraison.

## Réserves et reprise

Objectif WCAG 2.2 AA, sans certification. Vérifier avant publication sur Android physique avec TalkBack et voix françaises locales, notamment la fermeture du dialogue, le retour au champ de réponse et les manipulations. Contrôler les autres lecteurs d’écran, les imprimantes et les limites du stockage réel. Le registre des réserves de [10A](LOT_10A.md) reste ouvert, y compris les validations pédagogiques et documentaires et la restauration finale. Avertissement préexistant de taille du module PDF.

Reprise à la tête de la PR dans [le dialogue](../v2/src/app/accessibility.js), [les styles](../v2/src/app/accessibility.css) et [la mise en page](../v2/src/print/layout.js). Budget engagé de 0 €. Aucune fusion ni aucun déploiement. Arrêt à la mission 11A en attente de validation.
