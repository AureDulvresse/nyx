---
title: Sécurité des API REST — OWASP API Security Top 10
chapter: 2
course: securite-applications-api
difficulty: intermediate
duration: 60
tags: [api-rest, owasp-api, bola, bopla, rate-limiting, inventaire]
ceh_modules: ["Module 14 - Hacking Web Applications"]
objectives:
  - Comprendre pourquoi les API nécessitent un référentiel de sécurité dédié
  - Connaître les dix catégories de l'OWASP API Security Top 10 (édition 2023)
  - Distinguer BOLA, BOPLA et BFLA et savoir les corriger dans le code
  - Concevoir les défenses transverses d'une API (filtrage des réponses, limitation de débit, inventaire)
---

## Introduction

Le cours Sécurité Web t'a présenté l'OWASP Top 10, centré sur les applications web classiques. Les API, désormais au cœur des architectures modernes (applications mobiles, front-ends JavaScript, intégrations entre partenaires, microservices), exposent des risques spécifiques que ce Top 10 généraliste ne couvre pas complètement. L'OWASP publie donc un référentiel distinct : l'**OWASP API Security Top 10**, dont l'édition en vigueur date de **2023** (elle reste la version officielle du projet fin 2026).

<WarningCallout>
Ne confonds pas les deux listes. L'**OWASP Top 10** généraliste a été révisé en 2025 (A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures…), alors que l'**OWASP API Security Top 10** en est toujours à son édition 2023. Dans un rapport, cite toujours l'identifiant complet avec l'année : `API1:2023` n'est pas `A01:2025`, même si les deux parlent de contrôle d'accès.
</WarningCallout>

Ce chapitre présente ce référentiel avec un angle de concepteur et de défenseur. Tu apprendras à reconnaître chaque catégorie, à comprendre pourquoi elle apparaît dans une API, à la repérer dans le code et à la corriger. À la fin, tu sauras expliquer pourquoi le contrôle d'accès au niveau de l'objet est le centre de gravité de la sécurité des API.

## Pourquoi un référentiel spécifique aux API

Une API expose sa logique métier de façon plus directe et plus granulaire qu'une application web traditionnelle. Chaque endpoint correspond souvent à une action précise sur une ressource précise : lire la commande 42, modifier le profil 7, supprimer le fichier 1290. Il n'y a plus d'interface graphique pour « guider » l'utilisateur ; le client appelle ce qu'il veut, avec les paramètres qu'il veut.

<CehCallout>
Parce que chaque endpoint correspond souvent à une action précise sur une ressource précise, les API déplacent le centre de gravité des vulnérabilités vers le contrôle d'accès au niveau de chaque objet, plutôt que vers l'injection classique étudiée au chapitre 3 du cours Sécurité Web. Les trois premières catégories du référentiel 2023 portent d'ailleurs sur l'autorisation et l'authentification.
</CehCallout>

## Vue d'ensemble de l'OWASP API Security Top 10 (2023)

<CompareTable
  titleA="Catégorie (édition 2023)"
  titleB="Principe"
  rows={[
    { a: "API1 - Broken Object Level Authorization (BOLA)", b: "L'API ne vérifie pas que l'utilisateur a le droit d'accéder à l'objet précis demandé" },
    { a: "API2 - Broken Authentication", b: "Mécanismes d'authentification faibles ou mal implémentés sur les endpoints" },
    { a: "API3 - Broken Object Property Level Authorization (BOPLA)", b: "L'utilisateur accède à l'objet mais peut lire ou modifier des propriétés qu'il ne devrait pas voir" },
    { a: "API4 - Unrestricted Resource Consumption", b: "Absence de limites (débit, taille, coût), permettant abus de ressources ou déni de service" },
    { a: "API5 - Broken Function Level Authorization (BFLA)", b: "Un utilisateur standard atteint des fonctions réservées à un rôle supérieur" },
    { a: "API6 - Unrestricted Access to Sensitive Business Flows", b: "Un flux métier sensible (achat, réservation, inscription) est automatisable à grande échelle" },
    { a: "API7 - Server Side Request Forgery (SSRF)", b: "L'API récupère une ressource depuis une URL fournie par le client sans la valider" },
    { a: "API8 - Security Misconfiguration", b: "Configuration non durcie : CORS permissif, messages d'erreur verbeux, en-têtes absents" },
    { a: "API9 - Improper Inventory Management", b: "Versions anciennes, endpoints de test ou API non documentées restées exposées" },
    { a: "API10 - Unsafe Consumption of APIs", b: "Confiance excessive dans les données renvoyées par des API tierces" },
  ]}
/>

## BOLA — Broken Object Level Authorization

**BOLA** (API1:2023) est la vulnérabilité la plus critique et la plus répandue du référentiel. Elle survient quand une API vérifie qu'un utilisateur est authentifié, mais ne vérifie pas qu'il a le droit d'accéder à l'objet précis qu'il demande. En changeant un identifiant dans l'URL ou le corps de la requête, un utilisateur atteint les données d'un autre.

```text
Requête légitime de l'utilisateur propriétaire de la commande 42 :
GET /api/commandes/42

Risque BOLA : le même utilisateur demande la commande d'un autre client
GET /api/commandes/43
(si l'API ne vérifie pas que la commande 43 lui appartient)
```

<TipCallout>
BOLA est en réalité une IDOR (chapitre 6 du cours Sécurité Web) appliquée aux objets exposés par une API. Le principe est identique, mais BOLA est reconnue comme la vulnérabilité API la plus répandue, parce que la structure orientée ressources des API l'expose naturellement : chaque endpoint de type `/ressource/{id}` est un candidat.
</TipCallout>

La correction se fait dans le code, à chaque accès : la requête qui charge l'objet doit être restreinte à ce que l'utilisateur authentifié a le droit de voir.

```javascript
// VULNÉRABLE : l'objet est chargé par identifiant seul
const commande = await db.commande.findUnique({ where: { id: req.params.id } })

// CORRIGÉ : la requête restreint l'objet au propriétaire authentifié
const commande = await db.commande.findFirst({
  where: { id: req.params.id, clientId: req.user.id },
})
if (!commande) return res.status(404).end()
```

Des identifiants aléatoires (UUID) plutôt que séquentiels rendent l'énumération plus difficile, mais ne remplacent jamais cette vérification.

## BOPLA — l'autorisation au niveau des propriétés

**BOPLA** (API3:2023) fusionne deux catégories de l'édition 2019 : l'**exposition excessive de données** (Excessive Data Exposure) et l'**assignation de masse** (Mass Assignment). Dans les deux cas, l'utilisateur a bien le droit d'accéder à l'objet, mais pas à toutes ses propriétés.

L'exposition excessive survient quand l'API renvoie l'intégralité d'un objet interne en comptant sur le client (le front-end) pour filtrer les champs sensibles avant affichage. Or un client qui inspecte directement la réponse brute, sans passer par l'interface, voit tous les champs : hash de mot de passe, rôle, notes internes. L'assignation de masse est le symétrique en écriture : l'API copie aveuglément tous les champs reçus dans l'objet, ce qui permet de modifier une propriété comme `role` ou `solde`.

<WarningCallout>
Une API ne doit jamais compter sur le client pour filtrer les champs sensibles d'une réponse. C'est une violation du principe de moindre privilège appliqué au filtrage côté serveur. La défense est de définir explicitement, côté serveur, les champs renvoyés (objet de transfert dédié ou schéma de sérialisation) et les champs modifiables (liste d'autorisation), selon les droits de l'appelant.
</WarningCallout>

```javascript
// CORRIGÉ : seuls les champs explicitement autorisés sont renvoyés...
const { id, nom, email } = utilisateur
res.json({ id, nom, email })

// ...et seuls les champs explicitement modifiables sont acceptés
const { nom, email } = req.body
await db.utilisateur.update({ where: { id: req.user.id }, data: { nom, email } })
```

La différence avec BOLA est importante : BOLA porte sur l'accès à un objet entier appartenant à un autre utilisateur, tandis que l'exposition excessive concerne des champs sensibles renvoyés en trop dans une réponse à laquelle on a pourtant droit.

## BFLA — l'autorisation au niveau des fonctions

**BFLA** (API5:2023) survient quand un utilisateur standard peut appeler des endpoints réservés à un rôle supérieur, faute de vérification côté serveur. Alors que BOLA concerne l'accès à un objet précis appartenant à un autre utilisateur, BFLA concerne l'accès à des fonctions entières : `DELETE /api/utilisateurs/12`, `POST /api/admin/remboursement`. La défense est un contrôle de rôle centralisé, appliqué par défaut à toutes les routes, avec refus par défaut.

```javascript
// Chaque route déclare explicitement les rôles autorisés ; une route oubliée est refusée
const exiger = (...roles) => (req, res, next) =>
  req.user && roles.includes(req.user.role) ? next() : res.status(403).end()

app.get('/api/commandes/:id', exiger('client', 'admin'), lireCommande)
app.post('/api/admin/remboursement', exiger('admin'), rembourser)

// Filet de sécurité : toute route /api sans contrôle déclaré est refusée
app.use('/api', (_req, res) => res.status(403).end())
```

<TipCallout>
Un piège BFLA classique : l'interface d'administration est cachée dans le front-end, mais l'API correspondante reste appelable par tout utilisateur connecté. Masquer un bouton n'est pas un contrôle d'accès. Autre piège : un endpoint protégé en `GET` mais pas en `DELETE` ou `PUT` sur la même ressource. Le contrôle doit porter sur le couple méthode + route.
</TipCallout>

## Limiter la consommation de ressources (API4)

Une API sans limites est une API dont le coût est fixé par l'attaquant. La **consommation non restreinte de ressources** (API4:2023) ne se limite pas au nombre de requêtes : elle couvre aussi la taille des corps de requête, le nombre d'éléments par page, la durée d'exécution, la taille des fichiers téléversés et le coût des services tiers facturés à l'usage (envoi de SMS, appels à un modèle d'IA, vérification d'identité). Un endpoint « renvoyer le code par SMS » non limité peut coûter des milliers d'euros en une nuit.

```javascript
// Limites cumulées : débit, taille du corps et pagination bornée
import rateLimit from 'express-rate-limit'

app.use(express.json({ limit: '100kb' }))             // corps trop gros : 413
app.use('/api/auth', rateLimit({ windowMs: 15 * 60_000, limit: 10 })) // 429 au-delà

app.get('/api/produits', (req, res) => {
  const taille = Math.min(Number(req.query.taille) || 20, 100) // jamais plus de 100
  // ...
})
```

La limite se calcule **par identité** (utilisateur, clé API, jeton) et pas seulement par adresse IP, que l'attaquant peut faire varier. Au-delà du seuil, l'API répond `429 Too Many Requests` avec un en-tête `Retry-After`.

## Les flux métier sensibles (API6)

L'**accès non restreint aux flux métier sensibles** (API6:2023) est subtil : chaque requête prise isolément est légitime, c'est l'**automatisation** qui crée le dommage. Un robot qui réserve tous les créneaux de rendez-vous, achète tout un stock de baskets en édition limitée ou crée des milliers de comptes pour abuser d'une offre de parrainage n'exploite aucune faille technique. La défense commence dès la modélisation des menaces (chapitre 1) : identifier les flux dont l'abus à grande échelle nuit à l'entreprise, puis combiner des limites métier (un achat par compte vérifié), une détection d'automatisation (empreinte de l'appareil, comportement non humain), et éventuellement une friction ciblée (vérification supplémentaire) sur ces seuls flux.

## Les autres catégories à connaître

L'**authentification cassée** (API2) recouvre les jetons mal validés, l'absence de limitation sur les endpoints de connexion ou de réinitialisation, et les clés API transmises dans l'URL ; elle est détaillée au chapitre 3.

Le **SSRF** (API7) est le même mécanisme qu'au chapitre 7 du cours Sécurité Web, mais les API le rendent fréquent : webhooks configurables, import d'image depuis une URL, aperçu de lien. La défense combine une liste d'autorisation de domaines, la résolution DNS suivie d'un refus des adresses privées et de lien local (dont `169.254.169.254`, le service de métadonnées cloud), l'interdiction des redirections et un filtrage réseau en sortie.

La **mauvaise configuration** (API8) regroupe les erreurs de durcissement : CORS qui reflète n'importe quelle origine avec `Access-Control-Allow-Credentials: true`, traces de pile renvoyées au client, méthodes HTTP inutiles activées, TLS absent entre composants. La **mauvaise gestion de l'inventaire** (API9) rappelle qu'une ancienne version `/v1` oubliée, moins protégée, reste une porte d'entrée ; il en va de même des environnements de préproduction exposés avec des données réelles.

Enfin, la **consommation non sécurisée d'API tierces** (API10) demande de traiter les réponses d'un partenaire comme n'importe quelle entrée non fiable : valider leur schéma, limiter leur taille, ne pas suivre aveuglément les redirections, imposer TLS et des délais d'expiration. Si l'API d'un fournisseur est compromise, c'est par ce chemin que l'attaque atteint la tienne.

## Tester ses propres API

Les failles d'autorisation sont rarement détectées par un scanner générique, car l'outil ne sait pas que la commande 43 n'appartient pas à l'utilisateur A. La méthode efficace, à appliquer sur tes propres API ou dans un périmètre autorisé, repose sur **deux comptes de même rôle et un compte de rôle inférieur** : on rejoue chaque requête de l'utilisateur A avec le jeton de l'utilisateur B, puis avec le jeton du rôle inférieur, et on compare les réponses. Dans Burp Suite, des extensions comme Autorize automatisent ce rejeu. Ces scénarios se transforment ensuite en tests d'intégration permanents.

```bash
# Test d'autorisation croisée : B ne doit pas lire la commande de A (attendu : 404 ou 403)
curl -s -o /dev/null -w "%{http_code}\n" \
  -H "Authorization: Bearer $JETON_B" https://api.lab.local/api/commandes/42
```

<AuditCallout>
Un inventaire à jour des API exposées, avec leurs versions, leur propriétaire et leur documentation (par exemple une spécification OpenAPI), est la base de toute gestion de la sécurité des API. L'ISO/IEC 27001:2022 exige l'inventaire des actifs informationnels (thème A.5), et le NIST CSF 2.0 place la gestion des actifs dans la fonction Identify.
</AuditCallout>

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "BOLA", attack: "Changer l'identifiant d'objet pour atteindre la ressource d'un autre client", defense: "Vérifier la propriété de l'objet à chaque requête, côté serveur" },
  { phase: "BOPLA", attack: "Lire des champs internes ou modifier une propriété comme le rôle", defense: "Liste explicite des champs renvoyés et des champs modifiables" },
  { phase: "BFLA", attack: "Appeler une fonction d'administration avec un compte standard", defense: "Contrôle de rôle centralisé, refus par défaut" },
  { phase: "Ressources", attack: "Saturer l'API ou abuser d'un flux métier", defense: "Limitation de débit, quotas, pagination bornée, détection d'automatisation" },
  { phase: "Inventaire", attack: "Cibler une ancienne version oubliée", defense: "Inventaire des API, décommissionnement des versions obsolètes" },
]} />

## Erreurs fréquentes

L'erreur la plus courante est de vérifier l'authentification en pensant avoir vérifié l'autorisation. La deuxième est de renvoyer l'objet complet de la base « parce que le front-end n'affiche que ce qu'il faut ». La troisième est de lier directement le corps de la requête au modèle de données, ouvrant la porte à l'assignation de masse. La quatrième est de laisser en ligne d'anciennes versions d'API non maintenues. Enfin, beaucoup d'équipes oublient de limiter le débit sur les endpoints coûteux ou sensibles, comme la connexion ou l'envoi de SMS.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell) et API de lab (observation et correction)

<Steps steps={[
  { title: "Inventorier l'API", description: "À partir de la documentation OpenAPI de l'API de lab, liste les endpoints, leur méthode et le rôle censé y accéder." },
  { title: "Observer une réponse brute", description: "Appelle un endpoint de profil avec ton propre jeton et examine la réponse JSON complète : contient-elle des champs que l'interface n'affiche pas ?", code: "curl -s -H \"Authorization: Bearer <ton_jeton>\" http://10.10.0.10/api/profil | python3 -m json.tool" },
  { title: "Analyser le contrôle d'objet", description: "Dans le code du lab, repère la fonction qui charge une commande et vérifie si la requête est restreinte au propriétaire authentifié." },
  { title: "Corriger BOLA", description: "Ajoute la restriction au propriétaire dans la requête et renvoie un 404 si l'objet n'appartient pas à l'appelant." },
  { title: "Corriger BOPLA", description: "Remplace la sérialisation de l'objet complet par une liste explicite de champs, et filtre les champs acceptés en écriture." },
  { title: "Ajouter une limitation de débit", description: "Configure une limite de requêtes par client sur les endpoints sensibles et observe la réponse 429 au-delà du seuil." },
  { title: "Vérifier les corrections", description: "Avec deux comptes de test, confirme que chacun ne voit plus que ses propres objets et que les champs internes ont disparu des réponses." },
]} />

## À retenir

- L'OWASP API Security Top 10 (2023, toujours en vigueur) est distinct du Top 10 web (révisé en 2025), adapté à la structure orientée ressources des API.
- BOLA (API1) est la vulnérabilité API la plus critique : une IDOR appliquée aux objets d'une API.
- BOPLA (API3) fusionne exposition excessive de données et assignation de masse ; on la corrige par des listes explicites de champs.
- BFLA (API5) concerne l'accès à des fonctions entières réservées à un rôle, et se corrige par un contrôle de rôle centralisé.
- API4 se limite par identité (débit, taille, pagination, coût des services tiers) ; API6 vise l'automatisation abusive d'un flux légitime.
- L'inventaire des API (API9) et la validation des API tierces (API10) complètent la défense.
- Les failles d'autorisation se testent avec deux comptes de même rôle et un compte de rôle inférieur.
- Une API ne doit jamais compter sur le client pour filtrer les données sensibles.

## Questions de révision

1. Pourquoi les API nécessitent-elles un référentiel distinct de l'OWASP Top 10 web ?
2. En quoi BOLA se rapproche-t-elle d'une IDOR, et pourquoi est-elle si répandue dans les API ?
3. Quelle est la différence entre BOLA et l'exposition excessive de données ?
4. Quelles anciennes catégories de 2019 ont été fusionnées dans BOPLA, et comment la corriger ?
5. En quoi BFLA diffère-t-elle de BOLA ?
6. Pourquoi l'absence de limitation de débit est-elle une vulnérabilité à part entière ?
7. Pourquoi une ancienne version d'API oubliée constitue-t-elle un risque ?
8. Pourquoi une limitation de débit par adresse IP seule est-elle insuffisante ?
9. Comment tester méthodiquement l'absence de BOLA et de BFLA sur une API que tu développes ?
