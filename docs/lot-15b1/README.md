# Lumélan V2 · Livraison 15B.1

La livraison inclut le [dossier 15A](../lot-15a/README.md), commit `8aaa2b6`. Le contact officiel `lumelan.contact@gmail.com` figure dans « Nous contacter », les mentions et le [guide des parents A4](../../v2/public/guide-parents.pdf). La messagerie prend en charge l’envoi à l’initiative de la personne. Le guide et l’application rappellent de garder les informations d’enfant et les sauvegardes privées. Le périmètre de français et de mathématiques du CP à la 3e, le caractère complémentaire des activités et l’absence de validation officielle sont explicités.

- [Mentions et informations à confirmer](Mentions-et-confidentialite.md).
- [Droits, licences et notices à vérifier](Droits-et-licences.md).
- [Configuration Pages, publication et repli](Deploiement.md), avec [règles d’en-têtes](pages/_headers) et [page 404](pages/404.html) à ajouter au paquet local.

## Preuves et réserves

Le contrôle de version retrouve **71 646 entrées** et **1 488 banques** avec l’empreinte historique du corpus. Les **1 967 lignes documentaires**, les originaux de 13A, AB1 et les tests historiques sont conservés. Maintenir les sept réserves, les 53 suspensions et les six lacunes. Les oracles pédagogiques ne sont pas relancés. [Référence documentaire](../lot-13d6/Synthese.md) · [Réserves de mission 14](../lot-14/README.md).

- Build de contrôle HTTPS pour une adresse de simulation sous `.pages.dev` et build local. Les deux produisent 68 fichiers, dont 67 au précache, avec contrôle du contenu par empreintes. L’installation sans redirection lors du précache, l’accueil et le guide hors ligne passent dans Chromium avec imitation locale du routage Pages. Ce test n’atteste pas le service hébergé.
- Le guide actualisé comporte douze pages A4 en marges et un lien de messagerie en dernière page. Les vérifications navigateur couvrent le contact volontaire, les références et les sauvegardes. La CI de livraison utilise le workflow historique sur la [PR nº 5](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks).
- Répéter au besoin depuis `v2`. Compiler avec `LUMELAN_ORIGIN=https://recette.pages.dev:8443 npm run build` puis vérifier avec la même variable et `node scripts/check-release.mjs`. Lancer `node tests/verify-pages.mjs <certificat> <clé>` avec un certificat éphémère pour ce nom. Le navigateur limite sa confiance au certificat de la simulation. Générer le guide localement avec `node tests/print-guide.js`, puis recompiler le build local sans variable d’origine pour les tests habituels.

## Blocages avant mise en ligne

1. Confirmer l’origine disponible, les conditions effectives de l’offre Free, les mentions finales et le responsable du contact par e-mail. Valider les traitements techniques réels et leurs informations publiques.
2. Documenter les droits sur la référence AB1 et obtenir la notice applicable à fontkit ou traiter cette dépendance avec une correction autorisée.
3. Recueillir la recette physique et les retours pédagogiques requis pour le périmètre annoncé. Valider le paquet et le repli, puis obtenir la décision explicite de mise en ligne.

Budget engagé de 0 €. La PR reste en brouillon. Reprise après validation du chef de projet pour 15B.2. Aucun compte distant ni projet Pages créé, aucune facturation, fusion ou publication.
