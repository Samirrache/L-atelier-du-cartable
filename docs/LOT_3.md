# Lot nº3 — Profils enfants et espace parents

Recette du 14 décembre 2026. Branche `feat/v2-lot-3-profils-parents` issue de
`feat/v2-socle-technique` à `6a0c0ea3b35aa080c9171a37ba8fd1fabbcde148`.
Références : [cahier des charges](CAHIER_DES_CHARGES_V2.md), [socle](LOT_1.md),
[design](LOT_2.md). Main observée à `41cc581d6a8030291be467c74ab842d01c9a6ce7`.
Aucune modification de la V1, des documents de référence ou des quatre PNG du lot 2.
Aucun déploiement, service externe, compte, frais ou activation de facturation. Budget 0 €.

## Parcours et captures

Captures Playwright réelles de la compilation locale, données fictives uniquement.
La vue Parents utilise une fenêtre haute pour montrer toutes les sections sans superposition
de la barre basse. Les autres vues sont à 390 × 844 pixels, facteur d’échelle 1.

| Vue | Fonction |
|---|---|
| [Accueil personnalisé](lot-3/accueil.png) | Le prénom, la classe et l’illustration proviennent du profil actif. |
| [Sélection](lot-3/selection.png) | L’avatar est un lien clavier et tactile. La sélection est indiquée par un contour et aria-pressed. |
| [Création](lot-3/creation.png) | Le parent renseigne un prénom ou pseudonyme, un des huit avatars locaux et une des neuf classes. |
| [Parents, 390 × 1360](lot-3/parents.png) | Gestion des enfants, protection, paramètres de persistance, informations techniques et confidentialité. |
| [Code PIN](lot-3/pin.png) | Déverrouillage local sans identifiant ni transmission. |
| [Invité](lot-3/invite.png) | Accueil sans prénom, classe, historique ni écriture de progression. |

Le premier lancement ouvre l’accueil invité. Pour démarrer, ouvrir Parents et créer un
profil. Le dernier profil créé est sélectionné. Les sélections persistent sur cet appareil.
Aucune limite de nombre de profils n’est fixée par l’application. Les pseudonymes ne sont
pas des identifiants. Préférer des noms distincts pour reconnaître les profils et éviter
les informations identifiantes. Les noms sont limités à 32 unités UTF-16 et insérés en texte.
Une suppression exige une seconde action explicite qui nomme le profil et sa classe.
Le bouton d’annulation reçoit le focus initial. Après suppression du profil actif, l’accueil
revient au mode invité.

L’invité est un état mémoire par onglet. Il ne modifie pas le choix persistant. Pour le quitter,
utiliser l’avatar et choisir un profil, ou créer un profil dans Parents. Le rechargement
ou la réouverture reprend le dernier profil enregistré s’il existe. La sélection normale
est commune aux onglets. Les futures activités invitées devront rester en mémoire et ne
jamais appeler le stockage de progression. Le lot 3 ne crée aucune activité pédagogique.
Les bilans, devoirs, sauvegardes et restaurations sont annoncés sans action fictive.

## Protection et récupération proposées pour validation

Le PIN facultatif accepte quatre chiffres, zéros initiaux compris. La modification et la
désactivation exigent le code actuel. La sortie de la rubrique, le masquage de l’onglet
ou une modification de la protection dans un autre onglet reverrouillent l’accès.
Les tentatives incorrectes imposent un délai persistant de 1, 2, 4, 8 secondes et ainsi
de suite, plafonné à 300 secondes. Une vérification réussie remet le compteur à zéro.
Le navigateur dérive les empreintes avec PBKDF2-HMAC-SHA-256, 600 000 itérations,
sel aléatoire de 128 bits renouvelé à chaque changement et sortie de 256 bits.
Le PIN et la clé de secours ne sont pas stockés en clair par l’application.

1. Lors de l’activation ou du remplacement du PIN, copier la **nouvelle clé de secours**
   de 32 caractères hexadécimaux sur un support séparé et sûr. La confirmer pour enregistrer
   le changement. Annuler laisse la protection précédente intacte.
2. En cas d’oubli, ouvrir Parents, choisir « Code oublié ? », saisir la clé et confirmer
   la désactivation du PIN. Les profils et leurs données sont conservés.
3. Définir un nouveau PIN si souhaité. L’ancienne clé devient inutilisable.
4. Si les deux secrets sont perdus, aucune réinitialisation automatique ni porte dérobée.
   Les profils restent accessibles au changement de profil. La gestion protégée reste
   verrouillée. Ne pas effacer le stockage du navigateur. Il n’existe pas encore de sauvegarde
   par fichier. La clé de secours ne permet pas de restaurer un appareil perdu.

Ce mécanisme prévient les manipulations accidentelles. Il ne constitue ni une authentification
forte ni un chiffrement. Un code à quatre chiffres a peu d’entropie. Un utilisateur ayant
accès au stockage local peut consulter ou modifier les données. Le délai dépend de l’horloge
locale. L’isolement entre enfants est logique, chacun peut sélectionner un autre profil.
Le navigateur ou le système peut proposer sa propre gestion des mots de passe.

## Architecture et conflits

- v2/index.html, src/style.css, src/app/main.js, navigation.js et parents.js raccordent
  le diagnostic existant, les routes locales, les dialogues et les contrôles clavier.
  Sept SVG Noto Emoji supplémentaires utilisent la même source et licence Apache 2.0
  que le lion du lot 2. Aucun changement de dépendance ou de CSP.
- src/domain/family.js définit les données valides et les transitions. src/domain/pin.js
  isole la dérivation Web Crypto. Les messages BroadcastChannel indiquent seulement
  qu’une relecture locale est nécessaire. Le retour au premier plan relit également la base.
- src/storage/schema.js et database.js ajoutent le magasin family au schéma 3 sans
  réécrire les instantanés existants. Un UUID aléatoire stable accompagne chaque profil.
  La classe n’est pas une clé. Chaque commande relit le registre dans sa transaction.
  Deux créations sont cumulées. Deux éditions basées sur la même révision produisent un
  succès et un conflit explicite. Une suppression périmée est refusée.
- La suppression retire le profil et ses instantanés dans une seule transaction. Seul
  l’identifiant technique supprimé est conservé comme marqueur anti-réapparition, sans
  nom, classe, avatar ou résultat. Toute écriture tardive sur cet identifiant est refusée.
  Les marqueurs et le registre grandissent avec l’usage. Ne pas rétrograder le schéma.
  Une ancienne application doit refuser l’ouverture et conserver la base.
- Le cache de la PWA ne contient que les ressources statiques du build. Les données ne
  quittent pas IndexedDB pour une synchronisation réseau. La politique de sécurité, le worker,
  le manifeste et les mises à jour différées restent ceux du socle.

## Recette et contre-audit indépendant

Avant modification, les 23 tests du socle fusionné ont réussi. Après corrections, sous
Chromium Linux sans interface graphique, les 39 tests ont réussi. Le résultat distant
est indiqué séparément dans la PR.

| Suite | Résultats locaux |
|---|---|
| Vitest | 16/16 dont 7 nouveaux tests de migration, validation, concurrence, isolation, suppression et protection |
| Playwright | 23/23 dont 9 nouveaux parcours parents, invité, PIN, clavier, tactile, concurrence et redémarrage hors ligne |
| Références lot 2 | 4/4 aux dimensions d’origine et avec le seuil inchangé de 0,5 % |
| Sécurité et confidentialité | Requêtes GET locales, aucune donnée fictive transmise, CSP et intégrité PWA testées, zéro vulnérabilité signalée par npm audit |
| Accessibilité | Axe sans violation détectée par les règles sélectionnées sur les vues contrôlées, tests de focus et de navigation clavier |

Les tests existants ont été adaptés pour créer Lilo, CE2, lion via l’interface de test,
vérifier le vrai parcours Parents, servir le module métier du test IndexedDB natif et
tester le refus du schéma futur 4. Aucune référence graphique remplacée. Les variations
visibles sont le prénom, l’avatar, la classe et leurs équivalents en mode invité.
Les données, avatars et codes utilisés pendant la recette sont fictifs.

La revue indépendante a reproduit une erreur de migration qui rendait illisible un ancien
identifiant préfixé child-. Le marqueur de suppression a remplacé cette déduction par préfixe.
La revue a aussi conduit à bloquer la réouverture pendant une vérification asynchrone,
demander confirmation de la clé avant activation, reverrouiller en arrière-plan, désactiver
la correction orthographique des noms et signaler les erreurs dans la sélection.
La recette a révélé une autorisation périmée après désactivation du PIN. Elle est désormais
réinitialisée et la réactivation a été rejouée avec succès.

## Reproduire et limites

Depuis v2 avec Node 24, exécuter `npm ci --no-audit`, `npm audit` puis
`CHROMIUM_PATH=/usr/bin/chromium npm run check`. En CI utiliser le navigateur Playwright
prévu au lot 1. Les captures sont produites dans test-results. Après les tests,
`npm run preview` sert uniquement l’origine V2 locale dédiée.

Pas de recette physique sur appareils, lecteurs d’écran réels, Safari ou Firefox.
Le quota, la navigation privée et l’effacement restent des limites du stockage navigateur.
Une relecture des parcours sur appareil partagé est conseillée avant toute diffusion.
À valider particulièrement : la récupération par clé, le retour au dernier profil après
session invitée et la sélection partagée entre onglets. Aucun début du lot 4.
