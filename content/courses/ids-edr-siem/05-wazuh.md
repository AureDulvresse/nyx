---
title: "Wazuh : HIDS, FIM et SIEM open source"
chapter: 5
course: ids-edr-siem
difficulty: intermediate
duration: 65
tags: [wazuh, hids, fim, sca, rootcheck, elastic]
ceh_modules: ["Module 1 - Introduction to Ethical Hacking"]
objectives:
  - Décrire l'architecture Wazuh et son agent
  - Comprendre FIM, SCA, rootcheck, vulnérabilité et intégration SIEM
  - Choisir les événements à intégrer dans une analyse SOC
---

## Introduction

Wazuh est une plateforme open source de sécurité des endpoints et de gestion des journaux. Elle combine agent HIDS, intégration Elastic/OpenSearch, détection de fichiers modifiés, analyse de configuration, analyse des vulnérabilités et règles de corrélation.

## Architecture

```mermaid
flowchart LR
    A[Agents Wazuh] -->|TCP 1514/1515| M[Manager Wazuh]
    M --> I[Indexation OpenSearch]
    I --> D[Tableaux de bord]
    M --> R[Règles et décodage]
    R --> AL[Alerte]
    AL --> SOAR[Ticket ou automatisation]
```

L'agent collecte les journaux locaux, exécute les modules configurés et communiquera avec le manager. Le manager décode les événements, applique les règles et envoie les résultats à l'index. OpenSearch stocke et recherche les événements ; les tableaux de bord présentent les alertes.

## FIM

Le **File Integrity Monitoring** surveille les métadonnées et les hachages de fichiers ou répertoires importants. Une modification attendue provoque une alerte si elle n'est pas enregistrée dans la base de référence. L'outil surveille surtout :

- fichiers système ;
- répertoires applicatifs ;
- clés de configuration ;
- binaires critiques ;
- fichiers de persistance.

Le FIM ne signifie pas qu'un changement est malveillant. Il fournit une piste vérifiable : chemin, horodatage, hachage, changement de taille ou de date. Pour éviter les fichiers transitoires, configure les exclusions avec prudence.

## Modules

Wazuh ajoute plusieurs contrôles :

- **SCA** : configuration conforme à un profil, par exemple la dureté d'un serveur Linux.
- **Rootcheck** : recherche des indicateurs système associés à des rootkits ou à des modifications atypiques.
- **Détection de vulnérabilités** : corrélation des paquets et inventaires avec des bases de sécurité.
- **Intégration cloud** : AWS, Azure ou Microsoft 365 selon les modules disponibles.
- **Décodage** : extraction des champs depuis les journaux pour rendre les règles pertinentes.

<CehCallout>
Un agent Wazuh doit être considéré comme une source critique : l'arrêt, la désinscription ou l'absence de heartbeat doit générer une alerte indépendante des règles de contenu.
</CehCallout>

## Exemple de logique

Pour détecter une modification suivie d'une exécution, on peut relier :

1. modification FIM d'un fichier dans `/usr/local/bin` ;
2. événement de processus Linux indiquant son exécution ;
3. connexion réseau sortante après l'exécution ;
4. historique de hash inconnu ou absent de l'inventaire.

Cette logique combine plusieurs sources. Pris isolément, un changement administrateur peut être bénin ; pris après une modification externe inhabituelle puis une connexion, il devient suspect.
