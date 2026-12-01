---
title: Architecture et modes de déploiement
chapter: 3
course: ids-edr-siem
difficulty: intermediate
duration: 50
tags: [architecture, span, tap, edr, haute-disponibilite]
ceh_modules: ["Module 1 - Introduction to Ethical Hacking"]
objectives:
  - Comparer capture passive, TAP, SPAN et déploiement EDR
  - Identifier les défaillances uniques et les points de saturation
  - Construire une couverture réseau et endpoint
---

## Introduction

Une règle parfaite est inutile si le capteur ne reçoit pas les bons flux. Le déploiement détermine la couverture, la latence, la redondance et la capacité de réponse.

## Modes de collecte

```mermaid
flowchart LR
    T[Internet] --> FW[Pare-feu]
    FW --> SW[Switch de coeur]
    SW --> TAP[TAP réseau]
    TAP --> IDS[IDS passif]
    SW --> SRV[Serveurs]
    SW --> USERS[Postes]
    SRV --> EDR1[Agent EDR]
    USERS --> EDR2[Agent EDR]
    IDS --> SIEM[SIEM]
    EDR1 --> SIEM
    EDR2 --> SIEM
```

- **SPAN/mirror** : copie les trames depuis un port ou VLAN vers un collecteur. Simple à déployer, mais certaines sessions peuvent être perdues, tronquées ou saturer le port.
- **TAP** : point matériel qui divise ou copie physiquement le signal. Plus fiable pour les liens critiques, plus coûteux et plus invasif.
- **EDR agent** : collecte les données locales des endpoints et peut détecter et contenir un hôte selon la politique.
- **NAC/NDR/Cloud** : une visibilité des couches réseau peut venir d'un réseau défini logiciellement, d'une appliance virtuelle ou d'un fournisseur cloud.

<AuditCallout>
Une documentation d'architecture doit identifier les points d'observation, les protocoles déchiffrés, les liens sans copie, les horloges utilisées, la redondance et les responsabilités en cas d'indisponibilité.
</AuditCallout>

## Déployer un IDS et un EDR

Un déploiement IDS/EDR suit idéalement ces phases :

1. Identifier les actifs critiques et leurs sources disponibles.
2. Capturer une copie réseau en audit pendant plusieurs jours.
3. Installer l'EDR sur les endpoints représentatifs et vérifier la télémétrie.
4. Comparer les alertes aux usages légitimes.
5. Activer les règles à faible risque en mode observation.
6. Ajouter les actions EDR après une revue d'autorisation.
7. Tester la perte de paquets, la latence, l'isolation et le plan de retour.

<WarningCallout>
Un capteur mal dimensionné peut perdre des paquets. Toute action EDR isolante doit avoir un mécanisme de retour rapide, un propriétaire et des journaux de changement.
</WarningCallout>

## Couverture

Construis une matrice par segment :

| Segment | Source visible | Point d'inspection | Risque |
| --- | --- | --- | --- |
| Poste utilisateur | EDR, DNS, NDR | Switch/VLAN | Déplacement latéral |
| Serveurs | EDR, IDS, syslog | Pare-feu interne | Exploitation et persistance |
| DMZ | Pare-feu, proxy, IDS | Périmètre | Exploitation web |
| Cloud | Flow logs, audit API, EDR cloud | Service cloud/SIEM | Identité, stockage |
| VPN | Logs VPN, EDR | Passerelle | Compte compromis |

Une zone sans capteur peut être visible indirectement par les actifs voisins, mais l'analyse reste limitée. La matrice permet de décrire une couverture réaliste plutôt qu'une promesse « tout surveillé ».
