---
title: Investigation, réponse et cas complet
chapter: 8
course: ids-edr-siem
difficulty: advanced
duration: 70
tags: [soc, triage, investigation, containment, chronologie]
ceh_modules: ["Module 1 - Introduction to Ethical Hacking"]
objectives:
  - Trier une alerte IDS/EDR/SIEM avec la criticité et la confiance
  - Construire une chronologie multi-sources
  - Choisir une réponse proportionnée et documentée
---

## Introduction

Une alerte est une hypothèse initiale. L'investigation vérifie son contexte, sa portée et son impact. Une conclusion doit séparer faits vérifiés, hypothèses et inconnues.

## Triage

<Steps steps={[
  { title: "Comprendre l'alerte", description: "Lire la règle, les champs, l'actif, l'utilisateur et la période." },
  { title: "Recueillir le contexte", description: "Ajouter les logs identity, EDR, DNS, pare-feu, proxy et inventaire." },
  { title: "Évaluer la plausibilité", description: "Comparer avec la ligne de base et confirmer les comportements légitimes." },
  { title: "Prioriser", description: "Croiser criticité de l'actif, portée, confiance de la règle et activité en cours." },
  { title: "Décider", description: "Clôturer comme faux positif documenté, escalader, contenir ou chercher davantage." }
]} />

## Cas exemple

Une règle Sentinel détecte cinq échecs puis un succès pour le compte `samira` depuis une adresse VPN. Les événements sont liés à une connexion SSH sur un serveur interne, puis à une tâche cron créée cinq minutes après.

Les preuves supplémentaires nécessaires sont :

- l'heure exacte de l'authentification ;
- la source VPN géographique et l'identifiant de la session ;
- l'activité précédente du compte ;
- le processus parent du processus créé ;
- les fichiers ou commandes exécutés ;
- les connexions réseau depuis le serveur ;
- les autres machines ayant été contactées.

<CehCallout>
Ne conclus pas « compte compromis » seulement à partir d'une succession d'échecs et d'un succès. Confirme l'usage attendu, les incidents légitimes, les VPN mutualisés et le premier accès autorisé.
</CehCallout>

## Réponse proportionnée

| Action | Niveau | Conditions |
| --- | --- | --- |
| Désactiver temporairement un compte | Élevé | Compte compromis confirmé ou forte confiance |
| Isoler un endpoint | Élevé | Actif maintenu mais préservé pour enquête |
| Bloquer une IP | Moyen | Adresse malveillante, impact limité |
| Réinitialiser les secrets | Moyen/élevé | Révocation des jetons si identité touchée |
| Conserver les preuves | Toujours | Protéger les horodatages et chaînes de garde |

Une action irréversible nécessite une autorisation adaptée. Une réinitialisation de mot de passe peut couper l'activité légitime ; un blocage peut être contourné ou utilisé par plusieurs utilisateurs derrière un proxy. Chaque action doit être enregistrée, horodatée et réversible autant que possible.

## Conclusion

Une conclusion complète contient :

- verdict : bénin, suspect, malveillant ou indéterminé ;
- faits vérifiés ;
- chronologie ;
- actifs et identités concernés ;
- impacts estimés ;
- actions prises ;
- preuves conservées ;
- hypothèses restantes ;
- recommandations de détection et durcissement.
