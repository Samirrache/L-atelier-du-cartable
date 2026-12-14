# Lot 1 — Socle technique de L’Atelier du Cartable V2

Recette locale du 14 décembre 2026. Branche `feat/v2-lot-1-socle` issue de
`feat/v2-socle-technique` à `37abfe515a7094e40b49ca774842032bddd65cea`.
Référence V1 observée sur main avant travaux et avant soumission
`41cc581d6a8030291be467c74ab842d01c9a6ce7`. Voir le [cahier des charges](CAHIER_DES_CHARGES_V2.md).

## Audit initial

Le socle d’intégration ajoutait seulement le cahier des charges à la V1. Aucun manifeste npm,
script de build, test, workflow, code V2 ou fichier graphique de maquette. La section 7 reste
la référence intégrale de l’accueil futur. Le diagnostic ci-dessous est temporaire et indépendant.

![Diagnostic technique Chromium du lot 1](diagnostic-lot-1.png)

Dans index.html, les générateurs mathématiques, français et culture dépendent de l’état de page.
SessionMemory garde les signatures en RAM. uniqueMath peut répéter après 40 essais et le
compteur additionne les questions sans preuve de nouveauté. Tailwind et Google Fonts sont
distants. Le worker V1 intercepte les navigations, active immédiatement et efface les caches
de toute autre version ou application à l’activation. Un simple sous-répertoire est insuffisant.
Test initial sur origine locale isolée, avec profil Chromium temporaire et données fictives :
génération CE2, changement de référence et rechargement hors ligne réussis, échec des polices
distantes hors ligne. Aucun audit pédagogique exhaustif. Les générateurs V1 restent en place.
Aucune notion n’est annoncée disponible en V2. Pas de lot 2, de profil utilisateur ni de séance réelle.

## Reproduire sur Linux

Utiliser Node 24 (recette 24.22.3, npm 11.19.1). Depuis la racine du dépôt :

```sh
cd v2
npm ci --no-audit
npm audit --audit-level=moderate
npx playwright install --with-deps chromium --only-shell
npm run check
npm run preview
```

Avec Chromium système déjà installé, remplacer le téléchargement et la commande de recette
par `CHROMIUM_PATH=/usr/bin/chromium npm run check`. Le serveur de test réserve le port 4174,
arrêter preview avant la recette. `npm run dev` utilise 127.0.0.1:5174 sans worker.
`npm run build` génère dist uniquement. Tester la PWA sur http://127.0.0.1:4174/
dans un profil vierge, attendre le message de disponibilité, installer via le menu du navigateur
si proposé, fermer les onglets et rouvrir hors connexion. Ne jamais servir la V1 sur ces ports.
Les téléchargements npm et navigateur concernent uniquement la préparation des outils.

## Architecture et contrats

- v2/package.json, package-lock.json, vite.config.js et .gitignore isolent la chaîne Node.
  JavaScript ESM, Vite 8, Tailwind 4 compilé, aucune dépendance serveur applicative.
  index.html, src/style.css et src/app/main.js fournissent le diagnostic et la notice.
  Nunito, Fredoka et Patrick Hand en WOFF2 latin via Fontsource, licences SIL OFL 1.1 copiées
  dans dist avec attribution. public/ contient un manifeste propre et trois copies locales
  des PNG fournis dans le dépôt. Droits de publication des icônes à confirmer avant diffusion.
- src/storage/schema.js et database.js sont indépendants du DOM. Base atelier-cartable-v2,
  magasin snapshots, clé composée [profileId, key]. Utiliser des identifiants techniques opaques
  stables, jamais un prénom. forProfile(id).read(key) retourne undefined ou {revision, value}.
  commit(key, revisionAttendue, valeur) clone immédiatement puis compare et écrit dans une
  transaction readwrite. La création exige 0. La promesse ne réussit qu’après commit.
  Regrouper les effets indissociables dans la même enveloppe. Un conflit exige relecture.
  Le contenu métier reste à valider par les futurs modules. Ne jamais appeler ce dépôt
  pour un invité. Cette séparation logique ne protège pas contre un accès au navigateur.
- Schéma interne 1 de la **V2** puis migration vers 2 ajoutant la révision aux lignes
  existantes. Aucune lecture de la V1. Étapes append-only sous versionchange, abandon
  transactionnel si incohérence. Fermer les anciennes connexions sur changement de version.
  Blocage, quota et version future signalés sans réinitialisation. Après un échec conserver
  le précédent état validé, ne pas annoncer une sauvegarde réussie, proposer une nouvelle
  tentative. Persistance facultative sur action explicite, sans garantie contre l’effacement.
- src/app/offline.js et pwa/{build,worker}.js limitent la PWA compilée à l’origine de recette.
  Aucune origine publique autorisée. Une future origine HTTPS exclusivement V2 est impérative.
  Le serveur devra aussi reprendre les en-têtes de preview et ne pas mettre en cache le worker
  côté HTTP. CSP restrictive, pas de formulaire, de télémétrie, de code inline ni de secret.
  Ne servir que dist. Le réseau nécessaire au premier chargement se limite aux fichiers locaux.
- Cache atelier-cartable-v2-shell- suivi de 64 chiffres hexadécimaux. Empreinte du code worker
  et des SHA-256 des fichiers. addAll atomique avec intégrité, sans identifiants ni redirection.
  Le cache contient uniquement les ressources déclarées. Une version invalide ne remplace
  pas la précédente. Les empreintes détectent les incohérences, pas une compromission de l’origine.
  Contrôle automatique à l’ouverture et au retour en ligne. Sans skipWaiting, la mise à jour
  attend la fermeture de tous les clients contrôlés, même inactifs. La première activation
  prend en charge les onglets ouverts. Aucun rechargement forcé. Une séance future devra
  enregistrer son avancement avant fermeture. Pas de garantie si le stockage est évincé.
- Retour arrière proposé : vérifier d’abord la version de base sur copie de test. Restaurer
  un build complet connu uniquement à schéma compatible, laisser terminer les séances et
  fermer les onglets. En cas de VersionError, revenir à la version récente ou corriger en avant.
  Ne jamais supprimer la base. Export, import et récupération utilisateur restent aux lots prévus.
- .github/workflows/v2.yml vise les PR vers le seul socle V2, en lecture seule sur runner
  standard de dépôt public, sans déploiement. Compare les fichiers historiques à main figée,
  installe le verrou, audite puis lance tests/unit, build et tests/browser via playwright.config.js.
  tests/preview.js sert une copie de test pour simuler un changement de worker sans altérer dist.
  Pas de facturation activée. Coût engagé 0 €.

## Recette et contre-audit

- 9 tests Vitest réussis avec fake-indexeddb. Isolation et réouverture, double écriture,
  migration réussie et annulée, refus de rétrogradation, blocage, quota simulé et clonage,
  clés invalides, mutation de l’objet après appel.
- 6 tests Playwright réussis sur Chromium Linux 156.0.8078.79 sans interface graphique.
  Requêtes observées de même origine, GET sans paramètres, contrôle des ressources et polices
  après fermeture hors ligne, CSP contre script inline, stockage refusé sans détail sensible,
  mise à jour volontairement corrompue puis valide, deux onglets, caches témoins et donnée
  IndexedDB conservés, manifeste et critères Chromium sans erreur en profil non privé,
  refus d’une autre origine simulée, concurrence et séparation des profils sur IndexedDB natif.
  Le premier test d’installabilité en contexte privé signalait in-incognito. Le contrôle
  a été déplacé vers un profil persistant temporaire, sans filtrer les erreurs.
- npm ci puis seconde compilation, 14 fichiers identiques par SHA-256. npm audit indique
  zéro vulnérabilité connue. Le proxy a refusé le téléchargement Playwright et la requête
  complémentaire npm audit signatures (403). Vérification séparée par crypto.verify SHA-256
  des signatures npm sur nom@version:intégrité pour les 54 archives installées avec les clés
  publiques du registre et comparaison au verrou. Les sous-paquets embarqués sont couverts
  par leur archive parente. Attestations de provenance Sigstore non vérifiées.
- Contre-audit indépendant du code de production effectué en lecture seule pendant le lot.
  Contrôle des fichiers V1 et des 13 empreintes de ressources. Deux défauts corrigés :
  mutation avant écriture différée, puis premier onglet non contrôlé. Tests de régression
  ajoutés pour le clonage immédiat et le contrôle du premier onglet sans rechargement.
  Ce contrôle ne constitue pas un audit externe de publication.

## Limites et décisions à valider

Recette physique, Safari/iOS, Firefox, installation système, quota réellement saturé,
éviction, restauration d’un ancien build complet et séances pédagogiques restent à tester.
Les données sont locales, sans chiffrement applicatif. Perte de l’appareil, suppression
du profil navigateur et navigation privée peuvent faire perdre les données. Le stockage
persistant et les sauvegardes ne sont pas équivalents. Le lot 1 ne propose aucun export.

Valider le choix d’origine et l’hébergement statique gratuit avant toute publication,
le format des agrégats, les migrations futures et l’attente de fermeture complète.
La stratégie d’import, les seuils pédagogiques, les variantes visuelles et l’audio restent
ouverts. Les modules métier, moteur, catalogue, impression et navigation seront introduits
avec leurs lots respectifs. Aucun service créé, déploiement ou fusion autorisé.
