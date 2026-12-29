# Mission 9A — Récompenses et motivation positive

Socle validé `dd45eb7` · [PR nº5 en brouillon et contrôles de livraison](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks) · [Collection sur tablette](lot-9a/collection.png) · [Détail à 320 px](lot-9a/telephone.png) · [Félicitations](lot-9a/felicitations.png)

## Fonctionnalités et règles proposées

Six badges et deux trophées [illustrés localement](../v2/public/icons/rewards.svg). Accès depuis Réussites, la carte existante de l’accueil ou Progression. La collection donne la date, le sens de chaque récompense et les conditions. Un seul message en fin de séance, adapté au profil, sans fenêtre bloquante, sans relance ni rappel à la relecture. Animation de 380 ms désactivable, soumise aussi à la préférence système. Aucun effet sur les notes, aucune comparaison entre enfants ou incitation quotidienne.

| Récompense | Première observation retenue |
|---|---|
| Premier pas | Une séance scolaire terminée, indépendamment du score |
| Persévérance | Même notion d’une même classe travaillée dans deux séances datées |
| Un pas de plus | Après une erreur, réussite autonome inédite dans une autre séance au même palier, pour la même classe et notion |
| Racines solides | Première consolidation en français ou mathématiques selon le carnet 7A et les seuils 6A. Cinq exercices distincts sans aide enregistrée, quatre maximum par séance, au moins quatre réussites réparties sur plusieurs séances comparables |
| Nouveau regard | Essai réussi dans le carnet, même aidé, sans effet sur la maîtrise |
| Retour aux sources | Révision terminée depuis Mes révisions |
| Découverte | Deux notions différentes abordées dans des séances terminées |
| À mon rythme | Trois dates civiles distinctes, sans délai ni obligation de suite. Référence Europe/Paris pour stabiliser les dates |

[Calcul](../v2/src/engine/rewards.js) déterministe à partir des archives validées et persistées dans la transaction IndexedDB de clôture. Une entrée par identifiant, sans copie des réponses ni compteur à synchroniser. Les abandons, brouillons, jeux et fiches restent indépendants. Les anciennes séances non datées peuvent établir une participation, avec date inconnue. Le changement de classe, une erreur ultérieure et un nouveau départ conservent les récompenses. Les séparations successives du suivi sont conservées à partir de 9A. Des redémarrages plus anciens que le dernier repère 8B ne peuvent pas être reconstitués.

[Stockage](../v2/src/storage/rewards.js) par profil actif. Pour la future restauration, conserver les archives de séance et du carnet avec leurs séquences, le profil avec ses repères de suivi et les deux préférences de `reward-settings-v1`. En invité, collection temporaire en mémoire, sans accès au carnet personnel. Toute évolution des règles devra préserver les attributions historiques.

## Vérifications et reprise

- [Tests unitaires](../v2/tests/unit/rewards.test.js) et [parcours navigateur](../v2/tests/browser/rewards.spec.js). Contrôles ciblés des trois modes, de l’isolement, des réglages, des essais du carnet, du hors-ligne, de l’accessibilité automatisée et des conflits. Build de production et 40 empreintes de précache vérifiés. Régression complète dans GitHub Actions.
- Contre-audit indépendant ciblé. Aucun écart de consolidation sur 1 000 parcours simulés. Deux anomalies corrigées et revérifiées sur « Un pas de plus ». Une erreur intermédiaire pouvait masquer un progrès et une question vue avant abandon pouvait être prise pour inédite.
- Seuils à confirmer pédagogiquement. Les essais Chromium avec données fictives ne remplacent pas la validation enseignante ni les essais physiques. Réserves antérieures maintenues, dont Android, voix locales françaises et TalkBack obligatoires avant publication, imprimantes, annexes, calendrier, stockage et restauration finale. Avertissement de taille du module PDF préexistant.
- Reprise depuis la tête de la PR, [interface](../v2/src/app/rewards.js) et [messages](../v2/src/content/rewards.js). Budget engagé de 0 €. Aucun déploiement ni fusion. Arrêt à la livraison 9A en attente de validation.
