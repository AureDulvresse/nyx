---
title: Identités, rôles et privilèges cloud
chapter: 2
course: securite-cloud
difficulty: intermediate
duration: 45
tags: [securite-cloud, iam, identites, roles, moindre-privilege, federation]
objectives:
  - Distinguer identités humaines, identités de charge de travail et comptes d'urgence
  - Appliquer moindre privilège et séparation des tâches
  - Préférer des sessions temporaires à des clés d'accès durables
  - Contrôler et réviser les chemins d'escalade privilégiés
---

## Introduction

Les permissions IAM (Identity and Access Management) définissent qui peut effectuer quelle action sur quelle ressource et dans quelles conditions. Une politique trop large peut transformer une erreur de configuration en prise de contrôle d'un compte ou d'un projet.

## Identités humaines et fédération

Les utilisateurs se connectent avec une identité nominative, protégée par MFA et fédérée à l'annuaire de l'organisation si possible. Attribue des rôles par fonction plutôt que des privilèges permanents d'administrateur. Les accès temporaires et l'élévation approuvée réduisent la durée pendant laquelle un compte puissant est exploitable.

Les comptes d'urgence sont rares, surveillés, stockés selon une procédure distincte et testés. Ils ne doivent pas devenir des comptes quotidiens partagés.

## Identités de service

Une application, un pipeline ou une machine utilise une identité de charge de travail propre à sa fonction. Préfère des jetons à courte durée, une fédération ou un mécanisme natif de plateforme plutôt qu'une clé statique copiée dans une variable ou un dépôt. Sépare les identités entre environnements et limite chaque rôle aux actions et ressources requises.

Une identité d'exécution de code ne devrait pas hériter automatiquement des permissions de déploiement. Sépare lecture, modification, création d'identités et attribution de rôles : ces dernières capacités peuvent permettre une élévation de privilèges.

## Revue et audit

Examine périodiquement les comptes inactifs, clés anciennes, rôles globaux, relations de confiance et politiques contenant des jokers. Pour chaque accès, demande qui l'utilise, quelle tâche il sert, quand il expire et comment il est journalisé. Vérifie que le retrait d'une personne ou d'un service révoque aussi ses sessions et clés.

## À retenir

- MFA, fédération et comptes nominatifs renforcent les identités humaines.
- Les identités applicatives sont dédiées, minimales et de préférence temporaires.
- La capacité à créer ou attribuer des rôles est elle-même privilégiée.
- Les accès doivent avoir un propriétaire, une durée et une revue régulière.

## Questions de révision

1. Pourquoi séparer l'identité d'un pipeline de celle d'un administrateur ?
2. Qu'est-ce qui rend un jeton temporaire préférable à une clé permanente ?
3. Pourquoi la permission d'attribuer des rôles est-elle particulièrement sensible ?
