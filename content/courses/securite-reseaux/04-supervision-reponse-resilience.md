---
title: Supervision, réponse et résilience
chapter: 4
course: securite-reseaux
difficulty: intermediate
duration: 45
tags: [securite-reseaux, supervision, logs, detection, incident, resilience]
objectives:
  - Choisir les événements réseau utiles à la détection et à l'enquête
  - Centraliser et protéger journaux et horodatages
  - Construire une réponse coordonnée à un incident réseau
  - Intégrer la disponibilité et le retour arrière aux changements de sécurité
---

## Introduction

Un contrôle réseau non observé peut échouer silencieusement. La supervision relie les changements de configuration, les connexions, les alertes et les incidents. Elle sert à détecter une anomalie, à comprendre son périmètre et à vérifier que les mesures de défense fonctionnent.

## Quoi journaliser

Selon la criticité, collecte les décisions de pare-feu, les authentifications d'administration, les connexions VPN, les événements Wi-Fi, les changements de configuration, l'état des équipements et les alertes de détection. Ajoute des horodatages synchronisés, une identité d'équipement stable et un identifiant de changement.

Centralise les événements utiles et contrôle les accès aux journaux. Définis la rétention selon les besoins d'enquête et les règles applicables ; évite de collecter des contenus ou identifiants personnels sans justification. Les journaux doivent permettre de répondre à « qui, quand, depuis où, vers quoi, avec quelle décision ? » sans exposer plus de données que nécessaire.

## Détection et triage

Établis une base de comportement normal : volumes, destinations, horaires et changements attendus. Les écarts, comme une nouvelle destination d'administration ou une hausse anormale de refus, sont des signaux à vérifier, pas une preuve unique. Corrèle plusieurs sources avant d'isoler un système.

Définis les niveaux de gravité et les personnes à prévenir. Une procédure de triage note le signal initial, les systèmes concernés, les preuves préservées, les changements récents et les actions prises.

## Réponse et résilience

Une réponse réseau peut inclure filtrage temporaire, désactivation d'un compte, isolation d'un segment ou bascule de service. Chaque action peut aussi interrompre une activité légitime. Prépare des procédures testées, des approbations d'urgence et un plan de retour arrière. Conserve les preuves avant de réinitialiser ou réinstaller un équipement, sauf si le risque immédiat impose une mesure de confinement prioritaire.

La résilience dépend aussi de configurations de référence, de sauvegardes hors du plan d'administration, de chemins redondants et d'exercices de reprise. Après l'incident, transforme les constats en actions assignées et datées : réduire un flux, corriger une identité, améliorer une alerte ou tester une restauration.

## À retenir

- Centralise les journaux pertinents, synchronise les horloges et protège les traces.
- Un signal est une piste à corréler, pas une conclusion automatique.
- Les mesures d'urgence doivent concilier confinement, continuité et préservation de preuve.
- Les exercices et retours d'expérience améliorent la résilience mesurable.

## Questions de révision

1. Quelles informations aident à reconstruire une décision de filtrage ?
2. Pourquoi une alerte réseau isolée ne prouve-t-elle pas toujours un incident ?
3. Que faut-il prévoir avant d'isoler un segment de production ?
