---
title: Durcissement et administration du réseau
chapter: 2
course: securite-reseaux
difficulty: intermediate
duration: 45
tags: [securite-reseaux, durcissement, administration, aaa, configuration]
objectives:
  - Séparer les plans de données et d'administration
  - Définir des pratiques d'accès privilégié adaptées aux équipements réseau
  - Réduire les services et protocoles d'administration exposés
  - Organiser la sauvegarde, la revue et la restauration des configurations
---

## Introduction

Routeurs, commutateurs, points d'accès et pare-feu sont des actifs critiques : une modification de leur configuration peut interrompre ou détourner un grand nombre de communications. Leur administration doit donc être isolée du trafic utilisateur et protégée par des identités attribuables, des protocoles sûrs et des procédures de changement.

## Protéger le plan d'administration

Utilise un réseau ou un chemin d'administration distinct, accessible uniquement depuis des postes ou bastions autorisés. Filtre les connexions de gestion vers les adresses des équipements ; ne rends pas les interfaces d'administration accessibles depuis Internet ou depuis tous les VLAN utilisateurs.

Privilégie SSH et HTTPS correctement configurés. Désactive les protocoles de gestion non chiffrés ou obsolètes, ainsi que les services inutilisés. Pour la supervision, SNMPv3 avec authentification et confidentialité est préférable aux communautés en clair des anciennes versions.

## Identités et privilèges

Chaque administrateur doit s'authentifier avec un compte individuel et une authentification renforcée quand elle est prise en charge. AAA (authentification, autorisation, comptabilité) permet de centraliser les décisions et d'attribuer les actions ; prévois un accès local d'urgence contrôlé, conservé dans un coffre et testé périodiquement.

Attribue des rôles limités aux tâches. Sépare les droits de lecture, de modification et d'approbation lorsque c'est possible. Journalise les changements avec l'identité, l'heure, l'équipement et le résultat ; protège ces journaux contre la modification par le même compte qui administre l'équipement.

## Configuration et gestion des changements

Maintiens un inventaire de versions logicielles, propriétaires et paramètres de sécurité. Retire les comptes par défaut, change les secrets initiaux, applique les mises à jour selon le risque et conserve une configuration de référence. Une modification de routage ou de filtrage doit être revue, testée, approuvée et associée à un plan de retour arrière.

Sauvegarde les configurations de façon régulière, chiffrée et avec un accès séparé. Compare les configurations actives à la référence et enquête sur les écarts. Une sauvegarde qui n'a jamais été restaurée ne prouve pas qu'une reprise est possible.

## À retenir

- Le plan d'administration doit être séparé et filtré.
- Comptes individuels, MFA et rôles réduisent l'accès privilégié excessif.
- Les changements et accès d'urgence doivent être attribuables et testés.
- Inventaire, référence de configuration et restauration font partie du durcissement.

## Questions de révision

1. Pourquoi isoler le trafic d'administration du trafic utilisateur ?
2. Qu'apporte AAA en plus d'un compte partagé ?
3. Quelles preuves confirment qu'une sauvegarde de configuration est exploitable ?
