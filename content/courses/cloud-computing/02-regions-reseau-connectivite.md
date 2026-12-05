---
title: Régions, réseau et connectivité cloud
chapter: 2
course: cloud-computing
difficulty: beginner
duration: 45
tags: [cloud, regions, zones, reseau-virtuel, sous-reseaux, connectivite]
objectives:
  - Distinguer régions, zones de disponibilité et points de présence
  - Expliquer le rôle d'un réseau virtuel et de ses sous-réseaux
  - Décrire les chemins d'accès publics et privés aux services cloud
  - Relier la topologie réseau aux besoins de latence et de résilience
---

## Introduction

Une application cloud s'exécute dans des emplacements physiques. Le choix de l'emplacement affecte la latence, la disponibilité, les obligations de résidence et les tarifs. La topologie virtuelle détermine ensuite quelles ressources peuvent communiquer et par quels chemins.

## Régions et zones

Une **région** regroupe des installations dans une aire géographique. Une **zone de disponibilité** est un domaine d'infrastructure isolé à l'intérieur d'une région, conçu pour limiter l'impact de certaines pannes locales. Un **point de présence** rapproche certains services de l'utilisateur, par exemple via un réseau de distribution de contenu ; ce n'est pas nécessairement un site où l'application complète s'exécute.

Utiliser plusieurs zones peut améliorer la tolérance aux pannes, mais seulement si l'application, les données, le DNS et les dépendances sont conçus pour basculer. La réplication peut aussi entraîner des coûts et des exigences de cohérence supplémentaires.

## Réseau virtuel

Un réseau virtuel (VPC chez AWS, VNet chez Azure, VPC network chez Google Cloud) définit un espace réseau logique. Les sous-réseaux organisent les ressources ; les tables de routage, règles de pare-feu, passerelles et services DNS déterminent les chemins possibles.

Une adresse publique ou une règle d'entrée n'est pas requise pour chaque ressource. Un frontal accessible au public peut communiquer avec des services internes qui n'ont pas d'adresse publique. Pour chaque flux, identifie sa source, sa destination, son port, son sens et son propriétaire.

```mermaid
flowchart LR
    U["Utilisateurs"] --> I["Entrée contrôlée"]
    I --> W["Sous-réseau frontal"]
    W --> A["Service applicatif privé"]
    A --> D["Données privées"]
```

Les services managés peuvent être accessibles par une adresse privée ou un point de terminaison privé, selon la plateforme et le produit. Cela réduit l'exposition publique, mais ne remplace ni l'identité ni les règles de contrôle d'accès.

## Connectivité hybride

Un VPN site à site chiffre un tunnel entre réseaux ; une liaison dédiée peut fournir un chemin privé avec des caractéristiques de performance contractuelles. Dans les deux cas, il faut concevoir le routage, la résolution DNS, les plages non chevauchantes, la redondance et le filtrage.

## À retenir

- Une région répond à des besoins géographiques ; les zones réduisent certains domaines de panne.
- Plusieurs zones n'apportent de résilience que si les dépendances et la reprise suivent.
- Réseaux virtuels, routes et règles de filtrage doivent traduire des flux justifiés.
- Un accès privé n'est pas synonyme d'accès autorisé.

## Questions de révision

1. En quoi une zone de disponibilité diffère-t-elle d'une région ?
2. Pourquoi une base de données n'a-t-elle généralement pas besoin d'une adresse publique ?
3. Quels éléments faut-il vérifier dans une connexion hybride ?
