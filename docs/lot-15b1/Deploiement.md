# Cloudflare Pages · préparation locale

**Cible demandée** · offre Free, zéro euro par an, HTTPS fourni sur l’adresse `https://lumelan.pages.dev` si le nom est disponible. La disponibilité n’a pas été vérifiée dans un compte. Si Pages propose un autre nom, le soumettre avant de compiler ou d’ouvrir au public. Le site V1 et son origine sont distincts.

## Offre examinée

Pages Free annonce 20 000 fichiers par site et 25 Mio par fichier. Le dépôt manuel par glisser-déposer accepte 1 000 fichiers et 25 Mio par fichier. Le build Lumélan est compatible avec ces limites de taille. Les requêtes d’un projet purement statique sont gratuites et illimitées selon la documentation. Le plafond de 500 builds mensuels concerne la compilation intégrée, inutile pour Direct Upload. Aucun domaine personnalisé, produit payant, Functions, module de mesure d’audience, liaison Git automatique ou activation de facturation. Recontrôler l’offre, les conditions, les journaux et les options du compte avant autorisation. Les anciens déploiements peuvent expirer. Archiver les paquets indépendamment du fournisseur. [Limites](https://developers.cloudflare.com/pages/platform/limits/) · [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [Trafic statique](https://developers.cloudflare.com/pages/functions/routing/).

## Compiler et contrôler avant la décision d’envoi

Depuis `v2`, avec Node 24, le verrou npm et une origine validée, préparer le paquet local. Ces commandes n’ouvrent aucun projet et ne publient aucun fichier.

```sh
export LUMELAN_ORIGIN=https://lumelan.pages.dev
npm ci --no-audit
npm run build
node scripts/check-release.mjs
cp ../docs/lot-15b1/pages/_headers ../docs/lot-15b1/pages/404.html dist/
(cd dist && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum) > /tmp/lumelan-pages.sha256
```

Le build Pages utilise les URL canoniques `/` et `/guide-parents` pour précacher l’accueil et le guide. Pages redirige leurs fichiers HTML. Le worker accepte aussi les anciens chemins HTML à l’intérieur de son origine. Les réponses précachées gardent la vérification d’intégrité et le refus des redirections. Ajouter `_headers` et `404.html` après génération du worker. Ce sont des fichiers d’hébergement, hors précache. La page 404 empêche le renvoi de l’accueil à la place d’une ressource manquante. Les chemins stables sont réévalués, seuls les fichiers compilés à nom empreinté sous `/assets/` reçoivent le cache long. [Service des fichiers](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [En-têtes](https://developers.cloudflare.com/pages/configuration/headers/).

## Envoi et vérification après autorisation

1. Obtenir le feu vert distinct pour le projet distant et pour l’ouverture publique. Valider compte, offre Free, nom exact, mentions, droits, recette physique, périmètre et CI du commit. Un environnement de prévisualisation Pages peut être publiquement accessible. N’y envoyer aucun fichier de travail ou donnée d’essai.
2. Préparer un projet **Direct Upload**. Envoyer seulement le contenu de `dist/` comme un ensemble, à la racine. Conserver le commit, le manifeste d’empreintes, l’origine et le paquet. Ne pas servir les sources ni le dépôt complet.
3. Vérifier sur l’origine réelle HTTPS, certificat, statut 200 des URL canoniques, redirections HTML, vraie 404 d’un fichier absent, types MIME, et en-têtes HTML, worker, manifeste, PDF et assets. Vérifier l’installation, les empreintes après décompression, le précache, la relance hors ligne et le guide. Désactiver tout réglage qui réécrit la réponse ou active une collecte incompatible.
4. Après le premier usage, conserver strictement le schéma HTTPS, l’hôte, le port et la portée de l’application. Garder `/atelier-v2` et `/sw-v2.js`. Les données restent attachées au navigateur et à l’origine. Pour passer d’une recette privée à la production, ou lors d’un changement d’origine imposé, conserver l’ancienne origine et transférer par sauvegarde puis restauration. Une redirection ne déplace pas IndexedDB.

## Arrêt, mise à jour et repli

Faciliter l’export avant mise à jour. Laisser le worker terminer l’installation, puis fermer les clients et rouvrir. Confirmer la reprise d’une séance, des profils et des historiques avec données fictives. En cas d’écart bloquant, suspendre la diffusion du paquet et privilégier un correctif en avant. Utiliser un repli uniquement après vérification sur les données créées par la version à retirer, incluant compatibilité des réponses, du schéma, des copies et des protections d’évaluation. Revenir au paquet complet approuvé à la même origine, jamais à un mélange de versions. Aucune purge d’IndexedDB ni restauration d’une ancienne copie par défaut. [Procédure de repli détaillée](../lot-12/exploitation.md#mise-à-jour-et-repli).
