---
title: Configuration as code, détection et réponse cloud
chapter: 4
course: securite-cloud
difficulty: advanced
duration: 50
tags: [securite-cloud, infrastructure-as-code, detection, logs, incident, sauvegarde]
objectives:
  - Contrôler les changements d'infrastructure par revue et déploiement reproductible
  - Centraliser les journaux de contrôle et détecter les changements sensibles
  - Construire une réponse à incident cloud qui préserve les preuves
  - Tester les procédures de restauration et de révocation d'accès
---

## Introduction

Une infrastructure définie comme code rend les changements visibles, reproductibles et révisables. Elle peut aussi propager rapidement une erreur si les plans ne sont pas relus, les identités de déploiement trop puissantes ou les états de configuration exposés.

## Configuration as code

Stocke les définitions dans un dépôt avec contrôle d'accès et revue obligatoire. Analyse les changements avant application : exposition publique, permissions, chiffrement, journalisation et régions. Protège les fichiers d'état qui peuvent contenir des valeurs sensibles ; utilise un stockage distant avec accès restreint, chiffrement et historique approprié.

Sépare les rôles de planification et d'application quand le risque le justifie. Les pipelines n'utilisent que les identités nécessaires et ne peuvent pas approuver leurs propres changements sensibles. Évite de traiter une analyse statique comme une preuve de sécurité complète : confronte le plan à la configuration réellement déployée.

## Journaux et détection

Centralise les événements d'administration et de contrôle, notamment création ou modification de rôles, changements de politiques, exposition d'une ressource, désactivation de journaux et modification des règles réseau. Enregistre l'identité, l'heure, la ressource et le résultat. Protège le compte ou projet de journalisation contre les mêmes identités qui administrent les charges de travail.

Relie les changements à une demande approuvée. Un changement inattendu est à investiguer ; il peut résulter d'une automatisation défaillante, d'une erreur ou d'une compromission.

## Réponse et reprise

Lors d'un incident, préserve les journaux, identifie les identités actives, les ressources affectées et les expositions. Contenir peut impliquer de désactiver une identité, révoquer des jetons, restreindre le réseau ou isoler une ressource. Évalue les effets sur la continuité et conserve une trace de chaque décision.

Après confinement, rétablis depuis une configuration vérifiée, renouvelle les secrets concernés et valide les sauvegardes par un exercice. Détermine le périmètre et les obligations de notification avec les responsables compétents ; ne conclus pas qu'une ressource est saine au seul motif qu'elle a été redémarrée.

## À retenir

- Infrastructure as Code améliore la revue, mais un pipeline trop puissant peut propager une erreur.
- Les journaux d'administration doivent être centralisés et protégés.
- Les changements observés doivent être rapprochés d'une demande approuvée.
- Prépare containment, rotation, restauration et préservation de preuves.

## Questions de révision

1. Pourquoi protéger l'état d'un outil Infrastructure as Code ?
2. Quels événements d'administration sont prioritaires à journaliser ?
3. Pourquoi un redémarrage ne prouve-t-il pas qu'une ressource est saine ?
