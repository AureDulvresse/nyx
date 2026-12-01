---
title: Règles, signatures et faux positifs
chapter: 2
course: ids-edr-siem
difficulty: intermediate
duration: 55
tags: [suricata, snort, signatures, evasion, performance]
ceh_modules: ["Module 1 - Introduction to Ethical Hacking"]
objectives:
  - Lire une règle Suricata/Snort
  - Comprendre protocole, direction, ports, action et mots-clés
  - Limiter les faux positifs avec du contexte et des tests
---

## Introduction

Suricata et Snort utilisent des signatures textuelles pour reconnaître du trafic suspect. Une règle identifie une action, une transaction réseau, une valeur de champ ou une séquence. Elle doit être aussi précise que possible pour limiter les alertes inutiles.

## Structure d'une règle Suricata

```text
alert http $EXTERNAL_NET any -> $HOME_NET any (
  msg:"HTTP suspect vers serveur interne";
  flow:established,to_server;
  http.uri; content:"/upload.php"; nocase;
  http.method; content:"POST";
  classtype:web-application-attack;
  sid:1000001;
  rev:1;
)
```

Les éléments principaux sont :

- `alert` : action d'alerte ; un moteur réseau de prévention peut utiliser `reject` ou `drop` selon sa politique.
- `$EXTERNAL_NET any -> $HOME_NET any` : direction, réseau source, port, réseau destination, port.
- `flow:established,to_server` : exige une session établie dans la bonne direction.
- `http.uri` et `http.method` : limite la recherche à des champs HTTP normalisés.
- `sid` : identifiant unique de la règle ; `rev` suit sa révision.

Une signature précise sur `/upload.php` reste bruitée si toute l'organisation utilise cette fonctionnalité. Il faut ajouter des critères d'attribut, mais aussi documenter la raison d'alerte et les faux positifs connus.

## Suricata et Snort

Suricata prend en charge l'inspection multi-flux et plusieurs protocoles applicatifs, avec des moteurs natifs comme HTTP, DNS, TLS, SMB et FTP. Snort est très répandu et propose des règles communautaires et commerciales. Les syntaxes se ressemblent, mais les mots-clés, sorties EVE JSON et options de politique doivent être vérifiés dans la version installée.

<Steps steps={[
  { title: "Définir le comportement observé", description: "Décris l'action légitime ou malveillante sans commencer par une adresse IP particulière." },
  { title: "Choisir le protocole et les champs", description: "Cible la bonne couche : HTTP URI, DNS query, TLS SNI ou flux complet." },
  { title: "Tester sans production", description: "Utilise du trafic synthétique, un PCAP capturé ou un environnement d'essai." },
  { title: "Mesurer le bruit", description: "Observe les alertes sur plusieurs jours avec la règle en mode log uniquement." },
  { title: "Déployer progressivement", description: "Passe du log à l'alerte, puis au blocage seulement après validation des seuils." }
]} />

## Contournements et fragmentation

Un attaquant peut fractionner une chaîne, utiliser des variantes d'encodage ou profiter de différentes politiques de normalisation entre l'appareil de protection et la cible. Deux systèmes peuvent reconstruire les paquets avec des règles différentes. Une solution fiable normalise les protocoles selon les exigences du protocole et conserve les versions brutes nécessaires à l'investigation.

<AttackDefenseTable rows={[
  { phase: "Encodage", attack: "Encoder une chaîne dans un champ HTTP ou une requête DNS", defense: "Analyser le champ normalisé et conserver l'évidence brute" },
  { phase: "Fragmentation", attack: "Fractionner un flux pour éviter une correspondance", defense: "Reconstruction ciblée et tests de cohérence des sessions" },
  { phase: "Mauvaise politique", attack: "Profiter d'une divergence entre proxy, firewall et capteur", defense: "Aligner la normalisation et tester les chemins réseau" },
  { phase: "Règle vieillissante", attack: "Utiliser une variante non incluse dans une règle exacte", defense: "Ajouter des détections comportementales et MITRE ATT&CK" }
]} />

## Réduire les faux positifs

Un faux positif n'est pas forcément une mauvaise règle. Il peut révéler qu'une application légitime n'a pas été exclue, qu'un utilisateur a changé de comportement ou que la règle manque de contexte. Les mesures efficaces sont :

- définir une durée de test ;
- exclure une adresse seulement si elle appartient à une maintenance documentée ;
- corréler avec l'identité, l'actif, le niveau de criticité et une autre source ;
- suivre le volume, la précision et le temps moyen de clôture ;
- archiver les changements de règle avec révision et auteur.
