# L’Atelier du Cartable — Consignes permanentes

## Conservation permanente des référentiels pédagogiques

- Conserver durablement dans GitHub, sur la branche de travail, les matrices, référentiels, banques, tables de rattachement, rapports et fichiers sources indispensables à la reprise des missions. Ne pas laisser leur seule copie dans une conversation, une pièce jointe temporaire ou un espace de travail local.
- Préserver les originaux et leurs identifiants. Relier les enrichissements aux lignes sources sans écraser les données historiques. Documenter la version de référence, les contrôles et les réserves dans le dossier concerné.
- Réutiliser les pièces déjà versionnées. Pour les exports reproductibles, indiquer la source et la méthode de régénération afin d’éviter les doublons inutiles.

## Optimisation des quotas

Décision du chef de projet du 26 décembre 2026, applicable immédiatement à l’ensemble du dépôt.

**Économiser les ressources, jamais la qualité.** Préserver la sécurité, la fiabilité, les fonctionnalités validées et toutes les exigences pédagogiques.

### Organisation du travail

- Lire en priorité les fichiers concernés. Éviter les analyses intégrales répétées du dépôt.
- Réutiliser les scripts, outils et tests existants.
- Regrouper les opérations compatibles et éviter les recherches et vérifications redondantes.
- Privilégier les contrôles automatisés via GitHub Actions.
- Maintenir pour chaque mission un état de reprise synthétique indiquant le dernier jalon, les fichiers concernés, les vérifications effectuées et les travaux restants.

### Niveaux de contrôle

| Niveau | Périmètre | Contrôles |
|---|---|---|
| 1 — Économique | Modifications mineures ou graphiques | Tests ciblés, vérification des impacts et rapport synthétique. |
| 2 — Standard (par défaut) | Développement de fonctionnalités | Tests ciblés pendant les travaux, suite complète de non-régression à la livraison et audit ciblé des modifications. |
| 3 — Renforcé | Sécurité, stockage, sauvegarde, notation, isolation des profils, conformité pédagogique et publication | Tests approfondis, contre-audit indépendant et rapport détaillé si nécessaire. |

En cas de doute ou de risque identifié, passer au niveau supérieur.

### Rapports de livraison

Limiter le rapport aux fonctionnalités livrées, au commit et à la PR, aux résultats des tests et de la CI, aux anomalies et corrections, aux réserves et arbitrages nécessaires, au budget engagé et à l’état de reprise.

Produire uniquement les captures utiles des interfaces modifiées.

### Interdictions

- Ne supprimer aucun test existant pour économiser des quotas.
- Ne masquer aucune anomalie.
- Ne contourner aucun contrôle de sécurité.
- Ne modifier aucun cahier des charges validé.
- Ne réduire aucune exigence pédagogique.
- Ne fusionner ni déployer sans autorisation.

### Arbitrage du bureau d’études sur la CI

- Conserver les workflows GitHub Actions et les protections existantes. Ne jamais contourner un contrôle obligatoire.
- Éviter les publications intermédiaires inutiles. Privilégier les tests ciblés pendant le développement.
- Exécuter une régression complète à chaque livraison fonctionnelle. Exploiter les résultats de la CI sans répéter inutilement les mêmes contrôles.
- Réserver les contre-audits approfondis aux modifications sensibles ou aux anomalies significatives.
- Privilégier des rapports de livraison synthétiques.
