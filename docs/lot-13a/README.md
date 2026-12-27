# Lumélan · 13A bis — Matrice consolidée

**Jalon documentaire soumis à validation.** Les neuf rattachements du pilote complètent la matrice reçue. Les données 13B.1 restent inchangées. L’exhaustivité historique de 13A reste à établir en l’absence de la matrice initiale et du rapport d’origine.

## Utilisation

1. Ouvrir la [matrice Excel](Matrice-13A-actualisee.xlsx) ou son [export CSV](Matrice-13A-actualisee.csv). Ces deux originaux ont les mêmes 1 967 lignes et 42 colonnes. Excel affiche les liens sous « Ouvrir la source ». Le CSV fournit les URL. Les deux CSV de ce dossier utilisent UTF-8 et le séparateur point-virgule.
2. Relier [Rattachements-13B0.csv](Rattachements-13B0.csv) par **ID ligne**, classe comprise. Pour une vue complète, utiliser une jointure gauche depuis la matrice et conserver les 1 967 lignes. Les colonnes A à AI décrivent la situation historique. « Piste inactive » y reste une information RC1. Pour le pilote, consulter « État du pilote » dans le complément.
3. Lire AJ à AP pour 13B.1. Sur les trois lignes M06 du pilote, conserver les deux clés distinctes, `trajet` pour 13B.0 et `etapes` pour 13B.1. Le trajet CP existait déjà en RC1. Les deux missions concernent ensemble **114 lignes distinctes** (9 + 108 − 3).

## Contrôles repris et complétés

La comparaison antérieure Excel/CSV et celle des 108 lignes avec [Objectifs-13B1.csv](../lot-13b1/Objectifs-13B1.csv) restent valables. Les empreintes des fichiers reçus sont inchangées. Les 68 objectifs outillés et 40 partiels attendent tous une relecture enseignante.

Le complément reprend les neuf identifiants du [pilote](../lot-13b0/README.md) et de [pilot.js](../../v2/src/content/pilot.js) à la révision `e8360d1` de la PR nº 5. Chaque identifiant correspond à une seule ligne de la matrice. Classe, famille, clé, page, lien, activité, progression et effectifs ont été rapprochés de la matrice, du [catalogue](../lot-4/catalogue-2026-2027.csv) et des banques du dépôt. Les limites résument le protocole du pilote. Les trois colonnes de difficulté comptent des entrées.

| Famille | Clé | Classes | Banques | Entrées |
|---|---|---|---:|---:|
| M06 · Problèmes | trajet v2 | CP, CE1, CE2 | 9 | 432 |
| F10 · Grammaire | analyse v1 | CP, CE1, CE2 | 9 | 108 |
| F01 · Écoute | audio v1 | CP, CE1, CE2 | 9 | 54 |
| **Total** | | | **27** | **594** |

## Preuves complémentaires 13B.1

Les dix pièces de `Lumelan_Archives_13A_bis.zip` correspondent aux tailles et empreintes de son inventaire. Les quatre captures et les cinq PDF se rapportent aux [scénarios documentés](../../v2/tests/browser/numbers2.spec.js). Le corrigé CP et la capture CE2-reprise manquent dans ce lot. Les captures peuvent précéder la validation d’une réponse. Le ZIP et les pièces de démonstration restent hors dépôt.

Les 11 361 entrées de Banques.csv reproduisent les 186 banques de 13B.1. Les 186 effectifs et les 186 exemples du [tableau de relecture](../lot-13b1/Relecture.csv) concordent. Les 67 apostrophes de protection des réponses « = » et « + » ont été prises en compte. L’export est reproductible à l’octet près, ce qui évite d’en versionner une seconde représentation.

Pour retrouver cet export à la révision `e8360d1`, parcourir dans l’ordre CP, CE1, CE2 les éléments de `catalogue(grade)` de `v2/src/content/catalogue.js` ayant une propriété `objectives`. Pour chaque élément, lire `bank(topic, level)` de `v2/src/engine/sheet.js` aux niveaux 0, 1, 2 dans l’ordre natif. Écrire grade, id, difficulty, prompt, answer et explanation sous les en-têtes « Classe », « Clé », « Difficulté », « Énoncé », « Réponse », « Explication ». Préfixer les réponses « = » et « + » d’une apostrophe. Utiliser UTF-8 avec BOM, tous les champs entre guillemets doubles, séparateur point-virgule et fin de ligne LF, dernière ligne comprise.

### Empreintes SHA-256

    e800d443dcbc624041728048a63ad75b3ada59149fa3918c5cea5023cc8ecf04  Matrice-13A-actualisee.csv
    c932a8382bf865dbe325c69e24e20e76c85dab092d97872d3996cddd837e0f73  Matrice-13A-actualisee.xlsx
    2371e3da897545e96e1f83948548b34c7266ef7efc442cb1332b25c1f0d6698c  Lumelan_Archives_13A_bis.zip
    05cf775ec4d0b0c96cf95a0beb1d46c35dfe620845bb3a69c4c030b93541c31a  complement/Donnees/Banques.csv

## Reprise

Contrôle documentaire ciblé, sans changement applicatif. Budget engagé de 0 €. Conserver la réserve historique et les limites de [13B.1](../lot-13b1/README.md). La validation documentaire et les visas pédagogiques sont distincts. Attendre la décision du chef de projet avant 13B.2.
