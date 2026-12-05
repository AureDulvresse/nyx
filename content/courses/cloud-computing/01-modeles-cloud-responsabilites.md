---
title: Modèles cloud et responsabilités
chapter: 1
course: cloud-computing
difficulty: beginner
duration: 45
tags: [cloud, iaas, paas, saas, serverless, responsabilite-partagee]
objectives:
  - Distinguer IaaS, PaaS, SaaS et fonctions serverless
  - Comparer cloud public, privé, hybride et multicloud
  - Expliquer les responsabilités partagées entre fournisseur et client
  - Choisir un modèle en fonction d'un besoin opérationnel
---

## Introduction

Le cloud computing donne accès à des ressources informatiques via des services réseau, avec une capacité de provisionnement et d'évolution plus rapide qu'une infrastructure achetée et installée entièrement par l'organisation. Il ne signifie pas que les serveurs n'existent plus : leur exploitation physique est répartie entre le fournisseur et le client selon le service utilisé.

Le cloud n'est ni automatiquement moins cher, ni automatiquement plus sûr. Il change qui opère quelles couches et à quelle vitesse l'infrastructure peut évoluer.

## Les modèles de service

| Modèle | Ce que le fournisseur opère principalement | Ce que le client configure encore |
| --- | --- | --- |
| IaaS | Matériel, virtualisation et infrastructure de base | Système invité, réseau logique, applications et données |
| PaaS | Infrastructure et environnement d'exécution géré | Code, données, identités et configuration du service |
| SaaS | Application complète et plateforme sous-jacente | Comptes, rôles, données, partage et paramètres du tenant |
| Fonction serverless | Allocation de calcul et mise à l'échelle à l'exécution | Code, événements, identités, données et limites de consommation |

Ces frontières sont des repères, pas des contrats identiques entre fournisseurs. Une base de données managée réduit les tâches d'exploitation du moteur, mais ne choisit pas à la place du client les rôles, les données à conserver ou les sauvegardes nécessaires.

## Modèles de déploiement

Un cloud public offre des services mutualisés administrés par un fournisseur ; le client isole ses ressources logiquement et gouverne son compte. Un cloud privé réserve une infrastructure à une organisation, mais cette dernière reste responsable d'une grande part de l'exploitation. Un modèle hybride relie des systèmes locaux et cloud. Le multicloud utilise plusieurs fournisseurs et peut répondre à des besoins de résilience ou de réglementation, au prix d'une complexité accrue.

Le choix dépend des compétences, de la réglementation, de la latence, de la portabilité et du coût total, y compris les transferts de données et la charge opérationnelle.

## Responsabilité partagée

Le fournisseur protège et opère les couches qui soutiennent le service selon son contrat. Le client demeure responsable de l'usage de son compte, de la configuration, des identités et des données, avec une part variable suivant IaaS, PaaS ou SaaS.

<WarningCallout>
« Hébergé dans le cloud » ne signifie pas « sécurisé par le fournisseur ». Une ressource rendue publique par une mauvaise règle d'accès relève généralement d'une configuration client, même si le service sous-jacent est bien exploité.
</WarningCallout>

## À retenir

- Plus le service est managé, moins le client administre les couches basses, mais il garde la responsabilité de ses accès et données.
- Les noms IaaS, PaaS et SaaS décrivent des répartitions de responsabilités, pas des niveaux automatiques de sécurité.
- Le choix de déploiement tient compte du coût total, des compétences, des contraintes et de la portabilité.

## Questions de révision

1. Qui configure généralement les comptes et les données dans une offre SaaS ?
2. Quelle différence de responsabilité distingue IaaS et PaaS ?
3. Pourquoi un service cloud managé peut-il quand même être exposé par une erreur du client ?
