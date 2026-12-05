---
title: Secrets applicatifs et rotation
chapter: 3
course: cryptographie-appliquee
difficulty: intermediate
duration: 45
tags: [cryptographie-appliquee, secrets, identite-de-service, rotation, developpement]
objectives:
  - Distinguer un secret applicatif d'une clé gérée par un KMS
  - Réduire l'exposition des secrets dans le code, les builds et les journaux
  - Définir l'identité et les privilèges d'un service consommateur
  - Concevoir une rotation compatible avec le fonctionnement du système
---

## Introduction

Un mot de passe de base de données, un jeton d'API et une clé de chiffrement sont tous des secrets, mais ils ne sont pas interchangeables. Le premier autorise une connexion, le second donne accès à une API, la troisième permet une opération cryptographique. Les stocker ensemble dans une variable de configuration ne leur donne pas les mêmes propriétés.

Un secret doit être remis uniquement au composant qui en a besoin, pour la durée la plus courte possible. L'objectif est de réduire les endroits où il peut être copié : dépôt, historique Git, image de conteneur, sortie de CI, trace de débogage ou sauvegarde.

## Modéliser l'accès

Pour chaque secret, documente son propriétaire, son consommateur, les ressources accessibles, son environnement, sa date d'expiration ou de rotation et la procédure de révocation. Utilise des identités distinctes pour le développement, les tests et la production. Évite les comptes partagés : ils rendent l'attribution et la révocation difficiles.

Quand l'environnement le permet, préfère une identité de charge de travail courte durée à un jeton statique. Le service peut alors obtenir une capacité limitée à partir de son identité de plateforme, plutôt que d'embarquer un secret durable dans son image.

## Stockage et exposition

- Ne place jamais de vrai secret dans le code source, un fichier d'exemple, un ticket ou une capture d'écran.
- Empêche l'impression des variables sensibles et des en-têtes d'authentification dans les journaux.
- Limite les personnes et les étapes de CI qui peuvent lire les secrets de déploiement.
- Sépare les valeurs par environnement et révoque immédiatement celles exposées.
- Traite les artefacts et caches de build comme des emplacements potentiels de fuite.

Le masquage d'une valeur dans l'interface d'un outil n'est pas une garantie qu'elle n'a jamais été écrite dans ses journaux ou exportée. La meilleure défense est de réduire son accès et sa durée de validité.

## Organiser une rotation sans interruption

Une rotation est un changement coordonné entre fournisseur, consommateurs et supervision. Un déroulement courant consiste à créer un nouveau secret, autoriser temporairement l'ancienne et la nouvelle valeur, déployer les consommateurs, vérifier les connexions avec la nouvelle valeur, puis révoquer l'ancienne. Pour un secret asymétrique ou une clé de chiffrement, les étapes et l'impact sur les données sont différents : ne transpose pas mécaniquement ce déroulement.

Prévois une procédure de retour arrière limitée et une date de fin à la période de chevauchement. Sinon, l'ancien secret reste actif indéfiniment. Le contrôle de rotation doit confirmer que tous les consommateurs ont migré, pas simplement que le nouveau secret existe.

## En cas d'exposition

Révoque ou désactive le secret, identifie les ressources et la période potentiellement concernées, puis cherche les usages anormaux à partir des journaux disponibles. Remplace-le via le canal approuvé, vérifie les services dépendants et conserve les éléments utiles à l'enquête sans recopier la valeur compromise. Le nettoyage de Git ne suffit pas : des clones, forks, caches ou journaux peuvent déjà en contenir une copie.

## À retenir

- Les secrets doivent être associés à un propriétaire, un consommateur et un périmètre explicites.
- Le masquage n'est pas une stratégie de protection ; limiter la durée et les accès est plus fiable.
- La rotation requiert une vérification des consommateurs et une révocation effective de l'ancienne valeur.
- Une fuite est un incident : contenir, investiguer, remplacer et vérifier.

## Questions de révision

1. Pourquoi un jeton de production ne doit-il pas être réutilisé dans un environnement de test ?
2. Quelle preuve permet de décider que l'ancien secret peut être révoqué ?
3. Pourquoi supprimer un secret de la dernière version Git ne suffit-il pas après une fuite ?
