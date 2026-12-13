# L’Atelier du Cartable — V2
## Cahier des charges fonctionnel et technique
**Référence : décisions de conception du 13 décembre 2026 — version 1.0**

Statut : exigences fonctionnelles validées par le porteur du projet ; modalités techniques détaillées proposées pour validation au lot 1. Ce document ne constitue pas un rapport de tests ni une autorisation de déploiement.

## 1. Objectif et périmètre

Créer une application éducative gratuite et autonome, en français, du CP à la 3e (CP, CE1, CE2, CM1, CM2, 6e, 5e, 4e, 3e), utilisable sur téléphone, tablette et ordinateur, pour les enfants, parents, proches et enseignants. Deux modes complémentaires partagent un moteur pédagogique : fiches imprimables et exercices interactifs. L’application fonctionne hors connexion après installation et téléchargement des ressources nécessaires. Aucun compte, publicité, abonnement, classement entre enfants, ni IA externe nécessaire. Budget de fonctionnement visé : 0 €/an, sans activation de facturation. La couverture de chaque matière et classe doit être vérifiée et publiée honnêtement, sans prétendre couvrir les notions non encore livrées.

## 2. Protection de l’existant

Dépôt : https://github.com/Samirrache/L-atelier-du-cartable

Référence observée lors de l’inspection en lecture seule : `main`, commit `41cc581d6a8030291be467c74ab842d01c9a6ce7`. `index.html` : 1 644 lignes ; manifeste PWA, trois icônes et `sw.js` existants. Tailwind et Google Fonts chargés depuis Internet ; mémoire anti-répétition en RAM ; compteur incrémenté du nombre de questions affichées, même lorsqu’une répétition est possible ; service worker supprimant tous les caches d’autres noms de son origine. Ces observations sont statiques, pas des résultats d’exécution.

- Ne jamais modifier, fusionner vers, ni redéployer la V1 (`main`). Ne pas toucher à sa configuration, à son URL ou à ses données.
- Proposition : branche d’intégration V2 `feat/v2-socle-technique`, puis une branche et une PR brouillon par lot ciblant ce socle, jamais `main`. Vérifier l’état réel du dépôt avant toute création.
- V2 déployée ultérieurement sur une origine distincte, pour isoler caches, service workers et données navigateur. Cloudflare Workers Static Assets proposé, à confirmer avant toute création de ressource ou déploiement. Aucun domaine payant requis.
- Réutiliser les générateurs et contenus V1 après audit ; aucune régression de la couverture existante ne doit être dissimulée. Ne pas importer de véritables prénoms ou résultats d’enfants dans le code ou les fixtures.

## 3. Registre des 22 décisions de conception

| N° | Décision validée |
|---|---|
| 1 | Deux modes : fiches papier (A4, corrigés, PDF) et interactif (correction, explication, bilan). |
| 2 | Apprentissage : correction immédiate et explication ; entraînement : correction en fin de série ; évaluation : sans aide pendant la séance, note finale. |
| 3 | Facile, intermédiaire, difficile dans les deux modes ; adaptatif uniquement en interactif. Profils et suivi local IndexedDB, sauvegarde/restauration par fichier également validés lors de cette discussion. |
| 4 | Personnalisation : classe, matière, une ou plusieurs notions, nombre de questions, difficulté. |
| 5 | Récompenses et encouragements valorisant maîtrise et persévérance ; aucun classement, pression, paiement ou obligation quotidienne. |
| 6 | Tableau de progression par profil : exercices, réussite, maîtrise, récompenses, évolution, détail matière, recommandations, historique des évaluations et corrigés ; conservation locale sans durée imposée, réinitialisation manuelle. |
| 7 | Révisions personnalisées : priorité aux difficultés, entretien des acquis, variantes, adaptation, mélange de matières facultatif et fiche imprimable. |
| 8 | Leçons illustrées par notion et classe, règles, exemples, erreurs courantes, impression, hors ligne ; accessibles en apprentissage, pas en évaluation. |
| 9 | Carnet d’erreurs local par profil : corrections expliquées, reprise, exercices similaires, retrait automatique après maîtrise suffisante, fiche de rattrapage. |
| 10 | Parcours CP–3e : changement manuel de classe par le parent, historique et récompenses préservés, accès libre aux classes antérieures et suivantes. |
| 11 | Sauvegarde après chaque réponse ; reprise exacte par profil après fermeture ou changement de profil ; abandon non considéré comme échec. |
| 12 | Réponses libres, QCM, textes à compléter, associations, visuels, audio, remise en ordre, calcul posé, heure, fractions, problèmes ; adaptés à la classe et au tactile. |
| 13 | Accessibilité par profil : taille, police alternative, espacement, lecture vocale, thèmes clair/sombre/doux, grandes cibles, animations désactivables, mode concentration. |
| 14 | Espace parents : gestion des profils, résultats, préparation, bilan imprimable, changement de classe, sauvegarde/restauration, paramètres, PIN facultatif à quatre chiffres contre manipulations accidentelles. |
| 15 | Devoirs préparés : plusieurs par enfant, matières/notions/difficulté, date souhaitée facultative, accueil enfant, résultats/corrigés, modification ou suppression avant commencement, impression et accès libre aux autres exercices. |
| 16 | Mode invité : exercices, fiches, leçons, évaluations sans profil ; pas de progression ni historique personnel conservés après la session. |
| 17 | Qualité pédagogique : programmes officiels français, tests massifs des réponses calculables, relecture des contenus rédactionnels, anti-répétition, actualisation, rapport d’erreur volontaire sans données personnelles. |
| 18 | Papier : A4, couleur/noir et blanc, corrigés séparés, PDF, prénom/date/titre facultatifs et personnalisables, espaces adaptés, pagination, barème facultatif, régénération, sans publicité ni adresse de site imposée. |
| 19 | Mon année scolaire par matière/chapitre et exploration libre tous niveaux ; chaque chapitre réunit leçons, exercices, fiches et évaluations ; aucun chapitre verrouillé. |
| 20 | Maquette d’accueil choisie explicitement : reproduction fidèle, sans remplacement ni redessin non validé. |
| 21 | Mises à jour automatiques en ligne, activation hors séance, conservation des données, ajout de contenu sans réinstallation, migrations compatibles et retour arrière lorsque compatible. |
| 22 | Développement en 12 lots, V1 intacte, V2 indépendante, qualité et tests prioritaires, aucune fusion sans validation, gratuité. |

## 4. Architecture technique proposée

- Application statique PWA : HTML sémantique, CSS/Tailwind compilé localement, JavaScript modulaire (ES modules), Vite. Pas de framework lourd par défaut. Versions maintenues et compatibles à sélectionner au lot 1 ; verrou de dépendances et installation reproductible.
- Polices, icônes, styles, scripts, contenus et ressources nécessaires servis localement. Aucune dépendance CDN à l’exécution. Vérifier licences et attribution des ressources. Aucun service analytique, publicitaire, télémétrie ou API de données enfants.
- IndexedDB pour les données métier ; préférences non critiques éventuellement dans localStorage. Cache Storage réservé aux ressources applicatives ; mise en cache indépendante des données utilisateur. Pas de Firebase, D1 ou backend métier.
- Modules proposés : `app/` (navigation et état), `ui/`, `domain/` (modèles et règles), `engine/` (génération, validation, corrections, anti-répétition), `content/` (catalogue versionné par programme/classe/matière/notion), `storage/` (IndexedDB/migrations/export), `print/`, `pwa/`, `tests/`. Noms exacts à confirmer par Codex ; séparation des responsabilités obligatoire.
- Contrats métier indépendants du DOM : identifiants stables de classe, notion, générateur et version ; exercice sérialisable (énoncé, type, données, réponse attendue, explication, niveau, signature canonique). Moteur déterministe avec source aléatoire injectable pour les tests ; aucune logique de correction dupliquée entre papier et interactif.
- Catalogue versionné, références aux programmes officiels en vigueur pour la classe et l’année concernées, provenance et statut de relecture, sans reprise illicite de ressources protégées. Ne pas déclarer une notion disponible sans contenus réellement fonctionnels.
- Tests unitaires Vitest, intégration IndexedDB, tests navigateur Playwright, build et contrôles de dépendances en CI GitHub Actions dans les quotas gratuits. Versions exactes à sélectionner au démarrage.

## 5. Données locales, confidentialité et résilience

Même sans transmission, un prénom, un pseudonyme identifiable ou un résultat scolaire peut constituer une donnée personnelle. Traiter ces données avec soin ; préférer pseudonymes et avatars prédéfinis ; ne pas demander date de naissance, email, photo ou coordonnées. Aucune donnée réelle d’enfant dans GitHub, rapports CI ou journaux techniques. L’hébergeur peut traiter les données techniques usuelles de connexion ; ne pas promettre un anonymat absolu.

Entités proposées : profils (ID stable, nom/pseudonyme, avatar, classe active, préférences) ; séances et réponses ; évaluations et corrections figées ; statistiques par profil/classe/notion ; signatures d’exercices ; carnet d’erreurs ; récompenses ; devoirs ; paramètres parents ; version de schéma. Les données de deux profils ne doivent jamais se mélanger. Pas de limite fonctionnelle arbitraire à deux profils ; informer en cas de quota de stockage.

Écrire l’avancement et ses effets de progression atomiquement, avec protection contre la double validation et les écritures concurrentes entre onglets. Les changements de classe ne réinitialisent pas l’historique. Suppression et réinitialisation confirmées, limitées au profil choisi sauf action globale explicite. Le mode invité ne laisse pas de données pédagogiques personnelles persistantes. PIN facultatif local : protection d’interface contre accidents, pas une authentification forte ni un chiffrement. Prévoir une récupération locale documentée sans exposer de secret ni effacer silencieusement les résultats.

Sauvegarde manuelle : export versionné de toutes les données nécessaires, restauration avec validation de format, limites de taille, contrôle d’intégrité, aperçu et confirmation ; aucune modification si le fichier est invalide, restauration atomique. Avertir que le fichier peut contenir des données personnelles et doit être conservé en lieu sûr. Pas de synchronisation automatique entre appareils. Demander la persistance du stockage navigateur si disponible, sans la garantir ; gérer les quotas, navigation privée, effacement ou perte d’appareil. Les profils et résultats ne doivent jamais être effacés par le nettoyage du cache PWA. La stratégie détaillée de fusion/remplacement à l’import reste à valider.

## 6. Moteur et expérience pédagogique

Les trois modes interactifs partagent les mêmes questions et règles de correction. En évaluation, pas d’indices, de correction anticipée ni de leçons accessibles depuis la séance ; il s’agit d’un mode pédagogique, pas d’un examen sécurisé. Les réponses libres acceptent les variantes pertinentes (accents, espaces, unités, équivalences numériques) selon la compétence évaluée, sans accepter des erreurs significatives. Le barème doit être explicite, reproductible et cohérent avec le corrigé.

Anti-répétition : distinguer total des questions présentées et nombre réellement inédit ; signature fondée sur le contenu pédagogique pertinent ; limite de tentatives ; sortie garantie lorsque la banque est épuisée ; répétitions annoncées honnêtement et réparties. Préserver la capacité de réviser volontairement une erreur, sans fausser le compteur.

Progression : calcul par classe et notion, avec distinction entre absence de données, réussite récente et maîtrise consolidée. Éviter les conclusions sur un seul résultat ; ne pas confondre aide et réponse autonome. Les seuils de maîtrise, pondérations, règles de révision espacée et adaptation doivent être documentés, testables et soumis à validation au lot 6. Aucune comparaison entre enfants. Les fiches papier ne doivent pas augmenter les statistiques de réussite sans résultat effectivement renseigné (saisie manuelle des résultats papier non validée à ce stade).

Révisions : privilégier difficultés et erreurs récentes, conserver une part d’entretien des acquis, proposer variantes et difficulté adaptée. Le mode papier des révisions utilise la progression existante pour choisir la sélection, sans adaptation en temps réel. Carnet d’erreurs : conserver correction et contexte ; retrait après maîtrise suffisante selon règles validées, sans supprimer l’historique des évaluations.

Audio : évaluer la disponibilité réelle des voix hors ligne ; privilégier ressources embarquées ou synthèse locale garantie par la plateforme ; ne pas envoyer de texte personnel ou de voix d’enfant à un service externe. Si indisponible, alternative accessible et indication claire. Évaluation automatique de prononciation non présumée validée : préciser la faisabilité avant de l’implémenter.

## 7. Maquette de référence — à reproduire fidèlement

Le porteur a expressément choisi la maquette d’accueil du 13/12/2026. La structure, les couleurs et les textes ci-dessous sont contractuels. Le contenu personnel est dynamique ; le prénom et la classe montrés dans la conversation sont uniquement illustratifs. Utiliser des profils fictifs dans les démonstrations et tests publics.

- Fond général `#f5f7fb`, coins arrondis, cartes espacées, design chaleureux et épuré.
- En-tête : 🎒 à gauche ; titre « L’Atelier du Cartable » (`#24364b`) ; sous-titre « Apprendre en s'amusant » ; avatar du profil à droite (exemple 🦁).
- Carte de bienvenue `#e0eafe` : « Bonjour [prénom] ! 👋 » (`#1e3a8a`), « Prêt pour une nouvelle aventure ? » (`#334155`), « [classe] · Mon espace ».
- Grille à deux colonnes sur l’accueil mobile, six cartes dans cet ordre de lecture :

| Icône | Titre | Sous-titre | Fond |
|---|---|---|---|
| 📖 | Mes leçons | Découvrir et comprendre | `#e0f2fe` |
| ✏️ | M'entraîner | Apprendre à mon rythme | `#dcfce7` |
| 🖨️ | Mes fiches | Créer et imprimer | `#fef3c7` |
| 📝 | M'évaluer | Tester mes connaissances | `#ede9fe` |
| 🎯 | Mes révisions | Consolider mes acquis | `#ffedd5` |
| 📒 | Mes erreurs | Comprendre et progresser | `#fce7f3` |

Titres des cartes `#24364b`, descriptions `#475569`. Carte blanche « 🏆 Mes dernières réussites » / « Continue comme ça ! » / ⭐. Barre de navigation blanche : Accueil (house), Progression (chart-no-axes-column), Réussites (trophy), Parents (users). Actif `#2563eb`, inactifs `#64748b`.

Grands boutons tactiles, animations légères et désactivables, navigation responsive. Adaptation aux grands écrans, thèmes et réglages d’accessibilité sans dénaturer la référence. Les variantes plus matures pour le collège, la disposition exacte de la carte des devoirs et les dimensions en pixels non fournies dans la maquette doivent être présentées pour validation avant d’altérer la structure. Le rendu peut varier selon les polices/emoji du système ; produire des captures de recette et établir une référence visuelle reproductible, plutôt que promettre une identité pixel à pixel sans fichier source graphique.

## 8. Feuille de route et critères de recette

| Lot | Périmètre | Critères minimaux de validation |
|---|---|---|
| 1 | Socle technique, stockage et PWA | Audit V1, branche dédiée, build reproductible, stockage versionné et tests d’isolation, base PWA installable et hors ligne après chargement, aucune ressource externe à l’exécution, aucune modification V1, CI de base. |
| 2 | Design et navigation | Accueil fidèle à la référence, six cartes et quatre entrées, responsive, captures mobile/tablette/PC, parcours clavier et focus, écrans non livrés explicitement signalés sans faux contenu fonctionnel. |
| 3 | Profils et parents | Création/sélection/modification/suppression confirmée, invité, classe et avatar, profils isolés, PIN facultatif, premières fonctions parents et sauvegarde ; données fictives uniquement pour tests. |
| 4 | Moteur et fiches | Catalogue par classe/matière/notion, sélection multiple, difficultés fixes, nombre choisi explicite, moteur partagé et testable, anti-répétition exact, impression A4/PDF, corrigés séparés, options papier ; contrôle des cas limites et tests massifs reproductibles. |
| 5 | Interactif et évaluations | Modes apprentissage/entraînement/évaluation, types d’exercices livrés avec correction fiable, absence d’aide en évaluation, score cohérent, reprise exacte après fermeture, absence de double comptage, abandon non pénalisant. Les types dépendant de l’audio sont finalisés au lot 8. |
| 6 | Progression et adaptatif | Tableau de bord par profil, historique et corrigés, changement de classe non destructif, algorithme documenté et validé, traitement des données insuffisantes, adaptation reproductible et absence de fuite interprofils. |
| 7 | Révisions et erreurs | Priorités justifiables, entretien des acquis, variantes, sélection multi-matières, impression personnalisée, correction et retrait du carnet selon maîtrise, historique intact. |
| 8 | Leçons et audio | Leçons versionnées et relues, illustrations et licences, règles/exemples, impression, audio local lorsque possible et alternative si indisponible, hors ligne pour ressources téléchargées, absence d’aide en évaluation. |
| 9 | Récompenses | Attribution idempotente et persistante, réussite/persévérance valorisées, pas de classement, de pression quotidienne ou de paiement, conservation au changement de classe. |
| 10 | Devoirs parents | Plusieurs devoirs par enfant, dates facultatives, affichage accueil à valider visuellement, modification/suppression avant début, résultat/corrigé, impression, exercices libres toujours accessibles. |
| 11 | Accessibilité, sauvegarde et mises à jour | Préférences par profil, thèmes et mode concentration, navigation clavier et tactile, contrôle de contrastes et lisibilité ; exports/imports invalides non destructifs, migrations, stockage plein, mise à jour différée hors séance, tests de plusieurs onglets et retour arrière compatible. |
| 12 | Audit et publication | Audit indépendant, couverture réelle par niveau/matière, contrôles pédagogiques, sécurité/absence de transmission, PWA hors ligne et mise à jour, recette sur appareils réels, documentation familles, décision explicite de publication et vérification de coût nul. |

Les lots construisent progressivement les capacités ; la couverture complète du CP à la 3e reste un objectif de publication et non une promesse que chaque lot initial comporte déjà toutes les notions. Accessibilité, sécurité, confidentialité et migrations doivent être prévues dès le lot 1, même si leur recette exhaustive intervient plus tard.

## 9. Mise à jour, sécurité et qualité

Service worker V2 avec cache préfixé et versionné, ne supprimant que ses propres anciens caches ; ressources statiques immuables par version ; activation contrôlée après la fin des séances de tous les onglets concernés, avec récupération sûre en cas d’échec de téléchargement. Aucune migration destructive silencieuse. Prévoir un plan de restauration de version compatible et tester la compatibilité des schémas ; si impossible, refuser le retour arrière plutôt que perdre les données. Ne pas promettre une mise à jour instantanée sur un appareil hors ligne.

Défenses proportionnées : CSP restrictive, pas de HTML non fiable injecté (noms, réponses, fichiers importés), validation des données, limitation des ressources importées, dépendances verrouillées et auditées. Aucun secret intégré dans le frontend. Rapports d’erreur copiables volontairement, sans nom de profil, réponse personnelle, résultat ou identifiant d’enfant. Tests réseau : aucune transmission de données pédagogiques, vérification hors connexion et aucune dépendance CDN. Fournir une notice de confidentialité claire et expliquer les limites du stockage local.

Chaque PR doit inclure périmètre, fichiers modifiés, tests réellement exécutés et résultats, captures si UI, défauts connus, couverture pédagogique, coût, et preuve que `main` n’a pas été modifiée. Les tests de calcul doivent utiliser des oracles indépendants de la logique de génération et des cas limites, pas seulement vérifier que générateur et correcteur reproduisent le même calcul. Toute anomalie sérieuse bloque la fusion. Aucun déploiement, facturation ou fusion sans autorisation explicite. Ne pas présenter un test simulé comme une recette physique.

## 10. Première mission Codex — lot 1 seulement

Avant toute modification, vérifier le dépôt, le commit de référence, l’absence ou présence d’un socle V2, les branches, les scripts et le fonctionnement existant. Si la situation a changé, documenter l’écart. Confirmer l’architecture et les risques, proposer l’isolation de l’origine et les contrats de stockage/migrations. Puis, uniquement après autorisation de commencer le lot 1, créer le socle sur branche indépendante, conserver le cahier des charges sur cette branche (par exemple `docs/CAHIER_DES_CHARGES_V2.md`), mettre en place tests/CI et fournir une PR brouillon. Ne pas modifier `main`, ne pas mettre en production, ne pas activer de facturation, ne pas développer les lots suivants.

Livrables : rapport d’audit, arborescence et choix argumentés, commandes reproductibles, résultats des tests, limites et risques, procédure de lancement local, PR brouillon et SHA, preuve de préservation de la V1. Les choix non validés (hébergement définitif, algorithmes chiffrés, variantes visuelles, import fusion/remplacement, détail de l’audio) doivent être explicités et non présentés comme décisions du porteur.
