---
title: "Microsoft Sentinel : collecte cloud et analytique KQL"
chapter: 6
course: ids-edr-siem
difficulty: intermediate
duration: 65
tags: [microsoft-sentinel, kql, entra-id, defender-xdr, analytic-rules]
ceh_modules: ["Module 1 - Introduction to Ethical Hacking"]
objectives:
  - Décrire le modèle SaaS de Microsoft Sentinel
  - Choisir les connecteurs de données utiles
  - Écrire une règle d'analytique simple en KQL
---

## Introduction

Microsoft Sentinel est un SIEM et SOAR cloud dans l'écosystème Microsoft. Il collecte des données depuis Azure, Microsoft 365, Entra ID, Defender XDR, AWS et des sources tiers. Les requêtes sont écrites en KQL (Kusto Query Language).

## Architecture logique

```mermaid
flowchart LR
    C1[Entra ID] --> S[Sentinel]
    C2[Microsoft 365] --> S
    C3[Defender XDR] --> S
    C4[AWS/Agent/Syslog] --> S
    S --> W[Log Analytics]
    W --> A[Règles analytiques]
    W --> H[Hunting]
    A --> I[Incident]
    I --> P[Automation / SOAR]
```

Les données sont stockées dans des tables Log Analytics. `SecurityEvent` contient souvent les événements Windows issus d'un agent ou d'un autre connecteur ; `SigninLogs` contient les connexions Entra ID ; `Syslog` les journaux Linux ; `DeviceProcessEvents` et `DeviceNetworkEvents` proviennent de Defender XDR.

## Règle de brute force réussie

```kql
SecurityEvent
| where TimeGenerated > ago(1h)
| where EventID in (4625, 4624)
| summarize
    Echecs=countif(EventID == 4625),
    Succes=countif(EventID == 4624),
    DernierEchec=maxif(TimeGenerated, EventID == 4625),
    PremierSucces=minif(TimeGenerated, EventID == 4624)
  by TargetAccount, IpAddress, bin(TimeGenerated, 5m)
| where Echecs >= 5 and Succes >= 1
| where PremierSucces > DernierEchec
```

Cette requête agrège les échecs et succès par compte, adresse et intervalle de cinq minutes. Elle illustre seulement la logique. Pour une analytique exploitable, normalise les champs, exclut les sources légitimes explicitement approuvées, ajoute une entité compte/adresse IP et relie les résultats aux événements bruts.

## Sentinel et Microsoft Defender XDR

Sentinel peut utiliser des données provenant de Defender XDR sans se limiter à Defender. Defender XDR est aussi une suite EDR/NDR/cloud, utile pour l'investigation avancée des endpoints. Une alerte Sentinel peut agréger plusieurs événements en un incident et déclencher une automatisation.

<AuditCallout>
Le coût Sentinel dépend notamment du volume ingéré, de la rétention, des analyses et de certaines fonctionnalités. Tout connecteur doit être évalué selon sa valeur de détection et le coût de stockage. Conserver tous les champs pendant deux ans sans règle d'usage peut faire augmenter le coût sans améliorer le SOC.
</AuditCallout>

## Comparaison Wazuh/Sentinel

| Critère | Wazuh | Microsoft Sentinel |
| --- | --- | --- |
| Modèle | Open source, infrastructure à gérer | SaaS, consommation cloud |
| Point fort | HIDS, FIM, Linux/Windows | Microsoft 365, Entra ID, Azure |
| Langage | Décodage/règles, requêtes OpenSearch | KQL |
| Exploitation | Manager, indexer, dashboard | Automatisation Sentinel |
| Coût | Serveurs, stockage, exploitation | Ingestion, rétention, analytiques |

Les deux peuvent coexister : Wazuh protège les endpoints et logs locaux ; Sentinel corrèle les identités et services cloud.
