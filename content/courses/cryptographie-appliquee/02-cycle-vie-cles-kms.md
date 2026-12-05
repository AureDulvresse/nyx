---
title: Cycle de vie des clés et services de gestion
chapter: 2
course: cryptographie-appliquee
difficulty: intermediate
duration: 45
tags: [cryptographie-appliquee, gestion-des-cles, kms, hsm, rotation]
objectives:
  - Décrire les étapes du cycle de vie d'une clé cryptographique
  - Différencier les fonctions d'un KMS et d'un HSM
  - Concevoir des autorisations séparant administration et usage des clés
  - Prévoir sauvegarde, rotation, révocation et destruction de clés
---

## Introduction

La sécurité d'un algorithme standard dépend en grande partie de la qualité de ses clés. Une clé prévisible, copiée dans un ticket ou accessible à trop de services compromet le système, même si l'algorithme est robuste. La gestion des clés est donc un processus : il commence avant leur création et ne se termine qu'après la destruction vérifiable des copies et la gestion des données encore dépendantes.

## Cycle de vie

1. **Définir l'usage** : chiffrement, signature ou authentification n'ont pas les mêmes règles ni la même durée de vie.
2. **Générer** : utiliser un générateur cryptographiquement sûr ou le service approuvé ; jamais une date, un nom ou une valeur codée en dur.
3. **Distribuer et autoriser** : fournir une capacité d'usage au service concerné sans révéler la clé si une API cryptographique peut effectuer l'opération.
4. **Surveiller** : journaliser les opérations et les changements de politique sans écrire le matériel secret dans les journaux.
5. **Renouveler ou révoquer** : distinguer rotation planifiée, soupçon de compromission et arrêt d'un service.
6. **Archiver ou détruire** : conserver uniquement ce qui est nécessaire à la restauration ou à la vérification, puis détruire selon une procédure approuvée.

Une clé de signature peut devoir rester vérifiable longtemps après la fin de son usage pour signer. À l'inverse, une clé de chiffrement peut être nécessaire au déchiffrement de sauvegardes historiques. N'applique donc pas une politique unique à toutes les clés.

## KMS et HSM

Un **KMS** (Key Management Service) centralise l'identité, les politiques, les versions de clés, les opérations et les journaux. Un **HSM** (Hardware Security Module) est un dispositif matériel conçu pour protéger les clés et effectuer certaines opérations cryptographiques dans une frontière contrôlée. Un KMS peut s'appuyer sur un HSM, mais les termes ne désignent pas la même fonction.

Le service ne corrige pas une politique trop permissive. Limite l'usage par identité de service, action, environnement et ressource ; sépare les personnes qui administrent les politiques de celles qui utilisent les clés. Pour les opérations très sensibles, ajoute approbation, authentification renforcée et journalisation indépendante.

<WarningCallout>
Une clé non exportable réduit les risques d'extraction, mais ne rend pas sûr un service compromis qui a le droit de demander des déchiffrements. Le contrôle des appels et le moindre privilège restent indispensables.
</WarningCallout>

## Rotation et versions

Une rotation crée une nouvelle version pour les opérations futures. Elle n'implique pas automatiquement que toutes les données précédemment chiffrées sont réécrites. Pour une enveloppe, on peut re-protéger la DEK avec une nouvelle version de KEK ; le coût et le risque diffèrent d'un rechiffrement de toutes les données.

Le format doit conserver un identifiant non secret de version et la procédure de lecture doit accepter uniquement les versions encore autorisées. Planifie une période de transition où les anciennes données restent lisibles, suivie d'une migration ou d'une politique d'archivage explicite.

## Sauvegarde et destruction

Une sauvegarde de données chiffrées sans accès durable aux clés peut devenir une perte définitive. À l'inverse, une sauvegarde de clés trop largement accessible annule la séparation attendue. Documente qui peut restaurer, quelles approbations sont nécessaires et comment vérifier que la sauvegarde de clé est exploitable.

## À retenir

- Une politique de clé dépend de son usage, de sa durée de vie et des données associées.
- Le KMS gouverne les identités et les opérations ; le HSM protège du matériel de clé.
- La rotation ne signifie pas toujours rechiffrer les données historiques.
- Des tests de restauration et une destruction contrôlée complètent le cycle de vie.

## Questions de révision

1. Pourquoi une rotation de KEK peut-elle éviter de rechiffrer chaque fichier ?
2. Quelle limite persiste avec une clé non exportable ?
3. Pourquoi doit-on tester une procédure de restauration avant un incident ?
