---
title: Contrôle d'accès cassé et IDOR
chapter: 6
course: web-security
difficulty: intermediate
duration: 70
tags: [web, idor, bola, controle-acces, autorisation, mass-assignment, moindre-privilege]
ceh_modules: ["Module 14 - Hacking Web Applications"]
objectives:
  - Comprendre pourquoi le contrôle d'accès cassé est la catégorie n°1 de l'OWASP Top 10
  - Reconnaître une référence directe non sécurisée à un objet (IDOR) dans le code
  - Distinguer élévation de privilèges verticale et horizontale
  - Concevoir et vérifier un contrôle d'accès centralisé et appliqué côté serveur
  - "Reconnaître les variantes propres aux API : BOLA, BFLA et mass assignment"
  - Tester méthodiquement l'autorisation avec plusieurs comptes et l'extension Autorize
---

## Introduction

Depuis l'édition 2021 de l'OWASP Top 10, le contrôle d'accès cassé (**Broken Access Control**) occupe la première place, et il la conserve dans l'édition 2025 sous le nom **A01:2025 Broken Access Control** (A01:2021). La catégorie s'est même élargie : le SSRF, qui formait la catégorie A10:2021, y est désormais intégré (chapitre 7), et le CSRF (chapitre 10) en faisait déjà partie. Dans les données de l'édition 2025, elle affiche un taux d'incidence moyen d'environ 3,7 % des applications testées, l'un des plus élevés du classement. C'est l'une des vulnérabilités les plus simples à comprendre conceptuellement, mais parmi les plus difficiles à couvrir exhaustivement, car elle dépend entièrement de la logique métier propre à chaque application : aucun outil ne connaît, à votre place, qui a le droit d'accéder à quoi.

Ce chapitre t'apprend à reconnaître les deux grandes formes de contrôle d'accès cassé, à les repérer dans le code, et à concevoir une autorisation robuste, centralisée et vérifiable. L'angle offensif reste conceptuel et sert à comprendre ce que la défense doit garantir.

## IDOR : référence directe non sécurisée à un objet

Une **IDOR** (Insecure Direct Object Reference) survient quand une application expose une référence directe à une ressource, souvent un identifiant numérique dans une URL ou un paramètre, sans vérifier que l'utilisateur courant est autorisé à y accéder. L'application confond alors deux questions distinctes : « l'utilisateur est-il authentifié ? » et « a-t-il le droit d'accéder à cet objet précis ? ».

```text
Requête légitime (l'utilisateur consulte sa propre facture) :
GET /facture?id=1042

Requête modifiée (IDOR) :
GET /facture?id=1043
-> Si l'application ne vérifie pas que la facture 1043 appartient à l'utilisateur
   connecté, celui-ci accède à la facture d'un autre client.
```

<CehCallout>
L'IDOR est l'une des vulnérabilités les plus simples à comprendre : il suffit qu'une application s'appuie sur un identifiant fourni par le client sans revérifier la propriété de la ressource côté serveur. La correction tient en une règle : à chaque accès, vérifier que la ressource demandée appartient bien à l'utilisateur authentifié, ou qu'il a le rôle requis pour y accéder.
</CehCallout>

## Élévation de privilèges verticale et horizontale

<CompareTable
  titleA="Type"
  titleB="Définition"
  rows={[
    { a: "Horizontale", b: "Un utilisateur accède aux données d'un AUTRE utilisateur de même niveau de privilège (ex. : la facture d'un autre client)" },
    { a: "Verticale", b: "Un utilisateur accède à des fonctionnalités réservées à un niveau de privilège SUPÉRIEUR (ex. : un utilisateur standard atteint le panneau d'administration)" },
  ]}
/>

```text
Exemple d'élévation verticale : un endpoint d'administration non protégé côté serveur
GET /admin/users -> accessible directement même sans rôle admin,
                    si seule l'INTERFACE (un bouton caché) empêchait normalement d'y accéder.
```

La distinction est importante car les deux formes appellent la même discipline : l'autorisation doit être vérifiée côté serveur à chaque requête, pour chaque objet et pour chaque fonction.

<WarningCallout>
Masquer un bouton ou un lien côté frontend — « l'utilisateur ne voit pas le lien, donc il ne peut pas y accéder » — n'est PAS un contrôle d'accès, c'est de la sécurité par l'obscurité. Un utilisateur peut toujours appeler directement l'endpoint correspondant. Le contrôle doit systématiquement être appliqué côté serveur, indépendamment de l'interface affichée.
</WarningCallout>

## Reconnaître le défaut dans le code

Le signal d'alerte en revue de code est une opération qui charge une ressource à partir d'un identifiant fourni par le client **sans clause restreignant la ressource au propriétaire ou au rôle autorisé**.

```python
# VULNÉRABLE : la ressource est chargée par identifiant sans vérifier le propriétaire
facture = Facture.get(request.args["id"])
return facture.to_json()

# CORRIGÉ : la requête elle-même restreint au propriétaire authentifié
facture = Facture.get(id=request.args["id"], owner=current_user.id)
if facture is None:
    abort(404)
return facture.to_json()
```

De même, une route d'administration doit être protégée par une vérification de rôle centralisée, appliquée par un intergiciel (middleware) sur toutes les routes concernées, et non laissée à l'appréciation de chaque contrôleur.

## IDOR dans les API : BOLA, BFLA et mass assignment

Les applications modernes exposent l'essentiel de leur logique par des API JSON consommées par un front-end JavaScript ou une application mobile. Le contrôle d'accès y casse de la même façon, mais à plus grande échelle, car chaque endpoint renvoie souvent des objets complets. L'**OWASP API Security Top 10 2023** consacre trois de ses catégories à ces défauts.

<CompareTable
  titleA="Catégorie API Top 10 2023"
  titleB="Équivalent et exemple"
  rows={[
    { a: "API1 - Broken Object Level Authorization (BOLA)", b: "L'IDOR appliquée aux API : GET /api/v1/commandes/{id} renvoie la commande de n'importe quel client" },
    { a: "API3 - Broken Object Property Level Authorization", b: "L'objet est autorisé, mais certaines propriétés ne devraient être ni lues (exposition excessive) ni modifiées (mass assignment)" },
    { a: "API5 - Broken Function Level Authorization (BFLA)", b: "L'élévation verticale appliquée aux API : un utilisateur standard appelle DELETE /api/v1/utilisateurs/{id}, réservé aux administrateurs" },
  ]}
/>

### Exemple de BOLA observé dans le proxy

Alice, connectée, consulte sa commande. Dans l'historique du proxy, on observe :

```http
GET /api/v1/commandes/7f3c2a10-1b4e-4c2d-9a8e-55d0c6e1a001 HTTP/1.1
Host: shop.lab
Authorization: Bearer eyJhbGciOiJSUzI1NiJ9...
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"7f3c2a10-1b4e-4c2d-9a8e-55d0c6e1a001","client":"alice","adresse":"12 rue des Lilas","total":89.90}
```

L'identifiant est un UUID, impossible à deviner. Pourtant, dans le lab, la liste publique des avis produits renvoie pour chaque avis l'identifiant de la commande associée. En rejouant la requête dans Repeater avec le jeton d'Alice et l'UUID de la commande d'un autre client, le serveur répond `200 OK` avec l'adresse de ce client : l'API vérifie que le jeton est valide (authentification) mais jamais que la commande appartient à son porteur (autorisation). Cet exemple illustre une règle importante : un identifiant imprévisible n'est pas un contrôle d'accès, parce que les identifiants finissent toujours par fuiter (journaux, liens partagés, autres endpoints, historique du navigateur).

### Mass assignment : quand le client écrit plus qu'il ne devrait

Beaucoup de frameworks permettent de lier automatiquement le corps JSON d'une requête aux champs d'un objet. C'est pratique, et dangereux si l'objet contient des propriétés que l'utilisateur ne doit pas contrôler.

```http
PATCH /api/v1/profil HTTP/1.1
Host: shop.lab
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJSUzI1NiJ9...

{"email":"alice@exemple.lab","role":"admin"}
```

Si le serveur applique tous les champs reçus à l'objet utilisateur, Alice vient de s'attribuer le rôle administrateur : c'est une élévation verticale réalisée sans toucher à un seul endpoint d'administration. La correction consiste à définir, pour chaque opération, la **liste blanche** des champs modifiables (un objet de transfert dédié, ou DTO), au lieu de lier l'objet métier complet.

```python
# VULNÉRABLE : tous les champs du JSON sont appliqués à l'utilisateur
for champ, valeur in request.json.items():
    setattr(current_user, champ, valeur)

# CORRIGÉ : seuls les champs explicitement autorisés pour cette opération sont acceptés
CHAMPS_MODIFIABLES = {"email", "nom", "langue"}
for champ, valeur in request.json.items():
    if champ not in CHAMPS_MODIFIABLES:
        abort(400)          # refuser plutôt qu'ignorer : l'anomalie est journalisée
    setattr(current_user, champ, valeur)
```

Le symétrique en lecture est l'**exposition excessive de données** : l'API renvoie l'objet complet (empreinte de mot de passe, rôle, notes internes) en comptant sur le front-end pour n'afficher que le nécessaire. Le front-end n'est pas une frontière de sécurité : tout ce que l'API renvoie est lisible dans le proxy.

## Les angles morts classiques des contrôles d'accès

Les contrôles d'accès échouent rarement parce qu'ils sont absents partout ; ils échouent parce qu'ils ne couvrent pas **tous les chemins** qui mènent à une ressource. En audit, on vérifie systématiquement les cas suivants, tous testables en lab avec Repeater.

<CompareTable
  titleA="Angle mort"
  titleB="Ce qu'il faut vérifier"
  rows={[
    { a: "Contrôle lié à la méthode HTTP", b: "La règle protège POST /admin/supprimer mais la même action reste accessible en GET ou via une autre méthode acceptée par le framework" },
    { a: "Divergence entre proxy et application", b: "Un reverse proxy bloque /admin, mais l'application interprète autrement le chemin (casse, barre oblique finale, segments encodés, point-virgule) ou se fie à des en-têtes de réécriture d'URL envoyés par le client" },
    { a: "Décision basée sur une donnée client", b: "Un cookie isAdmin=false, un champ caché role=user ou l'en-tête Referer servent à décider de l'accès : le client peut les modifier librement" },
    { a: "Processus en plusieurs étapes", b: "L'étape 1 d'une opération sensible vérifie les droits, mais l'étape de confirmation, appelée directement, ne revérifie rien" },
    { a: "Ancienne version d'API ou endpoint oublié", b: "/api/v2 est protégée mais /api/v1, toujours en ligne, ne l'est pas (inventaire, API9 du Top 10 API)" },
    { a: "Fichiers statiques", b: "Les factures PDF générées sont servies depuis /uploads/factures/1043.pdf sans passer par le contrôle de l'application" },
  ]}
/>

Le point commun de tous ces cas : la décision d'autorisation est prise **ailleurs** que dans une couche serveur unique, appliquée à la ressource elle-même. C'est exactement ce que la conception centralisée de la section suivante corrige.

## Tester méthodiquement l'autorisation

Tester un contrôle d'accès demande au moins **trois comptes** : deux comptes de même niveau (pour l'horizontal) et un compte de niveau supérieur (pour le vertical), plus l'état anonyme. La méthode reste la même pour chaque endpoint découvert lors de la cartographie (chapitre 2) : effectuer l'action avec le compte autorisé, puis rejouer exactement la même requête avec la session d'un compte qui ne devrait pas y avoir accès, et comparer.

Faire cela à la main pour des centaines de requêtes est fastidieux. L'extension **Autorize**, disponible dans le BApp Store de Burp (y compris en édition Community), automatise ce travail : on lui fournit le cookie ou l'en-tête d'autorisation d'un compte peu privilégié, puis on navigue dans l'application avec le compte privilégié. Pour chaque requête observée, Autorize la rejoue avec la session du compte faible et sans session, et compare les réponses. Les résultats sont classés en « contournement », « appliqué » ou « à vérifier ».

<TipCallout>
Un code `200 OK` ne prouve pas à lui seul une faille, et un `403` ne prouve pas l'absence de faille. Compare le **contenu** des réponses : une page d'erreur personnalisée renvoyée en 200, ou un 403 accompagné des données dans le corps, sont des pièges fréquents. Utilise Comparer de Burp pour lever le doute, et utilise deux profils de navigateur distincts (ou des conteneurs de navigation) pour garder les sessions séparées.
</TipCallout>

## Concevoir un contrôle d'accès robuste

<Steps steps={[
  { title: "Centraliser l'autorisation", description: "Appliquer la vérification d'accès via un intergiciel ou une couche dédiée, traversée par chaque requête, plutôt que de la disperser dans le code." },
  { title: "Vérifier la propriété de chaque objet", description: "Pour tout accès à une ressource identifiée par le client, confirmer côté serveur qu'elle appartient bien à l'utilisateur ou que son rôle l'autorise." },
  { title: "Refuser par défaut", description: "Adopter une politique de refus par défaut : tout accès non explicitement autorisé est interdit (fail-safe)." },
  { title: "Préférer des références indirectes", description: "Utiliser des identifiants non prédictibles ou une table de correspondance par session réduit la facilité d'énumération, sans jamais remplacer la vérification d'accès." },
  { title: "Journaliser les refus", description: "Consigner les tentatives d'accès refusées pour détecter une énumération en cours." },
]} />

<AuditCallout>
Une méthodologie de test croisé (matrice rôles × endpoints) est directement issue des bonnes pratiques d'audit : un tableau listant chaque endpoint et le résultat attendu pour chaque rôle constitue une preuve de couverture solide. Le principe du moindre privilège qui la sous-tend est au cœur des contrôles d'accès de l'ISO/IEC 27001:2022 (annexe A) et du NIST CSF 2.0.
</AuditCallout>

### Modèles d'autorisation : RBAC, ABAC, ReBAC

Centraliser suppose de choisir un modèle pour exprimer les règles.

<CompareTable
  titleA="Modèle"
  titleB="Principe et usage"
  rows={[
    { a: "RBAC (Role-Based Access Control)", b: "Les permissions sont attachées à des rôles (lecteur, éditeur, admin). Simple et suffisant pour l'élévation verticale, mais il ne dit rien de la propriété d'un objet précis" },
    { a: "ABAC (Attribute-Based Access Control)", b: "La décision combine des attributs de l'utilisateur, de la ressource et du contexte (propriétaire, service, heure, niveau de classification). Couvre naturellement les IDOR" },
    { a: "ReBAC (Relationship-Based Access Control)", b: "La décision suit des relations entre objets (membre d'une équipe qui possède un dossier). Adapté aux applications collaboratives de type partage de documents" },
  ]}
/>

L'OWASP Authorization Cheat Sheet recommande de préférer ABAC ou ReBAC à un RBAC pur dès que les règles dépendent de la ressource, d'appliquer le refus par défaut, de vérifier les droits à **chaque** requête et de tester automatiquement la logique d'autorisation. Dans le code, la règle la plus robuste consiste à faire porter la restriction par la requête de données elle-même, pour qu'aucun chemin ne puisse charger l'objet sans la clause de propriété :

```javascript
// Express : un intergiciel unique protège toutes les routes d'administration
function exigerRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).end();               // non authentifié
    if (!req.user.roles.includes(role)) return res.status(403).end(); // authentifié mais non autorisé
    next();
  };
}
app.use("/admin", exigerRole("admin"));   // appliqué à tout le préfixe, pas route par route

// Accès à un objet : la clause de propriété fait partie de la requête de données
app.get("/api/v1/commandes/:id", async (req, res) => {
  const commande = await db.commande.findFirst({
    where: { id: req.params.id, clientId: req.user.id },   // jamais findUnique({ id }) seul
  });
  if (!commande) return res.status(404).end();   // 404 plutôt que 403 : ne confirme pas l'existence
  res.json(versVuePublique(commande));          // renvoie uniquement les champs prévus
});
```

Enfin, l'autorisation se **teste comme du code métier** : des tests automatisés qui appellent chaque endpoint sensible avec chaque rôle et vérifient le refus attendu évitent les régressions, qui sont la source la plus courante des IDOR découvertes en production.

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "IDOR / BOLA", attack: "Remplacer l'identifiant d'un objet par celui d'un autre utilisateur, y compris un UUID récupéré ailleurs", defense: "Clause de propriété dans chaque requête de données, refus par défaut, 404 pour les objets d'autrui" },
  { phase: "Élévation verticale / BFLA", attack: "Appeler directement un endpoint ou une méthode réservés à un rôle supérieur", defense: "Intergiciel d'autorisation centralisé appliqué par préfixe et par méthode, jamais délégué au front-end" },
  { phase: "Mass assignment", attack: "Ajouter un champ role ou isAdmin dans le corps d'une requête de mise à jour", defense: "Liste blanche des champs modifiables par opération (DTO), rejet et journalisation des champs inattendus" },
  { phase: "Exposition excessive", attack: "Lire dans la réponse API des propriétés non affichées par l'interface", defense: "Vues de sortie explicites ne contenant que les champs nécessaires" },
  { phase: "Angles morts", attack: "Passer par une autre méthode, une variante de chemin, une ancienne version d'API ou l'étape 2 d'un processus", defense: "Contrôle appliqué sur la ressource elle-même, inventaire des API, revérification à chaque étape" },
  { phase: "Détection", attack: "Énumération rapide d'identifiants", defense: "Journaliser et alerter sur les refus en série et les accès massifs à des objets distincts (A09:2025)" },
]} />

## Erreurs fréquentes

Le débutant protège l'interface mais pas les endpoints, croyant qu'un lien caché suffit. Il vérifie l'authentification mais oublie l'autorisation sur l'objet précis, laissant une IDOR béante ; dans une API, il valide le jeton et considère le travail terminé. Il disperse les contrôles d'accès dans chaque contrôleur, ce qui garantit qu'un oubli surviendra tôt ou tard. Il mise sur des UUID « impossibles à deviner » comme s'ils remplaçaient la vérification, alors qu'ils fuitent dans d'autres réponses. Il lie automatiquement le JSON reçu à l'objet métier, ouvrant la voie au mass assignment, ou renvoie l'objet complet en comptant sur le front-end pour masquer les champs sensibles. Il protège la nouvelle version de l'API en oubliant l'ancienne, toujours en ligne. Enfin, il teste avec un seul compte, incapable de détecter une faille horizontale qui ne se révèle qu'entre deux utilisateurs de même niveau, ou conclut trop vite sur la base d'un simple code de statut.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell), proxy Burp Suite avec l'extension Autorize, application de lab (observation et correction)

<Steps steps={[
  { title: "Cartographier les rôles", description: "Identifie les niveaux d'utilisateurs de l'application de lab (anonyme, standard, administrateur), crée ou récupère deux comptes standard et un compte administrateur, et liste les endpoints associés à chacun." },
  { title: "Observer une référence directe", description: "Repère une URL ou un paramètre contenant un identifiant de ressource et, avec les deux comptes standard ouverts dans deux profils de navigateur, vérifie si l'un peut accéder à la ressource de l'autre via Repeater." },
  { title: "Tester l'accès anonyme", description: "Rejoue un endpoint protégé sans cookie de session et note le code de statut et le contenu de la réponse.", code: "curl -s -o /dev/null -w \"%{http_code}\\n\" http://10.10.0.10/admin/users" },
  { title: "Automatiser avec Autorize", description: "Installe Autorize depuis le BApp Store, colle le cookie du compte standard, puis navigue avec le compte administrateur : examine les requêtes marquées comme contournées." },
  { title: "Rechercher un mass assignment", description: "Sur une requête de mise à jour de profil, ajoute dans Repeater un champ non prévu (par exemple role) et vérifie s'il est pris en compte en relisant le profil." },
  { title: "Corriger l'accès à l'objet", description: "Modifie la requête de données pour qu'elle restreigne la ressource au propriétaire authentifié, renvoie un 404 sinon, et limite les champs modifiables à une liste blanche." },
  { title: "Centraliser le contrôle de rôle", description: "Protège les routes d'administration par un intergiciel d'autorisation unique, appliqué par défaut à tout le préfixe et à toutes les méthodes." },
  { title: "Vérifier avec la matrice rôles × endpoints", description: "Rejoue chaque endpoint avec chaque compte (et sans session), remplis la matrice attendu/obtenu et confirme que les accès non autorisés sont désormais refusés et journalisés." },
]} />

## À retenir

- Le contrôle d'accès cassé est la catégorie A01:2025 Broken Access Control (A01:2021), n°1 en 2021 comme en 2025 ; elle intègre désormais le SSRF et contient le CSRF.
- Une IDOR (BOLA dans une API) permet d'accéder à la ressource d'un autre utilisateur faute de vérification de propriété côté serveur ; un UUID imprévisible ne remplace pas cette vérification.
- L'élévation horizontale touche un utilisateur de même niveau ; la verticale (BFLA dans une API) atteint un niveau supérieur.
- Le mass assignment et l'exposition excessive de données se corrigent par des listes blanches de champs en entrée et des vues explicites en sortie.
- Les angles morts classiques sont la méthode HTTP, les variantes de chemin, les données de décision fournies par le client, les processus multi-étapes et les anciennes versions d'API.
- Un contrôle d'accès robuste est centralisé, refuse par défaut, porte la clause de propriété dans la requête de données, choisit un modèle adapté (RBAC, ABAC, ReBAC) et se teste automatiquement.
- Le test exige plusieurs comptes et une matrice rôles × endpoints ; Autorize automatise la comparaison dans Burp.

## Questions de révision

1. Pourquoi le contrôle d'accès cassé est-il à la fois simple à comprendre et difficile à couvrir exhaustivement ?
2. Qu'est-ce qu'une IDOR, et quelle confusion de l'application en est la cause ?
3. Quelle est la différence entre une élévation de privilèges horizontale et verticale, et quels noms portent-elles dans l'OWASP API Security Top 10 2023 ?
4. Pourquoi un identifiant de type UUID ne protège-t-il pas contre une BOLA ?
5. Qu'est-ce que le mass assignment et comment le corriger ?
6. Cite trois angles morts classiques d'un contrôle d'accès et la mesure qui les couvre.
7. Pourquoi faut-il au moins deux comptes de même niveau et un compte privilégié pour tester l'autorisation, et que fait l'extension Autorize ?
8. Quelle différence fais-tu entre RBAC et ABAC, et pourquoi le RBAC seul ne suffit-il pas contre les IDOR ?
