# Lumélan · 13B.1 · Nombres, calcul et résolution de problèmes

Point de départ `e46ce92`. Le périmètre est le domaine de mathématiques du cycle 2 dans la matrice 13A. L’accueil, les identifiants techniques, les archives et les cahiers des charges restent inchangés.

## Périmètre réel

[BO 41 du 31 octobre 2024, MENE2415135A](https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A), annexe 4, pages 4 à 25, rentrée 2025, année 2026–2027. Lecture locale de la pièce P1 `2024-c2-maths.pdf`, empreinte SHA-256 `0fe8dfba39f78215e4d44f0dc871df80d7c9530267d6de40b49d205d3506caed`. Le site a renvoyé HTTP 403 pendant cette mission. Les liens du référentiel sont conservés. Aucun document ministériel dans le build.

[Objectifs-13B1.csv](Objectifs-13B1.csv) reprend les 108 lignes du domaine et les clés de rapprochement historiques, qui sont des pistes. Les identifiants M2 sont internes à 13A. Un même exercice peut contribuer à plusieurs objectifs. Les lignes ne sont pas des pourcentages de maîtrise.

| Classe | Lignes 13A | Outillées | Partielles | Leçons et notions ajoutées | Banques | Entrées |
|---|---:|---:|---:|---:|---:|---:|
| CP | 32 | 23 | 9 | 15 | 45 | 2 381 |
| CE1 | 41 | 27 | 14 | 23 | 69 | 4 293 |
| CE2 | 35 | 18 | 17 | 24 | 72 | 4 687 |
| Ensemble | 108 | 68 | 40 | 62 | 186 | 11 361 |

**Outillé** signifie que le geste ou le résultat attendu est directement sollicité par une tâche fermée. **Partiel** signale une dimension spécifique non vérifiée à l’écran ou insuffisamment variée. Aucune ligne sans support identifié. Parmi les 40 partielles figurent trois observations de fluence, accompagnées de calculs préparatoires uniquement. Le vocabulaire oral, la construction de collections libres, les pliages, le raisonnement, les arbres de choix et la pose manuscrite demandent notamment une observation humaine. Aucune validation enseignante ni couverture exhaustive des situations du BO n’est revendiquée.

## Choix pédagogiques et mutualisation

- M01, entiers. Sept variantes, 20 couples classe-notion. Paquets et échanges, chiffres et lettres, décomposition, suite et graduations, comparaison et encadrement, ordre décroissant, ordinaux et motifs. Le classement croissant et le placement restent disponibles via les activités antérieures. Bornes 100, 1 000 et 10 000. Au CP, écrire en lettres jusqu’à 50. Ordinaux jusqu’à 20 puis 100.
- M02, calcul. Onze variantes, 24 couples. Égalités à compléter sans facteur indéterminé, pas, compensation, doubles, moitiés, parité, tables, multiplication par dix et par cent, distributivité, lexique et calcul posé. Additions à deux ou trois termes. Soustraction par échange dès le CE1, à rapprocher de la méthode de l’école. Prix en centimes entiers et écriture à virgule au CE2. La découverte conseillée des colonnes au CP attend la période 4 si elle est connue. Libre choix conservé.
- M03, fractions. Trois variantes, six couples. Partage d’une même unité, comparaison, calcul et complément. CE1 limité aux dénominateurs 2, 3, 4, 5, 6, 8, 10. CE2 jusqu’à 12 avec équivalences, longueurs et conversion vers une partition commune. Les réponses équivalentes sont comparées exactement, sans tolérance d’arrondi. Une équivalence numérique seule ne prouve pas que l’enfant sait construire la bande.
- M06, problèmes. Cinq variantes, douze couples. Parties et tout, comparaison, changements successifs, groupes égaux, partages, calculs mixtes, comparaisons multiplicatives et produits cartésiens. Au CP les problèmes additifs à deux étapes et les situations multiplicatives restent dans 30, sans symbole de multiplication ou de division. Au CE2 les trois étapes et les combinaisons restent strictement sous 100. Les prix et les fractions sont aussi travaillés en contexte.

Quatre fonctions de génération paramétrées dans `v2/src/engine/numbers2.js`, 26 clés de générateur versionnées pour les 62 rattachements. Elles utilisent le moteur existant de tirage, de séance, de notation, de progression et de production A4. Les 16 clés historiques identifiées par 13A restent disponibles comme compléments. Les nouveaux modèles partagent 26 trames de leçon et leurs variantes de classe. Les séances utilisent la même réponse de référence que les fiches. Les notes de travail restent facultatives, seule la réponse finale compte. Pas d’aide en évaluation.

Les 11 361 entrées représentent 9 692 signatures distinctes après regroupement interclasses. Elles comprennent des variantes numériques d’un même modèle. Une signature décrit l’énoncé au sein d’une notion. Deux problèmes isomorphes ou deux calculs commutés peuvent donc rester distincts. Les deux plus petites banques comptent 9 et 11 entrées au CE1. Privilégier des séries courtes. L’épuisement est signalé par le mécanisme commun.

## Relecture enseignante

[Relecture.csv](Relecture.csv) contient 186 cas, un par banque, en privilégiant la correction la plus longue. Les réponses commençant par un signe de formule sont protégées à l’ouverture du CSV. La livraison comporte aussi la matrice enrichie, les leçons, des captures et trois paires de PDF.

1. Filtrer par classe, puis par clé dans les deux tableaux. Suivre le lien de page et comparer l’objectif à la consigne, aux exemples et à la modalité scolaire visée.
2. Résoudre avant de lire le corrigé. Vérifier les réponses alternatives, le sens des symboles, la langue, l’ordre des difficultés et les trois aides. Examiner en priorité les retenues de deux dizaines, l’échange à travers un zéro, la virgule en euros, les fractions de même unité et les interprétations de « fois moins ».
3. Réaliser la tâche adulte indiquée pour chaque objectif partiel. Pour les procédures de calcul, les repères de fin d’année sur trois minutes sont 9, 12 et 15 résultats. Pour les égalités additives sur une minute, 8, 12 et 15. Pour les tables multiplicatives, 8 au CE1 et 12 au CE2. Aucun temps n’entre dans la note ou l’adaptation.
4. Consigner par ligne « adapté », « à revoir » ou « non observé », avec classe, clé, palier et proposition de correction. Reporter séparément le visa du relecteur, sa qualification et la date. N’inscrire aucune donnée d’enfant. Une relecture d’échantillon ne vaut pas visa de toute la banque.

## Contrôles et charge

Contrôles spécifiques dans `tests/unit/numbers2.test.js`, `oracle2.js`, `backup.test.js` et `tests/browser/numbers2.spec.js`. Contrôle des relations mathématiques sur les données générées, bornes, équivalences, signatures, devoirs, adaptation, aides, reprise et transfert. Ces contrôles ne certifient pas l’interprétation des énoncés. Les 543 banques antérieures comparées à `e46ce92` conservent leurs 39 762 entrées à l’identique. Les six parcours navigateur ciblés passent sous Chromium, voix locales simulées. Les tests de catalogue, d’archives et des trois modes ont été étendus. La régression complète de livraison est confiée au workflow V2 de la PR nº5.

13A estimait ces quatre familles à 290–580 h. Modèle recalibré pour reproduire ce périmètre, en heures humaines hypothétiques, sans convertir le temps machine en travail enseignant.

| Poste | Hypothèse | Estimation |
|---|---|---:|
| Socles et intégration | 4 × 10–20 h | 40–80 h |
| Variantes et oracles | 26 × 3–6 h | 78–156 h |
| Déclinaisons par classe et leçons | 62 × 1–2 h | 62–124 h |
| Contrôles transversaux et A4 | Forfait | 20–40 h |
| Première relecture | 62 leçons × 10–20 min, 186 cas × 3–6 min | 20–40 h arrondies |
| Séquences d’observation adulte | 40 × 0,5–1 h | 20–40 h |
| Total indicatif | Hors retouches après relecture et recette physique | 240–480 h |

L’écart dépend de la réutilisation du moteur et des supports. Ne pas déduire ce gain de l’ensemble du cycle. L’estimation 13A de 1 789–3 578 h reste le repère global avant mesure des corrections et validation de la méthode.

## Reprise

Jalon 13B.1 sur la branche de travail de la PR nº5. Sources clés dans `v2/src/content/{numbers2,lessons2}.js`, `v2/src/engine/numbers2.js` et `v2/src/app/workshop.js`. Catalogue régénérable depuis `v2` par `node scripts/catalogue.mjs`. Les tests navigateur du domaine reproduisent les exemples dans `test-results/13b1`. Conserver les réserves de la RC1, de 13A et du pilote, notamment annexes, calendrier, conditions pédagogiques, appareils physiques, voix françaises, TalkBack, stockage, transfert et impression réelle. Coût engagé 0 €. Attendre la décision du chef de projet avant 13B.2.

Premier passage CI sur `d971565` : échec du chargement de la simulation de concurrence IndexedDB, 159 scénarios navigateur réussis sur 160. Le filtre du document de test excluait les chiffres dans les noms des modules. Ajout explicite des deux seuls chemins `numbers2.js` requis. Le test ciblé de reprise, de validation concurrente et de contrôle des notes passe sous Chromium. Aucun changement des assertions, de l’application ou des workflows pour cette correction.
