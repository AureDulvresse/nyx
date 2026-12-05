---
title: Réseau, données et secrets dans le cloud
chapter: 3
course: securite-cloud
difficulty: intermediate
duration: 45
tags: [securite-cloud, reseau, chiffrement, kms, secrets, stockage]
objectives:
  - Limiter les chemins réseau publics et inter-services
  - Appliquer les contrôles d'accès aux stockages et services de données
  - Décrire le rôle des clés gérées et du chiffrement applicatif
  - Protéger les secrets et planifier leur rotation
---

## Introduction

Les ressources cloud sont souvent exposées par une combinaison de routage, de règles de sécurité, d'identités et de paramètres applicatifs. Il faut vérifier toute la chaîne : une base privée peut rester accessible à une identité trop puissante ; un stockage chiffré peut avoir une politique de partage publique.

## Réduire l'exposition réseau

Place les services derrière des points d'entrée contrôlés et garde les bases de données, services d'administration et sauvegardes sur des chemins privés quand c'est possible. Autorise uniquement les flux attendus entre segments. Les groupes de sécurité ou pare-feu distribués doivent être attribués à des ressources connues, documentés et revus.

Un sous-réseau dit privé ne garantit pas l'absence de sortie Internet : vérifie routes, passerelles, DNS et services de transit. Les accès d'administration passent par des chemins contrôlés, avec identité forte et journalisation.

## Protéger les données

Applique les permissions au niveau du service et de l'objet selon le besoin. Bloque l'accès anonyme par défaut, active la journalisation et vérifie le partage inter-comptes. Le chiffrement au repos et en transit protège certaines menaces, mais ne remplace pas l'autorisation.

Un KMS ou HSM aide à gouverner les clés, versions et opérations. Les clés doivent être séparées par usage et protégées par des rôles minimaux. Planifie comment les sauvegardes historiques seront déchiffrées après rotation ; une révocation mal planifiée peut rendre les données irrécupérables.

## Secrets

Stocke les mots de passe et jetons dans un coffre géré, restreins qui peut les lire et préfère une identité de charge de travail aux secrets statiques. Ne place jamais un secret dans une image de conteneur, un modèle Terraform ou les journaux. En cas d'exposition, révoque la valeur, recherche les usages et remplace-la par un canal maîtrisé.

## À retenir

- Un réseau privé et un stockage chiffré ne dispensent pas de contrôles IAM.
- Vérifie routes, politiques de ressources, partage externe et journalisation.
- La gestion des clés doit inclure les données historiques et les sauvegardes.
- Les secrets se gèrent hors du code et sont révoqués dès qu'ils sont exposés.

## Questions de révision

1. Pourquoi vérifier les routes de sortie d'un sous-réseau privé ?
2. Quelle différence entre chiffrement au repos et contrôle d'autorisation ?
3. Que faire après l'exposition d'un secret cloud ?
