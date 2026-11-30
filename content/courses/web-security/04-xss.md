---
title: Cross-Site Scripting (XSS) — comprendre, exploiter en lab et prévenir
chapter: 4
course: web-security
difficulty: intermediate
duration: 75
tags: [web, xss, dom-xss, csp, trusted-types, output-encoding, secure-coding]
ceh_modules: ["Module 14 - Hacking Web Applications"]
objectives:
  - Comprendre le mécanisme du Cross-Site Scripting et ses trois variantes (réfléchi, stocké, DOM)
  - Identifier le contexte d'injection d'une donnée et les couples source/sink du DOM
  - Reconnaître les contournements de filtres les plus courants et pourquoi les listes noires échouent
  - "Appliquer les défenses modernes : encodage contextuel, frameworks, DOMPurify, CSP stricte, Trusted Types, HttpOnly"
  - Prouver un XSS en lab, en mesurer l'impact réel et vérifier sa correction
---

## Introduction

Le Cross-Site Scripting (XSS) permet d'exécuter du code JavaScript arbitraire dans le navigateur d'une victime, au sein du contexte de confiance d'un site légitime. Contrairement à l'injection SQL qui vise le serveur, le XSS vise directement les utilisateurs de l'application : actions effectuées à leur insu, vol de jetons, faux formulaires de connexion intégrés à la vraie page, captation de frappes. Dans l'OWASP Top 10, le XSS est rattaché à la catégorie **A05:2025 Injection (A03:2021)** : il procède du même défaut fondamental qu'une injection SQL, une donnée non fiable interprétée comme du code.

Le XSS reste l'une des vulnérabilités les plus déclarées dans les programmes de bug bounty, malgré deux décennies de documentation. La raison est structurelle : une application moderne affiche des données utilisateur à des centaines d'endroits, dans des contextes très différents (HTML, attributs, JavaScript, URL), et il suffit d'un seul oubli. Les frameworks récents ont fait reculer le XSS « classique » côté serveur, mais le XSS DOM, né dans le JavaScript exécuté par le navigateur, a pris le relais.

Ce chapitre t'apprend à reconnaître les contextes où un XSS naît, à le prouver proprement dans un lab autorisé, à comprendre les contournements de filtres pour ne plus jamais écrire un filtre naïf, et surtout à appliquer les défenses qui l'éliminent : encodage contextuel, usage correct des frameworks, assainissement avec DOMPurify, Content Security Policy stricte et Trusted Types.

## Le mécanisme : une donnée interprétée comme du code

Un XSS survient quand une application insère une entrée utilisateur dans une page sans l'encoder selon le contexte où elle atterrit. Le navigateur, incapable de distinguer le contenu légitime du contenu injecté, exécute le script comme s'il provenait du site. La cause est symétrique de l'injection SQL : là, une donnée devenait du SQL ; ici, une donnée devient du HTML ou du JavaScript.

La gravité vient de la **Same-Origin Policy** : un script exécuté sur `https://banque.lab` dispose de tous les droits de cette origine. Il peut lire le DOM, appeler l'API du site avec les cookies de la victime, lire le `localStorage`, modifier l'affichage. Du point de vue du serveur, les requêtes émises par le script sont indiscernables de celles de l'utilisateur.

### Exemple de réflexion observée dans Burp

Voici une recherche dont le terme est renvoyé dans la page. On envoie d'abord une chaîne **canari** reconnaissable, sans aucun caractère spécial, pour savoir où et comment elle est reflétée.

```http
GET /recherche?q=nyxcanari42 HTTP/1.1
Host: 10.10.0.10
Cookie: session=7f3c9a...
```

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<h2>Résultats pour : nyxcanari42</h2>
<input type="text" name="q" value="nyxcanari42">
<script>var dernierTerme = 'nyxcanari42';</script>
```

Le canari apparaît dans **trois contextes différents** : le corps HTML, la valeur d'un attribut et une chaîne JavaScript. Chacun se teste séparément. On renvoie ensuite le canari suivi des caractères qui comptent (`<`, `>`, `"`, `'`) pour voir lesquels survivent :

```http
GET /recherche?q=nyx%3C%3E%22%27 HTTP/1.1
Host: 10.10.0.10
```

```http
HTTP/1.1 200 OK

<h2>Résultats pour : nyx<>"'</h2>
<input type="text" name="q" value="nyx&lt;&gt;&quot;&#39;">
<script>var dernierTerme = 'nyx<>"\'';</script>
```

Lecture : le titre ne transforme rien (XSS très probable dans le corps HTML) ; l'attribut est correctement encodé ; dans le script, l'apostrophe est échappée par un antislash mais pas les chevrons, ce qui laisse une autre porte ouverte (fermer la balise `script` elle-même). Cette méthode « canari puis caractères spéciaux » est bien plus rapide et plus propre que d'envoyer des dizaines de charges au hasard.

## Les trois variantes de XSS

<CompareTable
  titleA="Type"
  titleB="Mécanisme"
  rows={[
    { a: "XSS stocké (persistent)", b: "L'entrée malveillante est enregistrée côté serveur (commentaire, profil, nom de fichier, ticket de support) et renvoyée à chaque visiteur de la page" },
    { a: "XSS réfléchi (reflected)", b: "L'entrée est renvoyée immédiatement dans la réponse, sans stockage : il faut piéger la victime via un lien ou un formulaire préparé" },
    { a: "XSS DOM-based", b: "Le code JavaScript de la page lit une donnée contrôlable (source) et l'écrit dans une fonction dangereuse (sink) : la faille est entièrement côté client" },
  ]}
/>

```mermaid
sequenceDiagram
    participant A as "Attaquant"
    participant S as "Serveur"
    participant V as "Victime"
    A->>S: "Soumet un commentaire contenant du script"
    S->>S: "Stocke l'entrée sans encodage"
    V->>S: "Consulte la page concernée"
    S->>V: "Renvoie la page (script inclus)"
    V->>V: "Le navigateur exécute le script dans l'origine du site"
```

<CehCallout>
Le XSS stocké est considéré comme le plus dangereux des trois : contrairement au réfléchi, il ne nécessite aucune ingénierie sociale pour piéger la victime. N'importe quel visiteur de la page compromise est automatiquement touché, y compris un administrateur qui consulte un back-office (on parle alors de **blind XSS** : la charge s'exécute dans une interface que l'attaquant ne voit pas). Le XSS DOM-based est particulier car la charge peut ne jamais atteindre le serveur (par exemple dans le fragment `#` d'une URL, que le navigateur n'envoie pas) : il est invisible aux journaux et aux défenses purement serveur.
</CehCallout>

## Le XSS DOM : sources et sinks

Le XSS DOM se raisonne en **sources** (d'où vient une donnée que l'attaquant contrôle) et en **sinks** (fonctions ou propriétés qui interprètent une chaîne comme du code ou du HTML). Une faille existe dès qu'un chemin relie une source à un sink sans assainissement.

<CompareTable
  titleA="Sources courantes (données contrôlables)"
  titleB="Sinks dangereux (interprètent la chaîne)"
  rows={[
    { a: "location.hash, location.search, location.href", b: "element.innerHTML, outerHTML, insertAdjacentHTML" },
    { a: "document.referrer, window.name", b: "document.write, document.writeln" },
    { a: "Messages postMessage (event.data)", b: "eval, Function, setTimeout ou setInterval avec une chaîne" },
    { a: "localStorage, sessionStorage, cookies lisibles", b: "Attributs href ou src affectés dynamiquement (javascript: URL)" },
    { a: "Réponses d'API réutilisées telles quelles", b: "Méthodes jQuery html(), append() avec du HTML, $(chaîne)" },
  ]}
/>

```javascript
// VULNÉRABLE : le fragment d'URL (source) est écrit dans innerHTML (sink)
const onglet = decodeURIComponent(location.hash.slice(1));
document.getElementById('titre').innerHTML = 'Onglet : ' + onglet;
// URL piégée (lab) : https://10.10.0.10/compte#<img src=x onerror=print()>

// CORRIGÉ : textContent n'interprète jamais de HTML
document.getElementById('titre').textContent = 'Onglet : ' + onglet;
```

Point important : `innerHTML` n'exécute pas une balise `script` insérée, mais il exécute sans problème un gestionnaire d'événement comme `onerror` sur une image. C'est pour cela que les charges DOM utilisent presque toujours `img`, `svg` ou `iframe`.

Les messages `postMessage` sont un cas fréquent : une page qui écoute `message` sans vérifier `event.origin` accepte des données de n'importe quelle fenêtre, y compris d'une page attaquante qui l'a ouverte ou intégrée.

```javascript
// VULNÉRABLE : aucune vérification d'origine, données écrites dans le DOM
window.addEventListener('message', (e) => {
  document.getElementById('notif').innerHTML = e.data;
});

// CORRIGÉ : origine attendue vérifiée, insertion en texte
window.addEventListener('message', (e) => {
  if (e.origin !== 'https://app.nyx.lab') return;
  document.getElementById('notif').textContent = String(e.data);
});
```

<TipCallout>
Le navigateur intégré de Burp Suite embarque **DOM Invader**, disponible aussi dans l'édition Community. Une fois activé (icône Burp du navigateur, puis interrupteur DOM Invader et rechargement), il injecte un canari dans les sources, suit sa propagation et signale les sinks atteints, y compris via `postMessage`. C'est l'outil le plus efficace pour chasser le XSS DOM sans lire tout le JavaScript minifié à la main.
</TipCallout>

## Comprendre les contextes d'injection

La clé de l'attaque comme de la défense est la notion de **contexte**. Une même donnée est dangereuse de façons différentes selon l'endroit où elle est insérée, et un encodage adapté à un contexte ne protège pas un autre.

<CompareTable
  titleA="Contexte d'insertion"
  titleB="Ce qu'il faut pour en sortir / l'encodage qui protège"
  rows={[
    { a: "Corps HTML : <p>ICI</p>", b: "Ouvrir une balise avec < ; protection : encodage HTML de < > & \" '" },
    { a: "Attribut entre guillemets : value=\"ICI\"", b: "Fermer le guillemet puis ajouter un attribut onfocus ou fermer la balise ; protection : encodage d'attribut et guillemets systématiques" },
    { a: "Attribut sans guillemets : value=ICI", b: "Un simple espace suffit à ajouter un attribut ; protection : toujours entourer les attributs de guillemets" },
    { a: "Chaîne JavaScript : var x = 'ICI';", b: "Fermer la chaîne avec ' ou fermer la balise avec </script> ; protection : encodage JavaScript (\\xHH) ou, mieux, passer la donnée via un attribut data-* ou du JSON" },
    { a: "URL : href=\"ICI\"", b: "Utiliser le schéma javascript: ; protection : n'accepter que http/https après analyse de l'URL, puis encodage d'attribut" },
  ]}
/>

```html
<!-- Démonstration en lab : la même valeur dans trois contextes -->

<!-- 1. Corps HTML : une balise active suffit -->
<p>Bonjour <img src=x onerror=alert(document.domain)></p>

<!-- 2. Attribut : il faut d'abord sortir du guillemet -->
<input value="" autofocus onfocus="alert(document.domain)">

<!-- 3. Chaîne JS : on ferme la chaîne, on termine l'instruction, on neutralise la suite -->
<script>var terme = '';alert(document.domain);//';</script>
```

Note l'usage de `alert(document.domain)` plutôt que `alert(1)` : afficher le domaine prouve dans quelle origine le code s'exécute (un XSS dans un sous-domaine sandboxé n'a pas le même impact). Comme `alert` est parfois bloqué dans les iframes cross-origin, `print()` est une alternative de preuve reconnue.

## Contournements de filtres : pourquoi les listes noires échouent

Beaucoup d'applications tentent de « filtrer » le XSS en supprimant ou en refusant des motifs. Connaître les contournements courants n'a pas pour but de collectionner des charges : il démontre qu'**aucune liste noire n'est complète** et que seule une défense positive (encodage, assainissement par liste blanche) fonctionne.

<CompareTable
  titleA="Filtre naïf"
  titleB="Contournement classique"
  rows={[
    { a: "Supprime la balise script", b: "Gestionnaires d'événements : <img src=x onerror=...>, <svg onload=...>, <body onpageshow=...>, <details open ontoggle=...>" },
    { a: "Recherche « script » en minuscules", b: "Variation de casse : <ScRiPt>, HTML est insensible à la casse des balises" },
    { a: "Supprime « script » une seule fois", b: "Imbrication : <scr<script>ipt> redevient <script> après suppression" },
    { a: "Bloque les parenthèses", b: "Appel sans parenthèses : onerror=alert`1` (gabarit), ou throw avec onerror=alert" },
    { a: "Bloque le mot alert", b: "Accès indirect : window['al'+'ert'], top[...] ; la preuve compte, pas le mot" },
    { a: "Filtre appliqué avant décodage", b: "Encodages : URL double encodage (%253C), entités HTML dans un attribut (&#106;avascript:), séquences Unicode en JS (\\u0061lert)" },
    { a: "Vérifie que l'URL commence par http", b: "Schéma javascript: avec casse/espaces (JaVaScRiPt:, tabulation interne), ou URL validée par une regex non ancrée" },
  ]}
/>

```http
POST /profil HTTP/1.1
Host: 10.10.0.10
Content-Type: application/x-www-form-urlencoded

site_web=javascript:alert(document.domain)
```

```html
<!-- Rendu du profil : le lien est cliquable par tout visiteur, le code s'exécute au clic -->
<a href="javascript:alert(document.domain)">Mon site</a>
```

Ce dernier cas est un piège fréquent même dans les frameworks modernes : l'encodage HTML d'un attribut `href` n'empêche pas un schéma `javascript:`, puisque la chaîne ne contient aucun caractère spécial. La défense est de **valider le schéma** de l'URL (liste blanche `http:` / `https:`), après l'avoir analysée avec un vrai parseur d'URL.

<WarningCallout>
Un WAF qui bloque les « charges XSS connues » se contourne avec les mêmes techniques. Il peut freiner un scan automatisé, mais il ne corrige rien : dans un rapport, ne recommande jamais un WAF comme correction d'un XSS. La correction est dans le code qui produit la sortie.
</WarningCallout>

## L'impact réel, démontré en lab

Un XSS n'est pas « une fenêtre d'alerte ». La fenêtre n'est que la preuve d'exécution. En lab, pour justifier la sévérité dans un rapport, on montre un impact plausible sans nuire :

- **Actions au nom de la victime** : le script appelle l'API du site avec la session de la victime (changer l'adresse e-mail du compte, puis déclencher une réinitialisation du mot de passe = prise de contrôle du compte). C'est l'impact le plus fréquent aujourd'hui, et HttpOnly ne l'empêche pas.
- **Vol de jetons accessibles en JavaScript** : un JWT rangé dans `localStorage` ou un cookie sans HttpOnly est lisible et exfiltrable.
- **Hameçonnage intégré** : remplacer le contenu de la page par un faux formulaire de reconnexion, servi depuis le vrai domaine et donc très crédible.
- **Captation de frappes** : un écouteur `keydown` sur la page de paiement ou de connexion.

```javascript
// Démonstration d'impact (lab uniquement) : action effectuée avec la session de la victime
fetch('/api/compte/email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'temoin@attaquant.lab' })
}); // le navigateur ajoute automatiquement le cookie de session

// Lecture d'un jeton mal rangé : un JWT dans localStorage est lisible par tout script
console.log(localStorage.getItem('access_token'));
```

<WarningCallout>
Un jeton volé, qu'il s'agisse d'un cookie de session ou d'un JWT, permet souvent une prise de contrôle totale du compte sans jamais connaître le mot de passe. L'attribut `HttpOnly` rend un cookie inaccessible à `document.cookie`, ce qui empêche son vol direct, mais il n'empêche pas le script d'agir au nom de l'utilisateur pendant que la page est ouverte. HttpOnly limite l'impact ; il ne corrige pas le XSS.
</WarningCallout>

## Corriger : les défenses modernes

La défense fiable contre le XSS repose sur plusieurs couches complémentaires. Les deux premières **corrigent** ; les suivantes **limitent l'impact** si une erreur passe malgré tout.

### 1. Encodage de sortie contextuel

Toute donnée issue du client doit être encodée au moment de son insertion, selon le contexte (corps HTML, attribut, JavaScript, URL). On encode à la **sortie**, pas à l'entrée : la même donnée peut finir dans un e-mail, un PDF, une page HTML ou une API JSON, chacun ayant ses règles. Les moteurs de templates modernes (Jinja2, Twig, Blade, Thymeleaf, Razor) encodent par défaut en contexte HTML ; le danger réapparaît avec les filtres « bruts » (`|safe`, `|raw`, `{!! !!}`, `th:utext`) et dans les contextes JavaScript ou URL, que l'encodage HTML ne couvre pas.

### 2. Utiliser les frameworks… sans leurs échappatoires

React, Angular et Vue traitent par défaut les valeurs insérées comme du texte. Chacun fournit pourtant une échappatoire explicite pour insérer du HTML brut. En revue de code, ce sont les premières lignes à chercher.

<CompareTable
  titleA="Framework"
  titleB="Échappatoire à auditer"
  rows={[
    { a: "React", b: "dangerouslySetInnerHTML, href construit depuis une donnée utilisateur (javascript:), refs manipulant innerHTML" },
    { a: "Vue", b: "Directive v-html, rendu de templates construits à partir de données utilisateur" },
    { a: "Angular", b: "Liaison [innerHTML] (assainie par défaut) et surtout bypassSecurityTrustHtml / bypassSecurityTrustUrl du DomSanitizer" },
    { a: "jQuery et code legacy", b: ".html(), .append(chaîne), $(chaîne) avec une donnée externe" },
    { a: "Templates serveur", b: "|safe, |raw, {!! !!}, th:utext, Html.Raw" },
  ]}
/>

```jsx
// VULNÉRABLE : insertion de HTML brut, l'encodage par défaut est contourné
<div dangerouslySetInnerHTML={{ __html: commentaireUtilisateur }} />

// CORRIGÉ : laisser React encoder la donnée comme du texte
<div>{commentaireUtilisateur}</div>

// Si du HTML riche est réellement nécessaire : assainir par liste blanche
import DOMPurify from 'dompurify';
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(commentaireUtilisateur) }} />
```

### 3. Assainir le HTML riche avec DOMPurify

Quand l'application doit accepter du HTML (éditeur de texte riche, rendu Markdown), l'encodage n'est pas possible : il faut **assainir**, c'est-à-dire ne conserver que des balises et attributs autorisés. N'écris jamais ton propre assainisseur à coups de regex ; utilise une bibliothèque maintenue comme **DOMPurify**, qui s'appuie sur le parseur du navigateur. Assainis le plus tard possible (juste avant l'insertion), et ne modifie pas la chaîne après assainissement, sous peine de recréer une faille.

### 4. Content Security Policy stricte

La **Content Security Policy (CSP)** est un en-tête de réponse qui indique au navigateur quels scripts il a le droit d'exécuter. Une politique par liste de domaines (`script-src 'self' cdn.exemple.com`) est souvent contournable, par exemple via un point JSONP ou une bibliothèque hébergée sur un domaine autorisé. La recommandation actuelle est une **CSP stricte à nonce** :

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Security-Policy: script-src 'nonce-r4nd0mB64' 'strict-dynamic'; object-src 'none'; base-uri 'none'; report-to csp-endpoint
Reporting-Endpoints: csp-endpoint="https://app.nyx.lab/csp-reports"

<script nonce="r4nd0mB64" src="/static/app.js"></script>
```

- `'nonce-…'` : seuls les scripts portant ce nonce, **aléatoire et différent à chaque réponse**, s'exécutent. Un script injecté ne connaît pas le nonce, donc il est bloqué ; les gestionnaires inline (`onerror=`) aussi.
- `'strict-dynamic'` : un script de confiance peut charger d'autres scripts sans qu'il faille lister tous les domaines.
- `object-src 'none'` bloque les plugins, `base-uri 'none'` empêche de détourner les chemins relatifs via une balise `base` injectée.
- `report-to` (avec `Reporting-Endpoints`) ou l'ancienne directive `report-uri` envoient un rapport à chaque violation : la CSP devient un **capteur** de tentatives d'injection.

Pour déployer sans casser le site, on commence par l'en-tête `Content-Security-Policy-Report-Only` : le navigateur n'applique rien mais rapporte ce qui aurait été bloqué. On corrige, puis on bascule en mode bloquant. À éviter absolument : `'unsafe-inline'` et `'unsafe-eval'` dans `script-src`, qui annulent l'essentiel de la protection.

### 5. Trusted Types contre le XSS DOM

**Trusted Types** cible spécifiquement le XSS DOM. Avec la directive CSP `require-trusted-types-for 'script'`, le navigateur refuse qu'une simple chaîne soit affectée à un sink dangereux (`innerHTML`, `eval`, `script.src`…) : il exige un objet produit par une politique déclarée, qui centralise l'assainissement (souvent DOMPurify). Les sinks deviennent ainsi auditables en un seul endroit. Prise en charge selon web.dev et MDN : navigateurs Chromium depuis 2020, Safari 26, Firefox 148 (début 2026) ; vérifie la compatibilité de ta cible avant d'en faire ta seule ligne de défense.

```javascript
// Politique Trusted Types par défaut : toute chaîne destinée à un sink HTML passe par DOMPurify
trustedTypes.createPolicy('default', {
  createHTML: (chaine) => DOMPurify.sanitize(chaine, { RETURN_TRUSTED_TYPE: false })
});
```

### 6. Limiter l'impact : cookies et en-têtes

Les cookies de session portent `HttpOnly`, `Secure` et `SameSite` (voir chapitre 5). Les jetons d'authentification ne sont pas rangés dans `localStorage`. L'ancien en-tête `X-XSS-Protection`, qui activait un filtre aujourd'hui retiré des navigateurs, est **obsolète** : on l'omet ou on le fixe à `0`, et on s'appuie sur la CSP.

<AuditCallout>
L'OWASP ASVS 5.0 (mai 2025) consacre des exigences à l'encodage de sortie, à l'assainissement et aux en-têtes de sécurité : c'est le bon référentiel pour transformer ce chapitre en critères de recette. La CSP complète l'encodage sans le remplacer, et s'inscrit dans les bonnes pratiques de configuration sécurisée attendues par l'ISO/IEC 27001:2022 (annexe A, contrôle 8.28 « codage sécurisé ») et le NIST CSF 2.0.
</AuditCallout>

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "Cause", attack: "Donnée insérée dans la page sans encodage contextuel", defense: "Encodage de sortie systématique selon le contexte, templates qui encodent par défaut" },
  { phase: "Frameworks", attack: "Exploiter dangerouslySetInnerHTML, v-html ou bypassSecurityTrust", defense: "Bannir ces échappatoires en revue de code ou les combiner à DOMPurify" },
  { phase: "XSS DOM", attack: "Relier une source (location.hash, postMessage) à un sink (innerHTML, eval)", defense: "textContent, vérification de event.origin, Trusted Types" },
  { phase: "Contournement de filtre", attack: "Casse, encodages, gestionnaires d'événements, javascript: URL", defense: "Abandonner les listes noires ; validation du schéma d'URL par liste blanche" },
  { phase: "Limitation d'impact", attack: "Vol de jeton via document.cookie ou localStorage", defense: "Cookies HttpOnly/Secure/SameSite, pas de jeton dans localStorage" },
  { phase: "Défense en profondeur", attack: "Exécution d'un script injecté qui a échappé à l'encodage", defense: "CSP stricte à nonce + strict-dynamic, object-src et base-uri à none" },
  { phase: "Détection", attack: "Injection persistante dans un champ stocké", defense: "Rapports de violation CSP (report-to), alertes sur balisage actif dans les champs texte" },
]} />

## Détecter un XSS

Côté détection, on recherche dans les champs stockés et les journaux la présence de balisage actif ou d'attributs gestionnaires d'événements dans des données qui ne devraient contenir que du texte : un champ « nom » contenant `onerror=` ou `javascript:` est un signal fort. Les rapports de violation CSP remontent automatiquement les tentatives d'exécution bloquées, avec la page et la directive en cause, ce qui en fait un excellent capteur pour le SOC. Côté test, on combine la méthode du canari (réflexions serveur), DOM Invader (sources et sinks côté client) et la revue de code des échappatoires de frameworks. Le scanner de Burp Suite Professional automatise une partie de ce travail, mais la vérification manuelle du contexte reste indispensable.

## Erreurs fréquentes

Le débutant croit qu'il suffit de « bloquer la balise script », en ignorant les gestionnaires d'événements, les variations de casse et les encodages. Il applique un encodage HTML dans un contexte JavaScript ou URL où il ne protège pas (le schéma `javascript:` ne contient aucun caractère à encoder). Il encode à l'entrée plutôt qu'à la sortie, et se retrouve avec des données doublement encodées ou mal protégées selon l'usage. Il oublie le XSS DOM parce qu'il ne regarde que le trafic serveur. Il déploie une CSP avec `'unsafe-inline'`, qui ne bloque presque rien, ou une liste de domaines contournable. Il considère HttpOnly comme une correction alors qu'un script peut toujours agir au nom de la victime. Enfin, en test, il se contente d'un `alert(1)` sans établir l'origine d'exécution ni l'impact réel, et sous-estime la sévérité dans son rapport.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell), navigateur intégré de Burp Suite et cible de lab DVWA (10.10.0.10), modules XSS réfléchi, stocké et DOM

<Steps steps={[
  { title: "Envoyer un canari", description: "Soumets une chaîne reconnaissable dans le paramètre de recherche et repère, dans la réponse, chaque endroit où elle est reflétée.", code: "curl -s \"http://10.10.0.10/vulnerabilities/xss_r/?name=nyxcanari42\" -b \"security=low; PHPSESSID=TON_ID\" | grep -n nyxcanari42" },
  { title: "Tester les caractères spéciaux", description: "Renvoie le canari suivi de chevrons et de guillemets encodés en URL, et observe lesquels reviennent tels quels.", code: "curl -s \"http://10.10.0.10/vulnerabilities/xss_r/?name=nyx%3C%3E%22%27\" -b \"security=low; PHPSESSID=TON_ID\" | grep -n nyx" },
  { title: "Prouver l'exécution", description: "Dans le navigateur de Burp, soumets une charge à gestionnaire d'événement affichant document.domain, puis capture la preuve. Recommence au niveau medium et note quel filtre naïf est contourné." },
  { title: "Exploiter le XSS stocké", description: "Dans le livre d'or, enregistre une charge qui modifie le contenu de la page (faux message), puis ouvre la page avec un second compte pour constater qu'aucune action de la victime n'est requise." },
  { title: "Chasser un XSS DOM", description: "Active DOM Invader dans le navigateur de Burp, ouvre le module DOM et identifie la source et le sink signalés." },
  { title: "Vérifier HttpOnly", description: "Dans la console du navigateur, exécute document.cookie : note si le cookie de session apparaît, et explique ce que cela change pour l'impact." },
  { title: "Corriger et durcir", description: "Au niveau impossible de DVWA, lis le code source (bouton View Source) pour voir l'encodage appliqué ; rédige la correction équivalente et une CSP à nonce adaptée." },
  { title: "Vérifier la correction", description: "Rejoue les charges des étapes précédentes et confirme qu'elles s'affichent comme du texte inerte et que la console signale les violations CSP." },
]} />

## À retenir

- Le XSS exécute du JavaScript dans le navigateur de la victime, avec tous les droits de l'origine du site ; il relève de A05:2025 Injection (A03:2021).
- Trois variantes : stocké (le plus dangereux, y compris en blind XSS), réfléchi, et DOM (source contrôlable vers sink dangereux, parfois invisible au serveur).
- Tout dépend du contexte d'insertion : corps HTML, attribut, chaîne JavaScript, URL ; la méthode du canari révèle ces contextes.
- Les listes noires se contournent toujours (événements, casse, encodages, `javascript:`) : seuls l'encodage contextuel et l'assainissement par liste blanche corrigent.
- Les frameworks protègent par défaut, sauf via leurs échappatoires (`dangerouslySetInnerHTML`, `v-html`, `bypassSecurityTrust…`) ; DOMPurify pour le HTML riche.
- Défense en profondeur : CSP stricte à nonce avec `'strict-dynamic'`, Trusted Types contre le XSS DOM, cookies HttpOnly ; `X-XSS-Protection` est obsolète.
- L'impact réel d'un XSS est la prise de contrôle des actions de l'utilisateur, pas une fenêtre d'alerte.

## Questions de révision

1. Pourquoi le XSS et l'injection SQL procèdent-ils du même défaut fondamental, et dans quelle catégorie OWASP 2025 se trouvent-ils ?
2. Pourquoi le XSS stocké est-il considéré comme plus dangereux que le XSS réfléchi ? Qu'est-ce qu'un blind XSS ?
3. Qu'est-ce qu'une source et un sink dans un XSS DOM ? Donne deux exemples de chacun.
4. Pourquoi envoie-t-on d'abord un canari sans caractère spécial avant toute charge ?
5. Pourquoi l'encodage HTML d'un attribut `href` ne protège-t-il pas contre une URL `javascript:` ?
6. Cite trois contournements de filtre et explique pourquoi ils condamnent l'approche par liste noire.
7. Que garantissent un nonce et `'strict-dynamic'` dans une CSP, et pourquoi déploie-t-on d'abord en mode Report-Only ?
8. Que protège HttpOnly, et que ne protège-t-il pas face à un XSS réussi ?
