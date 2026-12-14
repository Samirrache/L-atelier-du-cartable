# Bibliothèque documentaire — programmes scolaires 2026–2027

L’Atelier du Cartable V2 · Créé par Samir RACHEDI  
Dossier de développement uniquement, hors de v2/ et de tout précache.  
État au 14 décembre 2026.

## État des preuves

**Mise à jour P1 du 14 décembre 2026.** Les huit PDF transmis ont été lus localement. Les [empreintes SHA-256](SHA256SUMS.txt) concordent pour les 289 pages réparties entre sept programmes et le calendrier. Le [rapport documentaire](../../LOT_4_P1.md) et le [catalogue](../../lot-4/catalogue-2026-2027.csv) distinguent les objectifs annuels, révisions, objectifs de cycle et rapprochements thématiques. Aucune relecture enseignante qualifiée n’est attestée.

L’index initial (commit `2f60d04`) rapporte que ChatGPT a consulté les sept arrêtés, les trois pages de cycle et le calendrier, et ouvert les quinze PDF dans le lecteur web le 14 décembre. Le présent contrôle local porte sur les huit fichiers reçus uniquement. L’accès à la page 6910 des repères annuels reste à confirmer. Les annexes P2 restent à obtenir.

### Provenance et intégrité

Fichier transmis le 14 décembre 2026, `Cartable_Programmes_2026-2027_P1.zip`, SHA-256 `6adbbdede599f35642fa9862d1771bae01be46e779a2dab36ffd17cf8e2a3bdd`. Les empreintes vérifient l’identité des octets reçus avec le lot fourni. Elles ne constituent pas une signature du ministère.

| Document reçu | Éditeur et référence | Usage 2026–2027 |
|---|---|---|
| Français et mathématiques 2024, cycle 2 | Ministère, MENE2415135A, annexes 3 et 4 | CP à CE2 |
| Français et mathématiques 2025, cycle 3 | Ministère, MENE2504620A | CM1, CM2 et 6e |
| Français et mathématiques 2026, cycle 4 | Ministère, MENE2602912A, annexes 1 et 2 | 5e uniquement |
| Cycle 4 de 2020 | Ministère, MENE2018714A, annexe 3 | Français et mathématiques de 4e et 3e, contexte des quiz de cycle 4 |
| Calendrier de juillet 2026 | Éduscol, document 129025, sans NOR | Pages 1 et 2 pour les rentrées du CP à la 3e, page 3 pour le lycée et la légende |

Le titre interne du calendrier mentionne par erreur un livret d’EMC de 5e. Le titre visible, la date 07.2026 et les trois tableaux identifient le calendrier. Lire les flèches dans leur colonne d’année en conservant la mise en page.

Reproduire le contrôle depuis ce dossier avec Python 3 et les utilitaires Poppler, hors connexion. Le script compare le ZIP, son manifeste et les huit fichiers avec les empreintes enregistrées, contrôle les paginations et détecte toute page sans texte extractible. Il ne génère aucun fichier.

```sh
python3 verifier_p1.py /chemin/Cartable_Programmes_2026-2027_P1.zip
```

### Réutilisation

Aucune licence explicite de redistribution intégrale identifiée dans les pièces reçues. Le programme 2020 porte une mention de droits du ministère. L’accès aux mentions légales du ministère et d’Éduscol a été refusé par le proxy (403). La possibilité de republier tous les éléments des huit originaux, notamment les éventuels apports de tiers, reste à établir. Pour la suite du contrôle juridique, consulter les articles L321-1, L321-2 et L322-1 du code des relations entre le public et l’administration et les conditions propres aux éditeurs.

Les originaux ont été extraits et étudiés en dehors du dépôt. La bibliothèque versionnée conserve les liens, l’attribution, les dates, les empreintes et les notes de synthèse rédigées pour le projet. Ne déposer les PDF eux-mêmes qu’après confirmation des droits. Les PDF et les extractions de texte sont exclus de la distribution de l’application.

## Calendrier vérifié

| Classe | Français et mathématiques | Histoire-géographie / espace et temps | Sciences |
|---|---|---|---|
| CP | BO 2024, rentrée 2025 | BO 2026, rentrée 2026 | BO 2026, rentrée 2026 |
| CE1, CE2 | BO 2024, rentrée 2025 | BO 2020, Questionner le monde | BO 2020, Questionner le monde |
| CM1 | BO 2025, rentrée 2025 | BO 2026, rentrée 2026 | BO 2026, rentrée 2026 |
| CM2 | BO 2025, rentrée 2026 | BO 2020 | BO 2023 |
| 6e | BO 2025, rentrée 2025 | BO 2020 | BO 2023 |
| 5e | BO 2026, rentrée 2026 | BO 2020 | BO 2020, disciplines scientifiques concernées |
| 4e, 3e | BO 2020 | BO 2020 | BO 2020, disciplines scientifiques concernées |

Le nouveau français/mathématiques du cycle 4 s'applique en 4e en 2027, puis en 3e en 2028. Les nouveaux programmes d'histoire-géographie et de sciences des cycles 2 et 3 s'appliquent aux CE1, CE2, CM2 et 6e en 2027. Le tableau couvre seulement les disciplines utiles au lot 4, pas toutes les matières. Pour un futur contenu d'une autre discipline (EMC notamment), vérifier son arrêté spécifique. Les quiz de culture générale ne sont pas des preuves de couverture annuelle.

## Arrêtés et ressources de référence (pages HTML)

| Source | Référence |
|---|---|
| Cycle 2, français et maths | [BO 41 du 31/10/2024, MENE2415135A, art. 3](https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A) |
| Cycle 3, français et maths | [BO 16 du 17/04/2025, MENE2504620A, art. 3](https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A) |
| Cycle 4, français et maths | [BO 10 du 05/03/2026, MENE2602912A, art. 3](https://www.education.gouv.fr/bo/2026/Hebdo10/MENE2602912A) |
| Programmes antérieurs | [BO 31 du 30/07/2020, MENE2018714A](https://www.education.gouv.fr/bo/20/Hebdo31/MENE2018714A.htm) |
| Sciences cycle 3 | [BO 25 du 22/06/2023, MENE2314101A, art. 2](https://www.education.gouv.fr/bo/2023/Hebdo25/MENE2314101A) |
| Histoire-géographie cycles 2 et 3 | [BO 22 du 28/05/2026, MENE2608631A, art. 3](https://www.education.gouv.fr/bo/2026/Hebdo22/MENE2608631A) |
| Sciences cycles 2 et 3 | [BO 24 du 11/06/2026, MENE2611650A, art. 3](https://www.education.gouv.fr/bo/2026/Hebdo24/MENE2611650A) |
| Éduscol cycle 2 | [Tableau 2026–2027](https://eduscol.education.gouv.fr/4347/enseigner-au-cycle-2) |
| Éduscol cycle 3 | [Tableau 2026–2027](https://eduscol.education.gouv.fr/4356/enseigner-au-cycle-3) |
| Éduscol cycle 4 | [Tableau 2026–2027](https://eduscol.education.gouv.fr/4362/enseigner-au-cycle-4) |
| Calendrier | [Niveaux](https://eduscol.education.gouv.fr/4332/niveaux) |
| Repères annuels | [Page 6910 — accès non confirmé](https://eduscol.education.gouv.fr/6910/reperes-annuels-de-progression-et-attendus-de-fin-annee-du-cp-la-troisieme) ; voir également [français cycle 4](https://eduscol.education.gouv.fr/5733/ressources-d-accompagnement-du-programme-de-francais-au-cycle-4) |

## Annexes PDF originales — liens directs vérifiés

Les noms P1 sont ceux du ZIP contrôlé. Les noms P2 restent proposés. Les URL proviennent de l’index initial. Le calendrier fixe les dates de transition, sans fournir les objectifs disciplinaires manquants.

| Priorité | Nom local proposé | Pages | PDF original |
|---|---|---:|---|
| P1 | 2024-c2-francais.pdf | 22 | [Ministère](https://www.education.gouv.fr/sites/default/files/document/Annexe%203%20%E2%80%93%20Programme%20de%20fran%C3%A7ais%20du%20cycle%202-403818.pdf) |
| P1 | 2024-c2-maths.pdf | 38 | [Ministère](https://www.education.gouv.fr/sites/default/files/document/Annexe%204%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20du%20cycle%202-403821.pdf) |
| P1 | 2025-c3-francais.pdf | 21 | [Ministère](https://www.education.gouv.fr/sites/default/files/programme-de-fran-ais-pour-le-cycle-3-439824.pdf) |
| P1 | 2025-c3-maths.pdf | 28 | [Ministère](https://www.education.gouv.fr/sites/default/files/programme-de-math-matiques-pour-le-cycle-3-439827.pdf) |
| P1 | 2026-c4-francais.pdf | 19 | [Ministère](https://www.education.gouv.fr/sites/default/files/document/Annexe%201%20%E2%80%93%20Programme%20de%20fran%C3%A7ais%20pour%20le%20cycle%204-480713.pdf) |
| P1 | 2026-c4-maths.pdf | 20 | [Ministère](https://www.education.gouv.fr/sites/default/files/document/Annexe%202%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20pour%20le%20cycle%204-480716.pdf) |
| P1 | 2020-c4.pdf | 138 | [Ministère](https://cache.media.education.gouv.fr/file/31/89/1/ensel714_annexe3_1312891.pdf) |
| P1 | calendrier-2026.pdf | 3 | [Éduscol](https://eduscol.education.gouv.fr/sites/default/files/document/calendriernouveauxprogrammes-129025.pdf) |
| P2 | 2020-c2.pdf | 64 | [Ministère](https://cache.media.education.gouv.fr/file/31/88/5/ensel714_annexe1_1312885.pdf) |
| P2 | 2020-c3.pdf | 98 | [Ministère](https://cache.media.education.gouv.fr/file/31/88/7/ensel714_annexe2_1312887.pdf) |
| P2 | 2023-c3-sciences.pdf | 15 | [Ministère](https://www.education.gouv.fr/sites/default/files/document/Annexe%20%E2%80%93%20Programme%20de%20sciences%20et%20technologie%20du%20cycle%203-365166.pdf) |
| P2 | 2026-c2-histoire-geographie.pdf | 8 | [Ministère](https://www.education.gouv.fr/sites/default/files/document/annexe-3-programme-d-histoire-geographie-cycle-2-516776.pdf) |
| P2 | 2026-c3-histoire-geographie.pdf | 15 | [Ministère](https://www.education.gouv.fr/sites/default/files/document/annexe-4-programme-d-histoire-geographie-cycle-3-524652.pdf) |
| P2 | 2026-c2-sciences.pdf | 12 | [Ministère](https://www.education.gouv.fr/sites/default/files/document/annexe-1-programme-de-sciences-et-technologie-du-cycle-2-519020.pdf) |
| P2 | 2026-c3-sciences.pdf | 18 | [Ministère](https://www.education.gouv.fr/sites/default/files/document/annexe-2-programme-de-sciences-et-technologie-du-cycle-3-519023.pdf) |

## Procédure pour compléter le dossier

1. Télécharger les originaux depuis une connexion autorisée, sans contournement du proxy. Si impossible depuis Codex, télécharger via navigateur sur téléphone ou PC et transmettre à Codex comme pièces jointes, ou ajouter via GitHub après contrôle des droits de réutilisation. Ne pas archiver les ressources tierces sans autorisation.
2. Contrôler que chaque fichier est un vrai PDF, vérifier titre, pagination et provenance. Enregistrer URL, NOR, date de récupération, SHA-256 et nom de fichier. Conserver les originaux sans modification si leur réutilisation le permet ; sinon conserver uniquement l'index et des notes de travail.
3. Compléter les pièces HTML et repères demandés dans [SOURCES_2026_2027.md](../../lot-4/SOURCES_2026_2027.md). Les repères annuels antérieurs ne doivent jamais supplanter un programme récent applicable.
4. Pour chaque association notion-classe du [catalogue](../../lot-4/catalogue-2026-2027.csv), consigner document, page PDF, chapitre, compétence visée, limites et justification du palier. Identifier acquisition, révision, anticipation ou culture générale. Mettre à jour uniquement sur preuve, isoler les exercices douteux.
5. Conserver la relecture enseignante comme contrôle distinct. Rejouer les tests et fournir un rapport avant toute autorisation de fusion.

## Règles permanentes

- Maintenir un dossier par année scolaire ; ne pas écraser les références des années précédentes.
- Aucun document de travail, outil de téléchargement ou PDF officiel dans v2/public ou dans le build PWA.
- Aucune requête automatique vers le ministère depuis l'application, aucune donnée d'enfant dans ce dossier.
- L’application complète le travail scolaire et l’écriture manuscrite, ne les remplace pas.
- La PR 4 reste en brouillon. Ne pas modifier main, déployer, fusionner ni commencer le lot 5.
