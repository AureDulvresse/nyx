---
title: SSRF, mauvaises configurations et chaîne d'approvisionnement
chapter: 7
course: web-security
difficulty: intermediate
duration: 75
tags: [web, ssrf, misconfiguration, supply-chain, sbom, cve, en-tetes-securite, owasp-2025]
ceh_modules: ["Module 13 - Hacking Web Servers", "Module 14 - Hacking Web Applications"]
objectives:
  - Comprendre le mécanisme d'une attaque SSRF, ses variantes aveugles et les contournements de filtres les plus courants
  - Expliquer pourquoi le SSRF est critique en environnement cloud et comment IMDSv2 réduit le risque
  - Identifier les erreurs de configuration de sécurité les plus courantes et déployer les en-têtes HTTP de sécurité modernes
  - Sécuriser la chaîne d'approvisionnement logicielle (SBOM, lockfiles, audit de dépendances, signatures)
  - "Prioriser les vulnérabilités connues avec trois référentiels : CVSS 4.0, EPSS et CISA KEV"
  - Reconnaître une mauvaise gestion des conditions exceptionnelles (fail-open, erreurs verbeuses)
---

## Introduction

Ce chapitre regroupe des risques de l'OWASP Top 10 qui ont un point commun : ils ne naissent pas d'une seule ligne de code fautive dans une fonctionnalité métier, mais de la façon dont l'application **interagit avec son environnement** — le réseau interne, le fournisseur cloud, le serveur web, les bibliothèques tierces, et même les situations d'erreur imprévues.

L'édition 2025 de l'OWASP Top 10 a sensiblement remanié ce périmètre, et il est important de connaître les deux numérotations, car tu croiseras encore longtemps des rapports et des outils qui citent l'édition 2021 :

<CompareTable
  titleA="Sujet de ce chapitre"
  titleB="Catégorie OWASP 2025 (correspondance 2021)"
  rows={[
    { a: "Server-Side Request Forgery (SSRF)", b: "Intégré à A01:2025 Broken Access Control (était A10:2021 SSRF)" },
    { a: "Mauvaises configurations de sécurité", b: "A02:2025 Security Misconfiguration (A05:2021) — passe de la 5e à la 2e place" },
    { a: "Composants vulnérables, dépendances compromises", b: "A03:2025 Software Supply Chain Failures (élargit A06:2021 Vulnerable and Outdated Components)" },
    { a: "Erreurs et exceptions mal gérées", b: "A10:2025 Mishandling of Exceptional Conditions — nouvelle catégorie" },
  ]}
/>

La montée de la mauvaise configuration à la deuxième place et l'apparition d'une catégorie dédiée à la chaîne d'approvisionnement reflètent deux réalités de terrain : des déploiements cloud et conteneurisés de plus en plus complexes, et des attaques qui visent désormais les dépendances et les outils de construction plutôt que l'application elle-même.

À la fin de ce chapitre, tu sauras reconnaître et exploiter un SSRF en lab, contourner un filtre naïf pour comprendre pourquoi il échoue, auditer la configuration d'un serveur web, inventorier et auditer les dépendances d'un projet, et prioriser les correctifs avec des critères objectifs.

## SSRF : le serveur manipulé pour émettre une requête

Le **Server-Side Request Forgery** pousse le serveur cible à émettre une requête vers une destination choisie par l'attaquant. La faille naît presque toujours d'une fonctionnalité légitime : aperçu d'un lien, import d'une image par URL, webhook configurable, génération de PDF à partir d'une page, intégration d'un flux RSS. Dès que l'application va chercher une ressource dont l'adresse est influencée par l'utilisateur, la question se pose : **qui contrôle la destination ?**

Pourquoi le SSRF a-t-il rejoint le contrôle d'accès cassé dans l'édition 2025 ? Parce que, fondamentalement, c'est un contournement d'autorisation : l'attaquant n'a pas le droit d'atteindre le réseau interne, mais il emprunte l'identité réseau du serveur, qui, lui, y a accès.

```mermaid
flowchart LR
    A["Attaquant (Internet)"] -->|"url=http://10.0.0.5/admin"| B["Serveur web vulnérable"]
    B -->|"Requête émise par le serveur"| C["Service interne (admin, base, Redis)"]
    B -->|"url=http://169.254.169.254/..."| D["Service de métadonnées cloud"]
    C -->|"Réponse"| B
    D -->|"Identifiants temporaires"| B
    B -->|"Réponse renvoyée (SSRF classique)"| A
```

### Exemple de requête et de réponse

Une fonctionnalité d'aperçu d'image reçoit une URL et renvoie son contenu. En usage normal :

```http
POST /api/preview HTTP/1.1
Host: 10.10.0.10
Content-Type: application/json

{"url": "https://images.exemple.com/chat.jpg"}
```

L'attaquant remplace la destination par un service interne qui n'est pas exposé sur Internet :

```http
POST /api/preview HTTP/1.1
Host: 10.10.0.10
Content-Type: application/json

{"url": "http://127.0.0.1:8080/admin/"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"status": "ok", "content": "<html><title>Console d'administration interne</title>..."}
```

La réponse contient le contenu d'une page que seul le serveur pouvait atteindre : c'est un **SSRF classique** (ou « en écho »), le plus simple à confirmer. L'attaquant peut alors balayer les ports internes en comparant codes de réponse, tailles et temps de réponse : un port fermé répond instantanément par une erreur, un port filtré provoque un délai d'attente, un port ouvert renvoie du contenu.

### SSRF aveugle et détection hors bande

Bien souvent, l'application effectue la requête mais **n'en renvoie pas le contenu** : un webhook qui notifie une URL, un analyseur de liens qui ne stocke qu'un titre, une file de traitement asynchrone. C'est le **SSRF aveugle** (blind SSRF). On le détecte par une technique **hors bande** (out-of-band) : on fournit une URL pointant vers un serveur que l'on contrôle, puis on observe si une requête DNS ou HTTP y arrive.

```text
url=http://ssrf-test-42.mon-serveur-de-lab.example/

Journal du serveur de l'auditeur :
[DNS]  requête A pour ssrf-test-42.mon-serveur-de-lab.example depuis 10.10.0.10
[HTTP] GET / depuis 10.10.0.10  User-Agent: python-requests/2.x
```

Dans Burp Suite Professional, **Burp Collaborator** fournit ce serveur d'écoute clé en main et le scanner l'utilise automatiquement. En édition Community ou en dehors de Burp, on utilise un serveur que l'on maîtrise (un simple `python3 -m http.server` sur une machine du lab suffit) ou un outil libre d'interaction hors bande comme interactsh. L'en-tête `User-Agent` reçu est souvent instructif : il révèle la bibliothèque HTTP utilisée côté serveur.

<CehCallout>
Retiens le principe : un SSRF transforme le serveur en relais de requêtes. Sa gravité ne vient pas de la requête elle-même, mais de la **position réseau** du serveur, qui lui donne accès à des ressources internes et à des services de métadonnées inaccessibles depuis l'extérieur. Dans l'OWASP Top 10 2025, le SSRF est rattaché à A01 Broken Access Control ; dans l'édition 2021, il occupait sa propre catégorie A10.
</CehCallout>

### Le cas du cloud : métadonnées d'instance et affaire Capital One

Le scénario le plus critique concerne le cloud. Sur AWS, GCP et Azure, l'adresse de lien local `169.254.169.254` expose le **service de métadonnées de l'instance** : nom d'hôte, réseau, scripts de démarrage et surtout, quand un rôle est attaché à la machine, des **identifiants temporaires** donnant accès aux API du fournisseur.

```http
GET /latest/meta-data/iam/security-credentials/ HTTP/1.1
Host: 169.254.169.254
```

En 2019, la fuite de données de **Capital One** (plus de cent millions de clients touchés) a suivi exactement ce schéma : un pare-feu applicatif mal configuré a permis un SSRF vers le service de métadonnées AWS, les identifiants du rôle ont été récupérés, puis utilisés pour lire des compartiments de stockage. Cet incident est devenu le cas d'école du SSRF cloud.

Les fournisseurs ont depuis renforcé leurs services de métadonnées :

<CompareTable
  titleA="Fournisseur"
  titleB="Protection du service de métadonnées"
  rows={[
    { a: "AWS (IMDSv2)", b: "Il faut d'abord obtenir un jeton par une requête PUT, puis le passer dans l'en-tête X-aws-ec2-metadata-token. Imposable via HttpTokens=required (IMDSv1 désactivé)" },
    { a: "Google Cloud", b: "Requêtes refusées sans l'en-tête Metadata-Flavor: Google" },
    { a: "Azure", b: "Requêtes refusées sans l'en-tête Metadata: true" },
  ]}
/>

Ces protections fonctionnent parce qu'un SSRF typique ne contrôle que l'URL : il ne peut ni choisir la méthode `PUT`, ni ajouter un en-tête arbitraire. Elles ne sont donc efficaces que si elles sont **imposées** : une instance AWS qui accepte encore IMDSv1 reste exposée.

```bash
# Sur une instance AWS : IMDSv2 exige d'abord un jeton obtenu par PUT…
TOKEN=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" \
  -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
# … puis sa présentation dans un en-tête à chaque lecture
curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/

# Côté défenseur : imposer IMDSv2 sur une instance existante
aws ec2 modify-instance-metadata-options --instance-id i-0123456789abcdef0 \
  --http-tokens required --http-endpoint enabled
```

### Contournements de filtres courants

La plupart des SSRF trouvés en audit ne sont pas « sans protection » : ils sont protégés par un **filtre naïf** sous forme de liste de blocage (« refuser si l'URL contient `127.0.0.1` ou `localhost` »). Connaître les contournements permet de comprendre pourquoi une liste de blocage échoue presque toujours.

<CompareTable
  titleA="Technique de contournement"
  titleB="Exemple et principe"
  rows={[
    { a: "Écritures alternatives d'une IP", b: "127.0.0.1 peut s'écrire 127.1, 2130706433 (décimal), 0x7f000001 (hexadécimal), 0177.0.0.1 (octal) : la plupart des bibliothèques réseau les acceptent" },
    { a: "IPv6", b: "[::1] ou [::ffff:127.0.0.1] désignent la boucle locale sans contenir la chaîne bloquée" },
    { a: "Noms de domaine pointant vers l'interne", b: "Un domaine contrôlé par l'attaquant dont l'enregistrement DNS renvoie 127.0.0.1 ou 169.254.169.254" },
    { a: "Redirections", b: "L'URL fournie pointe vers un serveur externe autorisé qui répond par un 302 vers l'adresse interne ; si le client suit les redirections, le filtre est contourné" },
    { a: "DNS rebinding", b: "Le domaine résout d'abord vers une IP publique (le contrôle passe), puis vers une IP interne au moment de la vraie requête (TTL très court)" },
    { a: "Schémas d'URL exotiques", b: "file:///etc/passwd lit un fichier local ; gopher:// permet de forger des requêtes brutes vers Redis ou SMTP ; dict:// interroge des services texte" },
    { a: "Parseurs d'URL divergents", b: "http://autorise.example@127.0.0.1/ ou des caractères ambigus : le filtre et la bibliothèque HTTP n'interprètent pas l'hôte de la même façon" },
  ]}
/>

Le dernier point est le plus subtil et le plus instructif : si le code **valide** l'URL avec un analyseur et la **récupère** avec un autre, il suffit qu'ils ne s'accordent pas sur ce qu'est « l'hôte » pour que la validation porte sur une chose et la requête sur une autre. La règle défensive en découle : valider ce qui sera réellement contacté, c'est-à-dire l'adresse IP résolue, avec la même bibliothèque que celle qui effectue la requête.

```bash
# En lab uniquement : tester plusieurs écritures de la boucle locale sur le point d'entrée vulnérable
for u in http://127.0.0.1/ http://127.1/ http://2130706433/ http://0x7f000001/ "http://[::1]/"; do
  printf '%-28s ' "$u"
  curl -s -o /dev/null -w "%{http_code} %{size_download}\n" \
    -X POST http://10.10.0.10/api/preview -H 'Content-Type: application/json' \
    -d "{\"url\": \"$u\"}"
done
```

### Défendre contre le SSRF

La défense efficace s'organise en couches :

1. **Liste d'autorisation** plutôt que liste de blocage : n'accepter que les schémas (`https` seulement) et les domaines réellement nécessaires.
2. **Résoudre puis vérifier** : résoudre le nom, refuser toute adresse privée, de bouclage, de lien local (`169.254.0.0/16`), réservée ou IPv6 équivalente, puis **se connecter à l'IP vérifiée** (pour neutraliser le DNS rebinding).
3. **Ne pas suivre les redirections**, ou revalider chaque saut.
4. **Isoler le réseau** : le service qui récupère des URL tourne dans un segment sans accès aux services internes, avec un proxy sortant filtrant (egress).
5. **Durcir les métadonnées** : IMDSv2 obligatoire, rôle cloud au moindre privilège.
6. **Ne pas renvoyer la réponse brute** à l'utilisateur : un aperçu d'image n'a pas besoin de renvoyer du HTML.

```python
# Validation SSRF côté serveur (Python) : résoudre, vérifier, puis se connecter à l'IP vérifiée
import ipaddress, socket
from urllib.parse import urlsplit

HOTES_AUTORISES = {"images.exemple.com", "cdn.exemple.com"}

def destination_sure(url: str) -> str:
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.hostname not in HOTES_AUTORISES:
        raise ValueError("Destination non autorisée")
    ip = ipaddress.ip_address(socket.gethostbyname(parts.hostname))
    if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
        raise ValueError("Adresse interne refusée")
    return str(ip)  # la requête doit ensuite cibler CETTE IP, sans suivre les redirections
```

## Security Misconfiguration : les erreurs classiques

La mauvaise configuration est l'une des découvertes d'audit les plus fréquentes, et sa montée à la **deuxième place de l'édition 2025** (A02:2025, ex-A05:2021) le confirme. Elle résulte rarement d'une erreur de programmation ; elle vient de valeurs par défaut non modifiées, de fonctionnalités de développement laissées actives, d'environnements dupliqués à la main et de services cloud ouverts par commodité.

<CompareTable
  titleA="Erreur de configuration"
  titleB="Risque"
  rows={[
    { a: "Panneau d'administration exposé publiquement", b: "Accès direct si les identifiants par défaut n'ont pas été changés (admin/admin, tomcat/tomcat...)" },
    { a: "Listing de répertoire activé", b: "Révèle l'arborescence complète du site, y compris des sauvegardes et fichiers sensibles non destinés au public" },
    { a: "Mode debug actif en production", b: "Traces complètes, variables d'environnement, voire console interactive permettant l'exécution de code" },
    { a: "En-têtes de sécurité absents", b: "Facilite clickjacking, interception, reniflage de type MIME et exploitation d'un XSS" },
    { a: "Fichiers de gestion de version exposés (.git, .env)", b: "Récupération du code source complet et des secrets (clés d'API, mots de passe de base de données)" },
    { a: "Stockage cloud public (compartiment S3, blob Azure)", b: "Données lisibles, voire modifiables, par n'importe qui connaissant le nom du compartiment" },
    { a: "Analyseur XML acceptant les entités externes", b: "XXE : lecture de fichiers locaux, SSRF (détaillé au chapitre 9)" },
    { a: "Politique CORS trop permissive", b: "Un site tiers peut lire des réponses authentifiées (détaillé au chapitre 10)" },
  ]}
/>

```bash
# En lab : vérifier quelques expositions classiques
curl -s -o /dev/null -w "%{http_code} .git/HEAD\n" http://10.10.0.10/.git/HEAD
curl -s -o /dev/null -w "%{http_code} .env\n" http://10.10.0.10/.env
curl -s http://10.10.0.10/uploads/ | grep -i "index of"
```

Un `.git/HEAD` accessible (code `200` avec un contenu du type `ref: refs/heads/main`) permet de reconstruire tout l'historique du dépôt avec des outils dédiés : c'est souvent une découverte critique, car les secrets supprimés du code restent dans l'historique.

<WarningCallout>
Un mode debug activé en production est l'une des découvertes les plus critiques d'un audit de configuration : certaines consoles de débogage interactives (par exemple le débogueur Werkzeug de Flask lorsqu'il est exposé) permettent l'exécution de code arbitraire sur le serveur. La règle est simple : les fonctionnalités de développement (debug, traces complètes, comptes de test, routes de diagnostic) ne doivent jamais exister en production.
</WarningCallout>

### Les en-têtes de sécurité HTTP modernes

Les en-têtes de réponse ne corrigent pas une faille de code, mais ils activent dans le navigateur des protections qui réduisent fortement l'exploitabilité de nombreuses attaques. Voici les valeurs recommandées par l'OWASP HTTP Headers Cheat Sheet, à adapter à chaque application :

<CompareTable
  titleA="En-tête et valeur recommandée"
  titleB="Effet"
  rows={[
    { a: "Content-Security-Policy: default-src 'self'; frame-ancestors 'none'; object-src 'none'", b: "Restreint les sources de scripts et ressources (limite l'impact d'un XSS, chapitre 4) ; frame-ancestors interdit l'intégration dans un cadre (clickjacking, chapitre 10)" },
    { a: "Strict-Transport-Security: max-age=63072000; includeSubDomains; preload", b: "HSTS : impose HTTPS pendant deux ans, empêche la rétrogradation vers HTTP" },
    { a: "X-Content-Type-Options: nosniff", b: "Interdit au navigateur de deviner le type d'un fichier (un upload texte ne sera pas exécuté comme script)" },
    { a: "Referrer-Policy: strict-origin-when-cross-origin", b: "Évite de transmettre l'URL complète (et ses paramètres sensibles) aux sites tiers" },
    { a: "Permissions-Policy: geolocation=(), camera=(), microphone=()", b: "Désactive les fonctionnalités du navigateur dont le site n'a pas besoin (remplace Feature-Policy)" },
    { a: "Cross-Origin-Opener-Policy: same-origin", b: "Isole la fenêtre des pages ouvertes depuis d'autres origines (attaques de type XS-Leaks)" },
    { a: "X-Frame-Options: DENY", b: "Ancien équivalent de frame-ancestors, conservé pour les vieux navigateurs" },
    { a: "X-XSS-Protection : ne pas définir", b: "En-tête obsolète : le filtre XSS des navigateurs a été retiré et pouvait lui-même introduire des failles" },
  ]}
/>

Comparons une réponse avant et après durcissement :

```http
HTTP/1.1 200 OK
Server: Apache/2.4.41 (Ubuntu)
X-Powered-By: PHP/7.4.3
Set-Cookie: PHPSESSID=8f2c1a; path=/
Content-Type: text/html
```

```http
HTTP/1.1 200 OK
Server: Apache
Set-Cookie: __Host-session=8f2c1a; Path=/; Secure; HttpOnly; SameSite=Lax
Content-Type: text/html; charset=utf-8
Content-Security-Policy: default-src 'self'; frame-ancestors 'none'; object-src 'none'
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), camera=(), microphone=()
Cross-Origin-Opener-Policy: same-origin
```

La première réponse divulgue des versions précises (PHP 7.4 n'est plus maintenu), pose un cookie sans protection et n'active aucune défense du navigateur. La seconde masque les versions, durcit le cookie (attributs détaillés au chapitre 5) et active les protections principales.

```apache
# Extrait de configuration Apache : masquer les versions et ajouter les en-têtes
ServerTokens Prod
ServerSignature Off
Options -Indexes
Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains"
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Content-Security-Policy "default-src 'self'; frame-ancestors 'none'; object-src 'none'"
Header always unset X-Powered-By
```

<TipCallout>
Une CSP ne se déploie jamais d'un bloc sur une application existante : commence par l'en-tête `Content-Security-Policy-Report-Only`, qui signale les violations sans rien bloquer, corrige ce qui casse, puis passe en mode bloquant. Et durcis la configuration par **automatisation** (fichiers de configuration versionnés, images de conteneur, Infrastructure as Code) : une configuration refaite à la main dérive toujours entre la recette et la production.
</TipCallout>

## A10:2025 — Mauvaise gestion des conditions exceptionnelles

La nouveauté la plus originale de l'édition 2025 est la catégorie **A10:2025 Mishandling of Exceptional Conditions**. Elle regroupe les défauts qui apparaissent quand le programme rencontre une situation anormale : entrée inattendue, ressource indisponible, délai dépassé, exception non prévue. L'OWASP note qu'elle compte peu d'occurrences dans les données, mais des scores moyens d'exploitabilité et d'impact parmi les plus élevés.

Trois motifs reviennent constamment :

- **L'échec ouvert (fail-open)** : en cas d'erreur, le code accorde l'accès au lieu de le refuser.
- **Les erreurs verbeuses** : une exception non interceptée renvoie une trace complète, des requêtes SQL, des chemins de fichiers ou des secrets.
- **L'état incohérent** : une transaction interrompue au milieu laisse les données dans un état exploitable (paiement débité mais commande non créée, ou l'inverse).

```python
# VULNÉRABLE : échec ouvert — si le service d'autorisation tombe, tout le monde passe
def peut_acceder(utilisateur, ressource):
    try:
        return service_authz.verifier(utilisateur, ressource)
    except Exception:
        return True   # « pour ne pas bloquer les utilisateurs »… et les attaquants

# CORRIGÉ : échec fermé, erreur journalisée, réponse générique
def peut_acceder(utilisateur, ressource):
    try:
        return service_authz.verifier(utilisateur, ressource)
    except Exception:
        journal.exception("Échec du service d'autorisation")
        return False
```

Côté offensif, on provoque ces conditions en envoyant ce que l'application n'attend pas : un tableau là où une chaîne est attendue (`id[]=1`), un JSON mal formé, une valeur négative ou gigantesque, un en-tête `Content-Type` incohérent, un paramètre absent. On observe alors les codes `500`, les traces et les comportements incohérents.

```http
GET /api/commandes?id[]=1 HTTP/1.1
Host: 10.10.0.10

HTTP/1.1 500 Internal Server Error
Content-Type: text/html

TypeError: Argument 1 passed to CommandeRepository::find() must be of the type int, array given,
called in /var/www/app/src/Controller/CommandeController.php on line 42
```

Cette réponse révèle le langage, le chemin absolu du code et la structure interne. La défense : un gestionnaire d'erreurs global qui renvoie un message générique avec un identifiant de corrélation, journalise le détail côté serveur, et un principe de **refus par défaut** dans toute décision de sécurité.

## Chaîne d'approvisionnement logicielle et composants vulnérables

Une application moderne est majoritairement composée de code qu'elle n'a pas écrit : frameworks, bibliothèques, images de conteneur, actions de CI/CD. La catégorie **A03:2025 Software Supply Chain Failures** élargit l'ancienne A06:2021 (« composants vulnérables et obsolètes ») : le risque n'est plus seulement d'utiliser une version contenant une CVE connue, mais aussi d'intégrer une dépendance **volontairement piégée** ou de construire le logiciel avec une chaîne compromise.

<CompareTable
  titleA="Incident réel"
  titleB="Ce qu'il enseigne"
  rows={[
    { a: "Log4Shell (CVE-2021-44228, décembre 2021)", b: "Une bibliothèque de journalisation Java présente partout permettait l'exécution de code à distance ; beaucoup d'organisations ne savaient même pas où elle était utilisée" },
    { a: "Porte dérobée xz-utils (CVE-2024-3094, mars 2024)", b: "Un contributeur a gagné la confiance du projet pendant des mois avant d'insérer une porte dérobée dans les archives de publication ; découverte de justesse avant une diffusion massive" },
    { a: "Ver npm Shai-Hulud (septembre 2025)", b: "Des paquets npm compromis volaient les jetons des développeurs puis republiaient automatiquement des versions piégées d'autres paquets : une propagation de type ver dans un registre" },
    { a: "Typosquatting", b: "Paquets malveillants au nom proche d'un paquet populaire (une lettre inversée ou ajoutée), installés par erreur de frappe" },
  ]}
/>

### Inventorier : le SBOM

On ne protège pas ce qu'on ne connaît pas. Un **SBOM** (Software Bill of Materials) est l'inventaire exhaustif et lisible par machine des composants d'un logiciel, avec leurs versions et leurs licences. Deux formats standards dominent : **CycloneDX** (projet OWASP) et **SPDX** (Linux Foundation, norme ISO/IEC 5962). Le jour où une CVE comme Log4Shell est publiée, une organisation dotée de SBOM sait en quelques minutes quelles applications sont concernées.

### Auditer les dépendances

```bash
# Node.js : vulnérabilités connues des dépendances (lockfile requis)
npm audit --omit=dev
# Installation reproductible, strictement conforme au lockfile
npm ci

# Python : audit des dépendances installées ou d'un fichier de requirements
pip-audit -r requirements.txt

# Multi-écosystèmes, base de données OSV (Google, open source)
osv-scanner scan source -r .

# Générer un SBOM CycloneDX d'un projet Node.js
npx @cyclonedx/cyclonedx-npm --output-file sbom.json
```

Pour un suivi dans la durée, **OWASP Dependency-Track** importe les SBOM de toutes les applications et alerte dès qu'une nouvelle vulnérabilité touche un composant inventorié.

Les autres bonnes pratiques de la chaîne d'approvisionnement :

- **Lockfiles** (`package-lock.json`, `poetry.lock`) versionnés et installations reproductibles (`npm ci`) : on installe exactement ce qui a été audité.
- **Épingler les versions** des images de conteneur et des actions de CI, et limiter les scripts d'installation automatiques (`npm ci --ignore-scripts` quand c'est possible).
- **Vérifier les signatures et la provenance** : l'écosystème **Sigstore** (cosign) permet de signer et vérifier images et artefacts ; les registres npm et PyPI proposent des attestations de provenance.
- **Protéger les comptes de publication** (MFA, jetons à portée réduite) : Shai-Hulud se propageait précisément grâce à des jetons volés.
- **Laisser décanter** les nouvelles versions quelques jours avant de les adopter automatiquement, et surveiller les dépendances nouvellement ajoutées.

### Évaluer et prioriser les CVE

Un audit de dépendances sur une application réelle remonte souvent des dizaines de vulnérabilités. Tout corriger immédiatement est impossible ; il faut prioriser.

<Steps steps={[
  { title: "Identifier le composant et sa version", description: "Déterminer précisément la version déployée (SBOM, lockfile, en-têtes, fingerprinting du chapitre 2) : une CVE concerne des plages de versions précises." },
  { title: "Rechercher les CVE associées", description: "Consulter la base NVD (nvd.nist.gov), OSV.dev ou l'avis de sécurité de l'éditeur ; searchsploit indique si un exploit public existe pour une version donnée." },
  { title: "Évaluer la gravité (CVSS 4.0)", description: "Le CVSS 4.0 (FIRST, novembre 2023) attribue un score de 0 à 10 selon le vecteur d'attaque, la complexité, les privilèges, l'interaction et l'impact (détails au chapitre 8)." },
  { title: "Prioriser avec EPSS et CISA KEV", description: "L'EPSS estime la probabilité d'exploitation dans les 30 jours ; le catalogue CISA KEV liste les vulnérabilités dont l'exploitation est avérée. Une CVE présente au KEV passe devant une CVE au CVSS plus élevé jamais exploitée." },
  { title: "Vérifier l'exposition réelle", description: "La fonction vulnérable est-elle appelée ? Le composant est-il exposé à Internet ? Cette analyse de contexte affine encore la priorité." },
  { title: "Corriger ou atténuer", description: "Mettre à jour vers une version corrigée ; à défaut, appliquer une atténuation temporaire (désactivation de la fonction, règle WAF) documentée avec une échéance." },
]} />

```bash
# Rechercher des exploits publics pour une version identifiée (base Exploit-DB locale)
searchsploit apache 2.4.49
```

<AuditCallout>
La gestion des correctifs (patch management) est l'une des mesures les plus rentables en cybersécurité : la majorité des compromissions via composants vulnérables exploitent des CVE publiées depuis des mois, pas des zero-days. Combiner CVSS 4.0 (gravité), EPSS (probabilité d'exploitation) et le catalogue CISA KEV (exploitation avérée) permet de corriger d'abord ce qui compte vraiment. La gestion des vulnérabilités techniques est un contrôle explicite de l'ISO/IEC 27001:2022 (annexe A, contrôle 8.8) et la gestion des risques de la chaîne d'approvisionnement figure dans la fonction Govern du NIST CSF 2.0.
</AuditCallout>

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "SSRF", attack: "Manipuler une URL pour viser des ressources internes ou les métadonnées cloud, contourner les filtres par écritures alternatives d'IP, redirections ou DNS rebinding", defense: "Liste d'autorisation, vérification de l'IP résolue, pas de redirections, isolement réseau sortant, IMDSv2 imposé" },
  { phase: "SSRF aveugle", attack: "Confirmer la faille par une interaction DNS/HTTP hors bande", defense: "Filtrage sortant (egress) et journalisation des connexions émises par les serveurs" },
  { phase: "Misconfiguration", attack: "Exploiter debug, listing, .git exposé, identifiants par défaut, stockage cloud public", defense: "Configuration automatisée et versionnée, revue régulière, en-têtes de sécurité, désactivation du debug" },
  { phase: "Conditions exceptionnelles", attack: "Provoquer des erreurs pour obtenir des traces ou un échec ouvert", defense: "Gestionnaire d'erreurs global, messages génériques, refus par défaut" },
  { phase: "Chaîne d'approvisionnement", attack: "Exploiter une CVE connue ou publier un paquet piégé (typosquatting, compte compromis)", defense: "SBOM, audit continu des dépendances, lockfiles, signatures, priorisation CVSS/EPSS/KEV" },
]} />

## Erreurs fréquentes

Côté SSRF, l'erreur la plus répandue est la **liste de blocage** : bloquer `127.0.0.1` et `localhost` en oubliant `127.1`, IPv6, les redirections et les domaines qui résolvent vers l'interne. Vient ensuite la validation de l'URL **avant** la résolution DNS, qui laisse la porte ouverte au DNS rebinding, puis l'oubli du service de métadonnées cloud, et le fait de conclure trop vite à l'absence de faille parce que la réponse n'est pas renvoyée (SSRF aveugle).

Côté configuration, le mode debug laissé actif « le temps de la mise en production » devient permanent ; on copie une CSP trouvée en ligne sans la tester (elle casse le site et finit supprimée) ; on garde `X-XSS-Protection` en croyant qu'il protège.

Côté dépendances, on traite toutes les CVE avec la même urgence, on se noie et on finit par ne rien corriger ; la priorisation par EPSS et KEV résout précisément ce problème. On installe avec `npm install` en CI au lieu de `npm ci`, ce qui rend les builds non reproductibles. Enfin, on considère qu'une application bien codée est à l'abri, en ignorant que ses dépendances portent l'essentiel du risque.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell), cible de lab 10.10.0.10 (observation, exploitation contrôlée, durcissement et vérification)

<Steps steps={[
  { title: "Auditer les en-têtes de sécurité", description: "Récupère les en-têtes de réponse et compare-les au tableau de ce chapitre : note les en-têtes absents et les versions divulguées.", code: "curl -sI http://10.10.0.10 | grep -iE 'server|x-powered-by|content-security|strict-transport|x-content-type|referrer-policy|permissions-policy|set-cookie'" },
  { title: "Chercher des fichiers exposés", description: "Vérifie si le dépôt Git ou le fichier d'environnement sont accessibles depuis le web.", code: "for f in .git/HEAD .env server-status; do curl -s -o /dev/null -w \"%{http_code} $f\\n\" http://10.10.0.10/$f; done" },
  { title: "Repérer une fonctionnalité d'import d'URL", description: "Dans Burp, identifie une requête contenant une URL en paramètre (aperçu, import, webhook) et envoie-la dans Repeater." },
  { title: "Confirmer le SSRF", description: "Remplace l'URL par une adresse de bouclage puis par un port interne, et compare codes, tailles et temps de réponse. Si rien n'est renvoyé, lance un serveur d'écoute sur ta Kali et vérifie si la cible s'y connecte.", code: "python3 -m http.server 8000" },
  { title: "Tester la robustesse du filtre", description: "Rejoue la requête avec 127.1, la forme décimale 2130706433 et [::1] : si l'une passe alors que 127.0.0.1 est refusée, le filtre est une liste de blocage naïve." },
  { title: "Identifier la version d'un composant", description: "Détermine la version exacte du serveur et des technologies déployées en vue d'une recherche de CVE.", code: "whatweb -v http://10.10.0.10" },
  { title: "Évaluer une CVE", description: "Pour la version identifiée, recherche une CVE associée et note son score CVSS, sa valeur EPSS et sa présence éventuelle au catalogue CISA KEV.", code: "searchsploit apache 2.4" },
  { title: "Durcir et vérifier", description: "Dans la configuration du lab, désactive le debug et le listing, ajoute les en-têtes manquants et une liste d'autorisation pour l'import d'URL ; rejoue les étapes 1, 2 et 5 et confirme que les expositions ont disparu." },
]} />

## À retenir

- Dans l'OWASP Top 10 2025, le SSRF est intégré à A01 Broken Access Control (ex-A10:2021), la mauvaise configuration monte en A02 (ex-A05:2021) et A03 Software Supply Chain Failures élargit l'ancienne A06:2021.
- Le SSRF transforme le serveur en relais : sa gravité vient de sa position réseau, en particulier de l'accès aux métadonnées cloud (`169.254.169.254`), comme l'a montré l'affaire Capital One.
- Les listes de blocage SSRF se contournent (écritures alternatives d'IP, IPv6, redirections, DNS rebinding, schémas exotiques) : il faut une liste d'autorisation, vérifier l'IP résolue et imposer IMDSv2.
- Le SSRF aveugle se détecte hors bande, par une interaction DNS ou HTTP vers un serveur contrôlé par l'auditeur.
- Les en-têtes de sécurité modernes (CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP, frame-ancestors) activent des protections du navigateur ; X-XSS-Protection est obsolète.
- A10:2025 Mishandling of Exceptional Conditions : un système doit échouer fermé et ne jamais exposer ses erreurs internes.
- SBOM, audit continu des dépendances, lockfiles et signatures protègent la chaîne d'approvisionnement ; CVSS 4.0, EPSS et CISA KEV permettent de prioriser les correctifs.

## Questions de révision

1. Pourquoi l'OWASP a-t-il rattaché le SSRF à la catégorie Broken Access Control dans l'édition 2025 ?
2. Pourquoi l'adresse `169.254.169.254` est-elle une cible privilégiée en SSRF, et comment IMDSv2 réduit-il ce risque ?
3. Cite trois façons de contourner un filtre SSRF fondé sur une liste de blocage, et la défense qui les neutralise toutes.
4. Comment détecte-t-on un SSRF aveugle ?
5. Quels en-têtes de sécurité HTTP déploierais-tu sur une nouvelle application, et pourquoi ne faut-il plus utiliser X-XSS-Protection ?
6. Qu'est-ce qu'un échec ouvert (fail-open), et à quelle catégorie de l'OWASP Top 10 2025 se rattache-t-il ?
7. Qu'est-ce qu'un SBOM, et en quoi aurait-il aidé une organisation le jour de la publication de Log4Shell ?
8. À quoi servent respectivement le CVSS 4.0, l'EPSS et le catalogue CISA KEV pour prioriser les correctifs ?
