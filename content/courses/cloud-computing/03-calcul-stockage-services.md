---
title: Calcul, stockage et services managés
chapter: 3
course: cloud-computing
difficulty: beginner
duration: 45
tags: [cloud, calcul, machines-virtuelles, conteneurs, serverless, stockage]
objectives:
  - Comparer machines virtuelles, conteneurs, fonctions et plateformes managées
  - Distinguer stockage objet, bloc et fichier
  - Choisir une solution selon l'accès, la durabilité et la latence attendus
  - Évaluer les dépendances et les coûts liés aux services managés
---

## Introduction

Les fournisseurs cloud proposent de nombreuses familles de calcul et de stockage. Le bon choix découle des caractéristiques de l'application : durée de vie, charge variable, état local, latence, accès partagé, contraintes de migration et responsabilités d'exploitation.

## Options de calcul

Une **machine virtuelle** fournit un système d'exploitation que le client configure ; elle apporte un contrôle fin, mais exige mises à jour et durcissement. Un **conteneur** empaquette une application et ses dépendances ; il partage le noyau de l'hôte et nécessite une plateforme d'orchestration ou un service de conteneurs. Une **fonction serverless** exécute du code en réponse à un événement et ajuste souvent sa capacité automatiquement ; l'environnement, la durée maximale et le modèle d'exécution sont davantage contraints. Une plateforme applicative managée simplifie déploiement et exploitation au prix d'un modèle de service plus spécifique.

Le serverless ne signifie ni absence de serveurs, ni absence de configuration, ni coût nul. Les déclencheurs, permissions, quotas, délais et données restent à concevoir.

## Familles de stockage

| Type | Usage courant | À examiner |
| --- | --- | --- |
| Objet | Fichiers, médias, journaux, sauvegardes | Accès, versionnement, politiques de cycle de vie |
| Bloc | Disque d'une machine ou base à forte exigence d'accès | Latence, capacité, sauvegarde cohérente |
| Fichier | Partage monté par plusieurs systèmes | Verrous, permissions, disponibilité et protocoles |

La durabilité annoncée par le fournisseur ne remplace pas une stratégie de sauvegarde : une suppression ou une corruption logique peut être répliquée. Définis la rétention, les versions, les copies indépendantes et les tests de restauration.

## Choisir un service managé

Un service managé peut prendre en charge les mises à jour du moteur ou la réplication, mais modifie le niveau de contrôle et le mode de diagnostic. Compare la disponibilité contractuelle, les limites, la réversibilité, les coûts de transfert et la possibilité d'exporter les données.

## À retenir

- Les modèles de calcul diffèrent par le niveau de contrôle et la charge d'exploitation.
- Le stockage objet, bloc et fichier répond à des usages distincts.
- Redondance et durabilité ne remplacent pas une sauvegarde restaurable.
- Les services managés réduisent l'exploitation mais créent des dépendances de plateforme.

## Questions de révision

1. Quelle charge opérationnelle reste avec une machine virtuelle ?
2. Quel stockage convient le plus souvent à des archives d'objets ?
3. Pourquoi une réplication ne remplace-t-elle pas une sauvegarde indépendante ?
