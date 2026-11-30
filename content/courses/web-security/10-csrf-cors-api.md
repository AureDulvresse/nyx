---
title: CSRF, CORS, clickjacking et sécurité des API
chapter: 10
course: web-security
difficulty: intermediate
duration: 75
tags: [web, csrf, samesite, cors, clickjacking, api, owasp-api-top10, graphql]
ceh_modules: ["Module 14 - Hacking Web Applications"]
objectives:
  - Comprendre pourquoi le navigateur envoie les cookies d'un site à partir d'une page tierce, et comment le CSRF l'exploite
  - "Appliquer les défenses CSRF modernes : SameSite explicite, jetons, vérification de l'origine, Fetch Metadata"
  - Distinguer la Same-Origin Policy de CORS et repérer une configuration CORS dangereuse
  - Se protéger du clickjacking avec la directive CSP frame-ancestors
  - Tester une API selon l'OWASP API Security Top 10 2023 (BOLA, BFLA, mass assignment, consommation de ressources)
---

## Introduction

Les chapitres précédents ont montré comment une donnée mal traitée devient du code (injections, XSS) et comment un serveur oublie de vérifier qui a le droit de faire quoi (chapitre 6). Ce dernier chapitre s'intéresse à une famille de failles plus subtile : celles qui naissent de la **relation de confiance entre le navigateur et les sites**. Le navigateur joint automatiquement les cookies d'un site à chaque requête vers ce site, même quand elle est déclenchée par une autre page : c'est le ressort du **CSRF**. Il interdit par défaut à une page de lire les réponses d'un autre site, sauf si celui-ci l'autorise par **CORS**, que l'on configure souvent trop largement. Il accepte d'afficher un site dans une iframe invisible : c'est le **clickjacking**.

Nous terminerons par la **sécurité des API**, qui concentre aujourd'hui l'essentiel du trafic des applications web et mobiles. Les API exposent directement les objets métier et leurs identifiants : elles sont le terrain de prédilection des failles de contrôle d'accès. L'OWASP leur consacre un classement dédié, l'**API Security Top 10 2023**.

Dans l'OWASP Top 10:2025, le CSRF est rattaché à **A01:2025 Broken Access Control (A01:2021)**, les configurations CORS et l'absence de protection contre le clickjacking relèvent de **A02:2025 Security Misconfiguration (A05:2021)**.

## Rappel : origine, site et Same-Origin Policy

Deux notions proches sont souvent confondues, alors qu'elles gouvernent des mécanismes différents.

<CompareTable
  titleA="Notion"
  titleB="Définition et exemple"
  rows={[
    { a: "Origine (origin)", b: "Triplet schéma + hôte + port. https://app.nyx.lab et https://api.nyx.lab sont deux origines différentes" },
    { a: "Site (site)", b: "Schéma + domaine enregistrable (eTLD+1). https://app.nyx.lab et https://blog.nyx.lab sont le même site" },
    { a: "Same-Origin Policy (SOP)", b: "Le navigateur interdit à un script d'une origine de LIRE les réponses d'une autre origine. Il n'interdit pas d'ENVOYER la requête" },
    { a: "SameSite (cookies)", b: "Raisonne en sites, pas en origines : un sous-domaine compromis est same-site" },
  ]}
/>

Le point essentiel est dans la troisième ligne : la SOP protège la **lecture**, pas l'**envoi**. Une page malveillante peut toujours soumettre un formulaire ou charger une image vers un autre site ; elle ne pourra simplement pas lire la réponse. Le CSRF n'a pas besoin de la lire.

## CSRF : faire agir la victime à son insu

Le **Cross-Site Request Forgery** amène le navigateur d'une victime authentifiée à envoyer une requête qui modifie un état (changer l'e-mail, effectuer un virement, ajouter un administrateur) vers un site où elle est connectée. Le navigateur joint le cookie de session, le serveur voit une requête authentifiée parfaitement valide et l'exécute.

Trois conditions sont nécessaires :

1. **Une action intéressante** qui modifie un état ou des privilèges.
2. **Une authentification portée uniquement par des cookies** (ou une authentification HTTP Basic, ou une authentification par adresse IP), que le navigateur ajoute automatiquement.
3. **Des paramètres entièrement prévisibles** : aucun secret que l'attaquant ne connaîtrait pas (jeton, mot de passe actuel).

```mermaid
sequenceDiagram
    participant V as "Victime (connectée à banque.lab)"
    participant P as "Page piégée (attaquant.lab)"
    participant S as "banque.lab"
    V->>P: "Visite la page piégée"
    P->>V: "Renvoie un formulaire auto-soumis"
    V->>S: "POST /compte/email + cookie de session ajouté par le navigateur"
    S->>S: "Session valide : l'e-mail est modifié"
    S->>V: "Réponse (illisible pour l'attaquant, inutile pour lui)"
```

### Exemple de requête vulnérable

```http
POST /compte/email HTTP/1.1
Host: banque.lab
Cookie: session=9a8f7e...
Content-Type: application/x-www-form-urlencoded

email=alice%40exemple.lab
```

Aucun jeton, aucune vérification du mot de passe : tous les paramètres sont connus de l'attaquant. La preuve de concept, à héberger sur le serveur d'attaque du lab, est un simple formulaire auto-soumis :

```html
<!-- Preuve de concept CSRF (lab uniquement) -->
<html>
  <body>
    <form action="https://banque.lab/compte/email" method="POST">
      <input type="hidden" name="email" value="temoin@attaquant.lab">
    </form>
    <script>document.forms[0].submit();</script>
  </body>
</html>
```

Burp Suite Professional génère ce type de page automatiquement (clic droit sur la requête, Engagement tools, Generate CSRF PoC) ; en Community, on l'écrit à la main en quelques lignes. Une fois l'adresse e-mail modifiée, l'attaquant déclenche « mot de passe oublié » et prend le contrôle du compte : un CSRF sur le changement d'e-mail est donc généralement de sévérité élevée.

<CehCallout>
Retiens le trio de conditions : action sensible, session portée par un cookie, paramètres prévisibles. Supprimer une seule de ces conditions suffit à bloquer le CSRF. C'est pourquoi une API authentifiée par un en-tête `Authorization: Bearer` posé par le JavaScript de l'application n'est pas exposée au CSRF classique : le navigateur n'ajoute pas cet en-tête tout seul.
</CehCallout>

### Les variantes à connaître

- **CSRF en GET** : si une action modifie l'état via `GET /transfert?montant=500&vers=…`, une simple balise `img` suffit. Une requête GET ne doit jamais modifier d'état.
- **Changement de méthode** : certains frameworks acceptent `GET` sur une route prévue en `POST`, ou un paramètre `_method=POST` ; on teste toujours la route avec une autre méthode.
- **Jeton validé seulement s'il est présent** : supprimer le paramètre entier fait parfois passer la requête.
- **Jeton non lié à la session** : un jeton valide pour le compte de l'attaquant est accepté pour la victime.
- **Corps JSON** : un formulaire HTML ne peut pas envoyer `Content-Type: application/json`, mais si le serveur accepte aussi `text/plain` ou `application/x-www-form-urlencoded` avec un corps ressemblant à du JSON, le CSRF redevient possible.
- **Login CSRF** : connecter la victime au compte de l'attaquant, pour qu'elle y saisisse ses données (carte bancaire, historique).

## Défenses CSRF modernes

### SameSite : la première barrière, pas la seule

L'attribut `SameSite` d'un cookie indique au navigateur s'il doit le joindre aux requêtes provenant d'un autre site.

<CompareTable
  titleA="Valeur SameSite"
  titleB="Comportement"
  rows={[
    { a: "Strict", b: "Jamais envoyé sur une requête cross-site, même un clic sur un lien : l'utilisateur arrive « déconnecté » depuis un lien externe" },
    { a: "Lax", b: "Envoyé sur les navigations de premier niveau en GET (clic sur un lien), pas sur les POST cross-site, iframes, images ou fetch" },
    { a: "None", b: "Toujours envoyé (exige l'attribut Secure) : à réserver aux cas réellement cross-site, comme un widget intégré" },
    { a: "Absent", b: "Chrome et Edge appliquent Lax par défaut (depuis 2020) ; Firefox et Safari ne le font pas de la même manière" },
  ]}
/>

```http
Set-Cookie: __Host-session=9a8f7e...; Path=/; Secure; HttpOnly; SameSite=Lax
```

`SameSite=Lax` bloque le formulaire auto-soumis de l'exemple. Mais il a des limites qu'un pentesteur doit connaître :

- **Les actions en GET** restent exploitables par une navigation de premier niveau (`window.location`, lien), puisque Lax envoie le cookie dans ce cas.
- **Same-site n'est pas same-origin** : une page sur `blog.nyx.lab` (XSS, prise de contrôle de sous-domaine) peut attaquer `app.nyx.lab` car les deux sont le même site.
- **Le comportement par défaut varie** : sans attribut, Chrome applique Lax mais prévoit une exception temporaire (« Lax+POST ») qui laisse passer les POST de premier niveau pendant les deux minutes suivant la pose du cookie, pour ne pas casser certains SSO ; Chromium a annoncé sa suppression sans calendrier clair. Firefox et Safari ne suivent pas la même règle. Conclusion : **toujours poser SameSite explicitement**, ce qui supprime aussi l'exception de deux minutes.

### Jetons anti-CSRF

La défense de référence reste le **jeton synchronisé** (synchronizer token) : une valeur aléatoire, liée à la session, insérée dans chaque formulaire ou en-tête, et vérifiée par le serveur pour toute requête modifiant l'état. L'attaquant ne peut pas la lire (SOP), donc ne peut pas forger la requête.

```http
POST /compte/email HTTP/1.1
Host: banque.lab
Cookie: __Host-session=9a8f7e...
Content-Type: application/x-www-form-urlencoded

email=alice%40exemple.lab&csrf_token=Zk3q...aléatoire...9Lp
```

Pour une architecture sans état côté serveur, le **double-submit cookie signé** place le jeton à la fois dans un cookie et dans un paramètre ; le serveur vérifie qu'ils correspondent et que le jeton est signé (HMAC) et lié à la session. La version « naïve », non signée, est déconseillée par l'OWASP : un attaquant capable de poser un cookie (via un sous-domaine) peut la contourner. La plupart des frameworks fournissent un mécanisme intégré (Django, Laravel, Spring Security, Rails, ASP.NET Core) : il faut l'activer, pas le réécrire.

### Vérifier l'origine et Fetch Metadata

En complément, le serveur peut vérifier l'en-tête **`Origin`** (ou `Referer` à défaut) des requêtes qui modifient l'état et rejeter celles qui ne proviennent pas de ses propres origines. Les navigateurs modernes envoient aussi les en-têtes **Fetch Metadata**, que la page ne peut pas falsifier :

```http
POST /compte/email HTTP/1.1
Host: banque.lab
Origin: https://attaquant.lab
Sec-Fetch-Site: cross-site
Sec-Fetch-Mode: navigate
Sec-Fetch-Dest: document
```

Une politique simple, dite **Resource Isolation Policy**, consiste à refuser toute requête non sûre dont `Sec-Fetch-Site` vaut `cross-site`, sauf exceptions documentées. Elle bloque d'un coup CSRF et plusieurs fuites cross-site.

```python
# Middleware Flask : rejeter les requêtes modifiant l'état venues d'un autre site
from flask import request, abort

METHODES_SURES = {"GET", "HEAD", "OPTIONS"}

@app.before_request
def politique_isolation():
    site = request.headers.get("Sec-Fetch-Site")
    if site is None:
        return  # navigateur ancien : s'appuyer sur le jeton CSRF
    if request.method not in METHODES_SURES and site not in ("same-origin", "none"):
        abort(403)
```

<AuditCallout>
L'OWASP CSRF Prevention Cheat Sheet recommande de combiner un jeton (synchronisé ou double-submit signé) avec SameSite explicite et une vérification de l'origine ou de Fetch Metadata. Pour les actions les plus sensibles (virement, changement de mot de passe ou d'e-mail), une **réauthentification** ou une confirmation MFA neutralise le CSRF même si une autre défense échoue.
</AuditCallout>

## CORS : quand le serveur lève lui-même la protection

La SOP empêche `attaquant.lab` de lire les réponses de `api.nyx.lab`. **CORS** (Cross-Origin Resource Sharing) permet au serveur d'assouplir cette règle par des en-têtes de réponse. C'est indispensable quand un front sur `app.nyx.lab` appelle une API sur `api.nyx.lab`, mais une erreur de configuration rouvre exactement ce que la SOP protégeait.

```http
GET /api/compte HTTP/1.1
Host: api.nyx.lab
Origin: https://app.nyx.lab
Cookie: session=9a8f7e...
```

```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.nyx.lab
Access-Control-Allow-Credentials: true
Vary: Origin
Content-Type: application/json

{"email":"alice@exemple.lab","iban":"FR76..."}
```

Pour les requêtes « non simples » (méthode PUT/DELETE, en-tête personnalisé, corps JSON), le navigateur envoie d'abord une requête **preflight** `OPTIONS` et n'envoie la vraie requête que si la réponse l'autorise.

### Les configurations dangereuses

Le danger majeur est la combinaison d'une origine autorisée trop largement **et** de `Access-Control-Allow-Credentials: true`, qui autorise l'envoi des cookies et la lecture de la réponse.

<CompareTable
  titleA="Configuration"
  titleB="Pourquoi c'est exploitable"
  rows={[
    { a: "ACAO reflète l'en-tête Origin reçu + credentials", b: "N'importe quel site, dont attaquant.lab, lit les données de la victime connectée" },
    { a: "ACAO: null autorisé + credentials", b: "Une iframe sandboxée ou un document data: produit l'origine null : l'attaquant l'obtient facilement" },
    { a: "Regex mal ancrée (nyx\\.lab)", b: "nyx.lab.attaquant.lab ou attaquantnyx.lab passent la vérification" },
    { a: "Tous les sous-domaines de confiance", b: "Un XSS sur un sous-domaine oublié donne accès à l'API" },
    { a: "ACAO: * sans credentials", b: "Navigateur interdit l'envoi de cookies : acceptable uniquement pour des données réellement publiques" },
  ]}
/>

Pour tester, on rejoue la requête dans Burp Repeater en changeant l'en-tête `Origin` :

```http
GET /api/compte HTTP/1.1
Host: api.nyx.lab
Origin: https://attaquant.lab
Cookie: session=9a8f7e...
```

```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://attaquant.lab
Access-Control-Allow-Credentials: true
```

Si l'origine arbitraire est reflétée avec les credentials, la preuve de concept en lab est une page qui appelle l'API avec `fetch(url, { credentials: 'include' })` et affiche les données obtenues.

<WarningCallout>
CORS n'est **pas** une protection contre le CSRF : la requête part et s'exécute côté serveur même si le navigateur refuse ensuite de livrer la réponse au script. CORS ne contrôle que la lecture. Inversement, une politique CORS permissive aggrave un CSRF : elle permet de lire un jeton anti-CSRF puis de l'utiliser.
</WarningCallout>

La défense est une **liste blanche exacte** d'origines (comparaison de chaînes complète, jamais de regex approximative ni de réflexion), `Access-Control-Allow-Credentials` seulement si nécessaire, jamais `null` dans la liste, l'en-tête `Vary: Origin` pour éviter qu'un cache ne serve la réponse d'une origine à une autre, et des méthodes et en-têtes autorisés limités au strict besoin.

## Clickjacking : faire cliquer sans montrer

Le **clickjacking** (UI redressing) charge le site cible dans une iframe rendue transparente, superposée à un faux bouton sur la page de l'attaquant. La victime croit cliquer sur « Gagner un cadeau » et clique en réalité sur « Supprimer mon compte » ou « Autoriser l'application », avec sa session valide. Les jetons anti-CSRF ne protègent pas : la requête part réellement de la page du site, jeton compris.

```html
<!-- Preuve de concept clickjacking (lab) : la page cible est rendue semi-transparente pour la démonstration -->
<style>
  iframe { position: absolute; width: 800px; height: 600px; opacity: 0.3; z-index: 2; }
  .leurre { position: absolute; top: 410px; left: 120px; z-index: 1; }
</style>
<div class="leurre">Cliquez ici pour gagner</div>
<iframe src="https://app.nyx.lab/compte/supprimer"></iframe>
```

Pour tester, il suffit de vérifier si la page sensible peut être intégrée dans une iframe depuis une autre origine, et si les en-têtes de réponse l'interdisent.

```http
HTTP/1.1 200 OK
Content-Security-Policy: frame-ancestors 'self'
X-Frame-Options: DENY
```

La défense moderne est la directive CSP **`frame-ancestors`** (`'none'` si la page n'a jamais à être intégrée, `'self'` ou une liste d'origines sinon). L'ancien en-tête `X-Frame-Options` (`DENY` ou `SAMEORIGIN`) reste utile pour les navigateurs anciens ; si les deux sont présents, les navigateurs modernes appliquent `frame-ancestors`. Le scripting « frame busting » en JavaScript est contournable et ne doit pas servir de défense. `SameSite=Strict` ou `Lax` sur le cookie de session ajoute une couche, puisque l'iframe cross-site ne recevra alors pas le cookie.

## Sécurité des API : l'OWASP API Security Top 10 2023

Les applications modernes sont des fronts JavaScript ou mobiles qui consomment des API REST ou GraphQL. L'API expose directement les objets et leurs identifiants, et chaque endpoint doit refaire ses propres contrôles. L'OWASP publie un classement dédié, dont l'édition en vigueur date de 2023.

<CompareTable
  titleA="Risque (API Security Top 10 2023)"
  titleB="En pratique"
  rows={[
    { a: "API1 - Broken Object Level Authorization (BOLA)", b: "L'IDOR des API : GET /api/v1/commandes/1043 renvoie la commande d'un autre client" },
    { a: "API2 - Broken Authentication", b: "Jetons mal validés, endpoints de connexion sans limitation, réinitialisation de mot de passe faible" },
    { a: "API3 - Broken Object Property Level Authorization", b: "Exposition excessive de propriétés (hash, rôle) ou mass assignment (modifier role ou solde)" },
    { a: "API4 - Unrestricted Resource Consumption", b: "Pas de limite de débit, de taille de page, de coût de requête : déni de service ou factures (SMS, IA)" },
    { a: "API5 - Broken Function Level Authorization (BFLA)", b: "Un utilisateur appelle DELETE /api/v1/utilisateurs/12 réservé aux administrateurs" },
    { a: "API6 - Unrestricted Access to Sensitive Business Flows", b: "Automatisation d'un flux métier (achat de billets, création de comptes) sans protection anti-abus" },
    { a: "API7 - Server Side Request Forgery", b: "Un paramètre url ou webhook fait appeler une ressource interne par l'API (voir chapitre 7)" },
    { a: "API8 - Security Misconfiguration", b: "CORS permissif, verbes inutiles, messages d'erreur détaillés, TLS absent" },
    { a: "API9 - Improper Inventory Management", b: "Ancienne version /api/v1 non protégée encore en ligne à côté de /api/v2, endpoints de test oubliés" },
    { a: "API10 - Unsafe Consumption of APIs", b: "Faire aveuglément confiance aux réponses d'une API tierce (injection, redirections)" },
  ]}
/>

### BOLA et BFLA

BOLA et BFLA sont les deux faces du contrôle d'accès vu au chapitre 6, transposées aux API : BOLA porte sur l'**objet** (horizontal), BFLA sur la **fonction** (vertical). On les teste avec deux comptes de même niveau et un compte de niveau supérieur, en rejouant chaque requête avec le jeton de l'autre compte (l'extension Burp **Autorize** automatise ce rejeu).

```http
GET /api/v1/commandes/1043 HTTP/1.1
Host: api.nyx.lab
Authorization: Bearer eyJ...jeton_de_bob...
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":1043,"client":"alice","adresse":"12 rue des Lilas","total":249.90}
```

Bob lit la commande d'Alice : BOLA confirmé. Les identifiants non séquentiels (UUID) compliquent l'énumération, mais ils fuitent souvent ailleurs (listes, e-mails, URL partagées) et ne remplacent jamais la vérification de propriété côté serveur.

### Mass assignment et exposition de propriétés

Le **mass assignment** survient quand le framework copie automatiquement tous les champs du JSON reçu dans l'objet en base. L'attaquant ajoute un champ que l'interface n'envoie jamais :

```http
PATCH /api/v1/utilisateurs/moi HTTP/1.1
Host: api.nyx.lab
Authorization: Bearer eyJ...
Content-Type: application/json

{"prenom":"Bob","role":"admin","credit":100000}
```

Pour deviner les noms de champs, on lit les réponses de l'API elle-même (un `GET /utilisateurs/moi` qui renvoie `role` et `credit` donne la liste), la documentation OpenAPI exposée, ou le JavaScript du front. La défense est une **liste blanche explicite** des champs modifiables par rôle (DTO, schémas de validation stricts qui rejettent les champs inconnus) et, symétriquement, des réponses qui ne renvoient que les propriétés nécessaires au lieu de sérialiser l'objet entier.

### Consommation de ressources et limites

Une API sans limite de débit permet le bruteforce (chapitre 5), l'énumération massive et le déni de service. Une API qui accepte `?limit=1000000`, des fichiers de taille illimitée ou des requêtes coûteuses (envoi de SMS, appel à un modèle d'IA facturé) expose aussi son propriétaire à des coûts. Les défenses : limitation de débit par utilisateur et par IP (réponse `429 Too Many Requests` avec `Retry-After`), plafonds de pagination et de taille de corps, délais d'exécution, quotas sur les opérations facturées.

<TipCallout>
**GraphQL** mérite une attention particulière. L'**introspection** (requête `__schema`) révèle tout le schéma, y compris les mutations d'administration : elle doit être désactivée en production. Les requêtes imbriquées ou les alias permettent de multiplier le coût d'une seule requête (des centaines de tentatives de connexion dans une seule requête HTTP, contournant une limitation de débit naïve) : on limite la profondeur, la complexité et le nombre d'alias. Enfin, l'autorisation doit être vérifiée dans chaque resolver, pas seulement à l'entrée de l'endpoint unique `/graphql`.
</TipCallout>

<AuditCallout>
L'inventaire des API (API9) est un contrôle de gouvernance autant que technique : chaque version, chaque environnement et chaque endpoint documenté (OpenAPI) doit avoir un propriétaire et une date de retrait. Une ancienne version oubliée est souvent la porte d'entrée. L'OWASP ASVS 5.0 fournit des exigences dédiées aux API et aux services web.
</AuditCallout>

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "CSRF", attack: "Formulaire auto-soumis exploitant le cookie de session de la victime", defense: "Jeton anti-CSRF lié à la session, SameSite explicite, vérification Origin / Sec-Fetch-Site" },
  { phase: "CSRF via GET ou sous-domaine", attack: "Action en GET ou attaque depuis un site same-site compromis", defense: "Aucune modification d'état en GET, jetons même avec SameSite, inventaire des sous-domaines" },
  { phase: "CORS", attack: "Origine reflétée ou null avec credentials pour lire les données", defense: "Liste blanche exacte, pas de null, Vary: Origin, credentials seulement si nécessaire" },
  { phase: "Clickjacking", attack: "Iframe transparente au-dessus d'un leurre", defense: "CSP frame-ancestors (et X-Frame-Options pour les anciens navigateurs)" },
  { phase: "API - BOLA / BFLA", attack: "Rejouer les requêtes avec le jeton d'un autre utilisateur ou rôle", defense: "Autorisation par objet et par fonction dans chaque endpoint ou resolver" },
  { phase: "API - mass assignment", attack: "Ajouter role ou credit dans le corps JSON", defense: "Liste blanche des champs modifiables, schémas stricts" },
  { phase: "API - ressources", attack: "Bruteforce, pagination géante, requêtes GraphQL coûteuses", defense: "Limitation de débit, plafonds, limites de profondeur et de complexité" },
]} />

## Erreurs fréquentes

Le débutant croit que `SameSite=Lax` par défaut dans Chrome règle définitivement le CSRF, oubliant les actions en GET, les attaques same-site et les autres navigateurs. Il pense qu'une politique CORS stricte empêche le CSRF, alors qu'elle ne contrôle que la lecture des réponses. Il écrit une regex d'origine non ancrée ou reflète l'en-tête `Origin` « pour que ça marche », ouvrant toutes les données à n'importe quel site. Il valide le jeton CSRF seulement quand il est présent. Il protège l'interface web mais laisse l'ancienne version de l'API sans contrôle. Il se fie aux identifiants UUID au lieu de vérifier la propriété de chaque objet. Enfin, en test, il oublie de rejouer les requêtes API avec un second compte, seule façon de détecter BOLA et BFLA.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell), navigateur intégré de Burp Suite, cible de lab DVWA (10.10.0.10) et API de démonstration du lab

<Steps steps={[
  { title: "Analyser le changement de mot de passe", description: "Dans le module CSRF de DVWA, change ton mot de passe avec le navigateur de Burp et observe la requête dans Proxy > HTTP history : méthode, paramètres, présence d'un jeton." },
  { title: "Inspecter les attributs des cookies", description: "Vérifie si le cookie de session porte SameSite, HttpOnly et Secure.", code: "curl -s -I http://10.10.0.10/login.php | grep -i set-cookie" },
  { title: "Construire une preuve de concept", description: "Écris une page HTML contenant un lien ou un formulaire reproduisant la requête, sers-la depuis Kali, puis ouvre-la dans le navigateur où la session DVWA est active.", code: "python3 -m http.server 8000" },
  { title: "Observer l'effet de SameSite", description: "Explique pourquoi la preuve de concept fonctionne (requête en GET, navigation de premier niveau) et ce qui changerait avec un POST et SameSite=Lax explicite." },
  { title: "Tester la protection anti-clickjacking", description: "Recherche les en-têtes frame-ancestors et X-Frame-Options dans la réponse de la page de changement de mot de passe.", code: "curl -s -I http://10.10.0.10/vulnerabilities/csrf/ | grep -iE 'content-security-policy|x-frame-options'" },
  { title: "Tester CORS", description: "Envoie une requête avec une origine arbitraire et vérifie si elle est reflétée avec Access-Control-Allow-Credentials.", code: "curl -s -I -H \"Origin: https://attaquant.lab\" http://10.10.0.10/ | grep -i access-control" },
  { title: "Tester BOLA avec deux comptes", description: "Sur l'API du lab, récupère un objet avec le jeton du compte A, puis rejoue exactement la requête avec le jeton du compte B dans Repeater ; note si l'objet est renvoyé." },
  { title: "Rédiger les corrections", description: "Pour chaque constat, rédige la correction précise : jeton anti-CSRF et SameSite explicite, frame-ancestors, liste blanche CORS, vérification de propriété dans l'endpoint." },
]} />

## À retenir

- La Same-Origin Policy protège la lecture des réponses, pas l'envoi des requêtes : c'est ce qui rend le CSRF possible.
- Le CSRF exige une action sensible, une session portée par cookie et des paramètres prévisibles ; il relève de A01:2025 Broken Access Control.
- SameSite (toujours explicite) est une première barrière ; le jeton anti-CSRF lié à la session, la vérification de l'origine et Fetch Metadata complètent la défense.
- CORS assouplit la SOP : origine reflétée, `null` ou regex non ancrée combinées à `Access-Control-Allow-Credentials: true` exposent les données ; CORS ne protège pas du CSRF.
- Le clickjacking se bloque avec la directive CSP `frame-ancestors`, complétée par `X-Frame-Options` pour les anciens navigateurs.
- L'OWASP API Security Top 10 2023 place BOLA en tête ; mass assignment, BFLA, consommation de ressources et inventaire des versions sont les autres pièges majeurs.

## Questions de révision

1. Pourquoi la Same-Origin Policy n'empêche-t-elle pas le CSRF ?
2. Quelles sont les trois conditions nécessaires à un CSRF, et laquelle une API authentifiée par en-tête Bearer supprime-t-elle ?
3. Quelle est la différence entre une origine et un site, et quelle conséquence cela a-t-il pour SameSite ?
4. Pourquoi faut-il poser SameSite explicitement plutôt que compter sur le comportement par défaut du navigateur ?
5. Pourquoi la combinaison d'une origine reflétée et de `Access-Control-Allow-Credentials: true` est-elle critique ?
6. Pourquoi les jetons anti-CSRF ne protègent-ils pas du clickjacking, et quelle directive le bloque ?
7. Quelle est la différence entre BOLA et BFLA, et comment les tester ?
8. Qu'est-ce que le mass assignment, et quelle défense le neutralise ?

## Conclusion du cours

Félicitations, tu viens de terminer le cours **Sécurité Web (OWASP)** ! Tu sais désormais cartographier une application, exploiter en lab les grandes familles de vulnérabilités du Top 10 OWASP 2025, les corriger à la source, et restituer tes résultats dans un rapport professionnel. Direction le cours **Active Directory & Windows** pour appliquer une méthodologie similaire à un environnement d'entreprise.
