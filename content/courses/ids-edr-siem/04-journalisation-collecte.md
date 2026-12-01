---
title: Journalisation et collecte d'événements
chapter: 4
course: ids-edr-siem
difficulty: intermediate
duration: 55
tags: [logs, syslog, windows-event-log, ecs, cim, ocsf, utc]
ceh_modules: ["Module 1 - Introduction to Ethical Hacking"]
objectives:
  - Prioriser les sources de journalisation
  - Comprendre agents, syslog, API et Windows Event Forwarding
  - Normaliser les champs vers ECS, CIM ou OCSF
---

## Introduction

Un SIEM repose sur une chaîne de confiance : collecte, transport, parsing, horodatage, stockage et recherche. Un champ mal nommé devient invisible. Une source silencieuse devient un angle mort.

## Sources prioritaires

| Source | Événements utiles | Détection |
| --- | --- | --- |
| Contrôleur de domaine | 4624, 4625, 4768, 4769, 4720 | Authentification, Kerberoasting, comptes |
| Serveurs Windows | 4688, 4698, 7045, 1102 | Processus, tâches, services, effacement |
| Sysmon | ProcessCreate, NetworkConnect, DNS, LSASS | EDR léger, relations réseau |
| Linux | auth.log, auditd, journal systemd | sudo, SSH, persistance |
| DNS/proxy | Requêtes, URL, catégories | Beaconing, téléchargement |
| Pare-feu | Autorisation/refus, NAT | Mouvement latéral |
| Cloud | Audit API, identité, stockage | Compte compromis, modification |

## Transport

- **Agent** : collecte locale avec mise en file locale, compression, chiffrement et rotation.
- **Syslog** : standard répandu ; privilégie TCP/TLS plutôt qu'UDP seul. Surveille les séparateurs, les tailles de message et le parsing.
- **API cloud** : utilise les droits les plus faibles possibles et surveille les quotas.
- **Windows Event Forwarding** : centralise des logs Windows sans agent tiers.

<TipCallout>
La source primaire doit être synchronisée sur UTC ou avoir un offset conservé. Le champ d'événement, le champ d'ingestion et l'affichage doivent être distingués, sinon les séquences temporelles peuvent être fausses.
</TipCallout>

## Normalisation

Chaque produit emploie ses propres noms :

```text
SourceIP, src_ip, source.address, SourceAddress
```

ECS (Elastic Common Schema), CIM (Splunk) et OCSF proposent des champs normalisés. L'objectif n'est pas d'imposer un standard unique partout, mais de rendre une règle portable et vérifiée. Le champ normalisé doit conserver l'adresse brute, le produit source, le type d'événement et les champs non mappés.

## Qualité de collecte

Mesure au minimum :

- heartbeat de chaque source ;
- volume attendu par heure ;
- taux d'erreur de parsing ;
- latence collecte-ingestion ;
- retenue disponible ;
- horloge dérivée ;
- couverture des actifs critiques.

Une règle peut être active tout en étant muette, si les champs nécessaires sont absents. Une alerte sur silence de source est donc un contrôle essentiel.
