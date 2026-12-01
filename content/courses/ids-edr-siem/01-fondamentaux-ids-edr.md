---
title: Fondamentaux IDS, EDR et détection réseau
chapter: 1
course: ids-edr-siem
difficulty: beginner
duration: 50
tags: [ids, edr, nids, hids, detection, response]
ceh_modules: ["Module 1 - Introduction to Ethical Hacking"]
objectives:
  - Distinguer détection réseau passive, prévention réseau et contrôle EDR sur endpoint
  - Expliquer les modes réseau, basé sur les signatures et sur les anomalies
  - Comprendre les notions de faux positif, faux négatif et taux de détection
---

## Introduction

Un **IDS** (Intrusion Detection System) observe des événements pour produire une alerte. Un **EDR** (Endpoint Detection and Response) collecte et analyse les données des postes et serveurs afin de détecter des comportements, produire des alertes et contenir un hôte. Cette séparation est opérationnelle : un IDS fournit une visibilité réseau, tandis qu'un EDR fournit une visibilité sur les processus, fichiers, identités locales et connexions depuis l'endpoint.

Un NIDS (Network IDS) voit les flux ; un HIDS ou EDR voit les événements sur une machine. Les deux sont complémentaires. Le EDR peut identifier un processus créé à partir d'un binaire téléchargé, même si le trafic est chiffré. Le NIDS peut identifier un scan ou une communication depuis un équipement mal couvert par un agent.

## IDS et EDR

```mermaid
flowchart LR
    A[Trafic] --> B{Mode de collecte}
    B -->|Miroir SPAN/TAP| C[IDS]
    B -->|Endpoint| D[EDR]
    C --> E[Journal et alerte]
    D --> F[Télémétrie et réponse]
    F --> G[Isolation ou remédiation approuvée]
    I[Endpoint] --> J[HIDS/FIM/EDR]
    J --> K[SIEM]
    E --> K
```

<CehCallout>
La détection n'est pas une preuve d'intrusion. Une alerte IDS indique qu'un modèle ou une signature a observé une correspondance. Le verdict nécessite un contexte : identité, actif, heure, chronologie, données légitimes et intention.
</CehCallout>

### NIDS

Le NIDS traite des paquets ou des sessions reconstituées. Les capteurs voient notamment les adresses source/destination, ports, DNS, TLS sans déchiffrement, contenus HTTP en clair ou déchiffrés par un proxy. Ils peuvent être aveugles derrière TLS, sur des chemins sans miroir ou sur des segments isolés.

### HIDS

Le HIDS repose sur des agents ou des données natives : Windows Event Log, Sysmon, auditd, journaux d'applications, intégrité des fichiers. Il observe la machine sans dépendre du seul réseau. Une installation mal configurée peut manquer les lignes de commande, laisser un agent arrêté ou subir des conflits de ressource.

### EDR

Un EDR moderne va plus loin qu'un HIDS passif : il collecte un télémètre détaillé, applique des règles ou modèles comportementaux, corrèle les actions sur plusieurs machines et propose des fonctions de réponse. Elastic Defend, Microsoft Defender for Endpoint ou CrowdStrike sont des exemples de plateformes EDR. Une isolation d'endpoint peut interrompre toute communication réseau de l'hôte ; elle doit donc être autorisée selon l'actif, l'hypothèse et le risque métier.

## Techniques de détection

| Technique | Principe | Forces | Limites |
| --- | --- | --- | --- |
| Signature | Recherche un motif connu | Précision souvent élevée | Contournement ou variante |
| Anomalie statistique | Compare à une ligne de base | Peut détecter du nouveau | Faux positifs liés aux changements |
| Heuristique/comportement | Évalue une séquence ou une action | Donne du contexte | Complexité et réglage |
| Règle corrélée | Relie plusieurs sources | Réduit les vérifications isolées | Dépend de la qualité des champs |

<WarningCallout>
Une ligne de base approuvée pendant une période normale est nécessaire. Un modèle entraîné pendant une maintenance exceptionnelle mémorisera l'anormal comme une référence normale.
</WarningCallout>

## Mesurer une détection

Une alerte peut être vraie ou fausse. On distingue :

- **Vrai positif** : l'événement malveillant est détecté.
- **Faux positif** : un événement bénin déclenche l'alerte.
- **Vrai négatif** : aucun événement malveillant ou aucune alerte inutile.
- **Faux négatif** : l'événement malveillant n'est pas détecté.

La précision utile est `TP / (TP + FP)`. Le rappel est `TP / (TP + FN)`. Réduire tous les faux positifs peut augmenter les faux négatifs. Le seuil doit refléter l'impact, la criticité de l'actif et la capacité de triage.

## Place dans une architecture

Les capteurs alimentent un SIEM. Le SIEM normalise, enrichit, stocke et corrèle. Un IDS détecte une anomalie réseau connue, tandis qu'un SOC examine une alerte comportementale. Un EDR contient un poste ; un pare-feu bloque une adresse ou segment ; un SOAR orchestre les actions approuvées.
