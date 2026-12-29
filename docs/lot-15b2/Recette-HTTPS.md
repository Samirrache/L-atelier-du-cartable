# Recette HTTPS sur appareils et préparation Pages

## Parcours privé recommandé pour Android

Origine fixe **https://127.0.0.1:8443**, servie uniquement sur le bouclage de l’ordinateur et redirigée par USB. Elle isole les données fictives de V1 et de la future production. Deux builds complets doivent utiliser exactement la même origine. Prendre `d9c49a5` comme témoin et le commit 15B.2 comme candidat, avec les fichiers `dist` dans deux répertoires distincts. Depuis chaque dossier `v2`, après installation du verrou npm, exécuter :

```sh
export LUMELAN_ORIGIN=https://127.0.0.1:8443
npm run build
node scripts/check-release.mjs
```

Conserver localement les deux commits, sorties des contrôles et empreintes des fichiers. Les builds HTTPS de recette ne doivent être testés qu’avec l’origine configurée. Le serveur fourni n’expose que les fichiers du manifeste du build et le worker. Il n’ouvre ni interface LAN ni service public.

### Activation après accord de recette

1. Sur l’ordinateur du chef de projet, préparer un certificat TLS valide pour l’IP `127.0.0.1` dans le champ SAN, émis par une autorité de test approuvée. Prévoir un certificat court et conserver les clés privées hors dépôt et hors appareils. Installer **uniquement le certificat public de l’autorité** sur les appareils de test autorisés selon la procédure de l’équipe, puis vérifier sa prise en compte dans Chrome. Si l’appareil affiche une alerte, suspendre l’essai sur ce matériel. Conserver la même chaîne pendant le passage entre les builds.
2. Démarrer le [serveur HTTPS local](serve-recette.py) depuis le dépôt avec le dossier témoin. Sur chaque Android de test autorisé, établir la redirection USB. `SERIAL` désigne le numéro retourné par `adb devices`.

   ```sh
   python3 docs/lot-15b2/serve-recette.py /chemin/vers/dist-temoin --cert /chemin/vers/certificat.pem --key /chemin/vers/cle.pem
   # Dans un second terminal
   adb devices
   adb -s SERIAL reverse tcp:8443 tcp:8443
   ```

3. Ouvrir exactement `https://127.0.0.1:8443/` sur le téléphone. Suivre la [procédure Android](../lot-15a/Recette-Android.md) avec le [protocole imprimable](../lot-14/Recette-mission-15.pdf), du premier accès à l’impression et au transfert. Utiliser uniquement des profils fictifs. Laisser le worker s’activer avant de couper les radios et de débrancher l’USB pour le mode avion.
4. Pour la mise à jour, garder la sauvegarde et l’état initial, arrêter le serveur et le redémarrer avec le dossier candidat sur le même port, le même certificat et la même adresse. Reconnecter l’USB, appliquer M09, observer l’activation et vérifier la reprise hors ligne. À la fin, retirer la redirection avec `adb -s SERIAL reverse --remove tcp:8443`, révoquer le débogage de test, retirer l’autorité de test des appareils et conserver les preuves anonymisées. Un appareil incompatible peut être noté comme restant à tester.
5. Pour la relecture pédagogique, transmettre le [dossier enseignants déjà préparé](../lot-15a/Enseignants.pdf) après accord. Remplir la grille par tâche et enregistrer les résultats réellement observés seulement.

## Cloudflare Pages Free, après autorisation séparée

1. Dans **Workers & Pages**, choisir **Create application → Pages → Drag and drop your files / Direct Upload**. Choisir l’offre gratuite, sans produit facturable, Functions ou liaison Git automatique. Vérifier la dénomination de l’hébergeur, les conditions et le nom demandé `lumelan.pages.dev`. Si le nom est indisponible ou les conditions incompatibles, arrêter et soumettre le choix. L’ouverture d’un projet ou même une première prévisualisation peut rendre le paquet accessible à Internet. Ne pas utiliser un premier envoi pour tester la disponibilité.
2. Après validation du nom exact, générer le paquet pour cette origine HTTPS. Ajouter `_headers` et `404.html` après le précache, selon la [procédure 15B.1](../lot-15b1/Deploiement.md). Vérifier que seules les ressources du build et ces fichiers d’hébergement sont dans le paquet, et archiver les empreintes. Créer et téléverser uniquement après feu vert explicite et traitement des blocages.
3. Les prévisualisations Pages sont publiques par défaut. Un alias de branche est stable pour deux versions mais distinct de la production. Une URL avec hash de déploiement change. Cloudflare Access nécessite un examen séparé : le précache demande les ressources avec `credentials: 'omit'` et refuse les redirections. Un écran de connexion ou une redirection sur les ressources peut donc empêcher l’installation et la mise à jour. Utiliser le parcours USB pour la recette privée en l’absence de preuve de compatibilité et d’autorisation spécifique. [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [Prévisualisations et accès](https://developers.cloudflare.com/pages/configuration/preview-deployments/).
4. Une fois la publication autorisée, vérifier HTTPS, en-têtes, vraies 404, installation, fonctionnement en mode avion et reprise d’un profil fictif. Conserver exactement le même schéma, nom et port lors des mises à jour. Transférer entre origine privée et publique par export/import si nécessaire. Pour un incident, utiliser le repli compatible documenté. [Retour arrière](../lot-15b1/Deploiement.md#arrêt-mise-à-jour-et-repli).
