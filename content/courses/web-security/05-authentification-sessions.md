---
title: Authentification et gestion de sessions
chapter: 5
course: web-security
difficulty: intermediate
duration: 75
tags: [web, authentification, sessions, jwt, mfa, passkeys, cookies]
ceh_modules: ["Module 14 - Hacking Web Applications"]
objectives:
  - Identifier les failles courantes d'authentification et de gestion de session
  - Comprendre le principe du bruteforce automatisé et comment le détecter et le contrer
  - Comprendre la structure d'un JWT et ses faiblesses classiques
  - "Appliquer les défenses fiables : MFA résistante au phishing, limitation de débit, messages génériques, validation stricte des jetons"
  - Appliquer la politique de mots de passe du NIST SP 800-63B-4 et sécuriser le cycle de vie d'une session (création, régénération, expiration, révocation)
---

## Introduction

L'authentification et la gestion de session sont le pilier de tout contrôle d'accès web. Un défaut à ce niveau compromet potentiellement l'intégralité de l'application, quelle que soit la qualité du reste du code. Cette famille de failles correspond à la catégorie **A07:2025 Authentication Failures**, qui s'appelait **A07:2021 Identification and Authentication Failures** : la catégorie garde sa septième place dans l'édition 2025 et ne change que de nom.

Ce chapitre adopte l'angle du défenseur : comprendre comment ces failles naissent pour mieux les éliminer. Tu apprendras à reconnaître une authentification faible, à comprendre pourquoi le bruteforce fonctionne et comment le détecter, à lire la structure d'un JWT et ses pièges, et à mettre en place les contre-mesures qui tiennent réellement, à commencer par l'authentification multifacteur.

## Failles d'authentification courantes

<CompareTable
  titleA="Faille"
  titleB="Impact"
  rows={[
    { a: "Absence de limitation de tentatives", b: "Permet un bruteforce ou une attaque par dictionnaire sans blocage" },
    { a: "Messages d'erreur différenciés", b: "Distinguer 'utilisateur inconnu' de 'mot de passe incorrect' permet d'énumérer les comptes valides" },
    { a: "Identifiants transmis en GET", b: "Visibles dans les journaux serveur, l'historique du navigateur et l'en-tête Referer" },
    { a: "Identifiant de session prévisible", b: "Un identifiant séquentiel ou faiblement aléatoire peut être deviné" },
    { a: "Absence de MFA", b: "Un seul facteur compromis suffit à prendre le contrôle du compte" },
  ]}
/>

<CehCallout>
L'énumération de comptes via des messages d'erreur différenciés est un classique de reconnaissance passive : même sans casser un seul mot de passe, un attaquant peut constituer une liste de comptes valides à cibler ensuite. La défense consiste à renvoyer un message d'erreur générique unique, identique quel que soit le cas, et à égaliser les temps de réponse pour éviter une énumération par le délai.
</CehCallout>

### Anatomie d'un échange de connexion

Avant de parler d'attaques, regarde à quoi ressemble une connexion saine, telle qu'on l'observe dans l'historique du proxy Burp. Le formulaire envoie les identifiants dans le **corps** d'une requête `POST`, jamais dans l'URL ; le serveur répond en créant une session neuve.

```http
POST /login HTTP/1.1
Host: webapp.lab
Content-Type: application/x-www-form-urlencoded
Content-Length: 38

username=alice&password=Correct-Horse-42
```

```http
HTTP/1.1 302 Found
Location: /tableau-de-bord
Set-Cookie: __Host-session=Qm9uam91ci1jZWNpLWVzdC1hbGVhdG9pcmU; Path=/; Secure; HttpOnly; SameSite=Lax
Cache-Control: no-store
```

Chaque détail compte. Le cookie porte un identifiant long et aléatoire, il est marqué `Secure` (envoyé uniquement en HTTPS), `HttpOnly` (illisible par JavaScript), `SameSite=Lax` (non envoyé sur la plupart des requêtes intersites, voir chapitre 10) et utilise le préfixe `__Host-`, qui oblige le navigateur à refuser ce cookie s'il n'est pas `Secure`, s'il possède un attribut `Domain` ou si son `Path` n'est pas `/`. L'en-tête `Cache-Control: no-store` empêche qu'une page authentifiée reste dans un cache partagé. En audit, comparer chaque réponse de connexion à ce modèle permet de repérer en quelques secondes les écarts.

### Trois familles d'attaques sur les mots de passe

On regroupe souvent sous le mot « bruteforce » des attaques qui ne se détectent pas de la même façon. Les distinguer est indispensable pour concevoir la défense.

<CompareTable
  titleA="Attaque"
  titleB="Principe et signal de détection"
  rows={[
    { a: "Bruteforce / dictionnaire", b: "Beaucoup de mots de passe essayés sur UN compte. Signal : rafale d'échecs sur le même identifiant" },
    { a: "Password spraying", b: "Quelques mots de passe très courants (Saison2025!, Bienvenue1) essayés sur BEAUCOUP de comptes, lentement, pour passer sous les seuils de verrouillage. Signal : un même mot de passe échoue sur de nombreux comptes, souvent depuis peu d'adresses" },
    { a: "Credential stuffing", b: "Réutilisation de couples identifiant/mot de passe issus de fuites d'autres sites. Taux de succès faible mais volume énorme, souvent réparti sur des milliers d'adresses IP. Signal : taux d'échec global anormal, nombreux comptes inexistants, empreintes de client automatisé" },
  ]}
/>

Le verrouillage de compte arrête le bruteforce classique, mais il est presque inutile contre le spraying (une seule tentative par compte) et contre le credential stuffing (le mot de passe est souvent le bon du premier coup). Pire, un verrouillage trop agressif devient lui-même une arme : un attaquant peut bloquer volontairement tous les comptes d'une organisation. La défense moderne combine donc plusieurs mécanismes : limitation de débit par compte **et** par source, détection des mots de passe compromis, MFA, et analyse de risque (nouvel appareil, pays inhabituel).

### Politique de mots de passe : ce que dit le NIST SP 800-63B-4

La révision 4 du guide du NIST sur l'authentification, publiée en version définitive en juillet 2025, a balayé plusieurs règles héritées qui produisaient des mots de passe à la fois faibles et pénibles. Ses exigences principales sont les suivantes.

<CompareTable
  titleA="Règle NIST SP 800-63B-4"
  titleB="Pourquoi"
  rows={[
    { a: "Longueur minimale de 15 caractères quand le mot de passe est le seul facteur (8 s'il fait partie d'une MFA)", b: "La longueur apporte bien plus de résistance que la complexité imposée" },
    { a: "Accepter au moins 64 caractères et autoriser le collage", b: "Permet les phrases de passe et les gestionnaires de mots de passe" },
    { a: "Pas de règles de composition imposées (majuscule, chiffre, symbole obligatoires)", b: "Elles produisent des motifs prévisibles comme Motdepasse1!" },
    { a: "Pas de changement périodique forcé, seulement en cas de compromission", b: "La rotation imposée pousse à des variantes triviales (Ete2025 puis Automne2025)" },
    { a: "Comparer le mot de passe à une liste de mots de passe interdits (fuites, mots courants, nom du service)", b: "Bloque précisément ce que le spraying et le stuffing exploitent" },
    { a: "Proscrire les questions secrètes", b: "Leurs réponses se trouvent souvent sur les réseaux sociaux" },
  ]}
/>

Côté stockage, un mot de passe ne se chiffre pas : il se **hache** avec une fonction lente et salée conçue pour cet usage, comme **Argon2id**, **scrypt** ou **bcrypt**. Un simple SHA-256, même salé, se calcule des milliards de fois par seconde sur une carte graphique et ne protège pas une base volée.

```python
# Hachage d'un mot de passe avec Argon2id (bibliothèque argon2-cffi)
from argon2 import PasswordHasher

ph = PasswordHasher()                       # paramètres par défaut raisonnables (mémoire, itérations)
empreinte = ph.hash("Correct-Horse-42")     # le sel aléatoire est généré et stocké dans l'empreinte
ph.verify(empreinte, "Correct-Horse-42")    # lève une exception si le mot de passe ne correspond pas
```

## Le bruteforce : principe, détection, défense

Le bruteforce (ou attaque par dictionnaire) consiste à essayer de nombreuses combinaisons d'identifiants jusqu'à trouver la bonne. Des outils comme **Hydra** automatisent ces essais contre divers protocoles et formulaires web. Il est important pour un défenseur d'en comprendre le fonctionnement, car cela éclaire directement la détection.

Pour attaquer un formulaire web, un tel outil a besoin de trois informations : le chemin du formulaire, la liste des paramètres à soumettre avec des marqueurs pour l'identifiant et le mot de passe, et surtout une **condition d'échec** — généralement une chaîne de texte présente dans la réponse en cas de connexion ratée. C'est cette condition qui permet à l'outil de distinguer un échec d'une réussite. Cette dépendance est instructive : une application qui renvoie des réponses indiscernables et qui limite le débit prive l'attaquant de ce signal.

```text
# Structure logique d'une tentative de bruteforce de formulaire (à comprendre)
chemin du formulaire : /login
paramètres           : identifiant + mot de passe (valeurs testées successivement)
condition d'échec    : texte présent dans la réponse quand la connexion échoue
```

Côté détection, une rafale de tentatives de connexion échouées depuis une même source, ou sur un même compte depuis plusieurs sources, est le signal caractéristique. La défense combine la **limitation de débit** (rate limiting), le **verrouillage temporaire** de compte après plusieurs échecs, un **CAPTCHA** après un seuil, et la journalisation des tentatives pour alerter.

<AuditCallout>
La détection des tentatives d'authentification anormales relève de la journalisation et de la surveillance (OWASP A09, et contrôles de journalisation de l'ISO/IEC 27001:2022, annexe A). Un compte verrouillé ou une alerte déclenchée au bout de quelques échecs transforme une attaque silencieuse en incident visible et traçable.
</AuditCallout>

### Les angles morts fréquents des protections

Une limitation de débit ou un second facteur ne protègent que s'ils sont appliqués **côté serveur, sur l'état serveur**. En audit, on vérifie donc quelques points de conception récurrents :

- la limite est-elle calculée sur une donnée que le client contrôle ? Une application placée derrière un reverse proxy qui se fie aveuglément à l'en-tête `X-Forwarded-For` pour identifier l'adresse source laisse le client choisir son « adresse » ; seule l'adresse fournie par un proxy de confiance doit être retenue ;
- la limite couvre-t-elle **toutes** les routes d'authentification (connexion web, API mobile, ancienne version d'API, réinitialisation de mot de passe, vérification du code MFA) et pas seulement le formulaire principal ?
- le second facteur est-il vérifié par le serveur avant d'émettre la session complète ? Si le serveur crée déjà une session pleinement authentifiée après le mot de passe et se contente de demander au navigateur d'afficher la page du code, l'étape MFA n'est qu'une décoration ;
- le code à usage unique (OTP) a-t-il une durée de vie courte et un nombre d'essais limité ? Un code à 6 chiffres n'offre qu'un million de possibilités : sans limite d'essais, il ne résiste pas longtemps.

## MFA : tous les facteurs ne se valent pas

La MFA reste la mesure la plus efficace contre la compromission d'un mot de passe, mais ses variantes offrent des niveaux de protection très différents face au **phishing** moderne, notamment les kits de type « adversary-in-the-middle » qui relaient en temps réel la page de connexion réelle et capturent à la fois le mot de passe, le code et le cookie de session obtenu.

<CompareTable
  titleA="Facteur"
  titleB="Résistance"
  rows={[
    { a: "Code par SMS", b: "Faible : interceptable (SIM swapping) et relayable par une page de phishing. Mieux que rien, à éviter pour les comptes sensibles" },
    { a: "Code TOTP (application d'authentification)", b: "Moyenne : ne transite pas par l'opérateur, mais l'utilisateur peut le saisir sur une fausse page" },
    { a: "Notification push", b: "Moyenne : exposée à la fatigue MFA (l'attaquant multiplie les demandes jusqu'à ce que la victime accepte) ; la correspondance de nombre la réduit" },
    { a: "Passkey / clé de sécurité FIDO2 (WebAuthn)", b: "Élevée : la signature est liée cryptographiquement à l'origine du site, une fausse page sur un autre domaine ne peut rien obtenir d'utilisable" },
  ]}
/>

Le NIST SP 800-63B-4 exige d'ailleurs qu'une option résistante au phishing soit proposée au niveau d'assurance AAL2. Les **passkeys** (identifiants FIDO2 synchronisés ou liés à un appareil) remplacent à la fois le mot de passe et le second facteur : le navigateur ne signe le défi du serveur que pour l'origine exacte qui l'a enregistré.

<TipCallout>
En audit, ne te contente pas de cocher « MFA présente ». Note quels facteurs sont acceptés, si un facteur faible reste disponible en repli (un attaquant choisira toujours le plus faible), et si la réinitialisation du second facteur est elle-même protégée. Une MFA contournable par le support client ou par un simple courriel n'est pas une MFA robuste.
</TipCallout>

## Gestion de session : un cycle de vie complet

Une fois l'utilisateur authentifié, c'est l'identifiant de session qui porte toute la confiance : le voler équivaut à voler le compte, sans mot de passe ni MFA. Sa gestion doit donc couvrir tout le cycle de vie.

```mermaid
flowchart LR
    A["Visiteur anonyme"] --> B["Connexion réussie"]
    B --> C["Nouvel identifiant de session (régénéré)"]
    C --> D["Utilisation : cookie Secure, HttpOnly, SameSite"]
    D --> E{"Inactivité ou durée maximale atteinte ?"}
    E -->|"Oui"| F["Session invalidée côté serveur"]
    D --> G["Déconnexion ou changement de mot de passe"]
    G --> F
```

- **Création** : l'identifiant est produit par un générateur aléatoire cryptographique ; l'OWASP recommande au moins 64 bits d'entropie. On utilise le mécanisme de session du framework plutôt qu'un identifiant maison.
- **Régénération à la connexion** : si l'identifiant attribué au visiteur anonyme est conservé après l'authentification, un attaquant qui a réussi à imposer cet identifiant à la victime (par un lien ou un sous-domaine compromis) partage ensuite sa session authentifiée. C'est la **fixation de session**. La parade est d'émettre un identifiant neuf à chaque changement de niveau de privilège (connexion, élévation de rôle).
- **Expiration** : un délai d'inactivité (de l'ordre de quelques minutes à quelques heures selon la sensibilité) et une durée de vie maximale absolue, tous deux appliqués côté serveur.
- **Révocation** : la déconnexion doit détruire la session sur le serveur, pas seulement effacer le cookie dans le navigateur ; un changement de mot de passe doit invalider les autres sessions ouvertes.

<CompareTable
  titleA="Attribut de cookie"
  titleB="Effet"
  rows={[
    { a: "Secure", b: "Le cookie n'est envoyé que sur HTTPS, jamais en clair" },
    { a: "HttpOnly", b: "Le cookie est inaccessible à JavaScript : un XSS (chapitre 4) ne peut pas le lire directement" },
    { a: "SameSite=Lax ou Strict", b: "Le cookie n'accompagne pas les requêtes intersites (sauf navigation de premier niveau en GET pour Lax) : première barrière contre le CSRF (chapitre 10)" },
    { a: "Préfixe __Host-", b: "Impose Secure, Path=/ et l'absence de Domain : le cookie ne peut pas être posé ou écrasé par un sous-domaine" },
    { a: "Max-Age / Expires absent", b: "Cookie de session effacé à la fermeture du navigateur ; l'expiration réelle reste à contrôler côté serveur" },
  ]}
/>

<WarningCallout>
Chrome et Edge appliquent `SameSite=Lax` par défaut aux cookies qui n'indiquent rien, mais Firefox et Safari ne se comportent pas de la même manière. Ne compte jamais sur la valeur par défaut d'un navigateur : pose explicitement `SameSite` sur chaque cookie de session.
</WarningCallout>

## Réinitialisation de mot de passe : la porte dérobée officielle

La fonction « mot de passe oublié » permet, par conception, de prendre le contrôle d'un compte sans connaître son mot de passe. Elle mérite donc la même rigueur que la connexion. Les défauts de conception les plus fréquents sont :

- un **jeton de réinitialisation prévisible** (dérivé de l'horodatage, de l'identifiant ou d'un compteur) au lieu d'une valeur aléatoire longue, à usage unique et à durée de vie courte ;
- un lien de réinitialisation construit à partir de l'en-tête `Host` de la requête : si le serveur fait confiance à cet en-tête, un attaquant peut déclencher la réinitialisation d'un compte en indiquant son propre domaine, et le courriel légitime envoyé à la victime contient alors un lien qui transmet le jeton à l'attaquant. La parade est de construire les liens à partir d'une URL de base configurée côté serveur ;
- un jeton qui reste valide après usage ou après un changement de mot de passe ;
- une réponse différente selon que l'adresse existe ou non, qui réintroduit l'énumération de comptes : la réponse doit toujours être « si un compte existe, un courriel a été envoyé ».

```python
# Génération d'un jeton de réinitialisation robuste
import secrets, hashlib
from datetime import datetime, timedelta, timezone

jeton = secrets.token_urlsafe(32)                       # 256 bits aléatoires, envoyés par courriel
empreinte = hashlib.sha256(jeton.encode()).hexdigest()  # seule l'empreinte est stockée en base
expiration = datetime.now(timezone.utc) + timedelta(minutes=30)
lien = f"{BASE_URL}/reset?token={jeton}"                # BASE_URL vient de la configuration, jamais de l'en-tête Host
```

## JWT : structure et faiblesses

De nombreuses applications modernes remplacent les sessions côté serveur par des **JWT** (JSON Web Tokens), auto-porteurs et signés. Un JWT se compose de trois parties séparées par des points.

```text
Structure d'un JWT (3 parties séparées par des points) :
en-tête.charge_utile.signature

En-tête      : algorithme de signature utilisé
Charge utile : les informations (claims) - identité, rôle, expiration
Signature    : garantit que le jeton n'a pas été altéré depuis son émission
```

Un point essentiel, souvent mal compris : un JWT est **signé, pas chiffré** par défaut. Sa charge utile est seulement encodée en Base64, donc lisible par quiconque intercepte le jeton. Il ne faut jamais y stocker d'information sensible en clair. La signature garantit l'intégrité, pas la confidentialité.

<CompareTable
  titleA="Faiblesse JWT"
  titleB="Principe"
  rows={[
    { a: "Algorithme 'none' accepté", b: "Une implémentation mal configurée accepte un jeton sans signature si l'en-tête indique alg:none" },
    { a: "Secret de signature faible", b: "Un secret HS256 court ou prévisible peut être retrouvé, permettant de forger des jetons valides" },
    { a: "Confusion d'algorithme (RS256 vers HS256)", b: "Le serveur est amené à vérifier avec une clé publique connue utilisée comme secret symétrique" },
    { a: "Expiration non vérifiée", b: "Un jeton expiré reste accepté si le serveur ne contrôle pas le claim exp" },
  ]}
/>

<WarningCallout>
La racine de la plupart des failles JWT est que le serveur laisse le jeton lui dicter la façon de le vérifier. La défense est de **fixer côté serveur l'algorithme attendu** et de ne jamais le déduire de l'en-tête du jeton, de rejeter `alg:none`, d'utiliser des secrets robustes, et de vérifier systématiquement l'expiration et l'émetteur.
</WarningCallout>

### Un JWT décodé, pas à pas

Voici la charge utile d'un jeton tel qu'on peut le lire dans l'onglet Inspector ou Decoder de Burp, ou avec l'extension JWT Editor du BApp Store :

```json
// En-tête (décodé depuis la première partie Base64url)
{ "alg": "HS256", "typ": "JWT" }

// Charge utile (deuxième partie) : lisible par quiconque possède le jeton
{
  "sub": "1042",
  "name": "alice",
  "role": "user",
  "iss": "https://webapp.lab",
  "aud": "webapp-api",
  "iat": 1764230400,
  "exp": 1764231300
}
```

Trois observations s'imposent. D'abord, le rôle figure dans le jeton : toute la sécurité repose donc sur la vérification de la signature, car modifier `"role": "user"` en `"admin"` ne demande qu'un éditeur de texte. Ensuite, `exp` est fixé quinze minutes après `iat` : c'est une bonne pratique, car un JWT ne peut pas être « déconnecté » côté serveur sans mécanisme supplémentaire. Enfin, `iss` et `aud` permettent au serveur de vérifier que le jeton a été émis par le bon fournisseur et pour la bonne API.

Deux autres en-têtes méritent l'attention de l'auditeur. Le paramètre `kid` (Key ID) indique quelle clé utiliser pour vérifier la signature : s'il est utilisé tel quel pour lire un fichier ou interroger une base, il devient un vecteur d'injection ou de traversée de chemin (chapitre 9). Les paramètres `jku` et `jwk` désignent ou embarquent la clé publique de vérification : un serveur qui les accepte sans liste blanche laisse l'attaquant fournir sa propre clé. Quant au secret HMAC, s'il est court ou issu d'un dictionnaire, un attaquant qui possède un seul jeton valide peut le retrouver hors ligne (hashcat dispose d'un mode dédié aux JWT, le 16500), sans jamais solliciter le serveur.

La référence pour bien utiliser les JWT est la **RFC 8725** (JSON Web Token Best Current Practices). Elle se résume en quelques règles applicables dans n'importe quelle bibliothèque :

```javascript
// Vérification stricte d'un JWT avec la bibliothèque jose (Node.js)
import { jwtVerify } from "jose";

const { payload } = await jwtVerify(jeton, cle, {
  algorithms: ["RS256"],             // liste blanche explicite : jamais déduite de l'en-tête du jeton
  issuer: "https://webapp.lab",      // rejette un jeton émis par un autre fournisseur
  audience: "webapp-api",            // rejette un jeton destiné à une autre API
  maxTokenAge: "15m",                // durée de vie courte, en plus du contrôle de exp
});
```

Pour révoquer avant l'expiration (déconnexion, compte compromis), on combine des jetons d'accès courts avec un jeton de rafraîchissement stocké côté serveur et révocable, ou une liste de révocation consultée à chaque requête. Et lorsque l'application est un site web classique, une session serveur dans un cookie `__Host-` reste souvent plus simple et plus sûre qu'un JWT stocké dans `localStorage`, où n'importe quel XSS peut le lire.

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "Bruteforce et spraying", attack: "Tentatives répétées sur un compte ou mots de passe courants sur de nombreux comptes", defense: "Limitation de débit par compte et par source (adresse issue d'un proxy de confiance), liste de mots de passe interdits, MFA, journalisation et alerte" },
  { phase: "Credential stuffing", attack: "Rejeu de couples identifiant/mot de passe issus de fuites", defense: "Détection des mots de passe compromis, MFA résistante au phishing, analyse de risque (appareil, pays)" },
  { phase: "Énumération", attack: "Messages d'erreur différenciés et temps de réponse variables", defense: "Message générique unique, temps de réponse égalisé, même réponse sur la réinitialisation" },
  { phase: "MFA", attack: "Second facteur vérifié seulement côté client, OTP sans limite d'essais, fatigue MFA", defense: "Session complète émise seulement après vérification serveur du facteur, OTP court et limité, passkeys" },
  { phase: "Session", attack: "Identifiant prévisible, fixé avant connexion ou jamais invalidé", defense: "Identifiant aléatoire du framework, régénéré à la connexion, expiration et révocation côté serveur, cookie __Host- Secure HttpOnly SameSite" },
  { phase: "Réinitialisation", attack: "Jeton prévisible, réutilisable ou lien construit depuis l'en-tête Host", defense: "Jeton aléatoire à usage unique et à durée courte, stocké haché, URL de base issue de la configuration" },
  { phase: "JWT", attack: "alg none, confusion d'algorithme, secret faible, kid/jku non maîtrisés", defense: "Liste blanche d'algorithmes, secret long ou clés asymétriques, vérification de exp/iss/aud, RFC 8725" },
]} />

<AuditCallout>
L'authentification multifacteur, idéalement résistante au phishing, reste la mesure la plus efficace contre l'ensemble de ces failles combinées : même un mot de passe compromis ne suffit plus à accéder au compte. C'est un contrôle explicitement recommandé par le NIST CSF 2.0, détaillé par le NIST SP 800-63B-4 et attendu dans les exigences d'accès de l'ISO/IEC 27001:2022. Côté vérification, l'OWASP ASVS 5.0 consacre des chapitres entiers à l'authentification et à la gestion de session : c'est la grille idéale pour un audit (voir chapitre 8).
</AuditCallout>

## Erreurs fréquentes

Le débutant laisse des messages d'erreur différenciés par souci d'ergonomie, sans voir qu'ils permettent l'énumération de comptes ; il oublie aussi que la page « mot de passe oublié » et le formulaire d'inscription (« cette adresse est déjà utilisée ») peuvent trahir la même information. Il transmet des identifiants en GET, où ils finissent dans les journaux et l'historique. Il impose des règles de complexité et une rotation trimestrielle en croyant renforcer la sécurité, alors que le NIST recommande l'inverse : longueur, liste noire de mots de passe compromis et pas de rotation sans raison. Il confond verrouillage de compte et protection complète, sans voir que le password spraying passe sous le seuil. Il conserve l'identifiant de session anonyme après la connexion, ouvrant la porte à la fixation de session, ou se contente d'effacer le cookie à la déconnexion. Il croit qu'un JWT est confidentiel parce qu'il est « signé », y place des données sensibles, et laisse le serveur faire confiance à l'en-tête du jeton pour choisir l'algorithme. Enfin, il considère qu'une MFA par SMS est équivalente à une clé FIDO2, alors que seule la seconde résiste au phishing par relais.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell), proxy Burp Suite et application de lab (observation et correction)

<Steps steps={[
  { title: "Capturer l'échange de connexion", description: "Connecte-toi à l'application de lab avec le navigateur intégré de Burp, puis retrouve dans Proxy > HTTP history la requête POST de connexion et la réponse qui pose le cookie de session." },
  { title: "Auditer les attributs du cookie", description: "Récupère les en-têtes de la réponse de connexion et vérifie la présence de Secure, HttpOnly, SameSite et, idéalement, du préfixe __Host-.", code: "curl -s -i -X POST -d 'username=test&password=test' http://10.10.0.10/login.php | grep -i set-cookie" },
  { title: "Observer les messages d'erreur", description: "Tente une connexion avec un compte inexistant puis avec un compte existant et un mauvais mot de passe ; compare les messages, les tailles de réponse (Comparer de Burp) et les temps de réponse." },
  { title: "Vérifier la régénération de session", description: "Note la valeur du cookie de session avant la connexion, connecte-toi, puis compare : si la valeur est identique, l'application est exposée à la fixation de session." },
  { title: "Décoder un JWT", description: "Décode l'en-tête d'un JWT de lab pour constater que son contenu est lisible, preuve qu'il n'est pas chiffré.", code: "echo 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9' | base64 -d" },
  { title: "Corriger les messages et le débit", description: "Remplace les messages par un message générique unique et ajoute une limitation de débit par compte et par source sur toutes les routes d'authentification." },
  { title: "Durcir session et JWT", description: "Régénère l'identifiant de session à la connexion, invalide la session côté serveur à la déconnexion, et impose côté serveur l'algorithme attendu, l'expiration, l'émetteur et l'audience des jetons." },
  { title: "Vérifier les corrections", description: "Reproduis les observations des étapes 2 à 5 et confirme que les fuites et faiblesses ont disparu ; consigne avant/après comme preuve pour le rapport." },
]} />

## À retenir

- Un défaut d'authentification ou de session compromet toute l'application : c'est la catégorie A07:2025 Authentication Failures (A07:2021 Identification and Authentication Failures).
- Bruteforce, password spraying et credential stuffing se détectent différemment ; le verrouillage seul ne suffit pas, il faut limitation de débit, mots de passe interdits, MFA et journalisation.
- Le NIST SP 800-63B-4 (2025) privilégie la longueur (15 caractères en facteur unique), la liste noire de mots de passe compromis, et abandonne règles de composition et rotation forcée ; les mots de passe se stockent hachés avec Argon2id, scrypt ou bcrypt.
- Toutes les MFA ne se valent pas : SMS et OTP sont relayables par phishing, les passkeys FIDO2/WebAuthn y résistent.
- Une session sûre est aléatoire, régénérée à la connexion (contre la fixation), expirée et révoquée côté serveur, portée par un cookie Secure, HttpOnly, SameSite, idéalement préfixé __Host-.
- La réinitialisation de mot de passe exige un jeton aléatoire, à usage unique, de courte durée, et un lien construit depuis la configuration, pas depuis l'en-tête Host.
- Un JWT est signé mais pas chiffré ; fixer l'algorithme côté serveur, vérifier exp, iss et aud, et suivre la RFC 8725 évite les failles classiques.

## Questions de révision

1. Pourquoi des messages d'erreur différenciés constituent-ils une faille de sécurité, et sur quelles autres pages peuvent-ils apparaître ?
2. Quelle différence fais-tu entre bruteforce, password spraying et credential stuffing, et pourquoi le verrouillage de compte ne suffit-il pas contre les deux derniers ?
3. Cite trois recommandations du NIST SP 800-63B-4 sur les mots de passe.
4. Pourquoi une passkey résiste-t-elle au phishing alors qu'un code TOTP n'y résiste pas ?
5. Qu'est-ce que la fixation de session et quelle mesure l'empêche ?
6. Quel est le rôle du préfixe de cookie `__Host-` ?
7. Pourquoi un lien de réinitialisation ne doit-il jamais être construit à partir de l'en-tête `Host` de la requête ?
8. Un JWT est-il chiffré ? Quelles vérifications un serveur doit-il imposer pour éviter les attaques « alg none » et de confusion d'algorithme ?
