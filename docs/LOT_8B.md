# Mission 8B — Lecture audio pédagogique

[PR nº5 en brouillon et résultat de livraison](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) · [Lecteur à 320 px avec voix simulées](lot-8b/lecture.png) · [CI du socle 8A bis](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/51977149761)

## Livraison

- Écoute volontaire des leçons, exemples, résumés, énoncés et consignes. Accès aux indices déjà demandés, aux corrigés disponibles, au texte agrandi des fiches et aux consignes de jeux. Aucune dictée automatisée.
- [Lecteur](../v2/src/app/speech.js) avec pause, reprise, arrêt, surlignage par passage et cinq vitesses de 0,6 à 1,4. Arrêt à la navigation, au masquage, au changement de profil et au retrait de la question. Les fenêtres compatibles avec BroadcastChannel s’informent du démarrage sans échanger de contenu.
- Web Speech exclusivement avec une voix française signalée locale par le navigateur. Nouvelle vérification à chaque fragment. En cas d’indisponibilité, message explicite et conservation du texte. Aucune dépendance ajoutée, aucun service distant et aucun fichier sonore téléchargé.
- Seuls l’identifiant de la voix et la vitesse choisis sont enregistrés dans la valeur versionnée `speech-v1` du profil actif via les transactions existantes. En cas de conflit ou d’erreur, les choix deviennent temporaires. En mode invité, les réglages restent en mémoire.
- [Prononciation](../v2/src/engine/pronunciation.js) des nombres, décimales, fractions, heures, opérations et unités sans calcul ni résolution. Dans les trois modes, la lecture de la question utilise une liste explicite de passages affichés. Aucun champ de réponse personnelle, texte masqué ou corrigé anticipé. La lecture ne consomme aucun indice et ne change aucun score.

## Recette et reprise

[Tests de prononciation](../v2/tests/unit/pronunciation.test.js) et [parcours navigateur](../v2/tests/browser/speech.spec.js). Les essais ciblés couvrent notamment la perte de voix, l’absence d’API, les profils, les interruptions hors connexion, les trois modes et le clavier. La grille de coloriage partiellement masquée a retrouvé toute sa surface tactile grâce à une commande compacte. La simulation de retrait des voix a été corrigée. Production compilée et 39 ressources précachées vérifiées. Régression complète confiée à GitHub Actions sur la tête de la PR.

**Réserves.** Chromium Linux a signalé zéro voix disponible. Voix et événements de synthèse simulés dans les parcours, notamment sous émulation Pixel 5. Le drapeau `localService` dépend du navigateur et du système. Sans événement de frontière de mot, la reprise peut répéter le fragment courant, limité à 145 caractères. Vérifier sur appareil physique en mode avion avec voix installée la qualité de la diction, la reprise, l’interaction avec TalkBack et le comportement après veille. Réserves de la mission 8A maintenues, notamment la relecture enseignante et les imprimantes.

Reprendre depuis le commit de livraison de la PR. La CI des fichiers historiques a été rétablie au commit 590440f. Budget engagé de 0 €. Aucune fusion ni aucun déploiement. Arrêt avant le lot 9.
