# Mission 7A — Carnet d’erreurs intelligent

**Soumis à la validation du chef de projet.** La [PR nº5](https://github.com/Samirrache/L-atelier-du-cartable/pull/5) conserve le SHA de livraison et le lien de CI associé. Branche de travail `feat/v2-lot-5a-moteur-interactif`, cible `feat/v2-socle-technique`. Départ sur le [socle 6C validé](https://github.com/Samirrache/L-atelier-du-cartable/commit/9d071576f162ca1764364a6fd722bad39b4ac592), [CI initiale réussie](https://github.com/Samirrache/L-atelier-du-cartable/actions/runs/50794588441).

[Résultats nominatifs](lot-7a/recette.md) · [Contre-audit et corrections](lot-7a/contre-audit.md) · [Téléphone](lot-7a/telephone.png) · [Tablette](lot-7a/tablette.png) · [Ordinateur](lot-7a/ordinateur.png)

## Ce que l’enfant retrouve

La carte existante **Mes erreurs** ouvre le carnet de l’enfant actif. Le même carnet est accessible depuis **Parents → Suivi de la progression**. L’enfant peut choisir une matière et afficher les exercices à pratiquer, retravaillés, consolidés ou tous ensemble. Les autres filtres sont repliés. Chaque carte précise la classe d’origine, la notion, le mode, la difficulté, le numéro de question et la date de clôture si elle existe. L’ouverture montre la compétence, l’énoncé, la réponse donnée, la réponse attendue et l’explication de la séance.

**Comment faire ?** reprend les trois aides du moteur sur un exercice compatible. Les choix, les associations, les repères de droite graduée et les figures de fractions ou de géométrie sont restitués selon le support. Les étapes rédigées restent comparables au corrigé, sans nouvelle notation. Une reprise à l’identique conserve le support original compatible. Une variante reste dans la même classe, la même notion et le même palier, avec une autre signature et priorité aux exercices inédits.

Les **essais du carnet** utilisent le formulaire d’apprentissage existant, ses indices, ses brouillons et son retour immédiat. Le résultat rappelle qu’il ne change aucune note. Le journal des essais indique le type, la date, le résultat et l’aide enregistrée. Un succès après lecture du corrigé est valorisé sans en déduire une maîtrise autonome.

## Matrice de conformité

Textes relus avant intervention, [cahier V2](CAHIER_DES_CHARGES_V2.md), [addendum des améliorations](ADDENDUM_AMELIORATIONS_V2.md) et [addendum documentaire](ADDENDUM_LOT_4.md). Les décisions historiques sont conservées.

| Référence | Traitement en 7A | Contrôle ou limite |
|---|---|---|
| Décisions 1, 2, 4, 12 et §6 | Trois modes de provenance, un seul moteur de reprise, mêmes questions et barèmes | Trois modes, neuf classes, trois paliers. Blocage du carnet pendant toute séance active, y compris interrompue |
| Décisions 3, 6, 9, 10 et §5 | Lecture par profil des erreurs validées et des corrigés figés, filtres par classe, matière, compétence, notion, mode et statut | Profils vierges, historiques, classe antérieure, bascule, suppression, nouveau départ |
| Décision 9 et §6 | Reprise exacte ou variante, retrait automatique réversible à la consultation via le filtre Consolidés | Règles ci-dessous soumises à validation. Fiche ciblée A18 réservée à la suite du lot |
| Décisions 5, 13, 20 | Encouragements, aucun classement, commandes natives, focus visible, couleurs de l’accueil et icône existante, aucune animation ajoutée | Navigation clavier et tactile simulée, axe, mouvement réduit, 320 px, quatre références de l’accueil. Lecteurs d’écran réels à essayer |
| Décisions 11, 16, 21 | Clôture indivisible, reprise hors ligne, abandon sans erreur, aucun carnet persistant en invité | Brouillon, conflit de validation, redémarrage, PWA, activation différée |
| Décisions 14, 17, 22 et sécurité | Accès Parents au profil actif, données en texte, aucun identifiant dans les URL, aucune collecte ni dépendance distante | PIN et verrouillage existants, injection de texte, requêtes contrôlées, dépendances inchangées |
| A01, A02, A16, A17 | Périodes, atelier et suggestions continuent de lire les seules séances scolaires. Traversée de classe uniquement sur choix parental | Pas de filtre saisonnier dans le carnet. Repères de 3, 6 ou 9 questions modifiables pour 5, 10 ou 15 minutes conservés, sans pénalité |
| A04, A13, A14 | Explications archivées, rappel de méthode, représentations disponibles, essai similaire, aides et étapes sans double pénalité | Pas de banque nouvelle de méthodes alternatives ni d’audio. Relecture qualifiée et compléments du lot 8 ouverts |
| A15 | Constat d’erreurs sur des exercices comparables, insuffisance de preuves signalée, conseil de méthode | Aucune attribution de cause mentale. Fiche ciblée hors périmètre de cette tranche |
| Décisions 7 et 9, lot 7, A10, A12, A18 | Interfaces de lecture préparées pour les révisions | Aucun ordonnancement espacé, parcours de révision, jeu à deux ou rattrapage papier réalisé en 7A |
| Décisions 8, 15, 18, 19 | Leçons, devoirs et autres lots inchangés. Production des fiches existantes préservée | Tests des fiches, trois exemples PDF et accueil de référence |

## Règles proposées pour validation

1. **Entrée.** Une position de question par séance scolaire terminée et par profil. Seule la réponse finale validée et déclarée incorrecte par le correcteur commun entre dans le carnet. Une réponse intermédiaire incorrecte avec une réponse finale correcte reste dans les étapes du corrigé. Les réponses déjà validées d’une séance abandonnée sont exclues avec toute la séance. Aucune entrée pour un brouillon, une fiche, un jeu ou un essai du carnet.
2. **Contexte.** L’ordre suit les séquences transactionnelles de clôture puis la position dans la séance. L’heure de clôture locale peut dépendre de l’horloge de l’appareil. Les archives sans date affichent « Date inconnue », après les séances datées. Aucune chronologie ni consolidation n’est déduite pour elles.
3. **Récurrence.** Parmi les erreurs encore actives d’une même classe, matière, notion et difficulté, exiger au moins deux signatures et deux séances datées distinctes. Les modes restent visibles séparément. Ce constat est descriptif, sans modification de palier. Le filtre d’affichage ne recalcule pas l’historique.
4. **Retravaillé.** Un essai terminé, réussi ou non, rend l’entrée visible dans ce filtre. Les entrées retravaillées restent à pratiquer jusqu’à consolidation. Une consultation ou un abandon ne crée aucune tentative. Le filtre Retravaillés peut aussi retrouver un exercice ensuite consolidé.
5. **Consolidé.** À chaque clôture scolaire datée, reprendre le calcul 6A sur les cinq signatures distinctes les plus récentes, sans indice ni étape guidée renseignée, au même palier depuis le dernier changement. Quatre observations maximum par séance. Au moins quatre réussites et des réussites sur au moins deux séances. Même classe, matière et notion. Seules les erreurs strictement antérieures à la plus ancienne séance de cette fenêtre sont retirées de la liste active. Une erreur de la fenêtre reste donc à pratiquer. Une nouvelle erreur ne rouvre pas les anciennes entrées consolidées. Le filtre Consolidés conserve les originaux. Les estimations facultatives de Progression restent inchangées.
6. **Protection.** L’ouverture du carnet et le démarrage d’un essai attendent la fin ou l’abandon d’une séance en cours. Un essai occupe lui-même l’unique emplacement scolaire actif et peut être repris. La fin de l’essai écrit une trace séparée, sans enrichir les observations scolaires. L’historique de présentation des signatures reste commun afin de ne pas faire passer une répétition pour une nouveauté.
7. **Nouveau départ.** Les séances antérieures restent dans Progression avec leurs corrigés. Le carnet actif ne réintroduit ni ces erreurs ni leurs essais. Cette règle vaut aussi pour un essai terminé après le changement de borne.

### Catégories réellement affichées

| Donnée observable | Formulation et limite |
|---|---|
| Résultat numérique simple erroné sur addition, soustraction, produit, complément, décimaux, calcul posé ou relatifs | « Résultat du calcul à revoir ». Cela décrit le résultat, sans attribuer l’erreur à une opération mentale particulière. |
| Somme de fractions avec numérateur ou dénominateur manquant, par exemple `3/` | « Réponse incomplète ». Un champ non validé n’est jamais classé. |
| Autres réponses | Sans catégorie. Les données ne permettent pas de départager compréhension, méthode, application d’une règle, confusion entre notions ou simple erreur de saisie. |

### Exemples de parcours

- **Milo, CP.** Une évaluation d’une question se clôt sur 0/20. Milo lit la correction, reprend le même exercice avec un indice et retrouve son brouillon après rechargement. Il réussit ensuite une autre addition sans indice enregistré. Les deux essais sont visibles et la note demeure 0/20. Le cahier ne compte toujours qu’une question scolaire.
- **Deux séances ultérieures.** Deux additions différentes réussies, puis trois autres réussies au même palier sans aide. La première erreur rejoint les consolidées. Cinq réponses à la même question ou cinq réussites dans une séance unique ne suffisent pas.
- **Changement de classe.** Après passage du CP au CE1, l’enfant retrouve son ancien exercice avec la mention CP. Une autre enfant sur l’appareil ne le voit pas. Le mode invité ne lit aucun des deux carnets. Après nouveau départ, le corrigé précédent reste consultable dans Progression.

## Architecture et préparation technique de 7B

- [Projection](../v2/src/engine/notebook.js) à partir de [progress, observations et sample](../v2/src/engine/progress.js). Le calcul trie les observations et rejoue les clôtures par notion. Il conserve au plus cinq signatures antérieures utiles pour le prochain calcul comparable. Un changement de palier remet cette fenêtre à zéro. Un seuil de retrait déjà atteint reste conservé. Les groupes et ensembles de signatures sont éphémères.
- [Lecture](../v2/src/storage/notebook.js) dans les [transactions IndexedDB](../v2/src/storage/database.js). La projection de liste n’emporte pas les textes libres des réponses. L’ouverture d’une carte relit la séance d’origine. La sélection du profil et sa révision, le marqueur de nouveau départ et l’absence de séance en cours sont vérifiés en transaction. Les cartes s’affichent par six. Les lignes incompatibles sont écartées et comptées, sans effacement de la base.
- [Reprise](../v2/src/engine/session.js) avec [contrôle de compatibilité](../v2/src/engine/replay.js) et [tirage borné](../v2/src/engine/sheet.js). Les supports historiques non sûrs ne sont pas relancés. Un texte archivé encore lisible peut être affiché comme non vérifié. Les horloges CP version 1 sont rapprochées de la banque historique regroupée en 6C. Les anciennes questions sans illustration obligatoire restent jouables.
- [Validation](../v2/src/storage/sessions.js) sous verrou de révision. La trace d’essai, la dernière séance et le retrait du brouillon appartiennent à la même transaction. Une course de validation produit au plus une trace. Les traces concurrentes incompatibles ne départagent jamais les notes. [Interface du carnet](../v2/src/app/notebook.js), [styles](../v2/src/app/notebook.css), [navigation](../v2/src/app/navigation.js), [Parents](../v2/src/app/parents.js) et [formulaire](../v2/src/app/interactive.js) partagent les contrôles du cahier et la diffusion des changements entre onglets.

### Contrat de données

| Source | Informations réutilisables |
|---|---|
| `session-<id>` existant, index à partir de zéro | Origine de l’erreur, question figée, signature, contexte, correction, aide, réponse. Aucune réécriture de l’original |
| `notebook(source).groups` | Classe, matière, compétence, notion, palier, nombres d’erreurs et de réponses, réussites sans aide enregistrée et accompagnées, dernière observation datée ou valeur nulle, récurrence, tentatives récentes en premier |
| `items`, `topicFor`, `hasVariant` | Référence, état de consolidation, essais, existence d’une autre signature au même niveau. La première tentative dans la liste est la dernière réalisée |
| `retry-<id>`, version 1 | Identifiant de la séance source, position, type exact ou similaire, séquence, horodatage, réussite, aide enregistrée. Aucun nom, texte de réponse, duplicata de question ni note dans cette trace |
| `interactive-v1` et brouillon existant | Une séance active ou la dernière séance, avec lien de reprise optionnel. Le contenu d’une ancienne variante n’est pas dupliqué dans le journal permanent |

Aucun magasin ajouté, aucune migration destructrice. Une future sauvegarde devra inclure les clés de reprise, conserver les liens, l’ordre, les marqueurs et la dernière révision, y compris après restauration sur un autre appareil. Aucun échéancier, pondération de révision, sélection automatique ou traitement 7B développé.

## Mesures et contrôles

| Indicateur | 6C | 7A | Écart |
|---|---:|---:|---:|
| Build complet, octets | 1 655 904 | 1 672 755 | +16 851 |
| Somme gzip niveau 9, octets | 781 293 | 785 854 | +4 561 |
| Précache hors worker, octets | 1 631 913 | 1 647 187 | +15 274 |
| Ressources avec SHA-256 conforme | 38 | 38 | 0 |

- Build de production Vite réussi. Script principal 204 910 octets, CSS 37 711 octets. L’avertissement historique de taille concerne le module PDF chargé à la demande, 1 131 517 octets. Il reste dans le précache pour fonctionner en mode avion. Aucun fichier documentaire ni PDF des programmes dans le manifeste. Aucun changement de dépendance. Audit npm au niveau modéré, zéro vulnérabilité signalée.
- [Mesure du carnet](../v2/scripts/measure-notebook.mjs) sur base simulée créée avec les sources de 6C. Une évaluation CP de 671 octets conserve sa valeur intégrale et son rapport. Les deux valeurs de trace mesurent 157 et 160 octets en JSON UTF-8, hors clés, enveloppes, dernière séance, brouillon et coût du moteur de stockage. La consultation n’écrit aucune copie du carnet.
- Mille évaluations variées, 5 000 erreurs, 2 224 298 octets logiques. Cinq lectures, médiane de 19,2 ms en projection seule (16,1 à 27,6 ms) et 380,6 ms avec IndexedDB simulée (374,3 à 565,8 ms). Le test de volume séparé contrôle 50 000 erreurs. Coût proportionnel au volume lu, avec tri en mémoire. Les mesures Chromium natives sont dans la [recette](lot-7a/recette.md).
- [Contrôle de compatibilité](../v2/scripts/measure-games.mjs) des ressources et des états scolaire et ludique. Vérifications Python supplémentaires, 30 398 réponses recalculées sur 29 notions et 29 couples question-corrigé sur les exemples CE2, CM2 et 4e de deux, deux et quatre pages A4. Les sondes, mesures et scripts Python ne sont pas ajoutés au décompte Vitest et Playwright.

### Reproduire localement

Node 24, Chromium et Poppler. Depuis la racine, sur une copie de travail propre. Pour la recette locale, les dépendances verrouillées étaient déjà installées. L’exécution de Playwright crée les captures dans `v2/test-results/7a`.

```sh
ref=$(mktemp -d)
git archive 9d07157 v2 docs | tar -xC "$ref"
export CHROMIUM_PATH=/usr/bin/chromium
(cd "$ref/v2" && npm ci --no-audit && npm run check)
cd v2
npm ci --no-audit
npm audit --audit-level=moderate
npm run check
node scripts/measure-notebook.mjs "$ref/v2"
node scripts/measure-games.mjs "$ref/v2/dist" "$ref/v2"
python3 scripts/check-maths.py
python3 scripts/check-examples.py
```

## Décisions et réserves

**Arbitrages à confirmer.** Seuil de récurrence de deux séances et deux questions, retrait après fenêtre autonome strictement postérieure selon les seuils 6A, conservation de l’état consolidé, essais du carnet exclus du suivi scolaire même sans indice, consultation suspendue pendant toute séance et absence de retrait automatique pour les archives non datées. Les réglages historiques de l’atelier du jour, les quantités et la transition manuelle restent ceux du [lot 6](LOT_6C.md).

**Réserves maintenues.** Validation par des enseignants des contenus, distinctions, seuils et rythmes. Couverture documentaire P2, repères annuels et programmes encore applicables notamment en 4e et 3e. Calendrier ministériel à vérifier directement après le refus HTTP 403 signalé en 6C. Téléphones et tablettes physiques, navigateurs réels, lecteurs d’écran, imprimantes, limites de stockage, éviction et restauration finale. Le PIN local ne chiffre pas les données. L’absence de réseau ne protège pas de l’effacement du stockage par l’utilisateur ou le système.

**Recette physique à faire.** Sur appareils de test avec données fictives, reprendre le [protocole 6C](LOT_6C.md#protocole-physique-à-exécuter-avant-recette-finale). En mode avion, fermer l’application au milieu d’un essai avec un indice, reprendre après changement de profil, vérifier la note originale et tester le retour au premier plan sur deux fenêtres. Essayer TalkBack, VoiceOver et NVDA, texte agrandi, petit écran et clavier externe. Comparer les fiches et le bilan sur papier. Vérifier la restauration des références après mise à disposition de la sauvegarde.

V1, main, accueil et cahiers conservés. Budget engagé de 0 €. Aucun compte requis, aucun serveur de données, aucune IA distante, aucune fusion, aucun déploiement. Arrêt de la mission après livraison à la validation du chef de projet.
