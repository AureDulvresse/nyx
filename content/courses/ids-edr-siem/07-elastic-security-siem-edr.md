---
title: "Elastic Security : SIEM, ES|QL, règles et EDR"
chapter: 7
course: ids-edr-siem
difficulty: advanced
duration: 65
tags: [elastic-security, elastic-siem, esql, elastic-defend, ecs, elastic-agent, cases]
ceh_modules: ["Module 1 - Introduction to Ethical Hacking"]
objectives:
  - Décrire Elastic Security comme SIEM basé sur Elasticsearch et Kibana
  - Ingérer des données avec Elastic Agent, Fleet et les intégrations ECS
  - Chercher des événements avec ES|QL
  - Comparer règles Elastic, Elastic Defend et règles externes
  - Utiliser Timeline, les investigations et les Cases
  - Construire une détection portable Sigma à partir d'un moteur Elastic
---

## Introduction

Elastic Security réunit le SIEM, la protection endpoint Elastic Defend et des fonctions de chasse dans un environnement fondé sur Elasticsearch et Kibana. Il collecte des données de l'environnement via des intégrations Elastic Agent et des alertes externes, puis les rend disponibles pour la recherche, les règles, les tableaux de bord et les investigations.

<CehCallout>
Elastic Security SIEM ne se limite pas à Elasticsearch. Le moteur associe les données ingérées à des règles de détection, des alertes, des entités, des timelines, des investigations et des réponses. Elastic Defend apporte des télémétries endpoint et des réponses telles que l'isolation.
</CehCallout>

## Architecture Elastic

```mermaid
flowchart LR
    A[Suricata / firewall / cloud] --> I[Elastic Agent / Beats / intégrations]
    E[Endpoints] --> D[Elastic Defend]
    D --> I
    I --> ES[Elasticsearch]
    ES --> K[Kibana / Elastic Security]
    K --> R[Règles de détection]
    K --> H[Hunting / Discover / Timeline]
    R --> AL[Alertes]
    AL --> C[Cases / réponse]
```

Les intégrations sont distribuées par Elastic, généralement avec des pipelines d'ingestion et des tableaux de bord ECS. ECS (Elastic Common Schema) fournit des noms cohérents pour des champs tels que `user.name`, `host.name`, `source.ip`, `destination.ip` et `process.name`.

Elastic Agent est un agent unifié : une stratégie Fleet peut contenir les intégrations nécessaires au serveur, au poste ou au service cloud. Elastic Defend peut être ajouté pour détecter les comportements malveillants, surveiller les processus et les fichiers, ou isoler un endpoint depuis Elastic Security selon les privilèges accordés.

## Ingestion et collecte

La première étape consiste à choisir les intégrations utiles plutôt que d'activer toutes les sources. Pour un SOC débutant, priorise :

- Elastic Defend sur les endpoints critiques ;
- Windows integration et Sysmon pour les processus et authentifications ;
- Suricata pour les flux réseau ;
- DNS, proxy, firewall et VPN ;
- Microsoft 365, Entra ID ou AWS selon le périmètre ;
- journaux Linux et auditd pour les serveurs.

<AuditCallout>
Une intégration ECS doit être vérifiée dans Discover : champs présents, horodatage, nom d'hôte, événement brut, catégorie d'événement et type de résultat. Une recherche portant sur un champ mal normalisé est silencieuse tant qu'elle ne passe pas par des tests réels.
</AuditCallout>

## ES|QL

ES|QL (Elasticsearch Query Language) utilise des pipelines séparés par `|`. Exemple pour rechercher des processus Windows issus d'une ligne de commande inhabituelle :

```esql
FROM logs-endpoint.events.process-*
| WHERE @timestamp >= NOW() - 1 hour
| WHERE process.name IS NOT NULL
| KEEP @timestamp, host.name, user.name, process.name, process.command_line, process.parent.name
| SORT @timestamp DESC
| LIMIT 100
```

On peut agréger les commandes et les hôtes :

```esql
FROM logs-endpoint.events.process-*
| WHERE event.action == "process_started"
| STATS executions = COUNT(*) BY process.name, host.name
| SORT executions DESC
| LIMIT 50
```

La syntaxe exacte varie selon la version Elasticsearch et l'index de données. Vérifie les champs ECS disponibles et utilise les filtres temporels pour limiter le coût.

## Règles de détection Elastic

Elastic Security propose plusieurs types de règles : correspondance de champ, requête EQL, ES|QL, Machine Learning, corrélation EQL/Sequence et seuil. Les règles préconfigurées couvrent plusieurs tactiques MITRE ATT&CK, mais leur activation doit tenir compte du volume et du contexte local.

Une règle ES|QL de démonstration peut rechercher cinq processus PowerShell sur une heure :

```esql
FROM logs-endpoint.events.process-*
| WHERE @timestamp >= NOW() - 1 hour
| WHERE process.name == "powershell.exe"
| STATS executions = COUNT(*) BY host.name, user.name
| WHERE executions >= 5
```

Cette logique reste bruitée : une sauvegarde, une administration légitime ou une maintenance peuvent lancer PowerShell. Ajoute une ligne de base, une liste d'administrateurs approuvés, une connexion réseau, une signature ou une charge utile dans l'analyse.

<Steps steps={[
  { title: "Choisir les données", description: "Commence par les événements Elastic Defend, les journaux Windows ou les alertes Suricata." },
  { title: "Tester la requête", description: "Valide les champs ECS dans Discover ou Dev Tools sur une période limitée." },
  { title: "Créer une règle", description: "Configure la fréquence, les indices, les entités, les actions et les exceptions." },
  { title: "Mesurer le bruit", description: "Compare les alertes aux activités approuvées sur plusieurs jours." },
  { title: "Créer une exception", description: "N'exclus que l'actif, l'utilisateur ou le service précisément justifié." },
  { title: "Documenter la règle", description: "Stocke la règle comme code, conserve sa description ATT&CK et son propriétaire." }
]} />

## Elastic Defend : endpoint et réponse

Elastic Defend détecte les menaces endpoint telles que malware, ransomware, attaques mémoire et comportements malveillants selon la politique déployée. Il génère des alertes exploitables dans Elastic Security et peut agir via des réponses approuvées.

Les actions possibles comprennent la collecte d'information, l'isolation d'hôte ou d'autres réponses selon les privilèges, versions et politiques. L'isolation doit être temporaire, documentée et accompagnée d'un plan de retrait. Une isolation peut gêner une réponse forensique, un EDR distant ou une application métier.

| Source | Donnée utile | Limite |
| --- | --- | --- |
| Elastic Defend | Processus, fichiers, mémoire, réseau, alertes | Dépend du déploiement et de la politique |
| Suricata | Flux réseau et champs applicatifs | Peut manquer le TLS et les segments sans TAP |
| Windows/Sysmon | Authentification, processus, DNS | Nécessite une bonne politique d'audit |
| Cloud integration | Audit identité et API | Données et délais propres au fournisseur |

## Investigation

Elastic Security fournit Timeline pour assembler des événements, visualiser une chronologie, ajouter des filtres et créer une preuve. Les Cases permettent de conserver un fil de discussion, des alertes, des observations, des tâches et des actions entre analystes.

Une investigation guidée doit conserver :

- les événements bruts et leur horodatage ;
- les entités hôte, utilisateur, processus et adresse ;
- les règles ayant généré les alertes ;
- les exclusions appliquées ;
- les actions défensives ;
- le verdict et les inconnues.

## Sigma avec Elastic

Sigma décrit une détection indépendante du moteur. Pour Elastic, une règle Sigma peut être convertie en requête EQL ou Lucene/Elastic selon les champs et le backend disponible. Le format et les tableaux de bord ne se substituent pas à un test dans Elasticsearch.

```yaml
title: Service Windows nouvellement créé
id: 57bf1f12-8a31-4d5f-b824-4d5a12ee0c03
status: experimental
logsource:
  product: windows
  service: system
detection:
  selection:
    EventID: 7045
  condition: selection
falsepositives:
  - Déploiement logiciel approuvé
level: medium
tags:
  - attack.persistence
  - attack.t1543.003
```

La règle porte sur l'événement 7045. Dans Elastic ECS, vérifie que l'intégration remplit les champs Windows normalisés attendus, que l'horodatage est correct et que le backend produit une requête compatible avec les indices et rétentions.

## UEBA et corrélation

Les machines learning Elastic peuvent repérer des écarts sans connaître une règle explicite. Ces résultats servent de contexte et nécessitent une ligne de base et une mesure du bruit. Une corrélation reste préférable pour une séquence connue : échecs suivis d'un succès, modification FIM suivie d'une exécution, ou téléchargement suivi d'une connexion depuis un nouveau processus.
