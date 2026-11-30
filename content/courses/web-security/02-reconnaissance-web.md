---
title: Reconnaissance web — cartographier une application
chapter: 2
course: web-security
difficulty: beginner
duration: 70
tags: [web, reconnaissance, gobuster, ffuf, feroxbuster, burp-suite, fingerprinting, api]
ceh_modules: ["Module 13 - Hacking Web Servers", "Module 14 - Hacking Web Applications"]
objectives:
  - Distinguer reconnaissance passive et active et exploiter les sources passives (certificats, archives, security.txt)
  - Énumérer répertoires, fichiers, sous-domaines, virtual hosts et paramètres cachés avec gobuster, ffuf et feroxbuster
  - Analyser les fichiers JavaScript et la documentation d'API pour découvrir des endpoints non liés
  - "Piloter Burp Suite en détail : scope, HTTP history, Repeater, Intruder, Comparer, Logger"
  - Identifier précisément les technologies et versions utilisées par une cible
---

## Introduction

Avant d'exploiter la moindre vulnérabilité, il faut cartographier l'application : quelles pages existent, quels paramètres acceptent une entrée utilisateur, quelles API sont appelées en arrière-plan, quelles technologies tournent derrière, quelles versions sont déployées. Cette phase de reconnaissance détermine directement la qualité de tout ce qui suivra. Un pentesteur qui la néglige passe à côté de la moitié de la surface d'attaque, parce qu'il ne teste que ce qu'il a vu dans son navigateur, alors que l'essentiel se cache souvent dans des endpoints non liés, des fichiers de sauvegarde, des sous-domaines oubliés ou des paramètres non documentés.

À la fin de ce chapitre, tu sauras distinguer reconnaissance passive et active, exploiter les sources publiques (certificats, archives web), énumérer répertoires, fichiers, sous-domaines, virtual hosts et paramètres cachés, extraire des endpoints d'API à partir du JavaScript, lire les indices techniques laissés par le serveur, et piloter Burp Suite pour transformer chaque observation en test reproductible.

## Reconnaissance passive et active

La **reconnaissance passive** collecte de l'information sans envoyer de requête inhabituelle à la cible : moteurs de recherche, journaux de transparence des certificats, archives web, DNS public, fichiers publiés volontairement par le site. Elle est discrète et constitue toujours le point de départ. La **reconnaissance active** sonde directement l'application avec des requêtes qui peuvent être détectées et journalisées : énumération de répertoires, fuzzing de paramètres, scan de version. Elle est plus bruyante mais révèle ce que la cible ne publie pas volontairement.

```mermaid
flowchart LR
    A["Périmètre autorisé"] --> B["Passif : crt.sh, archives, DNS, robots.txt"]
    B --> C["Liste d'hôtes et d'URL candidates"]
    C --> D["Actif : énumération de contenu, vhosts, paramètres"]
    D --> E["Navigation via Burp : site map et HTTP history"]
    E --> F["Analyse JS et API : endpoints cachés"]
    F --> G["Cartographie documentée"]
```

<WarningCallout>
Même « passive », la reconnaissance reste encadrée par le périmètre de la mission. Un sous-domaine découvert via les certificats n'est pas automatiquement dans le périmètre : s'il pointe vers un hébergeur tiers ou une autre entité, il faut le faire valider par le client avant tout test actif.
</WarningCallout>

### Les fichiers publiés par le site

Trois emplacements se lisent en premier, souvent oubliés par les débutants comme par les développeurs.

```text
# Trois fichiers à lire en premier
http://10.10.0.10/robots.txt                 -> chemins que le site demande de ne pas indexer (donc intéressants)
http://10.10.0.10/sitemap.xml                -> liste des pages connues du site
http://10.10.0.10/.well-known/security.txt   -> contact sécurité, politique de divulgation, parfois périmètre de bug bounty
```

```http
GET /robots.txt HTTP/1.1
Host: 10.10.0.10

HTTP/1.1 200 OK
Content-Type: text/plain

User-agent: *
Disallow: /admin/
Disallow: /backup/
Disallow: /api/v1/internal/
```

<TipCallout>
Le fichier `robots.txt` est une mine d'or paradoxale : en listant les répertoires que le site demande aux moteurs de ne pas indexer, il révèle souvent précisément les chemins sensibles (`/admin`, `/backup`, `/old`). Ce n'est qu'une consigne de politesse pour les robots, jamais un contrôle d'accès. Lis-le toujours en premier.
</TipCallout>

Le fichier `security.txt` (RFC 9116), placé sous `/.well-known/`, indique comment signaler une vulnérabilité. Pour le pentesteur, il donne le bon contact et la politique de divulgation ; pour le défenseur, le publier est une bonne pratique peu coûteuse.

### Transparence des certificats et archives web

Chaque certificat TLS public émis par une autorité de certification est inscrit dans des **journaux de transparence des certificats** (Certificate Transparency). Le site `crt.sh` permet de les interroger : on y découvre des sous-domaines que personne n'a jamais liés, comme `staging`, `vpn`, `jira` ou `dev-api`.

```bash
# Sous-domaines vus dans les journaux de transparence des certificats (requête passive vers crt.sh)
curl -s "https://crt.sh/?q=%25.example.com&output=json" | jq -r '.[].name_value' | sort -u
```

Les **archives web** (Wayback Machine de l'Internet Archive) conservent d'anciennes versions des pages et, surtout, d'anciennes URL : une page d'administration retirée des menus, un ancien endpoint d'API, un fichier `.js` d'une version précédente. Une URL disparue du site peut encore répondre sur le serveur.

```bash
# Anciennes URL connues de la Wayback Machine pour un domaine (API CDX, passive)
curl -s "http://web.archive.org/cdx/search/cdx?url=example.com/*&output=text&fl=original&collapse=urlkey" | head -50
```

Les moteurs de recherche complètent ces sources avec des opérateurs avancés (`site:`, `inurl:`, `filetype:`), qui révèlent parfois des documents indexés par erreur ou des pages d'erreur bavardes. Les dépôts de code publics peuvent aussi contenir des fichiers de configuration, des URL internes ou, pire, des secrets publiés par erreur.

## Découverte de contenu par énumération

L'énumération de contenu consiste à tester un grand nombre de chemins depuis une liste de mots (wordlist) pour découvrir les ressources non liées depuis les pages visibles. Trois outils dominent : **gobuster**, rapide et simple ; **ffuf**, extrêmement souple pour le fuzzing de n'importe quelle partie de la requête ; **feroxbuster**, spécialiste de l'exploration récursive. Les wordlists de **SecLists** (installées sur Kali sous `/usr/share/seclists/` et accessibles aussi via `/usr/share/wordlists/seclists/`) sont la référence.

### gobuster

```bash
# Découverte de répertoires et fichiers avec les extensions courantes
gobuster dir -u http://10.10.0.10 -w /usr/share/wordlists/seclists/Discovery/Web-Content/common.txt -x php,txt,bak,old,zip -t 30

# Découverte de sous-domaines par résolution DNS (gobuster 3.7+ : --domain / -do)
gobuster dns -do example.com -w /usr/share/wordlists/seclists/Discovery/DNS/subdomains-top1million-5000.txt

# Découverte de virtual hosts : même IP, en-tête Host différent
# (lab.local doit pointer vers 10.10.0.10, par exemple via /etc/hosts ; --append-domain teste mot.lab.local)
gobuster vhost -u http://lab.local -w /usr/share/wordlists/seclists/Discovery/DNS/subdomains-top1million-5000.txt --append-domain
```

```text
# Sortie typique de gobuster dir
/index.php            (Status: 200) [Size: 4096]
/admin                (Status: 301) [Size: 169] [--> http://10.10.0.10/admin/]   -> répertoire existant
/config.php.bak       (Status: 200) [Size: 812]   -> sauvegarde exposée, à inspecter
/server-status        (Status: 403) [Size: 277]   -> existe mais protégé
/login.php            (Status: 200) [Size: 1503]
```

<CompareTable
  titleA="Option gobuster"
  titleB="Effet"
  rows={[
    { a: "-u", b: "URL cible à énumérer (modes dir, vhost, fuzz)" },
    { a: "-w", b: "Wordlist utilisée pour le brute-force des chemins ou des noms" },
    { a: "-x", b: "Extensions de fichiers à tester (php, txt, bak, old, zip...)" },
    { a: "-t", b: "Nombre de threads : accélère le scan mais le rend plus détectable et peut surcharger la cible" },
    { a: "-s / -b", b: "Codes de statut à inclure (liste blanche) ou exclure (liste noire)" },
    { a: "--exclude-length", b: "Ignorer les réponses d'une taille donnée (pages d'erreur personnalisées)" },
    { a: "-do (mode dns)", b: "Domaine cible en mode dns depuis gobuster 3.7 (anciennement -d)" },
  ]}
/>

### Les virtual hosts

Un même serveur, à une même adresse IP, peut héberger plusieurs sites : il choisit lequel servir d'après l'en-tête `Host`. Un site interne (`admin.lab.local`, `dev.lab.local`) peut ainsi être joignable sur l'IP publique sans avoir d'entrée DNS publique. L'énumération de vhosts remplace donc la valeur de `Host` et compare les réponses : une taille différente de la réponse par défaut signale un site distinct.

```http
GET / HTTP/1.1
Host: dev.lab.local

HTTP/1.1 200 OK
Content-Length: 18342
X-Powered-By: Express

<title>Dev dashboard - NE PAS EXPOSER</title>
```

### ffuf et l'art du filtrage

**ffuf** remplace le mot-clé `FUZZ` partout où tu le places : chemin, paramètre, valeur, en-tête, corps. Sa force est le filtrage, indispensable car beaucoup d'applications renvoient `200 OK` avec une page « introuvable » personnalisée, ce qui rend le code de statut inutile pour distinguer le vrai du faux.

```bash
# Fuzzing de chemins en ignorant les réponses de 4242 octets (taille de la fausse page 404)
ffuf -u http://10.10.0.10/FUZZ -w /usr/share/wordlists/seclists/Discovery/Web-Content/raft-medium-directories.txt -fs 4242

# Paramètres cachés : on filtre les réponses dont le nombre de mots est celui de la page normale
ffuf -u "http://10.10.0.10/page.php?FUZZ=test" -w /usr/share/wordlists/seclists/Discovery/Web-Content/burp-parameter-names.txt -fw 112

# Virtual hosts avec ffuf : on fuzz l'en-tête Host et on ignore les 302 par défaut
ffuf -u http://10.10.0.10/ -H "Host: FUZZ.lab.local" -w /usr/share/wordlists/seclists/Discovery/DNS/subdomains-top1million-5000.txt -fc 302
```

<CompareTable
  titleA="Filtre ffuf"
  titleB="Usage"
  rows={[
    { a: "-fc", b: "Filtrer par code de statut (ex. -fc 404,302)" },
    { a: "-fs", b: "Filtrer par taille de réponse en octets : idéal contre une page d'erreur personnalisée de taille fixe" },
    { a: "-fw", b: "Filtrer par nombre de mots : utile quand la taille varie légèrement (date, jeton) mais pas le contenu" },
    { a: "-fl", b: "Filtrer par nombre de lignes" },
    { a: "-mc", b: "Ne garder que certains codes (par défaut 200-299,301,302,307,401,403,405,500)" },
    { a: "-ac", b: "Calibration automatique : ffuf apprend lui-même la forme des réponses « vides »" },
  ]}
/>

La méthode est toujours la même : envoie d'abord une requête vers un chemin qui n'existe sûrement pas, note sa taille, son nombre de mots et de lignes, puis filtre sur la mesure qui reste stable. Sans filtre, tu obtiens des milliers de faux positifs ; avec un filtre trop large, tu rates la vraie découverte.

### feroxbuster : la récursion

**feroxbuster** explore récursivement : dès qu'un répertoire est trouvé, il l'énumère à son tour, et il extrait par défaut des liens des pages trouvées pour enrichir sa liste.

```bash
# Exploration récursive limitée à 2 niveaux, avec extensions et filtrage des 404
feroxbuster -u http://10.10.0.10 -w /usr/share/wordlists/seclists/Discovery/Web-Content/raft-medium-directories.txt -x php,bak -d 2 -C 404
```

<TipCallout>
Les fichiers de sauvegarde oubliés avec les extensions `.bak`, `.old`, `.swp` ou le suffixe `~` contiennent parfois le code source complet d'une page, y compris des identifiants de connexion à une base de données codés en dur. Un serveur qui interprète `config.php` renverra le fichier `config.php.bak` en texte brut. Ajoute aussi les répertoires `.git/` exposés : un `/.git/HEAD` accessible permet souvent de reconstruire tout le dépôt de code source.
</TipCallout>

<CompareTable
  titleA="Outil"
  titleB="Point fort"
  rows={[
    { a: "gobuster", b: "Simple et rapide ; modes dir, dns, vhost, fuzz, s3, gcs, tftp" },
    { a: "ffuf", b: "Fuzzing de n'importe quelle partie de la requête, filtres très fins, calibration automatique" },
    { a: "feroxbuster", b: "Récursion automatique et extraction de liens" },
    { a: "Burp Intruder", b: "Variations sur une requête capturée, intégré au flux de test (bridé en Community)" },
  ]}
/>

## Analyser le JavaScript et découvrir les API

Dans une application moderne, la page HTML est presque vide : un gros fichier JavaScript construit l'interface et appelle une API JSON. Ce fichier contient donc **la liste des endpoints que le frontal sait appeler**, y compris ceux réservés aux administrateurs, simplement masqués dans l'interface.

```bash
# Repérer les fichiers JS chargés par la page d'accueil
curl -s http://10.10.0.10 | grep -oE 'src="[^"]+\.js"'

# Extraire les chemins d'API d'un fichier JavaScript
curl -s http://10.10.0.10/static/app.js | grep -oE '"/api/[a-zA-Z0-9_/.-]+"' | sort -u
```

```text
# Résultat typique : des endpoints jamais visibles dans l'interface d'un simple utilisateur
"/api/v1/users/me"
"/api/v1/orders"
"/api/v1/admin/users"          -> à tester avec un compte non administrateur (chapitre 6)
"/api/v1/admin/export"
"/api/v2/debug/config"         -> version d'API différente, peut-être moins protégée
```

Plusieurs indices complémentaires sont à rechercher. Les **source maps** (fichiers `.js.map`) laissées en production permettent de reconstruire le code source original, commentaires compris. Les **documentations d'API** sont souvent publiées à des emplacements prévisibles : `/swagger-ui/`, `/swagger.json`, `/openapi.json`, `/v3/api-docs`, `/api-docs`, `/redoc`. Un fichier OpenAPI décrit exhaustivement chaque route, chaque méthode et chaque paramètre attendu : c'est une cartographie toute faite. Enfin, une API **GraphQL** (`/graphql`) dont l'introspection est activée renvoie la liste complète de ses types et opérations.

```http
GET /openapi.json HTTP/1.1
Host: 10.10.0.10

HTTP/1.1 200 OK
Content-Type: application/json

{"openapi":"3.0.1","paths":{"/api/v1/users/{id}":{"get":{...},"delete":{...}},"/api/v1/admin/export":{"post":{...}}}}
```

Le versionnement des API est un autre classique : si `/api/v2/users` est protégé, l'ancienne `/api/v1/users` est-elle toujours en ligne, et applique-t-elle les mêmes contrôles ? Les API oubliées relèvent de l'« Improper Inventory Management » de l'OWASP API Security Top 10, que nous retrouverons au chapitre 10.

## Burp Suite en détail

Burp Suite place un proxy entre ton navigateur et la cible, te permettant de voir et modifier chaque requête avant son envoi. C'est l'outil que tu utiliseras le plus souvent dans ce cours.

```mermaid
sequenceDiagram
    participant N as "Navigateur intégré"
    participant B as "Burp Proxy"
    participant S as "Serveur cible"
    N->>B: "Requête HTTP"
    B->>B: "Intercept : pause et modification possible"
    B->>S: "Requête (éventuellement modifiée)"
    S->>B: "Réponse HTTP"
    B->>B: "Enregistrement dans HTTP history et Site map"
    B->>N: "Réponse transmise au navigateur"
```

### Définir le périmètre (scope)

La première action d'un test est de définir le **scope** dans Target > Scope : on y ajoute les hôtes autorisés. Ensuite, on filtre HTTP history et le Site map pour n'afficher que les éléments du périmètre, et on peut demander à Burp de ne pas enregistrer le trafic hors périmètre. Cela évite à la fois le bruit (télémétrie du navigateur, CDN, polices) et le risque juridique d'envoyer par erreur une requête active vers un tiers.

### HTTP history et ses filtres

L'onglet Proxy > **HTTP history** enregistre tout le trafic, même quand l'interception est désactivée. C'est là que l'on travaille le plus souvent, bien plus que dans Intercept. La barre de filtre permet de n'afficher que les éléments du scope, de masquer les ressources statiques (images, CSS, polices), de n'afficher que les requêtes avec paramètres, de filtrer par code de statut ou par type MIME, ou de rechercher une chaîne dans les requêtes et réponses. Trier par longueur de réponse fait souvent ressortir une anomalie. L'onglet voisin **WebSockets history** fait de même pour les messages WebSocket.

### Repeater, Comparer, Decoder

**Repeater** est le cœur du test manuel : on y envoie une requête (Ctrl+R), on la modifie, on la renvoie, on observe. Les onglets peuvent être regroupés, et un groupe peut être envoyé en parallèle (attaque « single-packet ») pour tester des conditions de concurrence. **Comparer** affiche les différences mot à mot ou octet à octet entre deux réponses : indispensable pour voir ce qui distingue « utilisateur inconnu » de « mot de passe incorrect », ou une réponse vraie d'une réponse fausse en injection aveugle. **Decoder** encode et décode URL, Base64, HTML, hexadécimal, et calcule des empreintes.

### Intruder et ses types d'attaque

**Intruder** automatise l'envoi d'une requête en remplaçant des positions marquées (entre symboles `§`) par des charges issues de listes.

<CompareTable
  titleA="Type d'attaque Intruder"
  titleB="Fonctionnement et usage"
  rows={[
    { a: "Sniper", b: "Une seule liste, chaque position testée tour à tour, les autres gardant leur valeur d'origine : fuzzing d'un paramètre" },
    { a: "Battering ram", b: "Une seule liste, la même valeur placée simultanément dans toutes les positions" },
    { a: "Pitchfork", b: "Une liste par position, parcourues en parallèle (ligne 1 avec ligne 1...) : couples identifiant/mot de passe connus" },
    { a: "Cluster bomb", b: "Une liste par position, toutes les combinaisons testées : produit cartésien, très volumineux" },
  ]}
/>

Dans l'édition Community, Intruder est volontairement bridé en vitesse : il reste parfait pour comprendre et pour de petites listes, mais pour de gros volumes on lui préfère ffuf. Les résultats se lisent comme ceux de ffuf : par code de statut, longueur et présence de chaînes (grep match) dans la réponse.

### Logger, Organizer et extensions

**Logger** enregistre toutes les requêtes émises par tous les outils de Burp (Repeater, Intruder, extensions), là où HTTP history ne voit que celles du proxy : c'est la trace exhaustive de ce que tu as réellement envoyé, précieuse pour le rapport. **Organizer** permet de mettre de côté les requêtes intéressantes avec des notes. Le **BApp Store** fournit des extensions : Param Miner (paramètres et en-têtes cachés), Autorize (tests de contrôle d'accès, chapitre 6), JWT Editor (chapitre 5), Logger++.

<CehCallout>
Le cycle de base de tout test d'injection ou de contrôle d'accès tient en trois gestes dans Repeater : modifier un paramètre, renvoyer la requête, observer la réponse. Maîtriser Repeater est plus important que de connaître par cœur des dizaines d'outils. Pour l'examen, retiens aussi le rôle de chaque module : Proxy intercepte, Target cartographie et définit le scope, Repeater rejoue, Intruder automatise, Comparer compare, Decoder transforme.
</CehCallout>

## Identifier la stack technique (fingerprinting)

Identifier précisément le serveur, le langage, le framework et leurs versions oriente tout le reste du test : une version exacte permet de chercher des CVE connues (chapitre 7), une technologie révèle les types d'injection plausibles et les fichiers de configuration à rechercher.

<CompareTable
  titleA="Indice"
  titleB="Ce qu'il révèle"
  rows={[
    { a: "En-têtes Server / X-Powered-By / X-AspNet-Version", b: "Serveur web et langage backend (Apache/PHP, nginx/Node, IIS/.NET...)" },
    { a: "Extension de fichier (.php, .aspx, .jsp)", b: "Langage de programmation côté serveur" },
    { a: "Cookies (PHPSESSID, JSESSIONID, ASP.NET_SessionId, connect.sid)", b: "Technologie de session, donc souvent le framework utilisé" },
    { a: "Messages d'erreur et pages 404 par défaut", b: "Version exacte du framework, chemins absolus, parfois la requête SQL brute" },
    { a: "Commentaires HTML, balise meta generator, chemins /wp-content/", b: "CMS, générateur de site, bibliothèques front chargées" },
    { a: "En-têtes CDN ou WAF (cf-ray, x-amz-cf-id, x-sucuri-id)", b: "Présence d'un intermédiaire qui peut filtrer ou modifier les requêtes" },
  ]}
/>

```bash
# Identification des technologies web
whatweb -v http://10.10.0.10

# Inspection manuelle des en-têtes révélateurs
curl -sI http://10.10.0.10 | grep -iE 'server|x-powered-by|set-cookie|via'

# Détection d'un WAF devant l'application
wafw00f http://10.10.0.10

# Énumération ciblée d'un WordPress (plugins vulnérables ; le jeton API WPScan est facultatif)
wpscan --url http://10.10.0.10 --enumerate vp
```

```text
# Extrait d'une sortie whatweb
http://10.10.0.10 [200 OK] Apache[2.4.52], PHP[8.1.2], X-Powered-By[PHP/8.1.2],
Cookies[PHPSESSID], HTTPServer[Ubuntu Linux][Apache/2.4.52 (Ubuntu)]
```

Un cookie nommé `PHPSESSID` trahit un backend PHP ; `JSESSIONID` indique Java ; `ASP.NET_SessionId` pointe vers l'écosystème .NET ; `connect.sid` vers Node.js avec Express. Ces détails déterminent la syntaxe d'injection à tenter et les fichiers sensibles à chercher (`web.config`, `.env`, `application.properties`). Les extensions de navigateur comme Wappalyzer offrent un premier aperçu, mais un en-tête peut mentir : confirme toujours par plusieurs indices.

<WarningCallout>
Un message d'erreur détaillé affichant une trace d'exécution complète (stack trace) en production est une fuite d'information classique relevant de la mauvaise configuration (A02:2025, ex-A05:2021) et de la mauvaise gestion des conditions exceptionnelles (A10:2025). Il révèle souvent la version exacte du framework, le chemin absolu des fichiers sur le serveur, et parfois la requête SQL brute, facilitant grandement la recherche d'exploits publics.
</WarningCallout>

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "Sources passives", attack: "Lister les sous-domaines via crt.sh et les anciennes URL via les archives web", defense: "Inventorier tous les actifs exposés, retirer les anciens endpoints et sous-domaines inutiles" },
  { phase: "Découverte de contenu", attack: "Énumérer répertoires, fichiers de sauvegarde et .git avec une wordlist", defense: "Supprimer .bak/.old/.git du serveur, interdire le listing, renvoyer un 404 uniforme" },
  { phase: "Virtual hosts", attack: "Accéder à un site interne en changeant l'en-tête Host", defense: "Vhost par défaut neutre, sites internes non servis sur l'interface publique" },
  { phase: "JavaScript et API", attack: "Extraire les endpoints d'administration du JS, lire OpenAPI ou l'introspection GraphQL", defense: "Contrôle d'accès serveur sur chaque route, pas de source maps ni de documentation d'API publique non voulue" },
  { phase: "Fingerprinting", attack: "Lire version et stack dans les en-têtes et messages d'erreur", defense: "Masquer Server/X-Powered-By, pages d'erreur génériques, journaliser l'énumération massive et alerter" },
]} />

## Erreurs fréquentes

Le débutant limite souvent sa reconnaissance aux pages visibles dans le navigateur, oubliant que l'énumération, le JavaScript et la documentation d'API révèlent des endpoints non liés. Il lance un fuzzing sans filtre et se noie dans des milliers de faux positifs, ou applique un filtre trop large qui masque la vraie découverte. Il choisit une wordlist sans l'adapter à la technologie détectée (chercher des `.aspx` sur un serveur PHP). Il oublie les virtual hosts et ne teste que l'adresse IP. Il ne définit pas de scope dans Burp et envoie par mégarde des requêtes vers des tiers. Il pousse le nombre de threads au maximum et provoque un déni de service sur une cible fragile. Enfin, il oublie de documenter au fil de l'eau : une cartographie non consignée se perd, et le chapitre 8 montrera qu'un test non documenté n'a pas de valeur.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell), Burp Suite et cible de lab `10.10.0.10`

<Steps steps={[
  { title: "Lire les sources passives", description: "Récupère robots.txt, sitemap.xml et security.txt et note chaque chemin mentionné.", code: "for f in robots.txt sitemap.xml .well-known/security.txt; do echo \"== $f\"; curl -s http://10.10.0.10/$f; done" },
  { title: "Mesurer la réponse « introuvable »", description: "Demande un chemin qui n'existe pas et note la taille et le code renvoyés : ce sera ta référence de filtrage.", code: "curl -s -o /dev/null -w \"%{http_code} %{size_download}\\n\" http://10.10.0.10/nexistepas-123" },
  { title: "Cartographier les répertoires", description: "Lance une découverte de contenu avec plusieurs extensions, y compris les sauvegardes.", code: "gobuster dir -u http://10.10.0.10 -w /usr/share/wordlists/seclists/Discovery/Web-Content/common.txt -x php,txt,bak,old,zip" },
  { title: "Explorer récursivement", description: "Complète avec feroxbuster sur deux niveaux de profondeur.", code: "feroxbuster -u http://10.10.0.10 -w /usr/share/wordlists/seclists/Discovery/Web-Content/common.txt -d 2 -C 404" },
  { title: "Chercher des paramètres cachés", description: "Fuzz les noms de paramètres sur une page dynamique avec calibration automatique des réponses.", code: "ffuf -u 'http://10.10.0.10/page.php?FUZZ=test' -w /usr/share/wordlists/seclists/Discovery/Web-Content/burp-parameter-names.txt -ac" },
  { title: "Identifier la stack technique", description: "Utilise whatweb pour déterminer serveur, langage et versions, puis recoupe avec les cookies.", code: "whatweb -v http://10.10.0.10" },
  { title: "Configurer le scope et naviguer", description: "Dans Burp, ajoute 10.10.0.10 au scope, filtre HTTP history sur le périmètre, puis parcours chaque page découverte avec le navigateur intégré pour alimenter le Site map." },
  { title: "Analyser le JavaScript", description: "Dans le Site map, repère les fichiers .js et recherche-y les chaînes /api/ ; vérifie aussi /swagger.json et /openapi.json." },
  { title: "Comparer deux réponses", description: "Envoie deux réponses différentes (page existante et page introuvable, ou deux échecs de connexion) dans Comparer et analyse les différences." },
  { title: "Documenter la cartographie", description: "Liste chaque page, endpoint et paramètre découvert avec son objectif apparent et les technologies associées, en vue des chapitres d'exploitation." },
]} />

## À retenir

- La reconnaissance se fait en deux temps : passive (robots.txt, security.txt, crt.sh, archives web, moteurs de recherche) puis active (énumération et fuzzing), toujours dans le périmètre autorisé.
- gobuster (dir, dns avec `-do`, vhost), ffuf (filtres `-fc`, `-fs`, `-fw`, `-ac`) et feroxbuster (récursion) énumèrent contenus, sous-domaines, virtual hosts et paramètres.
- Filtrer correctement est la clé : mesure d'abord la réponse « introuvable », puis filtre sur ce qui reste stable.
- Les fichiers de sauvegarde, `.git` exposés, source maps et documentations OpenAPI révèlent code et endpoints cachés.
- Le JavaScript d'une application moderne contient la liste des API qu'il appelle, y compris les routes d'administration.
- Burp : scope dans Target, travail quotidien dans HTTP history et Repeater, Intruder (Sniper, Battering ram, Pitchfork, Cluster bomb) pour automatiser, Comparer pour les différences, Logger pour la trace complète.
- En-têtes, cookies et messages d'erreur révèlent la stack technique, base de la recherche de CVE.

## Questions de révision

1. Quelle différence fais-tu entre reconnaissance passive et active, et pourquoi un sous-domaine trouvé passivement n'est-il pas forcément dans le périmètre ?
2. Que révèlent les journaux de transparence des certificats (crt.sh) et les archives web ?
3. Pourquoi `robots.txt` est-il paradoxalement utile à un attaquant, et à quoi sert `security.txt` ?
4. Qu'est-ce qu'un virtual host, et comment l'énumère-t-on ?
5. Pourquoi faut-il filtrer les résultats de ffuf, et quand préférer `-fw` à `-fs` ?
6. Comment l'analyse des fichiers JavaScript et la recherche de `/openapi.json` aident-elles à découvrir des API cachées ?
7. Explique la différence entre les types d'attaque Sniper, Pitchfork et Cluster bomb d'Intruder.
8. Quels indices révèlent le langage backend d'une cible, et pourquoi un message d'erreur détaillé en production est-il un risque ?
