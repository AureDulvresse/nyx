---
title: Communiquer et influencer — dirigeants, métiers et conduite du changement
chapter: 6
course: management-dsi-rssi
difficulty: intermediate
duration: 55
tags: [communication, influence, parties-prenantes, dirigeants, metiers, conduite-changement, kotter, adkar, negociation]
objectives:
  - Adapter un message de sécurité au langage et aux préoccupations de chaque public
  - Structurer une communication écrite ou orale en commençant par le message clé
  - Cartographier les parties prenantes et construire de l'influence sans autorité hiérarchique
  - Transformer un refus en proposition et négocier un compromis acceptable
  - Conduire un changement de sécurité avec les modèles de Kotter et ADKAR
---

## Introduction

Un RSSI dispose rarement d'une autorité directe sur ceux qui doivent appliquer ses recommandations : la DSI exploite les systèmes, les métiers décident de leurs projets, la direction alloue le budget. Son efficacité repose donc presque entièrement sur sa capacité à **convaincre**. Le meilleur diagnostic de risques n'a aucune valeur s'il n'est ni compris ni suivi.

Communiquer, pour un responsable de la sécurité ou du système d'information, ce n'est pas « faire de la communication ». C'est choisir le bon message pour le bon public, au bon moment, et créer les conditions pour que les gens changent leurs pratiques. Ce chapitre présente des techniques simples et éprouvées : parler la langue de chaque interlocuteur, structurer un message, cartographier les parties prenantes, négocier, et conduire un changement. La communication en situation de crise, qui obéit à des règles particulières, est traitée au chapitre 7.

## Théorie

### Parler la langue de son interlocuteur

Chaque public a ses préoccupations, son vocabulaire et le temps qu'il peut t'accorder.

<CompareTable
  titleA="Public"
  titleB="Ce qui l'intéresse et comment lui parler"
  rows={[
    { a: "Direction générale, comité exécutif", b: "Continuité de l'activité, argent, réputation, conformité, décisions à prendre. Peu de temps : un message clé, des options chiffrées, une recommandation" },
    { a: "Conseil d'administration, comité d'audit", b: "Maîtrise du risque par la direction, responsabilité, comparaison avec les pairs. Une vision synthétique et un scénario concret" },
    { a: "Directions métiers", b: "Leurs objectifs : vendre, produire, livrer, servir. Montrer comment la sécurité protège ces objectifs et ce qu'elle leur coûte en temps" },
    { a: "DSI et équipes techniques", b: "Charge de travail, faisabilité, stabilité des systèmes. Des exigences précises, priorisées, et une aide concrète plutôt que des injonctions" },
    { a: "Utilisateurs", b: "Leur confort et leur temps. Des règles peu nombreuses, expliquées par leur raison, et faciles à appliquer" },
    { a: "Clients, partenaires, régulateurs", b: "Confiance, preuves, respect des engagements. Des faits vérifiables, des certifications, des réponses exactes aux questionnaires" },
  ]}
/>

Avec les dirigeants, quatre règles évitent la plupart des échecs :

- **parler d'impact métier, pas de technique** : « nos agences pourraient être fermées une semaine » plutôt que « une vulnérabilité critique non corrigée sur le VPN » ;
- **parler de risque, pas de peur** : une probabilité et un impact, pas une liste d'attaques spectaculaires vues ailleurs ;
- **arriver avec une décision à prendre**, sinon la réunion n'a pas d'utilité pour eux ;
- **être bref** : si tu ne peux pas résumer ton sujet en deux phrases, tu n'es pas prêt.

### Structurer : le message clé d'abord

La structure la plus efficace pour un public pressé est le **principe de la pyramide**, popularisé par Barbara Minto : on commence par la conclusion, puis on donne les arguments qui la soutiennent, puis les détails pour ceux qui les demandent. C'est l'inverse de la démarche scientifique, qui part des faits pour arriver à la conclusion, et à laquelle les profils techniques sont habitués.

```mermaid
flowchart TB
  M["Message clé<br/>Nous devons sécuriser les accès de l'infogérant d'ici juin"]
  A1["Argument 1<br/>C'est notre premier risque hors appétence"]
  A2["Argument 2<br/>Deux attaques récentes dans le secteur ont suivi ce chemin"]
  A3["Argument 3<br/>La solution coûte 45 000 EUR et prend six mois"]
  D1["Détails : registre des risques"]
  D2["Détails : sources de la menace"]
  D3["Détails : devis et planning"]
  M --> A1 --> D1
  M --> A2 --> D2
  M --> A3 --> D3
```

Pour l'écrit, la même logique donne la **note de décision** : un objet explicite, la décision demandée dans les premières lignes, le contexte en un paragraphe, les options comparées, la recommandation, et les détails en annexe. Un courriel au comité de direction suit la même règle : l'objet et la première phrase doivent suffire à comprendre ce qu'on attend du lecteur.

### Raconter pour faire comprendre

Les chiffres convainquent les esprits analytiques ; les **histoires** marquent les mémoires. Un scénario concret, construit à partir de l'appréciation des risques, rend tangible un risque abstrait : « Un lundi matin, la comptable reçoit un courriel du fournisseur habituel annonçant un changement de compte bancaire. Le courriel vient réellement de sa messagerie, piratée. Trois virements partent avant que quiconque s'en aperçoive. » Le récit doit rester **factuel et plausible**, s'appuyer sur des cas documentés et se terminer par ce qui permet de l'éviter. Le cours Gestion de la cybersécurité (chapitre 4) montre comment EBIOS Risk Manager produit précisément ce type de scénarios stratégiques, faciles à raconter.

### Cartographier les parties prenantes

Avant un projet de sécurité important, identifie toutes les personnes et groupes concernés et positionne-les selon deux axes : leur **pouvoir** sur le projet et leur **intérêt** pour lui.

| Pouvoir / intérêt | Intérêt faible | Intérêt fort |
| --- | --- | --- |
| **Pouvoir fort** | Satisfaire : informer des décisions qui les concernent, ne pas les surcharger (ex. directeur financier) | Gérer de près : associer aux décisions, rencontrer régulièrement (ex. DSI, directeur général, directeur métier principal) |
| **Pouvoir faible** | Surveiller : information générale (ex. autres services) | Tenir informé : écouter, utiliser comme relais (ex. champions sécurité, support informatique) |

Pour chaque partie prenante importante, note aussi sa **position** actuelle (favorable, neutre, opposée), ce qu'elle a à gagner ou à perdre, et la personne la mieux placée pour la convaincre. Un DSI réticent sera parfois plus sensible à l'argument d'un pair DSI d'une autre entreprise qu'à celui du RSSI.

### Influencer sans autorité

L'influence d'un RSSI repose sur trois piliers :

- la **crédibilité** : des analyses justes, des recommandations proportionnées, des promesses tenues. Un RSSI qui crie au loup sur chaque sujet perd son influence pour le jour où il en aura vraiment besoin ;
- les **relations** : des échanges réguliers hors des moments de tension, une connaissance des enjeux des autres directions, une disponibilité quand ils ont besoin d'aide ;
- la **réciprocité** : aider un directeur métier à répondre au questionnaire sécurité d'un gros client crée une relation qui facilitera ensuite le déploiement d'une mesure contraignante dans son service.

### Dire non autrement : « oui, si »

Le refus sec est la réponse qui coûte le plus cher à un RSSI : le projet se fait quand même, sans lui, et la prochaine fois il ne sera pas consulté. Il est presque toujours possible de transformer un « non » en **« oui, si »** : oui, cette application peut être ouverte à Internet, **si** elle passe derrière le pare-feu applicatif, **si** l'authentification est forte et **si** un test d'intrusion est mené avant la mise en production.

Quand le désaccord persiste, la règle est simple : le RSSI **n'arbitre pas seul** les risques des autres. Il documente le risque, propose des options, et fait remonter la décision au propriétaire du risque ou à la direction, qui l'assume par écrit. C'est le processus de dérogation et d'acceptation des risques présenté dans le cours Gestion de la cybersécurité (chapitres 3 et 5).

<TipCallout>
En négociation, distingue la **position** de l'interlocuteur (« je refuse le MFA pour mes commerciaux ») de son **intérêt** (« mes commerciaux perdent du temps et des ventes quand ils ne peuvent pas se connecter chez le client »). On ne négocie pas des positions, on cherche une solution qui satisfait les intérêts des deux parties : par exemple une méthode de MFA sans saisie de code, comme une clé de sécurité ou une notification avec correspondance de nombre.
</TipCallout>

### Conduire le changement

La plupart des projets de sécurité sont des **changements d'habitudes** : nouvelle authentification, fin des droits d'administration sur les postes, nouvelle procédure de paiement, interdiction d'un outil apprécié. Leur succès dépend moins de la technique que de l'accompagnement.

Le modèle de **John Kotter**, présenté dans son ouvrage *Leading Change* (1996), décrit huit étapes :

1. créer un sentiment d'urgence ;
2. constituer une coalition de soutien ;
3. formuler une vision claire ;
4. communiquer cette vision ;
5. lever les obstacles et donner aux personnes les moyens d'agir ;
6. obtenir des victoires rapides et visibles ;
7. consolider les gains et poursuivre ;
8. ancrer le changement dans la culture.

Le modèle **ADKAR** de Prosci se place au niveau de l'individu : pour qu'une personne change, il faut successivement la **conscience** du besoin (*Awareness*), le **désir** d'y participer (*Desire*), la **connaissance** de la manière de faire (*Knowledge*), la **capacité** à le faire réellement (*Ability*) et le **renforcement** qui maintient le changement (*Reinforcement*). Il aide à diagnostiquer où bloque un déploiement : des utilisateurs qui connaissent la nouvelle procédure mais ne l'appliquent pas ont un problème de capacité ou de désir, pas de connaissance, et une formation supplémentaire ne servira à rien.

<WarningCallout>
Les résistances au changement sont normales et contiennent souvent une information utile : une contrainte réelle du terrain que le projet n'a pas vue. Écoute-les avant de les combattre. Un déploiement imposé sans écoute produit des contournements, et un contournement est plus dangereux qu'une règle absente, car il est invisible.
</WarningCallout>

## Pratique

### Un même sujet, trois publics

Sujet : l'organisation doit supprimer les droits d'administrateur local des postes de travail.

```text
POUR LE COMITÉ DE DIRECTION (2 minutes)
« Dans les attaques par rançongiciel analysées dans notre secteur, [proportion]
ont utilisé les droits d'administration des postes pour se propager. Les retirer
réduit fortement ce risque, pour un coût interne de trois mois de travail du
support. Je vous demande de soutenir ce projet publiquement, car il gênera
certains utilisateurs. »
# [proportion] : chiffre à tirer de vos propres incidents ou d'un rapport
# identifié (CERT national, ANSSI, ENISA), jamais d'une estimation au jugé.

POUR LES MANAGERS (5 minutes en réunion de service)
« À partir de mars, les installations de logiciels passeront par le catalogue
en libre-service ou par une demande au support, traitée sous 24 heures.
Voici pourquoi, voici ce qui change pour vos équipes, et voici le contact
si un outil métier pose problème. »

POUR LES UTILISATEURS (message court)
« Pour protéger vos fichiers contre les virus, l'installation de logiciels
se fera désormais depuis le Portail logiciels. Il vous manque un outil ?
Demandez-le au support : réponse sous 24 heures. »
```

### Un plan de conduite du changement pour le MFA

```text
PLAN DE CHANGEMENT — Authentification multifacteur pour tous — 2027

Kotter 1-2 Urgence et coalition
  - Présentation au comité de direction d'un cas réel de compromission de messagerie
    dans une entreprise du secteur ; le DG annonce le projet lui-même.
  - Coalition : DG, DSI, DRH, deux directeurs métiers volontaires, champions sécurité.

Kotter 3-4 Vision et communication
  - Vision : « Un mot de passe volé ne doit plus suffire à entrer chez nous. »
  - Canaux : message du DG, réunions de service, intranet, affiches, FAQ.

Kotter 5 Lever les obstacles (ADKAR : capacité)
  - Pilote avec deux services ; méthode sans code pour les commerciaux.
  - Permanences d'enrôlement sur chaque site ; procédure de secours en cas de
    téléphone perdu ; support renforcé pendant trois semaines.

Kotter 6 Victoires rapides
  - Communiquer les tentatives de connexion bloquées après le pilote.

Kotter 7-8 Consolider et ancrer
  - Enrôlement intégré à l'accueil des nouveaux arrivants ; indicateur de couverture
    suivi au comité de sécurité ; retour d'expérience à six mois.
```

## Erreurs fréquentes

- **Le jargon** : sigles, numéros de CVE et scores CVSS devant un comité de direction. Chaque terme technique non expliqué fait décrocher une partie de l'auditoire.
- **La surenchère** : présenter chaque sujet comme critique. Le jour où un risque l'est vraiment, l'alerte ne porte plus.
- **Le monologue** : arriver avec quarante diapositives et aucune question à poser. Une réunion avec des dirigeants est un échange ; prévois du temps pour leurs questions et écoute-les.
- **Communiquer seulement au lancement** : un changement s'accompagne avant, pendant et après le déploiement. Le silence après l'annonce laisse la place aux rumeurs et aux contournements.
- **Oublier les managers intermédiaires** : ce sont eux que les équipes écoutent. Un manager qui dit « c'est encore une lubie de la sécurité » annule une campagne entière ; un manager convaincu en vaut dix affiches.
- **Gagner contre quelqu'un** : un arbitrage obtenu en humiliant un directeur métier devant le comité se paie au projet suivant. Cherche des solutions où chacun peut présenter le résultat comme un succès.

## Lab — Mise en pratique

<Steps steps={[
  { title: "Réécrire en pyramide", description: "Prends un compte rendu technique d'incident ou d'audit (réel ou fictif) et réécris-le en une note de décision d'une demi-page pour un directeur général : message clé, trois arguments, décision demandée." },
  { title: "Cartographier les parties prenantes", description: "Pour le projet « suppression des droits d'administrateur local », positionne au moins huit parties prenantes dans la grille pouvoir et intérêt. Pour les trois plus importantes, note leur position, leurs intérêts et la meilleure personne pour les convaincre." },
  { title: "Transformer un non en oui, si", description: "Un directeur commercial veut que ses vendeurs utilisent une application de messagerie grand public pour échanger des devis avec les clients. Rédige une réponse « oui, si » avec trois conditions et une alternative." },
  { title: "Diagnostiquer avec ADKAR", description: "Six mois après le déploiement d'une procédure de contre-appel pour les changements de coordonnées bancaires, la moitié des comptables ne l'appliquent pas. Formule une hypothèse pour chaque étape ADKAR et propose l'action correspondante." },
  { title: "Préparer une prise de parole", description: "Prépare une intervention de deux minutes au comité de direction pour obtenir le soutien à un projet de ton choix. Chronomètre-toi et supprime tout terme technique non indispensable." }
]} />

## À retenir

- L'efficacité d'un RSSI repose sur sa capacité à convaincre, car il a rarement une autorité directe sur ceux qui appliquent ses recommandations.
- Chaque public a ses préoccupations : impact métier et décisions pour les dirigeants, objectifs métiers pour les directions, faisabilité pour la DSI, simplicité pour les utilisateurs.
- Le principe de la pyramide place le message clé en premier ; la note de décision en est la traduction écrite.
- Une cartographie pouvoir et intérêt guide l'effort de communication envers chaque partie prenante.
- L'influence repose sur la crédibilité, les relations et la réciprocité ; le « oui, si » remplace le refus sec, et les désaccords persistants remontent au propriétaire du risque.
- Kotter (huit étapes) organise un changement à l'échelle de l'organisation ; ADKAR diagnostique les blocages au niveau de l'individu ; les résistances contiennent souvent une information utile.

## Questions de révision

1. Pourquoi un message destiné à un dirigeant doit-il parler d'impact métier plutôt que de vulnérabilités ?
2. En quoi consiste le principe de la pyramide, et pourquoi déroute-t-il souvent les profils techniques ?
3. Comment positionnerais-tu un directeur financier peu intéressé mais très influent dans une cartographie des parties prenantes, et comment le traiterais-tu ?
4. Quels sont les trois piliers de l'influence sans autorité ?
5. Que fait un RSSI quand un désaccord sur un risque persiste avec un directeur métier ?
6. Cite les huit étapes du modèle de Kotter.
7. Des utilisateurs connaissent une procédure mais ne l'appliquent pas : à quelles étapes d'ADKAR se situe probablement le blocage ?
