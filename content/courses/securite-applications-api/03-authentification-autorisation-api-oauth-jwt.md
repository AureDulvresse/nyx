---
title: Authentification et autorisation des API — OAuth 2.0, JWT et clés API
chapter: 3
course: securite-applications-api
difficulty: advanced
duration: 65
tags: [oauth2, openid-connect, pkce, jwt, api-keys, secrets]
ceh_modules: ["Module 14 - Hacking Web Applications"]
objectives:
  - Comprendre le rôle d'OAuth 2.0 et d'OpenID Connect, et choisir le bon flux (code d'autorisation avec PKCE)
  - Appliquer les bonnes pratiques actuelles (RFC 9700, OAuth 2.1, jetons liés à l'émetteur, modèle BFF)
  - Comprendre la structure d'un JWT, ses vulnérabilités classiques et les règles de validation
  - Distinguer clés API et jetons, et gérer correctement les secrets
---

## Introduction

Ce chapitre prolonge le chapitre « Authentification et gestion de sessions » du cours Sécurité Web, dans un contexte différent : le client d'une API n'est pas toujours un navigateur avec des cookies, mais souvent une application mobile, une application monopage, un script ou un service tiers. Il faut alors répondre à deux questions distinctes. **Qui est l'appelant ?** C'est l'authentification. **Que peut-il faire ?** C'est l'autorisation.

Tu apprendras ici le fonctionnement d'OAuth 2.0 et d'OpenID Connect, les flux recommandés aujourd'hui et ceux à abandonner, la structure et les pièges des JWT, et la place des clés API. L'angle est celui du concepteur : comprendre les vulnérabilités pour bien configurer et bien valider.

## OAuth 2.0 — déléguer l'accès sans partager de mot de passe

**OAuth 2.0** (RFC 6749) est un protocole de **délégation d'autorisation**. Il permet à une application tierce d'accéder à des ressources pour le compte d'un utilisateur, sans que celui-ci partage jamais son mot de passe avec cette application. L'utilisateur s'authentifie auprès d'un **serveur d'autorisation** de confiance, consent explicitement à l'accès, et l'application reçoit un **jeton d'accès** (access token) limité en portée et en durée.

Le protocole définit quatre rôles. Le **propriétaire de la ressource** est l'utilisateur. Le **client** est l'application qui veut accéder. Le **serveur d'autorisation** authentifie l'utilisateur et émet les jetons. Le **serveur de ressources** est l'API protégée qui accepte les jetons.

```mermaid
sequenceDiagram
    participant U as "Utilisateur"
    participant C as "Application cliente"
    participant AS as "Serveur d'autorisation"
    participant API as "API protégée"
    C->>AS: "1. Redirige l'utilisateur (avec code_challenge PKCE)"
    U->>AS: "2. S'authentifie et consent"
    AS->>C: "3. Renvoie un code d'autorisation"
    C->>AS: "4. Échange le code (avec code_verifier)"
    AS->>C: "5. Émet un jeton d'accès (access token)"
    C->>API: "6. Appelle l'API avec le jeton"
```

<CehCallout>
OAuth 2.0 permet de déléguer l'accès à une application tierce via un jeton limité en portée (scope) et en durée, sans jamais partager le mot de passe. Dans le flux par code d'autorisation, l'application reçoit d'abord un code, qu'elle échange ensuite auprès du serveur d'autorisation contre un jeton d'accès. La **portée** applique directement le principe de moindre privilège : un jeton « lecture seule du profil » ne permet rien d'autre.
</CehCallout>

### OAuth n'est pas un protocole d'authentification

OAuth 2.0 répond à la question « que peut faire ce client ? », pas « qui est cet utilisateur ? ». Pour l'authentification, on utilise **OpenID Connect** (OIDC), une couche construite au-dessus d'OAuth 2.0 qui ajoute un **jeton d'identité** (ID token, au format JWT) décrivant l'utilisateur authentifié. Le bouton « Se connecter avec… » d'un fournisseur d'identité repose sur OIDC.

### Les flux recommandés aujourd'hui

Les bonnes pratiques ont beaucoup évolué depuis 2012. Deux documents les consolident. La **RFC 9700** (OAuth 2.0 Security Best Current Practice, publiée en janvier 2025) est la référence normative actuelle. **OAuth 2.1** est une réécriture d'OAuth 2.0 qui intègre ces bonnes pratiques directement dans le cœur du protocole ; fin 2026, c'est encore un projet de l'IETF (draft-ietf-oauth-v2-1, révision 17 d'octobre 2026), pas une RFC, mais la plupart des fournisseurs d'identité en appliquent déjà les règles.

<CompareTable
  titleA="Flux ou pratique"
  titleB="Statut actuel"
  rows={[
    { a: "Code d'autorisation + PKCE", b: "Recommandé pour tous les clients, y compris applications mobiles et monopages" },
    { a: "Client credentials", b: "Adapté aux appels de service à service, sans utilisateur" },
    { a: "Flux implicite (jeton dans l'URL)", b: "À proscrire (RFC 9700), retiré d'OAuth 2.1 : le jeton transite dans l'URL et peut fuiter" },
    { a: "Resource Owner Password Credentials", b: "À proscrire, retiré d'OAuth 2.1 : le client manipule directement le mot de passe de l'utilisateur" },
    { a: "URI de redirection", b: "Correspondance exacte obligatoire, jamais de joker ni de redirection ouverte" },
  ]}
/>

**PKCE** (Proof Key for Code Exchange, RFC 7636) protège l'échange du code : le client génère un secret aléatoire, en envoie une empreinte au début du flux, et doit présenter le secret original lors de l'échange. Un code intercepté devient inutilisable par un tiers. Le paramètre `state`, lui, protège contre les attaques de type CSRF sur le retour de redirection.

```text
PKCE en pratique (méthode S256, la seule à utiliser)

1. Le client tire un code_verifier aléatoire (43 à 128 caractères), gardé en mémoire.
2. Il calcule code_challenge = BASE64URL(SHA-256(code_verifier)).
3. Requête d'autorisation : ...&code_challenge=<empreinte>&code_challenge_method=S256
4. Échange du code : ...&code=<code_reçu>&code_verifier=<secret_original>
   -> le serveur recalcule l'empreinte et refuse si elle ne correspond pas.
```

### Ce que changent la RFC 9700 et OAuth 2.1

<CompareTable
  titleA="Règle"
  titleB="Pourquoi"
  rows={[
    { a: "PKCE obligatoire pour tout client utilisant le code d'autorisation, y compris les clients confidentiels", b: "Bloque l'injection et le vol de code d'autorisation, pas seulement pour les applications mobiles" },
    { a: "Flux implicite et Resource Owner Password Credentials retirés", b: "Jeton exposé dans l'URL d'une part, mot de passe manipulé par le client d'autre part" },
    { a: "Correspondance exacte des URI de redirection", b: "Un joker ou une comparaison par préfixe permet de rediriger le code vers un domaine contrôlé par l'attaquant" },
    { a: "Jetons de rafraîchissement des clients publics liés à l'émetteur (sender-constrained) ou à usage unique avec rotation", b: "Un jeton de rafraîchissement volé et rejoué est détecté ; toute la famille de jetons est alors révoquée" },
    { a: "Jeton d'accès jamais transmis dans l'URL (paramètre de requête)", b: "Les URL finissent dans les journaux, l'historique et l'en-tête Referer" },
    { a: "Jetons d'accès restreints en audience et en privilèges", b: "Un jeton volé ne doit servir qu'à une API et à un ensemble minimal d'opérations" },
  ]}
/>

La RFC 9700 décrit aussi les **attaques par confusion de serveur** (mix-up) : un client relié à plusieurs serveurs d'autorisation peut être trompé et envoyer un code au mauvais serveur. La parade est le paramètre `iss` renvoyé avec la réponse d'autorisation (RFC 9207), que le client compare à l'émetteur attendu.

### Jetons au porteur et jetons liés à l'émetteur

Un jeton d'accès classique est un **jeton au porteur** (bearer token) : quiconque le possède peut l'utiliser, comme un billet de banque. Les bonnes pratiques actuelles recommandent, pour les usages sensibles, des **jetons liés à l'émetteur** (sender-constrained) : le jeton n'est utilisable qu'avec une clé privée que seul le client légitime détient. Deux mécanismes normalisés existent. **DPoP** (RFC 9449) fait signer par le client une petite preuve à chaque requête, liée à la méthode, à l'URL et au jeton. Le **mTLS lié aux certificats** (RFC 8705) attache le jeton au certificat client présenté en TLS, ce qui convient bien aux échanges entre serveurs (chapitre 5).

### Où stocker les jetons dans une application monopage

Une application JavaScript qui stocke son jeton d'accès dans `localStorage` l'expose à toute faille XSS : un script injecté le lit et l'exfiltre. Le modèle recommandé par le groupe de travail OAuth pour les applications navigateur est le **BFF** (Backend For Frontend) : un petit serveur côté application mène le flux OAuth en tant que client confidentiel, garde les jetons côté serveur, et ne donne au navigateur qu'un cookie de session `HttpOnly`, `Secure`, `SameSite`. Le JavaScript ne voit jamais le jeton.

## JWT — JSON Web Token

Un **JWT** (RFC 7519) est un format de jeton **auto-porteur** (self-contained) : il contient lui-même, signé, les informations nécessaires à sa vérification (identité, rôles, expiration). Le serveur peut ainsi le valider sans interroger une base de données à chaque requête, contrairement à un identifiant de session opaque.

```text
Un JWT est composé de trois parties séparées par des points :
en-tête.charge_utile.signature

En-tête      : algorithme de signature utilisé (ex. RS256, ES256, HS256), type, identifiant de clé (kid)
Charge utile : les informations (claims) - sub, iss, aud, exp, roles...
Signature    : garantit que le jeton n'a pas été altéré depuis son émission
```

```text
Exemple de charge utile décodée (claims standards)
{
  "iss": "https://auth.exemple.fr",   -> émetteur
  "sub": "user-4821",                 -> sujet (utilisateur)
  "aud": "api-commandes",             -> audience (API destinataire)
  "exp": 1767225600,                  -> expiration (horodatage)
  "scope": "commandes:lecture"
}
```

<WarningCallout>
La charge utile d'un JWT n'est pas chiffrée par défaut : elle est seulement encodée en Base64URL, donc lisible par quiconque intercepte le jeton. Seule la signature garantit l'intégrité. Ne place jamais d'information sensible en clair dans un JWT ; si la confidentialité est nécessaire, il faut un JWE (jeton chiffré) ou, plus simplement, ne pas y mettre la donnée.
</WarningCallout>

### Les vulnérabilités classiques des JWT

<CompareTable
  titleA="Vulnérabilité JWT"
  titleB="Principe et défense"
  rows={[
    { a: "Algorithme 'none' accepté", b: "Une implémentation mal configurée accepte un jeton sans signature si l'en-tête l'indique. Défense : rejeter none, fixer la liste des algorithmes acceptés" },
    { a: "Confusion d'algorithme (RS256 vers HS256)", b: "Le serveur vérifie avec une clé symétrique que l'attaquant connaît (la clé publique) au lieu de la clé asymétrique attendue. Défense : algorithme imposé côté serveur" },
    { a: "Secret HS256 faible", b: "Un secret court ou prévisible peut être retrouvé par force brute. Défense : secret aléatoire long, ou signature asymétrique" },
    { a: "Expiration non vérifiée", b: "Un jeton expiré reste accepté si le claim exp n'est pas contrôlé. Défense : vérifier exp, nbf, iss et aud" },
    { a: "Injection de clé par l'en-tête (jwk, jku, x5u)", b: "L'en-tête désigne la clé ou l'URL de la clé de vérification, que l'attaquant contrôle. Défense : n'utiliser que les clés de l'émetteur configuré (son JWKS), ignorer jwk, jku et x5u" },
    { a: "Paramètre kid détourné", b: "Le kid est utilisé tel quel dans un chemin de fichier ou une requête SQL. Défense : le traiter comme une entrée non fiable, le chercher dans une liste fermée de clés" },
    { a: "Substitution de jeton", b: "Un ID token OIDC ou un jeton destiné à une autre API est présenté comme jeton d'accès. Défense : vérifier aud et le type (typ at+jwt, RFC 9068)" },
  ]}
/>

La racine commune de ces failles est la même : laisser le jeton dicter au serveur la façon de le vérifier. La **RFC 8725** (JWT Best Current Practices, dont une révision est en préparation à l'IETF pour intégrer les attaques découvertes depuis 2020) résume les règles : imposer l'algorithme attendu, valider systématiquement l'émetteur (`iss`), l'audience (`aud`) et l'expiration (`exp`), utiliser des bibliothèques maintenues, et préférer des jetons d'accès à courte durée de vie associés à des jetons de rafraîchissement renouvelés à chaque usage.

```python
# Validation stricte d'un JWT avec PyJWT : algorithme, audience et émetteur imposés
import jwt

claims = jwt.decode(
    token,
    key=cle_publique,
    algorithms=["RS256"],          # jamais déduit de l'en-tête du jeton
    audience="api-commandes",
    issuer="https://auth.exemple.fr",
)                                   # exp est vérifié par défaut
```

### Révocation et durée de vie

Un JWT auto-porteur a un inconvénient : il reste valide jusqu'à son expiration, même si l'utilisateur se déconnecte. On compense par une **durée de vie courte** du jeton d'accès (quelques minutes), des **jetons de rafraîchissement** stockés de façon sûre et renouvelés à chaque utilisation (rotation), et si nécessaire une **liste de révocation** ou l'introspection du jeton auprès du serveur d'autorisation.

## Clés API — authentification simple entre systèmes

Une **clé API** est un identifiant secret, généralement statique, transmis à chaque requête pour authentifier une application ou un service, et non un utilisateur individuel. Elle est plus simple à mettre en œuvre qu'OAuth 2.0 mais offre beaucoup moins de granularité : pas de portée limitée ni d'expiration automatique par défaut.

<CompareTable
  titleA="Clé API"
  titleB="OAuth 2.0 / JWT"
  rows={[
    { a: "Authentifie généralement une application entière", b: "Peut authentifier un utilisateur avec une portée précise" },
    { a: "Souvent statique, sans expiration automatique", b: "Limité en durée (exp) et en portée (scope)" },
    { a: "Simple, mais rotation manuelle", b: "Plus complexe, mais granulaire et révocable" },
  ]}
/>

<WarningCallout>
Une clé API codée en dur dans une application distribuée au client (mobile, front-end JavaScript) est une erreur fréquente et critique : n'importe qui peut l'extraire du code. Une clé API doit rester côté serveur, être stockée dans un gestionnaire de secrets, transmise dans un en-tête (jamais dans l'URL, où elle finit dans les journaux), restreinte au strict nécessaire et renouvelée régulièrement. Des outils de détection de secrets dans le code (chapitre 7) aident à repérer les fuites avant publication.
</WarningCallout>

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "Flux OAuth", attack: "Intercepter un code d'autorisation ou détourner une redirection", defense: "PKCE obligatoire, URI de redirection en correspondance exacte, paramètre state" },
  { phase: "Validation JWT", attack: "Jeton non signé ou confusion d'algorithme", defense: "Algorithme imposé, vérification de iss, aud et exp, bibliothèque maintenue" },
  { phase: "Durée de vie", attack: "Réutiliser un jeton volé longtemps après", defense: "Jetons d'accès courts, rotation des jetons de rafraîchissement, révocation" },
  { phase: "Secrets", attack: "Extraire une clé API du code client ou des journaux", defense: "Clé côté serveur, gestionnaire de secrets, en-tête, rotation, détection de secrets" },
]} />

<AuditCallout>
La gestion des informations d'authentification et des secrets est couverte par l'ISO/IEC 27001:2022 (annexe A, contrôles sur l'authentification sécurisée et la gestion des informations d'authentification). Pour les services financiers, le règlement européen DORA renforce les exigences de gestion des accès, et PCI DSS 4.0.1 impose l'authentification multifacteur pour les accès à l'environnement des données de carte.
</AuditCallout>

## Erreurs fréquentes

Les erreurs récurrentes sont : utiliser OAuth 2.0 seul pour authentifier un utilisateur au lieu d'OpenID Connect ; conserver le flux implicite par habitude ; accepter des URI de redirection avec joker ; laisser la bibliothèque JWT déduire l'algorithme de l'en-tête ; oublier de vérifier l'audience, ce qui permet de réutiliser un jeton émis pour une autre API ; émettre des jetons valables plusieurs jours ; et stocker des clés API dans le dépôt Git ou dans une application mobile.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell) et API de lab (analyse et correction)

<Steps steps={[
  { title: "Décoder un JWT", description: "Place le JWT de lab dans la variable JWT, puis décode sa charge utile (Base64URL, sans remplissage) sans connaître le secret : son contenu est lisible.", code: "python3 -c \"import sys,base64,json; p=sys.argv[1].split('.')[1]; print(json.dumps(json.loads(base64.urlsafe_b64decode(p+'='*(-len(p)%4))),indent=2))\" \"$JWT\"" },
  { title: "Inventorier les claims", description: "Identifie dans la charge utile les claims iss, aud, exp et scope ; calcule la durée de vie du jeton à partir de exp." },
  { title: "Auditer la validation", description: "Dans le code de l'API de lab, vérifie si l'algorithme est imposé, et si iss, aud et exp sont contrôlés." },
  { title: "Corriger la validation", description: "Modifie le code pour imposer l'algorithme attendu et vérifier émetteur, audience et expiration." },
  { title: "Raccourcir la durée de vie", description: "Configure une durée de vie courte pour les jetons d'accès et observe le comportement de rafraîchissement." },
  { title: "Chasser les secrets", description: "Recherche dans le dépôt du lab une clé API ou un secret code en dur, puis déplace-le dans une variable d'environnement ou un gestionnaire de secrets." },
  { title: "Vérifier", description: "Confirme qu'un jeton expiré ou destiné à une autre audience est désormais refusé par l'API." },
]} />

## À retenir

- OAuth 2.0 délègue l'accès via un jeton limité en portée et en durée, sans partage de mot de passe ; OpenID Connect ajoute l'authentification.
- Le flux par code d'autorisation avec PKCE (S256) est la norme pour tous les clients ; le flux implicite et le flux par mot de passe sont proscrits par la RFC 9700 et retirés d'OAuth 2.1 (encore à l'état de projet IETF).
- Les jetons de rafraîchissement des clients publics sont liés à l'émetteur ou renouvelés à chaque usage ; DPoP (RFC 9449) et mTLS (RFC 8705) lient un jeton à une clé du client.
- Dans une application navigateur, le modèle BFF garde les jetons côté serveur et n'expose qu'un cookie HttpOnly.
- Un JWT est auto-porteur et signé, mais sa charge utile est seulement encodée, jamais chiffrée par défaut.
- Les failles JWT (none, confusion d'algorithme, secret faible, expiration non vérifiée, clé injectée par jwk/jku/kid) se préviennent en imposant l'algorithme et la source des clés, et en vérifiant iss, aud, exp et le type du jeton.
- Les clés API authentifient une application entière avec peu de granularité ; elles doivent rester côté serveur, dans un gestionnaire de secrets.

## Questions de révision

1. Quel est l'intérêt principal d'OAuth 2.0 par rapport au partage direct d'un mot de passe ?
2. Pourquoi OAuth 2.0 seul ne suffit-il pas à authentifier un utilisateur, et que lui ajoute OpenID Connect ?
3. Quel problème PKCE résout-il, et pourquoi le flux implicite est-il déconseillé ?
4. Quelles sont les trois parties d'un JWT, et pourquoi ne faut-il pas y placer d'information sensible ?
5. Pourquoi la confusion d'algorithme RS256 vers HS256 est-elle possible, et quelle règle l'empêche ?
6. Pourquoi faut-il vérifier le claim d'audience d'un JWT ?
7. Pourquoi une clé API codée en dur dans une application mobile est-elle dangereuse, et comment la gérer correctement ?
8. Qu'apporte un jeton lié à l'émetteur (DPoP, mTLS) par rapport à un jeton au porteur ?
9. Pourquoi le modèle BFF est-il préférable au stockage d'un jeton dans localStorage ?
