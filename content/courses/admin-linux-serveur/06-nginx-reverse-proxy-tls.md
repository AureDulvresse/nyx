---
title: "Services web : nginx, reverse proxy et TLS"
chapter: 6
course: admin-linux-serveur
difficulty: intermediate
duration: 70
tags: [nginx, reverse-proxy, tls, certbot, lets-encrypt, acme, hsts, selinux, http2]
objectives:
  - Comprendre l'organisation de la configuration nginx sur Debian, Ubuntu et RHEL
  - Publier un site statique et une application derrière nginx en reverse proxy
  - Obtenir et renouveler automatiquement des certificats TLS avec certbot et Let's Encrypt
  - Appliquer une configuration TLS moderne et des en-têtes de sécurité, puis la vérifier
  - Diagnostiquer les erreurs courantes (502, 504, SELinux, permissions) à partir des journaux
---

## Introduction

Une grande partie des serveurs Linux du monde servent du web : sites institutionnels, API, applications métier, tableaux de bord internes. Et même quand l'application est écrite en Python, Node.js, Java ou PHP, elle est presque toujours placée **derrière un serveur web frontal** qui reçoit les connexions des clients, gère le chiffrement TLS, sert les fichiers statiques et transmet le reste à l'application. Ce rôle de **reverse proxy** est l'un des plus courants qu'un administrateur ait à configurer.

Ce chapitre utilise **nginx**, le serveur le plus répandu dans ce rôle, présent dans les dépôts des trois distributions du cours. Les principes (hôtes virtuels, reverse proxy, TLS automatisé, en-têtes de sécurité) se transposent directement à Apache httpd, Caddy ou HAProxy. La sécurité applicative elle-même (injections, XSS, contrôle d'accès) est l'objet des cours **Sécurité Web** et **Sécurité des applications et des API** ; ici, tu es responsable de la couche qui les héberge.

À la fin de ce chapitre, tu sauras publier un site et une application, obtenir et renouveler des certificats sans intervention, appliquer une configuration TLS moderne et diagnostiquer les erreurs les plus fréquentes.

## Le rôle du reverse proxy

```mermaid
flowchart LR
    C[Clients<br/>navigateurs, applications] -->|HTTPS 443| N[nginx<br/>TLS, statique, en-têtes,<br/>limitation de débit, journaux]
    N -->|HTTP 127.0.0.1:8000| A1[Application Python<br/>Gunicorn]
    N -->|HTTP 127.0.0.1:3000| A2[Application Node.js]
    N --> S[(Fichiers statiques<br/>/srv/www)]
    A1 --> DB[(PostgreSQL)]
```

Le reverse proxy apporte plusieurs bénéfices :

- **Un seul point de terminaison TLS** : les certificats et la configuration cryptographique sont gérés à un endroit, par l'administrateur, et non dans chaque application.
- **L'application n'est pas exposée** : elle écoute sur `127.0.0.1` ou un réseau interne, et seul nginx est joignable depuis l'extérieur.
- **Performances** : nginx sert les fichiers statiques bien plus efficacement que l'application, compresse les réponses et gère des milliers de connexions lentes sans bloquer l'application.
- **Contrôle** : limitation de débit, taille maximale des requêtes, en-têtes de sécurité, journalisation homogène.

## Installer et organiser nginx

```bash
# Debian / Ubuntu
sudo apt install nginx
# RHEL / AlmaLinux / Rocky
sudo dnf install nginx && sudo systemctl enable --now nginx

nginx -v
systemctl status nginx --no-pager
```

Les versions diffèrent selon les distributions : Debian 13 et RHEL 10 fournissent nginx 1.26, Ubuntu 24.04 la version 1.24. Cette différence a une conséquence concrète, vue plus loin, sur la syntaxe d'activation de HTTP/2.

La configuration est découpée en fichiers, mais l'organisation n'est pas la même partout :

<CompareTable
  titleA="Debian et Ubuntu"
  titleB="RHEL et dérivés"
  rows={[
    { a: "Fichier principal : /etc/nginx/nginx.conf", b: "Fichier principal : /etc/nginx/nginx.conf" },
    { a: "Sites dans /etc/nginx/sites-available/, activés par un lien symbolique dans sites-enabled/", b: "Sites dans /etc/nginx/conf.d/*.conf, actifs dès qu'ils existent" },
    { a: "Fragments réutilisables dans /etc/nginx/snippets/", b: "Fragments dans /etc/nginx/default.d/ ou un répertoire à créer" },
    { a: "Utilisateur des processus : www-data", b: "Utilisateur des processus : nginx" },
    { a: "Racine par défaut : /var/www/html", b: "Racine par défaut : /usr/share/nginx/html" },
  ]}
/>

Une configuration nginx est faite de **blocs** imbriqués : `http` contient des blocs `server` (un par site ou hôte virtuel), qui contiennent des blocs `location` (un par chemin d'URL). nginx choisit le bloc `server` d'après l'adresse, le port et l'en-tête `Host` de la requête (`server_name`).

```bash
# Le réflexe absolu : tester la configuration avant tout rechargement
sudo nginx -t
# Recharger sans couper les connexions en cours
sudo systemctl reload nginx
# Voir la configuration complète effectivement chargée (tous les include résolus)
sudo nginx -T | less
```

## Publier un site statique

```nginx
# /etc/nginx/sites-available/docs.example.org  (Debian/Ubuntu)
server {
    listen 80;
    listen [::]:80;
    server_name docs.example.org;

    root /srv/www/docs;
    index index.html;

    access_log /var/log/nginx/docs.access.log;
    error_log  /var/log/nginx/docs.error.log warn;

    location / {
        try_files $uri $uri/ =404;    # jamais de passage à un interpréteur pour un fichier absent
    }

    # Ne jamais servir les fichiers cachés (.git, .env…)
    location ~ /\. {
        deny all;
    }
}
```

```bash
sudo mkdir -p /srv/www/docs && echo '<h1>Documentation</h1>' | sudo tee /srv/www/docs/index.html
sudo ln -s /etc/nginx/sites-available/docs.example.org /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
curl -H 'Host: docs.example.org' http://127.0.0.1/
```

Le bloc `location ~ /\.` bloque un incident classique : un répertoire `.git` ou un fichier `.env` déployé avec le site, qui révèle le code source ou des mots de passe à quiconque connaît le chemin.

Pense aussi à masquer la version de nginx dans les réponses avec `server_tokens off;` dans le bloc `http`, et à supprimer le site par défaut (`sites-enabled/default`) qui répond à toute requête sans `Host` reconnu.

## nginx en reverse proxy

Reprenons l'application `facturation` du chapitre 2, qui écoute sur `127.0.0.1:8000`.

```nginx
# /etc/nginx/sites-available/facturation.example.org
upstream facturation_app {
    server 127.0.0.1:8000;
    keepalive 16;                       # réutiliser les connexions vers l'application
}

server {
    listen 80;
    listen [::]:80;
    server_name facturation.example.org;

    client_max_body_size 20m;           # taille maximale des envois (factures PDF)

    # Fichiers statiques servis directement par nginx
    location /static/ {
        alias /opt/facturation/static/;
        expires 7d;
        access_log off;
    }

    location / {
        proxy_pass http://facturation_app;
        proxy_http_version 1.1;
        proxy_set_header Connection "";

        # Transmettre à l'application l'identité réelle du client et la requête d'origine
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_connect_timeout 5s;
        proxy_read_timeout    60s;
    }
}
```

Les en-têtes `X-Forwarded-*` sont essentiels : sans eux, l'application voit toutes les requêtes venir de `127.0.0.1`, génère des liens en `http://` au lieu de `https://`, et ses journaux ne permettent plus d'identifier un attaquant. Côté application, il faut en contrepartie **ne faire confiance à ces en-têtes que s'ils viennent du proxy** (réglage *trusted proxies* du framework) : sinon, un client peut forger un `X-Forwarded-For` pour usurper une adresse IP.

Pour une application qui utilise les **WebSockets** (terminal web, notifications en temps réel), il faut transmettre la demande de changement de protocole :

```nginx
location /ws/ {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 1h;
}
```

### Limiter le débit

```nginx
# Dans le bloc http : une zone mémoire de 10 Mo, 5 requêtes par seconde par adresse IP
limit_req_zone $binary_remote_addr zone=connexion:10m rate=5r/s;

# Dans le server : appliquer sur la page de connexion, avec une petite rafale tolérée
location = /login {
    limit_req zone=connexion burst=10 nodelay;
    limit_req_status 429;
    proxy_pass http://facturation_app;
}
```

La limitation de débit ne remplace pas une protection applicative contre la force brute, mais elle ralentit fortement les attaques automatisées et protège l'application des pics.

## TLS automatisé avec Let's Encrypt et certbot

### ACME en deux mots

**Let's Encrypt** est une autorité de certification gratuite et automatisée. Le protocole **ACME** (RFC 8555) permet à un client comme **certbot** de prouver qu'il contrôle un nom de domaine, puis d'obtenir un certificat sans intervention humaine. Deux méthodes de preuve sont courantes :

- **HTTP-01** : l'autorité demande un fichier précis sur `http://ton-domaine/.well-known/acme-challenge/`. Le port 80 doit être joignable depuis Internet.
- **DNS-01** : on publie un enregistrement TXT dans le DNS du domaine. Indispensable pour un certificat *wildcard* (`*.example.org`) ou un serveur interne non joignable depuis Internet ; demande un accès automatisable au DNS.

```bash
# Installation : via la distribution (Debian/Ubuntu, ou EPEL sur RHEL) ou via snap (méthode recommandée par l'EFF)
sudo apt install certbot python3-certbot-nginx

# Obtenir un certificat et laisser certbot modifier le bloc server correspondant
sudo certbot --nginx -d facturation.example.org --agree-tos -m admin@example.org --no-eff-email

# Lister les certificats, leurs domaines et dates d'expiration
sudo certbot certificates

# Tester le renouvellement sans rien changer
sudo certbot renew --dry-run

# Le renouvellement est automatique via un timer systemd (paquet Debian) ou le timer du snap
systemctl list-timers | grep -i certbot
```

Les certificats sont stockés dans `/etc/letsencrypt/live/<domaine>/` : `fullchain.pem` (certificat et chaîne intermédiaire, à donner à nginx) et `privkey.pem` (la clé privée, lisible par root seulement). Pour que nginx prenne en compte un certificat renouvelé, certbot doit le recharger : avec le plugin nginx c'est automatique ; sinon, ajoute un script dans `/etc/letsencrypt/renewal-hooks/deploy/` qui exécute `systemctl reload nginx`.

### Des certificats de plus en plus courts

La durée de vie des certificats publics raccourcit, et c'est un changement important pour les administrateurs. Le CA/Browser Forum, qui fixe les règles communes des autorités et des navigateurs, a adopté une réduction progressive jusqu'à **47 jours maximum à partir de mars 2029**. Let's Encrypt, qui délivre des certificats de 90 jours, a annoncé un passage à **64 jours en février 2027 puis 45 jours en février 2028**, et propose déjà en option un profil de 45 jours ainsi que des certificats de six jours.

La conséquence est simple : **tout renouvellement manuel devient intenable**. Un renouvellement à intervalle fixe (par exemple « tous les 60 jours ») cessera même de fonctionner avec des certificats de 45 jours. Les clients ACME récents s'appuient sur **ARI** (*ACME Renewal Information*), qui laisse l'autorité indiquer le bon moment pour renouveler ; à défaut, la règle est de renouveler aux deux tiers de la durée de vie. Let's Encrypt a aussi cessé en 2025 d'envoyer des courriels d'avertissement d'expiration : **c'est ta supervision qui doit surveiller les dates d'expiration** (chapitre 7).

<WarningCallout>
La clé privée d'un certificat est le secret le plus sensible du serveur web : avec elle, un attaquant peut se faire passer pour ton site. Elle doit rester lisible par root seulement, ne jamais être copiée dans un dépôt Git ni envoyée par messagerie, et être exclue des sauvegardes non chiffrées. En cas de doute sur sa compromission, révoque le certificat (`certbot revoke`) et génère une nouvelle clé.
</WarningCallout>

## Une configuration TLS moderne

Le générateur de configuration de Mozilla (*Mozilla SSL Configuration Generator*) est la référence pratique pour une configuration à jour. Son profil « intermediate », adapté à la grande majorité des sites publics, n'autorise que **TLS 1.2 et TLS 1.3**. Voici un bloc complet, avec redirection HTTP vers HTTPS :

```nginx
# Redirection de tout le trafic HTTP vers HTTPS (sauf le défi ACME, géré par certbot)
server {
    listen 80;
    listen [::]:80;
    server_name facturation.example.org;
    location /.well-known/acme-challenge/ { root /var/www/letsencrypt; }
    location / { return 301 https://$host$request_uri; }
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;                              # nginx 1.25.1 et plus (Debian 13, RHEL 10)
    # Sur Ubuntu 24.04 (nginx 1.24) : écrire « listen 443 ssl http2; » à la place
    server_name facturation.example.org;

    ssl_certificate     /etc/letsencrypt/live/facturation.example.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/facturation.example.org/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;         # laisser le client choisir parmi des suites toutes robustes
    ssl_session_timeout 1d;
    ssl_session_cache shared:TLS:10m;
    ssl_session_tickets off;

    # En-têtes de sécurité
    add_header Strict-Transport-Security "max-age=63072000" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header X-Frame-Options "DENY" always;

    location / {
        proxy_pass http://facturation_app;
        # ... en-têtes proxy comme plus haut ...
    }
}
```

Quelques points d'attention :

- **HSTS** (`Strict-Transport-Security`) ordonne au navigateur de n'utiliser que HTTPS pendant la durée indiquée (ici deux ans). C'est une protection forte contre le déclassement vers HTTP, mais elle est difficile à annuler : commence par une durée courte (une journée), vérifie que tous les sous-domaines concernés fonctionnent en HTTPS, puis allonge.
- Une directive `add_header` dans un bloc `location` **annule** celles héritées du bloc `server`. Si tu ajoutes un en-tête dans une `location`, répète-y les autres, ou regroupe-les dans un fragment inclus partout.
- La **politique de sécurité du contenu** (`Content-Security-Policy`) dépend de l'application : elle se définit avec les développeurs, pas à l'aveugle.
- L'agrafage OCSP (*OCSP stapling*) n'a plus d'intérêt avec Let's Encrypt, qui a arrêté son service OCSP en 2025 ; supprime ces directives des anciennes configurations.

```bash
# Vérifier la chaîne, le protocole et la date d'expiration depuis le serveur lui-même
openssl s_client -connect facturation.example.org:443 -servername facturation.example.org </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates
# Vérifier qu'un protocole obsolète est refusé
openssl s_client -connect facturation.example.org:443 -tls1_1 </dev/null
# Vérifier les en-têtes renvoyés
curl -sI https://facturation.example.org | grep -iE 'strict-transport|x-content|referrer'
```

Pour un site public, des services en ligne comme SSL Labs (Qualys) ou des outils en ligne de commande comme `testssl.sh` donnent une évaluation détaillée.

<AuditCallout>
Une revue de configuration d'un serveur web vérifie au minimum : protocoles (TLS 1.2 et 1.3 seulement), certificat valide et renouvelé automatiquement, redirection HTTP vers HTTPS, HSTS, absence de version affichée (`server_tokens off`), fichiers cachés inaccessibles, application non exposée directement, journaux d'accès conservés. Chacun de ces points se vérifie en quelques commandes : intègre-les à ta procédure de mise en production.
</AuditCallout>

## Le cas RHEL : SELinux et le reverse proxy

Sur RHEL et ses dérivés, SELinux est actif par défaut et nginx tourne dans le domaine `httpd_t`. Deux erreurs surprennent systématiquement les administrateurs venant de Debian :

1. **nginx ne peut pas se connecter à l'application** (erreur 502) alors que tout semble correct : la politique interdit par défaut à `httpd_t` d'ouvrir des connexions réseau sortantes.
2. **nginx ne peut pas lire un site placé dans `/srv/www`** (erreur 403) : les fichiers n'ont pas le contexte `httpd_sys_content_t`.

```bash
# 1. Autoriser nginx à se connecter à des applications en arrière-plan
sudo setsebool -P httpd_can_network_connect on

# 2. Étiqueter durablement un répertoire de contenu web, puis appliquer
sudo semanage fcontext -a -t httpd_sys_content_t '/srv/www(/.*)?'
sudo restorecon -Rv /srv/www

# 3. Si nginx doit écouter sur un port non standard (ex. 8443)
sudo semanage port -a -t http_port_t -p tcp 8443

# Diagnostic : les refus SELinux récents et leur explication
sudo ausearch -m AVC -ts recent
sudo ausearch -m AVC -ts recent | audit2why
```

<WarningCallout>
Face à une erreur SELinux, la mauvaise réponse est `setenforce 0` ou désactiver SELinux « pour que ça marche ». La bonne réponse est de lire le refus avec `ausearch` et `audit2why`, puis d'appliquer le réglage prévu (booléen, contexte de fichier, port). Le chapitre 8 revient sur l'administration de SELinux et d'AppArmor.
</WarningCallout>

## Lire les journaux et diagnostiquer

Les journaux de nginx sont dans `/var/log/nginx/` : `access.log` (une ligne par requête) et `error.log` (les problèmes). Ce sont des fichiers texte classiques, tournés par logrotate (chapitre 7).

```bash
# Erreurs récentes
sudo tail -n 50 /var/log/nginx/error.log
# Codes de réponse les plus fréquents
sudo awk '{print $9}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head
# Adresses IP les plus actives
sudo awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head
# Requêtes en erreur serveur (5xx) avec leur URL
sudo awk '$9 ~ /^5/ {print $4, $7, $9}' /var/log/nginx/access.log | tail
```

| Symptôme | Cause probable | Vérification |
| --- | --- | --- |
| 502 Bad Gateway | L'application est arrêtée, écoute ailleurs, ou SELinux bloque la connexion | `systemctl status` de l'application, `ss -tlnp`, `ausearch -m AVC` |
| 504 Gateway Timeout | L'application répond trop lentement | `proxy_read_timeout`, journaux et ressources de l'application |
| 403 Forbidden | Droits de fichiers, contexte SELinux, ou index absent | `namei -l /srv/www/docs/index.html`, `ls -Z` |
| 413 Request Entity Too Large | Envoi plus gros que `client_max_body_size` | Ajuster la directive dans le bon bloc |
| Mauvais site affiché | `server_name` ne correspond pas, site par défaut prioritaire | `nginx -T`, `curl -H 'Host: ...'` |
| Certificat expiré | Renouvellement en échec ou nginx non rechargé | `certbot certificates`, journal du timer certbot |

La commande `namei -l` affiche les droits de **chaque répertoire** d'un chemin : il suffit qu'un seul répertoire parent ne soit pas traversable par l'utilisateur de nginx pour provoquer un 403.

## Erreurs fréquentes

- **Recharger nginx sans `nginx -t`**, et découvrir qu'il refuse de redémarrer au prochain reboot.
- **Exposer l'application directement** (port 8000 ouvert sur toutes les interfaces) en plus du reverse proxy.
- **Oublier les en-têtes `X-Forwarded-*`**, ou faire confiance à `X-Forwarded-For` venant de n'importe qui.
- **Activer HSTS longue durée** avant d'avoir vérifié tous les sous-domaines.
- **Renouveler les certificats à la main**, ou par une tâche à intervalle fixe incompatible avec les durées raccourcies.
- **Désactiver SELinux** au lieu de régler le booléen `httpd_can_network_connect`.
- **Ajouter un `add_header` dans une `location`** et perdre sans le savoir les en-têtes de sécurité du `server`.

## Lab — Mise en pratique

**Environnement** : une VM Debian 13 ou Ubuntu 24.04 LTS avec sudo. Sans nom de domaine public, on utilise un certificat auto-signé pour pratiquer la configuration TLS ; l'étape certbot est à faire si tu disposes d'un domaine pointant vers un VPS. Le TP du chapitre (onglet Pratique) reprend la vérification d'une configuration dans le terminal Nyx.

<Steps steps={[
  { title: "Installer nginx et retirer le site par défaut", description: "Installe nginx, désactive le site par défaut et masque la version.", code: "sudo apt install -y nginx\nsudo rm -f /etc/nginx/sites-enabled/default\necho 'server_tokens off;' | sudo tee /etc/nginx/conf.d/00-version.conf\nsudo nginx -t && sudo systemctl reload nginx\ncurl -sI http://127.0.0.1/ | grep -i server" },
  { title: "Lancer une application de test", description: "Démarre une petite application qui écoute uniquement en local sur le port 8000 et renvoie les en-têtes reçus (pour vérifier ceux transmis par le proxy).", code: "mkdir -p ~/app && cat > ~/app/app.py <<'EOF'\nfrom http.server import BaseHTTPRequestHandler, HTTPServer\nclass H(BaseHTTPRequestHandler):\n    def do_GET(self):\n        body = ''.join(f'{k}: {v}\\n' for k, v in self.headers.items()).encode()\n        self.send_response(200); self.end_headers(); self.wfile.write(body)\nHTTPServer(('127.0.0.1', 8000), H).serve_forever()\nEOF\nnohup python3 ~/app/app.py >/dev/null 2>&1 &\nsleep 1 && curl -s http://127.0.0.1:8000/" },
  { title: "Configurer le reverse proxy", description: "Crée un site qui transmet les requêtes à l'application avec les en-têtes X-Forwarded, active-le et vérifie que l'application les reçoit.", code: "sudo tee /etc/nginx/sites-available/app.lab >/dev/null <<'EOF'\nserver {\n    listen 80;\n    server_name app.lab;\n    location / {\n        proxy_pass http://127.0.0.1:8000;\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;\n    }\n    location ~ /\\. { deny all; }\n}\nEOF\nsudo ln -sf /etc/nginx/sites-available/app.lab /etc/nginx/sites-enabled/\nsudo nginx -t && sudo systemctl reload nginx\ncurl -s -H 'Host: app.lab' http://127.0.0.1/" },
  { title: "Créer un certificat auto-signé", description: "Génère une clé et un certificat auto-signé valable 30 jours pour app.lab, avec la clé lisible par root seulement.", code: "sudo mkdir -p /etc/nginx/tls && sudo chmod 700 /etc/nginx/tls\nsudo openssl req -x509 -newkey ed25519 -nodes -days 30 -subj '/CN=app.lab' -addext 'subjectAltName=DNS:app.lab' -keyout /etc/nginx/tls/app.lab.key -out /etc/nginx/tls/app.lab.crt\nsudo ls -l /etc/nginx/tls/" },
  { title: "Activer HTTPS avec une configuration moderne", description: "Ajoute un bloc HTTPS (TLS 1.2 et 1.3, HSTS court pour le test) et une redirection HTTP vers HTTPS. Adapte la ligne http2 à ta version de nginx.", code: "sudo tee /etc/nginx/sites-available/app.lab >/dev/null <<'EOF'\nserver {\n    listen 80;\n    server_name app.lab;\n    return 301 https://$host$request_uri;\n}\nserver {\n    listen 443 ssl;\n    server_name app.lab;\n    ssl_certificate /etc/nginx/tls/app.lab.crt;\n    ssl_certificate_key /etc/nginx/tls/app.lab.key;\n    ssl_protocols TLSv1.2 TLSv1.3;\n    ssl_session_tickets off;\n    add_header Strict-Transport-Security \"max-age=300\" always;\n    add_header X-Content-Type-Options \"nosniff\" always;\n    location / {\n        proxy_pass http://127.0.0.1:8000;\n        proxy_set_header Host $host;\n        proxy_set_header X-Forwarded-Proto $scheme;\n    }\n}\nEOF\nsudo nginx -t && sudo systemctl reload nginx\ncurl -sI -H 'Host: app.lab' http://127.0.0.1/ | head -3\ncurl -skI --resolve app.lab:443:127.0.0.1 https://app.lab/ | grep -iE 'HTTP|strict|nosniff'" },
  { title: "Vérifier les protocoles", description: "Vérifie que TLS 1.3 est accepté et que TLS 1.1 est refusé, puis affiche les dates du certificat.", code: "openssl s_client -connect 127.0.0.1:443 -servername app.lab -tls1_3 </dev/null 2>/dev/null | grep -E 'Protocol|Cipher'\nopenssl s_client -connect 127.0.0.1:443 -servername app.lab -tls1_1 </dev/null 2>&1 | grep -iE 'alert|error|no protocols' | head -2\nopenssl s_client -connect 127.0.0.1:443 -servername app.lab </dev/null 2>/dev/null | openssl x509 -noout -dates" },
  { title: "Provoquer et diagnostiquer un 502", description: "Arrête l'application, observe l'erreur 502 et retrouve sa cause dans le journal d'erreurs de nginx.", code: "pkill -f app/app.py\ncurl -sk --resolve app.lab:443:127.0.0.1 -o /dev/null -w '%{http_code}\\n' https://app.lab/\nsudo tail -n 3 /var/log/nginx/error.log" },
  { title: "Analyser le journal d'accès", description: "Compte les codes de réponse et les adresses IP les plus actives.", code: "sudo awk '{print $9}' /var/log/nginx/access.log | sort | uniq -c | sort -rn\nsudo awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head -5" },
  { title: "Certbot avec un vrai domaine (facultatif, VPS)", description: "Si tu disposes d'un domaine pointant vers un VPS avec le port 80 ouvert, obtiens un certificat Let's Encrypt et teste le renouvellement automatique.", code: "sudo apt install -y certbot python3-certbot-nginx\nsudo certbot --nginx -d ton-domaine.example -m toi@example.org --agree-tos --no-eff-email\nsudo certbot certificates\nsudo certbot renew --dry-run\nsystemctl list-timers | grep -i certbot" }
]} />

## À retenir

- nginx en reverse proxy termine TLS, sert le statique, applique limites et en-têtes, et cache l'application qui écoute en local.
- Debian/Ubuntu : `sites-available` et liens dans `sites-enabled` ; RHEL : `conf.d/*.conf`. Toujours `nginx -t` avant `systemctl reload nginx`.
- Les en-têtes `X-Forwarded-For` et `X-Forwarded-Proto` transmettent l'identité du client ; l'application ne doit les croire que venant du proxy.
- certbot obtient et renouvelle les certificats Let's Encrypt par ACME (HTTP-01 ou DNS-01), via un timer systemd ; `certbot renew --dry-run` teste le renouvellement.
- Les certificats raccourcissent (64 jours en 2027, 45 jours en 2028 chez Let's Encrypt, 47 jours maximum pour tous en 2029) : automatisation et supervision de l'expiration sont obligatoires.
- Configuration TLS moderne : TLS 1.2 et 1.3 seulement, HSTS introduit progressivement, `http2 on` à partir de nginx 1.25.1.
- Sur RHEL, `httpd_can_network_connect` et les contextes `httpd_sys_content_t` règlent les erreurs SELinux classiques, sans désactiver SELinux.

## Questions de révision

1. Quels avantages apporte un reverse proxy devant une application ?
2. Où se trouvent les sites nginx sur Debian et sur RHEL, et comment active-t-on un site sur Debian ?
3. Pourquoi faut-il transmettre `X-Forwarded-Proto` et `X-Forwarded-For`, et quel risque y a-t-il à leur faire confiance aveuglément ?
4. Quelle est la différence entre les défis ACME HTTP-01 et DNS-01, et quand faut-il utiliser DNS-01 ?
5. Comment vérifier que le renouvellement automatique des certificats fonctionne ?
6. Pourquoi la réduction de la durée de vie des certificats rend-elle les renouvellements à intervalle fixe insuffisants ?
7. Quels protocoles TLS le profil « intermediate » de Mozilla autorise-t-il ?
8. Pourquoi faut-il introduire HSTS avec une durée courte au départ ?
9. Sur RHEL, quel réglage SELinux autorise nginx à joindre une application en arrière-plan ?
10. Quelles causes peuvent produire une erreur 502, et comment les vérifier ?
