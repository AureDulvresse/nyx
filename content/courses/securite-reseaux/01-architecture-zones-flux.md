---
title: Architecture, zones et flux de confiance
chapter: 1
course: securite-reseaux
difficulty: intermediate
duration: 45
tags: [securite-reseaux, architecture, segmentation, flux, dmz]
objectives:
  - Identifier actifs, zones et frontières de confiance d'un réseau
  - Construire une matrice de flux métier justifiée
  - Appliquer le moindre privilège aux communications inter-zones
  - Décrire les limites d'une segmentation par VLAN seule
---

## Introduction

La sécurité réseau commence par une question simple : qui doit communiquer avec quoi, pour quelle raison ? Une architecture plate donne souvent aux postes, serveurs et équipements des chemins de communication trop larges. La segmentation réduit ces chemins et limite les conséquences d'un compte ou d'un poste compromis.

Une zone de sécurité regroupe des systèmes ayant des besoins et un niveau de confiance similaires. Elle peut correspondre à un VLAN, un sous-réseau ou une frontière logique appliquée par pare-feu. Un VLAN sépare les domaines de diffusion, mais ne remplace pas un contrôle de flux entre les zones.

## Partir des actifs et des usages

Inventorie les actifs : postes utilisateurs, serveurs applicatifs, bases de données, administration, sauvegardes, invités, équipements réseau et services exposés. Pour chacun, note son propriétaire, son niveau de sensibilité, ses dépendances et la conséquence d'une indisponibilité.

Définis ensuite des zones compréhensibles : utilisateurs, serveurs applicatifs, données, administration, services exposés (DMZ), sauvegarde et invités. Évite une zone par application si l'organisation ne peut pas maintenir les règles ; une segmentation non documentée devient une source d'erreurs.

## Matrice de flux

Une règle de pare-feu devrait exprimer source, destination, protocole/port, direction, justification, propriétaire et date de revue. Par exemple, un frontal web peut initier uniquement les connexions nécessaires vers un service applicatif ; les postes utilisateurs n'ont pas besoin d'accéder directement au réseau de sauvegarde.

Politique de départ : refuser les flux non justifiés, autoriser les besoins documentés et journaliser les refus utiles à l'exploitation. Avant d'appliquer un refus par défaut, observe les flux existants dans un environnement contrôlé et associe chaque exception à un responsable.

## Défense en profondeur

Une architecture efficace combine filtrage inter-zones, contrôle d'accès aux équipements, protections d'hôte et surveillance. La segmentation ne suffit pas si des identifiants partagés permettent d'administrer chaque équipement ou si les règles autorisent tout le trafic entre réseaux.

<WarningCallout>
Un réseau « interne » n'est pas automatiquement fiable. Les appareils personnels, systèmes hérités, comptes compromis et erreurs de configuration justifient une vérification explicite des identités et des flux, même derrière le pare-feu périmétrique.
</WarningCallout>

## Lab — Mise en pratique

Sur un schéma fictif comportant utilisateurs, application web, base de données, sauvegarde et administration, dessine les zones. Écris cinq flux nécessaires et trois flux à interdire ; indique pour chaque règle son propriétaire et sa justification.

## À retenir

- Segmente à partir des actifs et des besoins métier.
- Un VLAN limite la diffusion mais n'est pas, à lui seul, une politique de sécurité.
- Chaque flux autorisé doit avoir une raison et un propriétaire.
- Prévois mesure, revue et retour arrière avant de changer une règle.

## Questions de révision

1. Quel problème une segmentation réduit-elle lorsqu'un poste utilisateur est compromis ?
2. Quelles informations rendent une règle de pare-feu révisable ?
3. Pourquoi le réseau interne ne doit-il pas être considéré comme fiable par défaut ?
