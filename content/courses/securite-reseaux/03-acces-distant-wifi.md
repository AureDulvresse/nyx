---
title: Accès distant et réseaux sans fil
chapter: 3
course: securite-reseaux
difficulty: intermediate
duration: 45
tags: [securite-reseaux, vpn, wifi, 802.1x, acces-distant, identite]
objectives:
  - Comparer VPN d'accès distant, accès par application et segmentation par identité
  - Définir les contrôles d'authentification et d'autorisation des accès distants
  - Décrire les protections d'un réseau Wi-Fi d'entreprise
  - Limiter les accès invités et appareils non gérés
---

## Introduction

Le télétravail, les sous-traitants et les appareils mobiles font sortir l'accès réseau du seul périmètre physique. Un accès distant sûr vérifie l'identité, l'état ou le niveau de confiance du terminal selon le contexte, puis n'ouvre que les ressources utiles. Connecter un poste à tout le réseau interne n'est pas toujours nécessaire.

## Choisir une méthode d'accès

Un VPN établit un tunnel chiffré entre un terminal et une passerelle, mais le chiffrement du tunnel ne rend pas le terminal fiable et ne limite pas automatiquement ses accès internes. Filtre les routes, sépare les groupes et applique l'authentification forte. Une approche par application ou ZTNA peut réduire la portée en donnant accès à des services spécifiques plutôt qu'à un sous-réseau entier.

Les comptes privilégiés, prestataires et utilisateurs standard n'ont pas besoin des mêmes politiques. Vérifie les journaux de connexion, la révocation des sessions et la procédure de retrait d'accès lorsqu'une personne quitte l'organisation ou qu'un appareil est perdu.

## Wi-Fi d'entreprise

Un réseau d'entreprise devrait utiliser une authentification individuelle, idéalement 802.1X avec EAP adapté à l'architecture et certificats gérés lorsque cela convient. Valide les certificats du serveur d'authentification sur les clients : un utilisateur ne doit pas accepter aveuglément une invite de certificat inattendue.

Place les invités dans une zone limitée, avec accès Internet seulement si c'est le besoin. Isole les appareils personnels ou objets connectés dont la posture de sécurité ne peut pas être contrôlée. Un SSID caché ou un filtrage d'adresses MAC n'est pas une authentification forte.

## Cycle de vie et observation

Documente qui peut se connecter, depuis quel type d'appareil et à quelles ressources. Assure-toi que les certificats, comptes et profils Wi-Fi peuvent être renouvelés ou révoqués rapidement. Surveille les échecs répétés, les connexions inhabituelles et les changements de configuration, sans assimiler automatiquement un signal isolé à une compromission.

## À retenir

- Un tunnel VPN protège le transport, pas la fiabilité du terminal ni tous les accès internes.
- Limite l'accès distant aux ressources nécessaires et révoque les sessions obsolètes.
- Le Wi-Fi d'entreprise privilégie une authentification individuelle et la validation du certificat serveur.
- Les réseaux invités et objets connectés doivent être isolés des ressources sensibles.

## Questions de révision

1. Pourquoi le VPN ne suffit-il pas à établir la confiance dans un terminal ?
2. Pourquoi valider le certificat du serveur 802.1X ?
3. Quel accès faut-il donner à un réseau invité ?
