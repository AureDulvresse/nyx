---
title: Modèle de menace et fondations de sécurité cloud
chapter: 1
course: securite-cloud
difficulty: intermediate
duration: 45
tags: [securite-cloud, responsabilite-partagee, gouvernance, posture, menace]
objectives:
  - Définir les actifs, frontières de confiance et responsabilités d'un environnement cloud
  - Mettre en place une séparation de comptes et d'environnements
  - Établir des garde-fous de configuration et un inventaire de ressources
  - Prioriser les risques selon exposition, impact et détectabilité
---

## Introduction

Le cloud rend les ressources rapides à créer, mais aussi faciles à exposer ou à oublier. Une posture de sécurité commence par savoir quels comptes, projets, abonnements, ressources et identités existent, qui en est responsable et quels chemins les rendent accessibles.

## Modèle de menace

Inventorie les données, services, identités et dépendances. Pour chaque actif, note son propriétaire, sa classification, les utilisateurs attendus, l'accès public éventuel et l'impact d'une panne ou d'une exposition. Les menaces courantes comprennent une politique trop permissive, un secret divulgué, un compte privilégié compromis, un journal désactivé et une ressource orpheline.

Le modèle de responsabilité partagée reste applicable : le fournisseur protège certaines couches de la plateforme ; le client configure tenant, identités, données et services consommés. La frontière varie par service : documente-la plutôt que de la supposer.

## Gouvernance et garde-fous

Sépare production, test et développement dans des comptes ou projets distincts lorsque la plateforme le permet. Centralise les règles de base : exigences d'authentification, régions autorisées si nécessaire, journalisation, chiffrement et interdiction des expositions publiques non approuvées. Les exceptions ont un propriétaire, une justification, une durée et une validation.

Un inventaire automatisé et des outils de posture cloud peuvent signaler les ressources publiques, les permissions excessives ou les paramètres manquants. Leur résultat est un indicateur à vérifier, pas une preuve suffisante : confirme le contexte métier et la chaîne d'accès réelle.

## Prioriser

Une ressource accessible publiquement contenant des données sensibles exige une action rapide. Un écart limité à un environnement de test sans donnée ni accès externe peut être priorisé différemment. Évalue exposition, sensibilité, privilèges disponibles, portée potentielle et moyens de détection.

## À retenir

- La sécurité cloud commence par un inventaire attribué et un modèle de responsabilité explicite.
- La séparation des environnements réduit les effets d'une erreur et facilite la gouvernance.
- Les garde-fous et exceptions doivent être audités et associés à un propriétaire.
- Les alertes de posture nécessitent une validation contextuelle.

## Questions de révision

1. Pourquoi faut-il documenter la responsabilité pour chaque service utilisé ?
2. Quels attributs rendent une exception de sécurité gouvernable ?
3. Comment prioriser une exposition publique de données sensibles ?
