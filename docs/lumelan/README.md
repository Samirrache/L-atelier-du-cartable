# Lumélan — Intégration AB1

Phase 2 sur `eb08f23` · [PR nº5 et CI](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks) · [Kit validé le 27 décembre 2026](Lumelan-AB1.zip) · [Manuel A4](../../v2/public/guide-parents.pdf)

## Identité et documents

L’en-tête associe le symbole officiel à un titre et un slogan en texte accessible, en Nunito local 900 et 700. Le bloc complet en courbes apparaît dans À propos. Les variantes claires servent aussi sur fond doux. L’avatar invité et les illustrations pédagogiques conservent le cartable. Les icônes, le manifeste, les métadonnées, les titres, Parents, le contact, la confidentialité et le manuel portent la nouvelle identité. La mention Lumélan figure sur les impressions sans filigrane ni adresse. Aucun écran de chargement distinct à remplacer.

- [Accueil mobile](../lot-2/lumelan-390x844.png) · [Sombre](dark.png) · [Tablette douce](soft.png) · [Ordinateur](../lot-2/lumelan-1440x900.png)
- [À propos clair](about-light.png) · [Sombre](about-dark.png) · [Progression](progression.png) · [Fiche et corrigé](fiche-corrige.pdf) · [Bilan imprimé](bilan.pdf)

## Contrôles et reprise

Comparaison des quatre paires de captures à 360 × 800, 390 × 844, 768 × 1024 et 1440 × 900. Aucun pixel modifié hors de la zone de marque. Les références historiques sont conservées et le [test](../../v2/tests/browser/navigation.spec.js) vérifie aussi les nouvelles captures. Essais ciblés Chromium hors ligne, axe, texte à 200 % à 320 px, contraste et thèmes, installation, PDF et impression simulée. Le manuel comporte 12 pages A4 et 11 liens de sommaire.

Les 12 ressources AB1 employées sont identiques aux fichiers validés. L’archive complète reste hors build. Production locale de 3 410 164 à 3 504 651 octets non compressés (+2,77 %). Les 67 empreintes du précache correspondent au build. Aucune dépendance ajoutée. Avertissement de taille préexistant du module PDF.

[Essai de mise à jour](../../v2/tests/verify-lumelan.js) avec deux builds de production. Depuis v2, lancer `node tests/verify-lumelan.js /chemin/vers/dist-eb08f23` après compilation de la nouvelle version, port 4174 libre. La première réouverture immédiate pouvait précéder l’activation. Le test attend désormais la suppression de l’ancien cache après fermeture du dernier onglet. Aucun forçage du service worker.

Sur profils fictifs, égalité avant et après mise à jour de la version IndexedDB, du registre familial et des sept enregistrements du profil actif. Deux profils, réglage de thème, devoir, séance terminée, évaluation et partie Mémoire avec leurs deux brouillons. Récompense identique. Reprise de la saisie « 17 » et de la carte retournée sans réseau. Même vérification après restauration du fichier exporté par l’ancienne version, avec comparaison au format JSON. Seul le préfixe des nouveaux téléchargements change. Aucune migration ni modification du format interne, de l’origine, de l’identifiant PWA, des clés de stockage ou du mécanisme de mise à jour.

La régression complète est confiée à GitHub Actions. Les [réserves antérieures](../LOT_11BC.md) restent ouvertes, dont Android physique, TalkBack, voix, imprimantes et validation pédagogique. Vérifier aussi le renouvellement du nom et des icônes sur les lanceurs réels, qui peuvent conserver les anciens visuels. Aucun domaine réservé ni utilisé. Budget engagé de 0 €. Arrêt en phase 2, sans fusion, déploiement ni démarrage du lot 12.
