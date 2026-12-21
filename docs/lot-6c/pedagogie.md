# Mission 6C — Revue documentaire et banques du CP

[Rapport consolidé](../LOT_6C.md) · [Registre des 173 rattachements](rattachements.csv) · [Bibliothèque 2026–2027](../programmes/2026-2027/README.md) · [Détail des objectifs papier](../lot-4/catalogue-2026-2027.csv)

## Quatre banques enrichies

Le programme de mathématiques du cycle 2, BO du 31 octobre 2024, indique les égalités à trou p. 6 et les heures entières p. 26. Cette dernière page associe la lecture et le placement des aiguilles aux activités familières. Le choix des paliers relève de l’application. Les aides en apprentissage et entraînement restent disponibles. Les évaluations conservent le même point par réponse finale et n’affichent aucun indice.

| CP | Avant | Après | Tâche et critère de distinction |
| --- | ---: | ---: | --- |
| Compléments faciles | 4 | 10 | Trouver le second terme pour atteindre 2, 3, 4 ou 5. Chaque couple terme connu / cible apparaît une fois. Les quatre anciens couples sont conservés. |
| Horloge facile | 4 | 12 | Placer une heure donnée de 1 à 12. Les douze anciens réglages directs répartis entre les trois paliers sont réunis ici avec leur signature historique. |
| Horloge intermédiaire | 4 | 12 | Retrouver l’un des deux horaires d’activité puis le placer sur le cadran. Chaque heure est demandée une fois. |
| Horloge difficile | 4 | 12 | Sélectionner l’heure parmi trois activités. La position de la cible varie. Aucun calcul de durée, passage à 24 heures ou minute fractionnaire. |

**16 à 46 entrées**, soit 30 de plus. Par exemple, pour « Complète : 2 + … = 5. », le corrigé vérifie que 5 − 2 vaut 3. Pour « Jeu à 2 h. Danse à 4 h. Règle l’horloge pour “Danse”. », il faut choisir 4, puis orienter la petite aiguille vers le 4 et laisser la grande sur le 12. Les horaires constituent un programme fictif. L’heure de début de journée et l’ordre chronologique ne sont jamais demandés.

Le [générateur de compléments](../../v2/src/engine/maths.js) passe en version 4, [l’horloge CP](../../v2/src/engine/activities.js) en version 2. La version d’une archive reste 1. La signature des tâches contextualisées encode les heures proposées et l’indice demandé. Le test vérifie aussi l’unicité en ignorant l’ordre des options et les noms d’activités. Chaque palier a douze cibles différentes. Aucune variante par ajout d’un prénom, par typographie ou par identifiant de tirage.

Les corrigés, paliers et notes des anciennes séances sont conservés tels quels. L’anti-répétition reconnaît les réglages directs déjà vus. Limite importante pour l’interprétation du suivi, un ancien palier intermédiaire ou difficile portait sur des heures directes. Les nouveaux exercices à ce palier demandent aussi de retrouver une information écrite. Le cahier ne recalcule pas les anciens scores et peut rapprocher ces tâches au même palier. Accompagner la lecture au besoin. La comparabilité et la charge de lecture restent à valider avec des enseignants.

## Contrôles effectués

- [Oracles 6C](../../v2/tests/unit/consolidated.test.js) sur les dix égalités et les 36 horloges. Ils extraient termes, événements et heures du texte, vérifient indépendamment solutions, positions, correction et absence de doublons. Les tests du lot 5 rejouent les trois modes, la reprise et la saisie.
- Python a recalculé 30 398 réponses sur 29 notions mathématiques à partir des seuls énoncés, dont les 28 compléments tous paliers. Le contrôle distinct de l’auditeur porte sur ces 28 compléments et 36 horloges. Les totaux ne s’additionnent pas.
- 34 136 entrées du catalogue de fiches et 5 176 entrées supplémentaires interactives. Ce décompte par classe et palier ne mesure ni les signatures uniques interclasses ni le taux de couverture des programmes.
- 173 rattachements × 3 paliers = 519 banques. Quatre séries parfaites de cinq exercices par banque ont donné deux fenêtres comparables et un écart nul dans les 519 cas. Six séries limitées volontairement aux mêmes quatre signatures dans chaque ancienne banque courte restent insuffisantes. Ni seuil abaissé ni conclusion automatique en situation réelle.

## Vérification documentaire des 14 regroupements

Les huit fichiers P1 transmis ont été revérifiés avec [le vérificateur de la bibliothèque](../programmes/2026-2027/verifier_p1.py), soit 289 pages et huit empreintes SHA-256 concordantes. Le contrôle complémentaire a croisé les pages référencées dans le catalogue et les supports interactifs avec le texte extrait des documents. Vérification des pages présentes et recherche thématique sur les 173 lignes, puis lecture ciblée de passages pour les 14 familles. Les numéros ci-dessous sont ceux des pages PDF. Le [script de registre](../../v2/scripts/skills.mjs) exporte les associations et leurs limites, sans embarquer les fichiers. Pour les activités, la colonne « Ancrage » désigne la notion utilisée pour retrouver le document de la classe. Les pages propres à l’activité priment, notamment pour l’horloge.

**M2 et F2** désignent les annexes de mathématiques et français de 2024 applicables au cycle 2. **M3 et F3** renvoient à 2025, y compris au CM2 à la rentrée 2026. **M4 et F4** renvoient aux nouveaux programmes de 2026 applicables en 5e. **C4** renvoie au document de cycle de 2020, notamment pour les 4e et 3e en français et mathématiques. Voir les [textes, liens ministériels et calendrier](../programmes/2026-2027/README.md). Pour les consolidations, la page peut être celle d’un apprentissage antérieur.

| Famille interne | Lignes | Points d’appui relus et limite |
| --- | ---: | --- |
| Calculer avec les entiers | 25 | M2 p. 5–8, 13–16, 21–23 et M3 p. 7, 11, 14. Compléments, opérations, techniques et division. Au CP, découverte de l’addition posée en période 4 ou 5 uniquement si une période est renseignée. |
| Lire, ordonner et représenter les nombres | 22 | M2 p. 4–5, 11, 20, M3 p. 5–6, 9–10, 14, M4 p. 8, C4 p. 130. Comparer, décomposer, utiliser une droite. Le choix d’une lettre sur la droite reste une modalité interne. |
| Relier calculs et résultats | 9 | M2 p. 5–7, 13–14, 21–22, M3 p. 7, 11, 13, M4 p. 8 et C4 p. 130–131. Mobiliser les calculs du niveau. L’association entière à un point est un arbitrage du lot 5. |
| Fractions et décimaux | 20 | M3 p. 6–7, 10–11, 13–16, M4 p. 8, C4 p. 130–131. Numération, calcul, changements d’échelle et approximation. La réussite sur un dessin ne vaut pas maîtrise de la famille. |
| Priorités et signes | 11 | M3 p. 11, 13, M4 p. 7–8, C4 p. 130–131. Parenthèses en 6e, relatifs puis puissances au cycle 4. Aucune assimilation des priorités aux puissances. |
| Problèmes de quantités | 7 | M2 p. 8–9, 15, 24–25, 28, 30–31. Recherche du tout, retrait, transformations et monnaie. Les erreurs intermédiaires ne déterminent pas leur cause. |
| Proportionnalité | 10 | M3 p. 14, 16, 26–27, M4 p. 18, C4 p. 133. Prix et pourcentages dans des applications limitées. |
| Mesurer et convertir | 16 | M2 p. 26–31, M3 p. 16–20. Lecture de l’heure, durées et unités. Le rappel au collège s’appuie aussi sur les objectifs du cycle 3. |
| Raisonner sur les figures | 9 | M3 p. 17–19, 23, M4 p. 13, C4 p. 131 et 135. Aires, périmètres, angles et Pythagore. Les calculs ne vérifient pas une démonstration complète. |
| Expressions littérales | 4 | C4 p. 131–132. Calcul littéral et équations. L’affectation annuelle en 4e et 3e reste à confirmer. |
| Lire et classer les mots | 6 | F2 p. 4–5, 16–18 et F3 p. 13–14. Graphèmes, ordre alphabétique et préparation à l’usage du dictionnaire. Limiter les graphies à celles étudiées. |
| Accorder et conjuguer | 16 | F2 p. 21–22, F3 p. 18–21, F4 p. 17, C4 p. 23–24. Marques d’accord et formes verbales. Sélection partielle de temps et verbes. |
| Temps et espace | 9 | Calendrier p. 1–2 puis C4 p. 81–86 et 88–90. Six lignes avec calendrier seulement et trois avec contexte historique ou géographique. Culture générale. |
| Monde vivant et physique | 9 | Calendrier p. 1–2 puis C4 p. 97–103, 112–113. Six lignes avec calendrier seulement et trois avec contexte de cycle. Culture générale. |

**Conclusion.** Les 42 identifiants disponibles ont chacun un seul regroupement interne. Douze familles ont des objectifs disciplinaires repérables, avec les limites d’année et de périmètre indiquées. Les deux autres restent des rubriques de culture générale. Aucun des 14 intitulés n’est présenté comme un référentiel officiel ni comme un diagnostic. Les estimations restent par notion, classe et palier. La consultation du calendrier ne valide aucune question de culture. Les sept annexes P2 de la bibliothèque restent nécessaires pour compléter les douze rattachements des cycles 2 et 3 concernés. Les repères annuels de 4e et 3e et la validation par des enseignants qualifiés demeurent en réserve.
