# Lumélan · Pilote 13B.0

Base RC1 `1ca944d` conservée dans Git. Cette expérimentation porte sur trois familles et neuf rattachements du cycle 2. Aucune validation enseignante acquise. La progression enregistrée concerne les tâches fermées du pilote.

## Repères pour la relecture

[BO nº 41 du 31 octobre 2024, MENE2415135A](https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A), applicable depuis la rentrée 2025, année de travail 2026–2027. Les identifiants internes 13A indiquent la page PDF puis le rang documentaire. Les liens directs par page figurent dans le [catalogue](../lot-4/catalogue-2026-2027.csv), régénéré sans modifier les cahiers des charges.

| Famille et annexe | CP | CE1 | CE2 | Limite de portée |
|---|---|---|---|---|
| M06 · mathématiques, annexe 4 | M2-09.43 p. 9 | M2-18.00 p. 18 | M2-24.36 p. 24 | Deux transformations successives, retrait puis ajout. Varier ensuite les contextes et les structures. |
| F10 · français, annexe 3 | F2-20.25 p. 20 | F2-21.04 p. 21 | F2-22.04 p. 22 | Cinq classes de mots et tri accompagné au CP, constituants de phrases déclaratives simples en CE. |
| F01 · français, annexe 3 | F2-13.49 p. 13 | F2-14.35 p. 14 | F2-15.04 p. 15 | Messages courts. L’attention sur plusieurs minutes, la reformulation et l’autoévaluation restent à observer. |

### Paramètres et diversité

- Bus v2. Départs faciles, intermédiaires et difficiles de 5–9, 11–15, 20–24 au CP, 25–29, 35–39, 45–49 au CE1, 30–34, 40–44, 50–54 au CE2. Les mouvements varient aussi avec la classe et le palier. Au CP, sur 144 cas, départ 5–24, descente 1–10, reste 1–23, montée 2–8, arrivée 4–27. La leçon propose des jetons au CP. Les étapes guidées restent facultatives hors évaluation. Seule la réponse finale est notée.
- Analyse v1. Au CP, nom puis verbe ou déterminant puis adjectif ou pronom personnel. Au CE1, verbe puis groupe sujet puis complément. Au CE2, complément puis groupe sujet enrichi puis verbe avec plusieurs groupes. Les compléments ne sont pas sous-classés. Les 108 consignes déclinent douze cadres annotés, avec réemploi de phrases. Vérifier le transfert sur un autre corpus avant de conclure à un acquis.
- Écoute v1. Au CP, détail, événement puis choix final. Au CE1, information, ordre puis changement de programme. Au CE2, liens, chronologie puis conséquence. Les 54 récits originaux donnent six questions par palier et classe. Proposer des séries courtes. Après épuisement, les répétitions sont signalées. Les trois modes utilisent la même banque.
- Au total, 27 banques, 432 situations numériques, 108 consignes de grammaire et 54 écoutes. Les 594 entrées comprennent les variantes de la banque CP historique. Ne pas les compter comme autant de compétences. Le catalogue interactif passe de 173 à 181 rattachements disponibles, avec le bus CP déjà présent. Neuf supports sur papier supplémentaires, soit 140. Les 20 autres pistes restent inactives.

### Fiabilité et reprise

Le moteur de tirage commun, les signatures, les indices, les fiches, les corrections, le lecteur vocal et les paramètres adaptatifs restent partagés. Deux nouvelles fabriques de questions et un générateur de trajet adapté, trois modèles de leçons pour neuf déclinaisons, aucune dépendance nouvelle. Le schéma IndexedDB et les identifiants restent inchangés. Les anciennes questions figées restent lisibles et terminables, y compris les anciens devoirs. Une erreur sur un ancien trajet hors champ donne accès au corrigé et au tirage similaire conforme. Sa relance à l’identique est bloquée.

Le lecteur attend le début et la fin de chaque fragment local puis la confirmation de l’enfant. La question et les choix ne contiennent aucune transcription. La réponse validée conserve la confirmation. Après une reprise, le choix provisoire est retrouvé et une nouvelle écoute est nécessaire. Le navigateur ne prouve ni le volume réel ni l’attention de l’enfant. Sans voix française locale, mettre en pause et installer une voix compatible ou utiliser la fiche avec un adulte. Le corrigé adulte contient le message entre guillemets. Ne lire que ce passage. Aucune note numérique pour le papier. Aucun microphone, aucune dictée, aucun service distant.

### Protocole enseignant

Depuis v2, exécuter `node scripts/pilote.mjs` pour retrouver deux tableaux CSV dans `test-results/pilote`. Conserver les avis dans une copie séparée. Les choix sont exportés triés pour la relecture et mélangés en séance.

1. Filtrer par classe et palier. Comparer les neuf leçons avec les annexes. Examiner les trois indices, le résumé et les représentations.
2. Pour chaque palier de bus, vérifier les effectifs extrêmes et un retour au nombre initial si disponible. Faire expliquer les deux étapes avec des jetons. Vérifier les unités et les formulations.
3. Relire les 108 consignes et les 54 récits, chercher une seconde réponse défendable. Demander de classer cinq mots et de justifier les groupes de deux phrases inédites. Pour l’écoute, masquer le texte et demander de reformuler de mémoire, de justifier avec un détail puis de dire ce qui reste incertain.
4. Consigner, par identifiant, l’avis « conforme », « à corriger » ou « hors cible », la justification et la date. Ne joindre aucun renseignement sur un enfant. L’équipe reprend les cas contestés et sollicite une seconde lecture avant diffusion.

### Charge à arbitrer

13A comptait 14–28 h de socle par famille et, pour ces neuf lignes, 1 M, 5 L et 3 XL. Soit 85–170 h, socles inclus. Le pilote montre que les trois interfaces complètes par classe seraient redondantes. Il ne mesure pas un temps humain de production. Pour reproduire ce périmètre restreint, hypothèses en heures de travail, hors visa enseignant et appareils physiques.

| Famille | Socle partagé | Par classe × 3 | Total |
|---|---:|---:|---:|
| M06, reprise d’un modèle existant et compatibilité | 4–8 | 2–4 | 10–20 |
| F10, segmentation et corpus partagé | 6–12 | 4–8 | 18–36 |
| F01, lecteur, reprise et scénarios de panne | 12–24 | 7–14 | 33–66 |
| Ensemble pilote | 22–44 | 13–26 | 61–122 |

Ces hypothèses reposent sur une seule structure arithmétique, douze cadres réutilisés et dix-huit messages originaux par classe. Prévoir séparément une première relecture de 9 leçons, 162 items de français et 27 cas mathématiques à raison de 3 à 6 minutes par support en moyenne, soit environ 10–20 h, avant reprise des écarts. La couverture intégrale exige d’autres structures, des écoutes longues et des tâches ouvertes. Conserver l’enveloppe 13A du cycle 2 (1 789–3 578 h) comme repère provisoire. Aucune réduction globale démontrée.

### État de reprise

Jalon pilote terminé. Sources principales dans `v2/src/content/{pilot,listening,lessons}.js`, interactions dans `app`, moteur et contrôle de reprise dans `engine` et `storage`. Vérifications ciblées dans `tests/unit/pilot.test.js`, `backup.test.js` et `tests/browser/pilot.spec.js`. Les contrôles existants de catalogue et de séances sont étendus. Les captures et les six PDF sont reproductibles par le test navigateur du pilote. La régression complète de livraison est confiée au workflow V2 de la PR nº5.

En attente des arbitrages sur la portée, la diversité et la charge. Maintenir les réserves documentaires 13A, la relecture qualifiée, les voix locales réelles, Android, TalkBack, les imprimantes, le stockage physique et le registre RC1. Ne pas ouvrir le chantier général du cycle 2 sans validation.
