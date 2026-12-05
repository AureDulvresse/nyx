---
title: Conception, vérification et réponse à incident
chapter: 4
course: cryptographie-appliquee
difficulty: advanced
duration: 45
tags: [cryptographie-appliquee, threat-model, validation, incident, audit]
objectives:
  - Formaliser les hypothèses d'un système qui utilise la cryptographie
  - Définir des tests d'intégrité, d'autorisation et de restauration
  - Distinguer compromission de clé, panne de service et erreur de configuration
  - Prioriser les mesures de réponse selon l'usage et les données protégées
---

## Introduction

Un système cryptographique est un ensemble : format des données, bibliothèque, paramètres, gestion de clé, autorisations, sauvegardes, personnes et procédures. Une revue utile vérifie les liens entre ces composants, pas seulement le nom de l'algorithme. Par exemple, un chiffrement AEAD correctement utilisé ne protège pas contre un compte de service qui peut déchiffrer toutes les données sans contrôle.

## Écrire les hypothèses

Pour chaque flux, consigne :

- quelles données sont protégées et contre quelles menaces ;
- où elles existent en clair et quels services peuvent y accéder ;
- quelle identité autorise le chiffrement et le déchiffrement ;
- quelles clés ou versions sont utilisées et comment elles sont récupérées ;
- quelles propriétés sont attendues : confidentialité, intégrité, disponibilité ou preuve d'origine ;
- quelle durée de protection et quel temps de reprise sont requis.

Une affirmation comme « les données sont chiffrées » n'est pas vérifiable. Une exigence comme « une copie de la base seule ne doit pas permettre de lire les champs A et B ; tout déchiffrement est limité au service X et journalisé » est plus testable.

## Tests de sécurité et d'exploitation

Les tests doivent vérifier le résultat de bout en bout, sans imprimer de données sensibles :

1. Un contenu altéré ou un tag invalide est-il rejeté sans révéler de clair partiel ?
2. Une identité non autorisée échoue-t-elle à demander une opération de déchiffrement ?
3. Les logs consignent-ils le sujet, l'action et le résultat sans inclure le secret ?
4. Une restauration permet-elle de relire une sauvegarde ancienne avec les versions de clé conservées ?
5. La révocation d'une clé compromet-elle la disponibilité ou la vérification des données historiques ?

Effectue ces vérifications dans un environnement contrôlé avec des données synthétiques. Documente le résultat attendu, les preuves observées et le propriétaire du suivi.

## Répondre à un incident de clé

Commence par distinguer les scénarios : exposition du matériel de clé, vol d'identifiants autorisant son usage, erreur de politique, panne du KMS, ou suspicion sans preuve. Ils ne demandent pas tous la même action. Une panne peut appeler une reprise ; une compromission peut imposer une révocation, une nouvelle clé, une analyse des usages et parfois un rechiffrement.

Un plan de réponse identifie le décideur, les responsables techniques, les systèmes dépendants, le moyen de révoquer et la procédure de reprise. Il doit répondre à quatre questions : quelles opérations suspendre, quelles clés remplacer, quelles données considérer exposées, et comment restaurer un service fiable ? Enregistre les décisions et les horodatages dans le système de suivi d'incident, jamais le secret lui-même.

## Critères d'acceptation

Avant mise en production, vérifie que le mécanisme utilise une bibliothèque maintenue, que les paramètres sont approuvés, que les permissions sont minimales, qu'aucune donnée de test ne ressemble à un secret réel et qu'un exercice de restauration ou de révocation a été effectué. Toute exception doit avoir un propriétaire, une échéance et un plan de retrait.

## À retenir

- L'algorithme n'est qu'une partie du système cryptographique.
- Des exigences précises rendent les revues et tests reproductibles.
- La révocation, la restauration et l'enquête doivent être distinguées selon l'incident.
- Les tests utilisent des données synthétiques et ne journalisent jamais de secret.

## Questions de révision

1. Pourquoi « les données sont chiffrées » n'est-elle pas une exigence suffisante ?
2. Quel test confirme à la fois la disponibilité et la gestion des clés historiques ?
3. Quelle différence fais-tu entre indisponibilité d'un KMS et compromission de clé ?
