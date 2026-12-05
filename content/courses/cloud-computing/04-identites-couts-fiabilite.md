---
title: Identités, coûts et fiabilité dans le cloud
chapter: 4
course: cloud-computing
difficulty: beginner
duration: 45
tags: [cloud, identites, cout, fiabilite, gouvernance, observabilite]
objectives:
  - Comprendre le rôle des identités humaines et des identités de service
  - Distinguer disponibilité, résilience et reprise après sinistre
  - Identifier les principaux facteurs de coût cloud
  - Définir des pratiques de gouvernance et d'observabilité de base
---

## Introduction

Le modèle à la demande accélère la création de ressources, mais rend aussi facile l'oubli d'un environnement, d'une permission ou d'un coût récurrent. Une exploitation durable combine gouvernance des comptes, mesure de l'usage, objectifs de disponibilité et responsabilité clairement attribuée.

## Identités et comptes

Les comptes humains doivent être nominatifs et protégés par une authentification forte. Les applications utilisent des identités de service distinctes, limitées aux ressources et actions nécessaires. Les secrets statiques durables sont à éviter lorsqu'une identité de charge de travail à courte durée de vie est disponible.

Les comptes, abonnements ou projets regroupent et isolent les ressources selon la plateforme. Une hiérarchie claire facilite les politiques communes, la séparation des environnements, la facturation et l'enquête lors d'un incident.

## Disponibilité et continuité

La **disponibilité** décrit la capacité d'un service à fonctionner pendant une période. La **résilience** désigne son aptitude à tolérer ou absorber des pannes. Le **plan de reprise** définit comment restaurer un service après une interruption plus large.

Un objectif de disponibilité doit être accompagné de mesures : redondance, sauvegardes, seuils de détection, procédure de bascule et exercice de reprise. Les objectifs RTO (temps de reprise) et RPO (perte de données acceptable) aident à choisir ces mesures en fonction du besoin.

## Maîtriser les coûts

Les coûts peuvent venir du calcul, du stockage, des requêtes, des adresses, des journaux, du trafic sortant ou des services managés. Les étiquettes (tags), budgets, alertes et rapports par équipe aident à attribuer l'usage et à détecter une dérive. Un budget alerte ; il ne bloque pas nécessairement les dépenses.

## À retenir

- Utilise des identités séparées et minimales pour personnes et services.
- La haute disponibilité ne remplace pas la reprise après sinistre.
- RTO et RPO traduisent des objectifs métier en exigences opérationnelles.
- L'observabilité des coûts exige attribution, alertes et revue régulière.

## Questions de révision

1. Pourquoi une application devrait-elle avoir une identité de service dédiée ?
2. Quelle différence entre RTO et RPO ?
3. Pourquoi un budget cloud ne suffit-il pas toujours à empêcher une dépense excessive ?
