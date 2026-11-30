---
title: Introduction à la sécurité web et l'OWASP Top 10
chapter: 1
course: web-security
difficulty: beginner
duration: 70
tags: [web, owasp, top10-2025, http, burp-suite, methodologie]
ceh_modules: ["Module 13 - Hacking Web Servers", "Module 14 - Hacking Web Applications"]
objectives:
  - Comprendre pourquoi les applications web sont la surface d'attaque la plus exposée d'une organisation
  - Connaître les dix catégories de l'OWASP Top 10 2025 et leur correspondance avec l'édition 2021
  - Lire une requête et une réponse HTTP ligne par ligne (méthodes, en-têtes, cookies, codes de statut)
  - Comprendre la politique de même origine (SOP), socle de la sécurité côté navigateur
  - Monter un banc d'essai légal avec Burp Suite et son navigateur intégré, ZAP et des cibles d'entraînement
---

## Introduction

Les applications web sont, de loin, la surface d'attaque la plus exposée d'une organisation. Elles sont accessibles depuis Internet vingt-quatre heures sur vingt-quatre, développées par des équipes dont la maturité en sécurité varie énormément, et construites sur des piles technologiques complexes mêlant un framework serveur, une base de données, un cache, des API tierces, un fournisseur d'identité et une interface JavaScript riche. Chacun de ces composants ajoute du code, et chaque ligne de code ajoute une possibilité d'erreur.

Ce cours applique les fondations réseau et Linux que tu as déjà acquises à l'exploitation méthodique d'applications web volontairement vulnérables, puis à leur durcissement. Chaque chapitre suit la même logique : comprendre le mécanisme, l'observer et l'exploiter dans un lab autorisé, puis le corriger et le détecter. À la fin de ce chapitre, tu sauras expliquer pourquoi un pare-feu ne protège pas une application web, présenter les dix catégories de l'OWASP Top 10 2025 et leur équivalent 2021, lire une requête HTTP ligne par ligne, expliquer ce que la politique de même origine protège, et monter ton propre banc d'essai. Ces acquis conditionnent tout ce qui suivra : on n'exploite bien que ce que l'on sait observer.

## Pourquoi le web concentre l'essentiel du risque

Contrairement à un service interne qu'un administrateur peut cacher derrière un pare-feu et un VPN, une application web publique est **par construction** exposée à quiconque possède une connexion Internet. Un pare-feu réseau classique filtre des adresses IP et des ports ; or le service doit laisser le port 443 (HTTPS) ouvert en permanence pour fonctionner. Fermer ce port revient à éteindre le service. La sécurité ne peut donc pas se jouer au périmètre réseau : elle se joue dans le code applicatif et dans sa configuration.

```mermaid
flowchart LR
    A["Application web"] --> B["Toujours accessible : port 443 ouvert"]
    A --> C["Code métier complexe et évolutif"]
    A --> D["Nombreuses dépendances tierces"]
    A --> E["Accès direct à des données sensibles"]
    A --> F["Identités et sessions des utilisateurs"]
```

Une application moderne ressemble rarement à un simple site. Derrière une page se cachent souvent un frontal (React, Vue, Angular) qui appelle une API JSON, un reverse proxy ou un CDN, plusieurs microservices, un fournisseur d'authentification (OAuth 2.0, OpenID Connect), un stockage objet et des services cloud. Chaque frontière entre ces composants est un endroit où une hypothèse de confiance peut être fausse : un microservice qui croit qu'une requête a déjà été authentifiée en amont, un proxy qui interprète une URL différemment du serveur final, une API qui suppose que le frontal a filtré les champs envoyés.

Un pare-feu applicatif web, le **WAF** (Web Application Firewall), peut inspecter le contenu des requêtes HTTP et bloquer certains motifs d'attaque connus. C'est une mesure utile de défense en profondeur, mais jamais une protection suffisante à elle seule : un WAF filtre des signatures que l'on peut contourner (encodage, casse, découpage de la charge, paramètres dupliqués), alors que la vulnérabilité, elle, reste dans le code. Tout au long de ce cours, nous verrons que la correction fiable d'une faille se trouve toujours dans l'application, pas dans un filtre placé devant.

## HTTP : le langage de toute attaque web

Toute attaque web consiste à forger ou modifier une requête HTTP et à observer la réponse. HTTP est un protocole **sans état** : chaque requête est indépendante, et c'est l'application qui reconstruit la notion de « session » grâce aux cookies ou aux jetons. Cette caractéristique explique à elle seule une grande partie des vulnérabilités d'authentification et de contrôle d'accès vues aux chapitres 5 et 6.

### Anatomie d'une requête

Une requête se compose d'une ligne de requête (méthode, chemin, version), d'en-têtes, d'une ligne vide, puis éventuellement d'un corps.

```http
POST /login HTTP/1.1
Host: cible.lab
User-Agent: Mozilla/5.0 (X11; Linux x86_64)
Accept: text/html
Cookie: session=abc123
Content-Type: application/x-www-form-urlencoded
Content-Length: 30
Origin: http://cible.lab
Referer: http://cible.lab/login

username=admin&password=secret
```

Ligne par ligne : `POST /login` indique l'action et la ressource ; `Host` désigne le site visé (un même serveur héberge souvent plusieurs sites, d'où son importance en reconnaissance au chapitre 2) ; `Cookie` porte l'identifiant de session ; `Content-Type` dit au serveur comment lire le corps ; `Origin` et `Referer` indiquent d'où vient la requête, informations utilisées par certaines défenses anti-CSRF (chapitre 10). **Tout ce qui se trouve dans cette requête est contrôlé par le client** : un proxy d'interception permet de modifier n'importe quel en-tête, paramètre ou cookie. Une application qui fait confiance à l'un de ces éléments sans le vérifier côté serveur est vulnérable par conception.

### Anatomie d'une réponse

La réponse suit la même logique : une ligne de statut, des en-têtes, une ligne vide, un corps.

```http
HTTP/1.1 302 Found
Server: nginx/1.24.0
Location: /dashboard
Set-Cookie: session=def456; Path=/; Secure; HttpOnly; SameSite=Lax
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'
X-Content-Type-Options: nosniff
Content-Length: 0
```

Cette réponse à une connexion réussie est riche d'enseignements. Le serveur révèle sa version (`nginx/1.24.0`), information utile en reconnaissance. Il émet un nouveau cookie de session après l'authentification, ce qui est une bonne pratique contre la fixation de session. Les attributs `Secure` (envoi en HTTPS uniquement), `HttpOnly` (inaccessible à JavaScript) et `SameSite` (non envoyé sur certaines requêtes intersites) durcissent ce cookie ; nous les détaillerons aux chapitres 4, 5 et 10. Les en-têtes `Strict-Transport-Security`, `Content-Security-Policy` et `X-Content-Type-Options` sont des en-têtes de sécurité dont l'absence est souvent relevée en audit (chapitre 7).

### Méthodes et codes de statut

<CompareTable
  titleA="Méthode"
  titleB="Usage et intérêt pour le testeur"
  rows={[
    { a: "GET", b: "Lire une ressource ; paramètres dans l'URL, donc visibles dans les journaux, l'historique et l'en-tête Referer" },
    { a: "POST", b: "Envoyer des données dans le corps (formulaires, API) ; souvent la méthode des actions sensibles" },
    { a: "PUT / PATCH", b: "Remplacer ou modifier une ressource ; terrain fréquent de mass assignment et d'IDOR dans les API" },
    { a: "DELETE", b: "Supprimer une ressource ; à tester avec un compte non autorisé" },
    { a: "OPTIONS", b: "Interroger les méthodes permises ; utilisé par le navigateur pour les requêtes préliminaires CORS" },
    { a: "HEAD", b: "Comme GET mais sans corps ; pratique pour lire les en-têtes (curl -I)" },
  ]}
/>

Les **codes de statut** se lisent par familles : `2xx` succès, `3xx` redirection, `4xx` erreur côté client (`400` requête mal formée, `401` non authentifié, `403` interdit, `404` introuvable, `405` méthode non permise, `429` trop de requêtes), `5xx` erreur côté serveur. Savoir lire ces codes oriente directement un test : un `403` sur `/admin` signale une ressource qui existe mais qui est protégée, un `405` invite à essayer une autre méthode, un `500` déclenché par une apostrophe révèle une entrée mal gérée, et un `302` vers la page de connexion peut cacher un corps de réponse complet que le navigateur n'affiche jamais mais que Burp, lui, montre.

<TipCallout>
Une redirection n'empêche pas l'envoi du contenu. Certaines applications vérifient l'autorisation, envoient un `302` vers `/login`… puis génèrent quand même la page protégée dans le corps de la réponse. Le navigateur suit la redirection sans rien montrer, mais dans l'historique de Burp, la réponse complète est visible. Regarde toujours la taille des réponses de redirection.
</TipCallout>

### Cookies, HTTPS et HTTP/2

Un **cookie** est une petite donnée que le serveur demande au navigateur de stocker (`Set-Cookie`) puis de renvoyer automatiquement à chaque requête vers le même site (`Cookie`). C'est ce renvoi automatique qui rend possibles à la fois les sessions et certaines attaques comme le CSRF. Les attributs `Domain`, `Path`, `Expires`/`Max-Age`, `Secure`, `HttpOnly` et `SameSite` contrôlent sa portée et sa protection.

**HTTPS** est simplement HTTP transporté dans un tunnel TLS. Il garantit la confidentialité et l'intégrité du transport ainsi que l'identité du serveur, mais il ne dit rien de la qualité du code : une injection SQL passe aussi bien en HTTPS qu'en HTTP. L'en-tête HSTS (`Strict-Transport-Security`) impose au navigateur de toujours utiliser HTTPS pour un domaine, ce qui bloque les attaques de rétrogradation vers HTTP.

**HTTP/2** (et HTTP/3, au-dessus de QUIC) change le format sur le fil : en-têtes compressés et binaires, multiplexage de plusieurs requêtes sur une même connexion. La sémantique reste identique (méthodes, en-têtes, codes), et Burp affiche les requêtes HTTP/2 sous une forme lisible proche de HTTP/1.1. Pour le testeur, deux conséquences méritent d'être connues : le multiplexage rend possibles des attaques de concurrence très précises (envoi simultané de requêtes, utile pour tester les race conditions), et la traduction HTTP/2 vers HTTP/1.1 effectuée par certains proxys en frontal a ouvert des variantes de **request smuggling**, désynchronisation entre deux serveurs qui n'interprètent pas la limite d'une requête de la même manière.

### La politique de même origine (SOP)

Une **origine** est le triplet schéma + hôte + port : `https://banque.lab:443`. Ainsi `https://banque.lab` et `http://banque.lab` sont deux origines différentes (schéma), tout comme `https://api.banque.lab` (hôte) ou `https://banque.lab:8443` (port).

La **politique de même origine** (Same-Origin Policy, SOP) est la règle fondatrice de la sécurité des navigateurs : un script chargé depuis une origine peut **envoyer** des requêtes vers une autre origine, mais il ne peut pas **lire** la réponse, ni accéder au DOM ou au stockage d'une autre origine. Sans la SOP, n'importe quel site visité pourrait lire ta messagerie ouverte dans un autre onglet.

```mermaid
flowchart LR
    S["Script de https://site-piege.lab"] -->|"Requête envoyée (avec cookies selon SameSite)"| B["https://banque.lab"]
    B -->|"Réponse"| N["Navigateur"]
    N -->|"Lecture BLOQUÉE par la SOP (sauf CORS)"| S
```

Comprendre la SOP éclaire plusieurs chapitres du cours : le **XSS** (chapitre 4) est si grave parce qu'il exécute le script de l'attaquant *dans* l'origine victime, contournant ainsi la SOP ; le **CSRF** (chapitre 10) exploite le fait que l'envoi d'une requête intersite reste permis ; et **CORS** (chapitre 10) est le mécanisme par lequel un serveur assouplit volontairement la SOP, avec des erreurs de configuration fréquentes.

## L'OWASP Top 10 : le référentiel commun

L'**OWASP** (Open Worldwide Application Security Project, anciennement Open Web Application Security Project) est une fondation à but non lucratif qui produit des ressources libres pour la sécurité applicative : guides de test, standards de vérification, cheat sheets, outils. Son projet le plus connu, l'**OWASP Top 10**, classe les dix catégories de risques les plus critiques pour les applications web. Il sert de langage commun entre développeurs, auditeurs, pentesteurs et décideurs.

### Comment le classement est construit

Le Top 10 n'est pas un avis d'expert isolé. L'édition 2025, la huitième, s'appuie sur des données de tests fournies par des organisations et des éditeurs d'outils, couvrant **plus de 2,8 millions d'applications**. Les vulnérabilités sont rattachées à des **CWE** (Common Weakness Enumeration, le dictionnaire des types de faiblesses tenu par MITRE) : 589 CWE ont été analysées et 248 sont réparties dans les dix catégories. Huit catégories sont issues des données ; deux sont retenues grâce à une enquête auprès des praticiens, pour capter des risques émergents que les outils de test détectent encore mal. Une catégorie regroupe donc une **famille** de faiblesses, pas une attaque unique : « Injection » couvre à la fois l'injection SQL, de commande, de template et le XSS.

### L'édition 2025 et sa correspondance avec 2021

Une version candidate a été présentée le 6 novembre 2025 lors de la conférence Global AppSec, puis la version définitive a été publiée sur `owasp.org/Top10/2025`. L'édition 2021 reste citée dans de nombreux rapports, outils et supports de certification : il faut donc savoir passer de l'une à l'autre. Dans ce cours, on note les catégories sous la forme « A05:2025 Injection (A03:2021) ».

<CompareTable
  titleA="OWASP Top 10:2025"
  titleB="Équivalent 2021 et ce que couvre la catégorie"
  rows={[
    { a: "A01:2025 - Broken Access Control", b: "A01:2021 + A10:2021 (SSRF intégré). IDOR, élévation de privilèges, CSRF, SSRF — chapitres 6, 7 et 10" },
    { a: "A02:2025 - Security Misconfiguration", b: "A05:2021, monte de la 5e à la 2e place. Valeurs par défaut, debug, en-têtes absents, cloud mal configuré, XXE — chapitres 7 et 9" },
    { a: "A03:2025 - Software Supply Chain Failures", b: "Élargit A06:2021 (composants vulnérables) à toute la chaîne : dépendances, build, CI/CD, registres — chapitre 7" },
    { a: "A04:2025 - Cryptographic Failures", b: "A02:2021. Chiffrement absent ou faible, mauvaise gestion des clés, données sensibles exposées" },
    { a: "A05:2025 - Injection", b: "A03:2021. SQL, NoSQL, commande, template, LDAP et XSS — chapitres 3, 4 et 9" },
    { a: "A06:2025 - Insecure Design", b: "A04:2021. Défaut de conception, logique métier non sécurisée, absence de modélisation des menaces" },
    { a: "A07:2025 - Authentication Failures", b: "A07:2021 Identification and Authentication Failures (renommée). Bruteforce, sessions, MFA — chapitre 5" },
    { a: "A08:2025 - Software or Data Integrity Failures", b: "A08:2021. Mises à jour et données non vérifiées, désérialisation non sûre" },
    { a: "A09:2025 - Security Logging and Alerting Failures", b: "A09:2021 Security Logging and Monitoring Failures. Accent mis sur l'alerte : journaliser sans alerter ne sert presque à rien" },
    { a: "A10:2025 - Mishandling of Exceptional Conditions", b: "Nouvelle catégorie. Erreurs mal gérées, comportement fail-open, messages d'erreur verbeux — chapitre 7" },
  ]}
/>

### Ce qui change vraiment en 2025

Quatre évolutions sont à retenir. D'abord, le **Broken Access Control reste numéro un** et absorbe le SSRF, qui n'a plus de catégorie propre : forcer le serveur à atteindre une ressource interne est désormais vu comme un contournement de contrôle d'accès. Ensuite, la **mauvaise configuration grimpe à la deuxième place**, portée par la complexité des déploiements cloud, conteneurisés et des frameworks aux options innombrables. Troisièmement, la catégorie des composants vulnérables devient **Software Supply Chain Failures** : le risque ne se limite plus à « une bibliothèque obsolète », il inclut une dépendance compromise publiée sur un registre, une chaîne de compilation piratée ou un pipeline CI/CD trop permissif, comme l'ont montré la porte dérobée de xz-utils (CVE-2024-3094) en 2024 ou le ver npm « Shai-Hulud » en 2025. Enfin, une nouvelle catégorie, **Mishandling of Exceptional Conditions**, cible les applications qui gèrent mal les erreurs : une exception qui laisse passer une requête au lieu de la bloquer (fail-open), un message d'erreur qui révèle des détails internes, un état incohérent après une panne partielle.

On note aussi deux renommages : A07 perd le mot « Identification » et A09 remplace « Monitoring » par « Alerting ». L'injection, autrefois numéro un pendant des années, descend à la cinquième place : non qu'elle ait disparu, mais les frameworks modernes et les requêtes paramétrées par défaut en ont réduit la fréquence.

<CehCallout>
Le CEH et la plupart des supports de certification citent encore largement l'édition 2021. Retiens les deux numérotations et la correspondance : A01 Broken Access Control est numéro un dans les deux éditions ; l'injection passe de A03:2021 à A05:2025 ; le SSRF (A10:2021) est intégré à A01:2025 ; la mauvaise configuration passe de A05:2021 à A02:2025. En eJPT, OSCP+ ou PNPT, ce sont surtout le contrôle d'accès, l'injection et l'authentification qui sont évalués en pratique : ils ont chacun un chapitre dédié dans ce cours.
</CehCallout>

### Le Top 10 n'est pas une checklist

Le Top 10 est un document de **sensibilisation** : il dit où regarder en priorité, pas comment tester exhaustivement. Pour tester, on s'appuie sur l'**OWASP WSTG** (Web Security Testing Guide) ; pour définir des exigences vérifiables, sur l'**OWASP ASVS** (Application Security Verification Standard, version 5.0 publiée en mai 2025) ; pour corriger, sur les **OWASP Cheat Sheets**. Un rapport d'audit qui se contente de « l'application est conforme au Top 10 » n'a guère de sens : nous verrons au chapitre 8 comment ces référentiels s'articulent dans une méthodologie complète.

## Construire son environnement de test web

Un environnement de test web efficace repose sur trois éléments indissociables : un proxy d'interception, un navigateur qui passe par ce proxy, et une cible que tu es légalement autorisé à attaquer.

### Le proxy d'interception

Le **proxy d'interception** est l'outil central de tout pentest web. Il s'interpose entre le navigateur et l'application : il capture chaque requête avant son envoi, permet de la modifier, de la rejouer et d'analyser la réponse.

**Burp Suite**, édité par PortSwigger, est la référence du métier. L'édition **Community**, gratuite et préinstallée sur Kali, contient l'essentiel pour apprendre : Proxy (interception et historique), Target (plan du site et périmètre), Repeater (rejouer une requête modifiée), Intruder (automatiser des variations, bridé en vitesse dans cette édition), Decoder, Comparer, Sequencer, Logger et Organizer. L'édition **Professional**, payante, ajoute notamment le scanner automatique, Burp Collaborator pour détecter les interactions hors bande et des fonctions d'IA. Burp écoute par défaut sur `127.0.0.1:8080`.

**ZAP** (ex-OWASP ZAP, projet indépendant de l'OWASP depuis 2023) est l'alternative libre et gratuite, avec un scanner actif intégré, une forte capacité d'automatisation et un usage courant dans les pipelines CI/CD.

### Le navigateur intégré de Burp

Burp embarque un **navigateur Chromium préconfiguré** : dans l'onglet Proxy, puis Intercept, le bouton « Open browser » ouvre un navigateur qui passe déjà par le proxy et fait déjà confiance au certificat de Burp. C'est la méthode recommandée pour débuter : aucune extension, aucun réglage, et ta navigation personnelle reste séparée du trafic de test.

Si tu préfères ton propre navigateur (Firefox, par exemple), deux réglages sont nécessaires : rediriger son trafic vers `127.0.0.1:8080` (une extension comme FoxyProxy permet de basculer facilement), et **importer le certificat d'autorité de Burp** (téléchargeable sur `http://burpsuite` quand le proxy est actif). Sans ce certificat, chaque site HTTPS déclenche une alerte, puisque Burp déchiffre puis rechiffre le trafic avec ses propres certificats. Ce certificat ne doit être installé que dans un profil de navigateur dédié aux tests : il permettrait à quiconque détient la clé de Burp d'intercepter ton trafic.

### Les cibles d'entraînement

<CompareTable
  titleA="Outil ou cible"
  titleB="Rôle dans le banc d'essai"
  rows={[
    { a: "Burp Suite Community / ZAP", b: "Proxy d'interception : voir, modifier et rejouer chaque requête HTTP" },
    { a: "Navigateur intégré de Burp", b: "Chromium préconfiguré (proxy et certificat), séparé de la navigation personnelle" },
    { a: "DVWA", b: "Application PHP volontairement vulnérable, avec niveaux de difficulté ; cible des labs Nyx" },
    { a: "OWASP Juice Shop", b: "Boutique moderne (Node.js, Angular, API REST) truffée de failles réalistes et de défis" },
    { a: "PortSwigger Web Security Academy", b: "Cours et labs en ligne gratuits, hébergés et autorisés, classés par vulnérabilité" },
    { a: "curl, httpie", b: "Forger des requêtes depuis le terminal, scripter des tests reproductibles" },
  ]}
/>

<Steps steps={[
  { title: "Lancer Burp Suite", description: "Burp Suite Community est préinstallé sur Kali. Lance-le, choisis un projet temporaire et les réglages par défaut, puis vérifie dans Proxy > Proxy settings que l'écoute se fait sur 127.0.0.1:8080.", code: "burpsuite &" },
  { title: "Ouvrir le navigateur intégré", description: "Dans Proxy > Intercept, clique sur « Open browser » : ce Chromium passe déjà par Burp et accepte son certificat. Navigue sur la cible et observe le trafic dans HTTP history." },
  { title: "Ou configurer ton navigateur", description: "Alternative : pointe le proxy de Firefox (via FoxyProxy) vers 127.0.0.1:8080, ouvre http://burpsuite, télécharge le certificat CA et importe-le dans un profil de test dédié." },
  { title: "Choisir une cible légale", description: "DVWA (utilisée dans les labs Nyx), Juice Shop ou les labs de la PortSwigger Web Security Academy sont conçus pour l'apprentissage. Ne teste jamais une cible réelle sans autorisation écrite." },
]} />

<WarningCallout>
Toutes les techniques de ce cours doivent être pratiquées exclusivement sur les labs Nyx ou sur des applications que tu es explicitement autorisé à tester. Le rappel du chapitre légal du cours Introduction à la Cybersécurité s'applique intégralement ici : tester une application sans mandat écrit constitue une infraction pénale, même sans intention de nuire, même « juste pour voir ».
</WarningCallout>

<LegalCallout>
En France, l'accès ou le maintien frauduleux dans un système de traitement automatisé de données est réprimé par les articles 323-1 et suivants du Code pénal ; la plupart des pays disposent de textes équivalents. Une autorisation de test (lettre de mission, règles d'engagement précisant le périmètre, les horaires et les techniques permises) est la seule protection légale du pentesteur. Les programmes de bug bounty fournissent un cadre légal, mais uniquement dans le périmètre et selon les règles qu'ils publient. DVWA, Juice Shop et les labs Nyx fournissent un terrain où cette question ne se pose pas.
</LegalCallout>

## Angle offensif et défensif

Dès ce premier chapitre, prends l'habitude de penser aux deux faces de chaque sujet. L'attaquant cherche les points d'entrée exposés, les hypothèses de confiance et les mauvaises configurations ; le défenseur réduit la surface d'attaque, valide chaque entrée côté serveur, applique des en-têtes de sécurité et journalise les accès pour détecter puis alerter.

<AttackDefenseTable rows={[
  { phase: "Exposition", attack: "Découvrir les services web publics et leurs technologies", defense: "Réduire la surface exposée, retirer les interfaces d'administration d'Internet (A02:2025)" },
  { phase: "Interception", attack: "Rejouer et modifier des requêtes via un proxy", defense: "Valider côté serveur chaque entrée, en-tête et cookie : ne jamais faire confiance au client" },
  { phase: "Navigateur", attack: "Exploiter un XSS ou un CORS laxiste pour lire des données d'une autre origine", defense: "Respecter la SOP : encodage de sortie, CSP, CORS restrictif, cookies SameSite" },
  { phase: "Détection", attack: "Agir discrètement pour éviter l'alerte", defense: "Journaliser les accès anormaux ET déclencher des alertes exploitables (A09:2025)" },
]} />

## Erreurs fréquentes

La première erreur du débutant est de croire qu'un site en HTTPS est « sécurisé » : le HTTPS chiffre le transport, il ne dit rien de la qualité du code applicatif. La deuxième est de confondre le WAF avec une correction : un WAF gagne du temps mais ne corrige rien. La troisième est de tester sans proxy, en se privant de la capacité à voir les réponses complètes, les redirections et les requêtes de fond émises par le JavaScript. La quatrième est d'apprendre le Top 10 comme une liste à cocher, alors qu'il s'agit de familles de risques à approfondir avec le WSTG et l'ASVS. La cinquième est de mélanger les éditions : citer « A03 Injection » sans préciser 2021 crée une ambiguïté dans un rapport, puisqu'en 2025 A03 désigne la chaîne d'approvisionnement. La dernière, plus grave, est de lancer un outil contre une cible réelle sans autorisation : c'est une infraction.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell), Burp Suite et cible de lab `10.10.0.10`

<Steps steps={[
  { title: "Observer les en-têtes bruts", description: "Récupère uniquement les en-têtes de la page d'accueil et identifie serveur, technologies apparentes et en-têtes de sécurité présents ou absents.", code: "curl -sI http://10.10.0.10" },
  { title: "Lire le détail d'un échange", description: "Affiche la requête envoyée et la réponse reçue en mode verbeux pour repérer chaque en-tête des deux côtés.", code: "curl -sv -o /dev/null http://10.10.0.10/ 2>&1 | grep -E '^[<>]'" },
  { title: "Repérer des indices dans le code source", description: "Récupère le corps de la page d'accueil et cherche commentaires et indices laissés par les développeurs.", code: "curl -s http://10.10.0.10 | grep -iE 'todo|debug|password|<!--'" },
  { title: "Comparer les codes de statut", description: "Teste plusieurs chemins et note le code renvoyé ; distingue un 404 d'un 403 ou d'un 301, indices d'une ressource existante.", code: "for p in / /admin /backup /api /login.php; do curl -s -o /dev/null -w \"%{http_code} %{size_download} $p\\n\" http://10.10.0.10$p; done" },
  { title: "Intercepter via Burp", description: "Ouvre le navigateur intégré de Burp, navigue sur la cible et retrouve chaque requête dans Proxy > HTTP history. Active ensuite Intercept et modifie une requête avant de la transmettre." },
  { title: "Rejouer dans Repeater", description: "Envoie une requête vers Repeater (Ctrl+R), modifie un en-tête (User-Agent, Cookie) ou un paramètre et compare les réponses." },
  { title: "Analyser les cookies", description: "Connecte-toi à DVWA et observe l'en-tête Set-Cookie : note les attributs Secure, HttpOnly et SameSite présents ou absents." },
  { title: "Documenter la cartographie initiale", description: "Consigne les technologies détectées, les en-têtes manquants et les chemins intéressants : ce sera le point de départ de la reconnaissance du chapitre 2." },
]} />

## À retenir

- Une application web est exposée en continu sur le port 443 ; la sécurité se joue dans le code et la configuration, pas au pare-feu réseau. Un WAF complète, il ne corrige jamais.
- Toute attaque web revient à forger ou modifier une requête HTTP et à interpréter la réponse ; tout ce que contient la requête est contrôlé par le client.
- HTTP est sans état : les cookies (avec leurs attributs Secure, HttpOnly, SameSite) reconstruisent la session. HTTPS protège le transport, pas le code.
- La politique de même origine empêche un site de lire les réponses d'une autre origine ; XSS, CSRF et CORS s'expliquent par rapport à elle.
- L'OWASP Top 10:2025 : A01 Broken Access Control (avec le SSRF), A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging and Alerting Failures, A10 Mishandling of Exceptional Conditions.
- Le Top 10 sensibilise ; le WSTG guide le test, l'ASVS définit les exigences.
- Burp Suite (navigateur intégré préconfiguré) ou ZAP, plus une cible légale (DVWA, Juice Shop, PortSwigger Academy, labs Nyx), forment le banc d'essai minimal.

## Questions de révision

1. Pourquoi une application web publique ne peut-elle pas être protégée uniquement par un pare-feu réseau, et pourquoi un WAF ne remplace-t-il pas la correction du code ?
2. Décris la structure d'une requête et d'une réponse HTTP, et cite trois en-têtes utiles au testeur.
3. Que révèle la distinction entre un code 403, un 404 et un 405 lors d'une cartographie ?
4. Qu'est-ce qu'une origine, et que permet ou interdit la politique de même origine ?
5. Cite les catégories A01, A02 et A03 de l'OWASP Top 10:2025 et leur équivalent dans l'édition 2021.
6. Que devient le SSRF dans l'édition 2025, et quelle nouvelle catégorie apparaît en A10 ?
7. Pourquoi le navigateur intégré de Burp simplifie-t-il l'interception du HTTPS, et que faut-il faire avec un autre navigateur ?
8. Quelles conditions légales doivent être réunies avant de tester une application qui ne t'appartient pas ?
