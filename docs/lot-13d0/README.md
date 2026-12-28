# Lumélan V2 · Préparation documentaire du cycle 4 · 13D.0

**Les 890 lignes restantes de 13A relèvent du cycle 4 en français et mathématiques.** Les 246 lignes de 5e renvoient au BO 2026, applicable depuis 2026–2027. Les 644 lignes de 4e et 3e relèvent du texte 2020 pour cette même année. Le BO 2026 entre en vigueur en 4e en 2027–2028 puis en 3e en 2028–2029. [Calendrier, sources et dates](Calendrier-et-sources.md)

| Classe | Maths | Français | Total | Tâches ciblées | Appuis partiels | Aucun appui documenté |
|---|---:|---:|---:|---:|---:|---:|
| 5e | 151 | 95 | 246 | 4 | 15 | 227 |
| 4e | 157 | 164 | 321 | 0 | 25 | 296 |
| 3e | 157 | 166 | 323 | 0 | 25 | 298 |
| **Total** | **465** | **425** | **890** | **4** | **65** | **821** |

[Matrice documentaire](Objectifs-cycle4.csv) · [Lacunes par classe, matière et domaine](Lacunes-cycle4.csv) · [Contexte et limites des banques](Perimetre-banques.tsv)

Les 890 identifiants de ligne correspondent à **586 identifiants source**. Les 304 sources communes de 4e et 3e gardent une ligne par classe, dont 303 projections et le repère de lecture commun. Le libellé sur l’adaptation de la lecture apparaît dans deux rubriques de l’annexe 2020. Les quatre occurrences restent présentes et sont reliées deux à deux. La qualification de 13D.0 conserve 606 projections à placer par classe et documente les entrées littéraires explicites ou laissées au choix du professeur. Les renvois renferment 829 concordances après normalisation et [61 rapprochements contextuels](Rapprochements-BO.tsv). Le dossier ne reprend pas les objectifs futurs de 4e et 3e sous le BO 2026.

L’outillage est estimé en préparation pour **518 lignes directement outillables**, **289 partiellement outillables** et **83 nécessitant un accompagnement humain**. Ce classement propose une modalité à confirmer lors de la conception et de la relecture. Le bilan effectif s’appuie sur les banques actives et les tâches observées. « Tâche ciblée » désigne un exercice qui travaille directement une composante explicite. Pour les deux classes sous le texte 2020, les rapprochements existants expriment un appui sur des compétences de cycle. « Aucun appui documenté » signifie qu’aucune preuve suffisante de rattachement n’a été retenue dans ce relevé. Les banques du cycle 3 sont des candidats au réemploi et ne sont pas ajoutées au total du cycle 4.

| Classe | Notions scolaires actives | Fiches scolaires autonomes | Entrées scolaires | Entrées culturelles hors périmètre |
|---|---:|---:|---:|---:|
| 5e | 14 | 11 | 3 447 | 36 |
| 4e | 19 | 16 | 5 023 | 36 |
| 3e | 19 | 16 | 5 023 | 36 |
| **Total** | **52** | **43** | **13 493** | **108** |

Le cycle 4 comporte **58 couples classe–notion actifs, 174 banques et 13 601 entrées** avec les quiz culturels. Parmi ces banques, **156 sont scolaires**. Le contrôle trouve 5 098 signatures distinctes sur l’ensemble du cycle 4. Les neuf activités scolaires réservées aux séances passent par l’impression du devoir. Les neuf notices inactives sont conservées dans l’inventaire. Aucun ensemble actif de lecture, oral, fonctions, statistiques ou algorithmique n’a été identifié dans ce cycle. Les contenus actuels de français se limitent à l’accord et à la conjugaison. [Inventaire](Inventaire-cycle4.csv)

## Contrôles et décision attendue

- Les scripts comparent les **1 967 × 42 cellules** des originaux Excel et CSV, hyperliens compris, et leurs empreintes. Ils retrouvent **64 908 entrées et 1 308 banques** et l’empreinte des notions, leçons et banques de la livraison 13C.6. Ils contrôlent les réponses nominales et l’absence de conflit pour une signature identique au cycle 4.
- Les contrôles des matrices et banques des cycles 2 et 3 sont rejouables. V1, stockage, corrections historiques, CI et fichiers applicatifs sont préservés. Seuls les documents 13D.0 et les scripts d’audit ont été ajoutés. Depuis `v2`, exécuter `python3 scripts/prepare-cycle4.py --check` avec Python, openpyxl et Node. Sans `--check`, le script régénère les trois CSV. Les notes de confrontation avec le BO et les banques sont les entrées d’audit archivées.
- Les réserves demeurent ouvertes pour la voix française locale réellement audible, le matériel, les lecteurs d’écran, l’impression, le stockage et la restauration en conditions réelles, les visas enseignants et l’exhaustivité historique de 13A. Les limites décrites ici concernent le référentiel applicable et les contenus vérifiés. [Protocole 13C.6](../lot-13c6/Recette-cycle3.md)

La prochaine décision porte sur le périmètre de la production 13D.1 et l’année scolaire à servir, compte tenu des entrées en vigueur successives. La [feuille de route 13D](Feuille-de-route.md) et l’[analyse technique](Besoins-techniques.md) sont disponibles pour validation. Budget engagé **0 €**. Branche de travail de la PR nº 5 maintenue en brouillon. [Précédent validé](../lot-13c6/README.md) · [CI de la PR](https://github.com/Samirrache/L-atelier-du-cartable/pull/5/checks)
