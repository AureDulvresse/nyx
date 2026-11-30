---
title: NoSQL, cloud managé et conformité
chapter: 7
course: securite-bdd
difficulty: advanced
duration: 75
tags: [securite-bdd, mongodb, nosql, redis, cloud, rds, atlas, responsabilite-partagee, rgpd, pseudonymisation, masquage, pci-dss]
objectives:
  - Durcir une instance MongoDB 8 (authentification, exposition, rôles, TLS, chiffrement côté client)
  - Se défendre côté base contre l'injection d'opérateurs NoSQL
  - Appliquer le modèle de responsabilité partagée à une base managée (Amazon RDS, MongoDB Atlas)
  - Relier les obligations du RGPD, de PCI DSS et des lois africaines de protection des données aux mesures techniques du cours
  - Distinguer anonymisation, pseudonymisation, masquage statique et masquage dynamique, et savoir lequel utiliser
---

## Introduction

Les six premiers chapitres ont pris pour exemple des bases relationnelles installées sur des serveurs que tu administres. La réalité d'un défenseur en 2026 est plus variée : des bases **NoSQL** comme MongoDB ou Redis, et des bases **managées** dans le cloud, où le fournisseur gère le système et le moteur, mais où la configuration de sécurité reste de ta responsabilité.

Ce dernier chapitre couvre ces deux terrains, puis termine par la **conformité** : que demandent le RGPD, PCI DSS et les lois africaines de protection des données, et comment les mesures techniques du cours y répondent. On y ajoute les techniques propres aux données personnelles : masquage, pseudonymisation, anonymisation.

Le fonctionnement des bases NoSQL et l'injection NoSQL vue côté attaquant sont présentés dans le cours Fichiers et Bases de Données (chapitre 4). Le cadre juridique général (RGPD, notification des violations, réglementations sectorielles) est détaillé dans le cours Droit et Réglementation de la Cybersécurité (chapitres 2, 3 et 6). On s'appuie sur eux sans les répéter.

## Théorie

### MongoDB : des défauts historiques aux bonnes pratiques

MongoDB doit une partie de sa mauvaise réputation à un défaut d'autrefois : les anciennes versions écoutaient sur toutes les interfaces sans authentification. Entre 2017 et 2020, des campagnes automatisées ont vidé des dizaines de milliers d'instances exposées et laissé une note de rançon ; en 2020, l'attaque surnommée « Meow » a même détruit des bases sans rien demander. Depuis la version 3.6, `mongod` n'écoute par défaut que sur `localhost`. Mais un point reste vrai en 2026 : **l'autorisation n'est pas activée par défaut** dans MongoDB Community. Si quelqu'un change `bindIp` pour rendre la base accessible au réseau sans activer `security.authorization`, la base est ouverte à tous.

Les versions actuelles sont MongoDB 8.0, la version mineure 8.3 et MongoDB 9.0 (septembre 2026). Les mesures de durcissement, détaillées dans la Security Checklist de la documentation officielle, sont les suivantes.

- **Activer l'autorisation** : `security.authorization: enabled`. Au premier démarrage, l'**exception localhost** permet de créer le premier utilisateur administrateur depuis la machine locale ; elle se ferme dès qu'un utilisateur existe.
- **Limiter l'exposition** : `net.bindIp` sur l'interface interne, pare-feu, jamais de port 27017 sur Internet.
- **Authentification** : SCRAM-SHA-256 par défaut ; certificats X.509 (`MONGODB-X509`) pour les membres du cluster et les comptes de service ; LDAP et Kerberos dans l'édition Enterprise ; OIDC dans les versions récentes d'Enterprise et d'Atlas.
- **Authentification interne du cluster** : les membres d'un replica set ou d'un cluster shardé s'authentifient entre eux par fichier de clé (`keyFile`) ou, mieux, par certificats X.509.
- **Rôles** : MongoDB a un RBAC complet. Les rôles intégrés `read` et `readWrite` sur une base précise suffisent à la plupart des applications. Les rôles `dbOwner`, `userAdmin`, `userAdminAnyDatabase` (qui permet de s'attribuer n'importe quel droit) et `root` sont réservés à l'administration. Les rôles personnalisés permettent de limiter une application à certaines collections et actions.
- **TLS** : `net.tls.mode: requireTLS`.
- **JavaScript côté serveur** : les opérateurs `$where`, `$function` et `$accumulator` exécutent du JavaScript. MongoDB 9.0 les exécute dans un moteur WebAssembly mieux isolé, mais s'ils ne sont pas utilisés, `security.javascriptEnabled: false` réduit la surface d'attaque.
- **Chiffrement** : au repos avec le moteur WiredTiger chiffré (Enterprise, Atlas) ; côté client avec CSFLE ou **Queryable Encryption** (chapitre 4), qui permet des requêtes d'égalité et d'intervalle, et depuis la 9.0 de préfixe, suffixe et sous-chaîne, sur des champs que le serveur ne voit jamais en clair.
- **Audit** : éditions Enterprise et Atlas uniquement (chapitre 5).

### L'injection d'opérateurs, vue depuis la base

Dans une base documentaire, l'injection la plus courante n'est pas une injection de texte mais une **injection d'opérateurs** : l'application attend une chaîne, et l'attaquant envoie un objet JSON. Une requête de connexion `find({ user: saisie.user, pass: saisie.pass })` devient, si `pass` vaut `{"$ne": null}`, « trouve l'utilisateur dont le mot de passe n'est pas nul », ce qui contourne l'authentification. Le mécanisme est détaillé dans Fichiers et Bases de Données (chapitre 4) et dans Sécurité Web (OWASP).

Le correctif est applicatif : **valider le type** des entrées (une chaîne doit être une chaîne), rejeter les clés commençant par `$` ou contenant un point, utiliser un schéma de validation (zod, Joi, Mongoose avec `sanitizeFilter`), et ne jamais construire de `$where` avec une entrée utilisateur. Côté base, le défenseur dispose de leviers complémentaires, comme pour SQL au chapitre 3 :

- un utilisateur applicatif limité à `readWrite` sur sa seule base, ou à un rôle personnalisé encore plus étroit ;
- la **validation de schéma** des collections (`$jsonSchema`), qui refuse les documents mal formés ;
- la désactivation du JavaScript serveur s'il n'est pas nécessaire ;
- l'audit et la détection des requêtes contenant des opérateurs inattendus.

### Redis et les autres magasins clé-valeur

Redis (et son fork Valkey) est très souvent présent comme cache ou file de messages, et tout aussi souvent oublié dans les revues de sécurité. Or une instance Redis exposée permet de lire toutes les données mises en cache (sessions, jetons), et historiquement d'écrire des fichiers sur le serveur via `CONFIG SET dir` et `SAVE`, une technique classique pour obtenir un accès SSH. Les mesures essentielles :

- `protected-mode yes` (par défaut) et `bind` sur l'interface interne ;
- les **ACL** (depuis Redis 6) : un utilisateur par application, avec uniquement les commandes et les préfixes de clés nécessaires, et l'utilisateur `default` désactivé ou protégé ;
- interdire les commandes dangereuses aux comptes applicatifs par ACL (`-@dangerous`, `-config`, `-debug`, `-module`) plutôt qu'avec l'ancien `rename-command` ;
- TLS (`tls-port`) pour les flux qui sortent de l'hôte.

Elasticsearch, Cassandra, CouchDB ou les bases vectorielles utilisées par les applications d'IA suivent la même logique : authentification activée, exposition minimale, rôles, TLS, audit. Les bases vectorielles méritent une attention particulière : elles stockent souvent des extraits de documents internes indexés pour un assistant, avec un contrôle d'accès plus pauvre que le système documentaire d'origine.

### Le cloud managé et la responsabilité partagée

Avec une base managée (Amazon RDS et Aurora, Azure SQL et Azure Database for PostgreSQL, Google Cloud SQL, MongoDB Atlas), le fournisseur prend en charge le matériel, le système d'exploitation, l'installation et les correctifs du moteur, la haute disponibilité et une partie des sauvegardes. Il ne prend **pas** en charge tes choix de configuration : exposition réseau, comptes, droits, chiffrement, rétention, journalisation. C'est le **modèle de responsabilité partagée**, présenté par tous les fournisseurs.

<CompareTable
  titleA="Responsabilité du fournisseur"
  titleB="Responsabilité du client"
  rows={[
    { a: "Sécurité physique, matériel, hyperviseur", b: "Exposition réseau : instance publique ou non, groupes de sécurité, points de terminaison privés" },
    { a: "Système d'exploitation et binaires du moteur", b: "Comptes, mots de passe, authentification IAM, rôles et GRANT dans la base" },
    { a: "Application des correctifs (selon la fenêtre que tu choisis)", b: "Choix et planification des versions, montées de version majeure avant la fin de support" },
    { a: "Mécanismes de chiffrement disponibles", b: "Activation du chiffrement, choix et gestion des clés (clé du fournisseur ou clé gérée par le client)" },
    { a: "Infrastructure de sauvegarde automatique", b: "Rétention, copies inter-régions, partage des instantanés, tests de restauration" },
    { a: "Journaux de la plateforme", b: "Activation de l'audit, export vers le SIEM, règles de détection" },
  ]}
/>

Les erreurs de configuration cloud les plus fréquentes sur les bases sont bien documentées :

1. **Instance publique** : sur RDS, l'option `PubliclyAccessible` combinée à un groupe de sécurité ouvert à `0.0.0.0/0` expose la base sur Internet.
2. **Instantané partagé publiquement** : un instantané RDS non chiffré peut être rendu public par erreur, ce qui revient à publier la base entière.
3. **Chiffrement non activé à la création** : sur RDS, le chiffrement du stockage se choisit à la création ; pour chiffrer une instance existante, il faut copier un instantané en le chiffrant et restaurer une nouvelle instance.
4. **Mot de passe maître statique** : partagé par toute l'équipe, jamais changé.
5. **Liste d'accès IP trop large sur Atlas** : l'entrée `0.0.0.0/0` (autoriser depuis n'importe où) est souvent ajoutée « pour tester ».

Les mesures correspondantes pour **Amazon RDS** : instance privée dans des sous-réseaux sans route vers Internet, groupes de sécurité limités aux serveurs d'application ; chiffrement du stockage avec une clé KMS gérée par le client ; TLS imposé (le paramètre `rds.force_ssl` vaut 1 par défaut à partir de RDS for PostgreSQL 15 ; à vérifier sur les versions plus anciennes et sur MySQL avec `require_secure_transport`) ; **authentification IAM** (jetons valables 15 minutes à la place d'un mot de passe) ou mot de passe maître géré et tourné par AWS Secrets Manager ; protection contre la suppression ; export des journaux vers CloudWatch et le SIEM ; pgAudit, disponible sur RDS for PostgreSQL ; et, pour Aurora ou RDS for Oracle et SQL Server, les Database Activity Streams du chapitre 5.

Pour **MongoDB Atlas** : l'authentification et TLS sont toujours actifs, mais la liste d'accès IP doit rester restreinte, et les **points de terminaison privés** (AWS PrivateLink, Azure Private Link, Private Service Connect) évitent tout passage par Internet. Les utilisateurs de base reçoivent des rôles minimaux ; l'accès à l'interface d'administration Atlas exige l'authentification multifacteur ; l'audit de base de données et la gestion des clés par le client (Customer Key Management, avec AWS KMS, Azure Key Vault ou Google Cloud KMS) sont disponibles sur les clusters dédiés.

<TipCallout>
Les outils de gestion de la posture de sécurité cloud (CSPM), y compris les services natifs comme AWS Security Hub ou Microsoft Defender for Cloud, ainsi que des outils libres comme Prowler, vérifient automatiquement la plupart de ces points : instance publique, instantané public, chiffrement absent, journalisation désactivée. Les CIS Benchmarks des fournisseurs cloud (CIS Amazon Web Services Foundations Benchmark, par exemple) incluent des contrôles dédiés aux bases managées.
</TipCallout>

### La conformité : ce que disent les textes

**Le RGPD** (règlement (UE) 2016/679) s'applique dès qu'une base contient des données personnelles de personnes situées dans l'Union européenne ou traitées par un organisme établi dans l'Union. Les articles qui se traduisent directement en choix techniques sur une base sont :

- l'**article 5** : minimisation (ne stocker que les colonnes nécessaires), limitation de la conservation (purger, et définir la rétention des sauvegardes), intégrité et confidentialité ;
- l'**article 25** : protection des données dès la conception et par défaut (moindre privilège, pseudonymisation, rétention courte par défaut) ;
- l'**article 32** : sécurité du traitement, qui cite la pseudonymisation, le chiffrement, la capacité à rétablir la disponibilité (chapitre 6) et le test régulier de l'efficacité des mesures ;
- les **articles 33 et 34** : notification d'une violation à l'autorité de contrôle dans les 72 heures, et aux personnes en cas de risque élevé, sauf si les données étaient chiffrées avec une clé non compromise. Pour savoir si une violation a eu lieu et ce qu'elle a touché, il faut… l'audit du chapitre 5.

**Les lois africaines** suivent largement le même modèle. La Convention de l'Union africaine sur la cybersécurité et la protection des données à caractère personnel (Convention de Malabo, 2014) est entrée en vigueur le 8 juin 2023. Au niveau national, la République du Congo a adopté la loi n° 29-2019 du 10 octobre 2019 portant protection des données à caractère personnel, complétée en 2025 par une loi créant la Commission nationale chargée de la protection des données ; la Côte d'Ivoire applique la loi n° 2013-450 du 19 juin 2013, et le Sénégal la loi n° 2008-12 du 25 janvier 2008, sous le contrôle de la CDP. Ces textes imposent tous une obligation de sécurité et de confidentialité au responsable du traitement. Vérifie toujours l'état à jour de la loi du pays concerné et de son autorité de contrôle.

**PCI DSS 4.0.1** s'applique aux bases qui stockent, traitent ou transmettent des données de cartes de paiement. L'exigence 3 impose de rendre le numéro de carte (PAN) illisible partout où il est stocké, par hachage à clé, troncature, jetons (tokenisation) ou chiffrement fort avec gestion des clés, et interdit de conserver les données d'authentification sensibles (cryptogramme, piste magnétique) après autorisation. L'exigence 7 impose le moindre privilège, l'exigence 8 l'authentification forte, et l'exigence 10 la journalisation (chapitre 5). La meilleure stratégie est souvent de **ne pas stocker** de PAN du tout, en confiant la tokenisation au prestataire de paiement, ce qui sort la base du périmètre.

### Anonymisation, pseudonymisation et masquage

Ces termes sont souvent confondus, avec des conséquences juridiques importantes.

<CompareTable
  titleA="Technique"
  titleB="Définition et statut"
  rows={[
    { a: "Anonymisation", b: "Rendre la réidentification impossible, de façon irréversible, compte tenu des moyens raisonnablement utilisables (considérant 26 du RGPD). Les données anonymes sortent du champ du RGPD. Très difficile à atteindre en pratique : un jeu de données riche permet souvent la réidentification par recoupement." },
    { a: "Pseudonymisation", b: "Remplacer les identifiants directs par des pseudonymes, de sorte que les données ne puissent plus être attribuées à une personne sans une information supplémentaire conservée séparément (article 4, point 5). Les données restent personnelles, mais le risque est réduit." },
    { a: "Masquage statique", b: "Produire une copie transformée de la base (noms remplacés, e-mails factices, dates décalées) pour la recette, le développement ou la formation. Les données d'origine ne sont pas dans la copie." },
    { a: "Masquage dynamique", b: "Masquer à la volée les colonnes dans les résultats selon le rôle de l'utilisateur, sans changer les données stockées. Utile pour limiter l'exposition visuelle, mais n'est pas une frontière de sécurité." },
  ]}
/>

Les références à connaître : l'avis 05/2014 du groupe de travail « Article 29 » sur les techniques d'anonymisation (critères d'individualisation, de corrélation et d'inférence), les lignes directrices 01/2025 du Comité européen de la protection des données (EDPB) sur la pseudonymisation, adoptées en janvier 2025 et soumises à consultation publique, et les fiches pratiques de la CNIL sur l'anonymisation.

Le **masquage dynamique** mérite un avertissement. Le Dynamic Data Masking de SQL Server, le masquage d'Azure SQL ou celui de MySQL Enterprise masquent l'affichage, mais un utilisateur qui peut exécuter des requêtes arbitraires peut souvent **inférer** les valeurs : `WHERE salaire > 50000` filtre sur la vraie valeur, et une recherche par dichotomie reconstitue la donnée. Microsoft le documente explicitement : le masquage dynamique ne remplace pas les autorisations ni le chiffrement. Il convient pour l'interface d'un centre d'appel, pas pour protéger une donnée contre un utilisateur qui écrit du SQL.

Pour la **pseudonymisation**, une technique robuste est le **hachage à clé** (HMAC) : `HMAC-SHA256(clé_secrète, email)` donne un pseudonyme stable (les jointures restent possibles) mais impossible à recalculer sans la clé, contrairement à un simple SHA-256 de l'adresse e-mail, qu'un attaquant inverse facilement en hachant une liste d'adresses connues. La clé est l'« information supplémentaire conservée séparément » de l'article 4.

Pour PostgreSQL, l'extension **PostgreSQL Anonymizer** (projet libre maintenu par Dalibo) implémente masquage statique, masquage dynamique, export anonymisé et des fonctions de généralisation et de bruit, déclarées sous forme de règles de sécurité attachées aux colonnes.

## Pratique

### Configuration MongoDB durcie (mongod.conf)

```yaml
net:
  port: 27017
  bindIp: 127.0.0.1,10.20.0.21          # jamais 0.0.0.0 sans pare-feu strict
  tls:
    mode: requireTLS
    certificateKeyFile: /etc/mongodb/tls/server.pem
    CAFile: /etc/mongodb/tls/ca.pem
security:
  authorization: enabled
  clusterAuthMode: x509                  # authentification interne par certificats
  javascriptEnabled: false               # si $where, $function et mapReduce ne sont pas utilisés
setParameter:
  authenticationMechanisms: SCRAM-SHA-256,MONGODB-X509
```

```javascript
// Utilisateur applicatif limité à sa base
use boutique
db.createUser({ user: "app_web", pwd: passwordPrompt(), roles: [{ role: "readWrite", db: "boutique" }] })

// Rôle personnalisé encore plus étroit : lecture du catalogue, écriture des commandes uniquement
db.createRole({
  role: "boutique_app",
  privileges: [
    { resource: { db: "boutique", collection: "produits" }, actions: ["find"] },
    { resource: { db: "boutique", collection: "commandes" }, actions: ["find", "insert"] }
  ],
  roles: []
})

// Validation de schéma : le champ email doit être une chaîne
db.runCommand({ collMod: "clients", validator: { $jsonSchema: {
  bsonType: "object", required: ["email"],
  properties: { email: { bsonType: "string", pattern: "^[^@]+@[^@]+$" } }
}}, validationAction: "error" })
```

### Redis : ACL d'une application

```text
# users.acl
user default off
user app_cache on >MotDePasseLongGenere ~cache:* ~session:* +@read +@write -@dangerous
user supervision on >AutreMotDePasse ~* +info +ping +client|list
```

### Vérifier une base RDS avec l'interface en ligne de commande AWS

```bash
# Instances publiques ou non chiffrées
aws rds describe-db-instances \
  --query 'DBInstances[].[DBInstanceIdentifier,PubliclyAccessible,StorageEncrypted,IAMDatabaseAuthenticationEnabled,DeletionProtection]' \
  --output table
# Instantanés manuels partagés publiquement (attribut restore = all)
for s in $(aws rds describe-db-snapshots --snapshot-type manual --query 'DBSnapshots[].DBSnapshotIdentifier' --output text); do
  aws rds describe-db-snapshot-attributes --db-snapshot-identifier "$s" \
    --query 'DBSnapshotAttributesResult.DBSnapshotAttributes[?AttributeName==`restore`].AttributeValues' --output text \
    | grep -q all && echo "PUBLIC : $s"
done
# Jeton d'authentification IAM (valable 15 minutes) au lieu d'un mot de passe
aws rds generate-db-auth-token --hostname boutique.xxxx.eu-west-3.rds.amazonaws.com --port 5432 --username app_iam
```

### Pseudonymiser par HMAC et masquer pour la recette (PostgreSQL)

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
-- La clé de pseudonymisation vient du coffre, transmise en paramètre et jamais journalisée (chapitre 4)
CREATE TABLE recette.clients AS
SELECT encode(hmac(email, :'cle_pseudo', 'sha256'), 'hex')  AS client_ref,   -- pseudonyme stable
       left(nom, 1) || '.'                                    AS nom_masque,   -- masquage
       date_trunc('year', date_naissance)::date               AS annee_naissance, -- généralisation
       ville
FROM prod.clients;
```

<AttackDefenseTable
  rows={[
    { phase: "Accès initial", attack: "Instance MongoDB ou Redis exposée sans authentification, vidée puis rançonnée", defense: "authorization activée, bindIp interne, protected-mode, ACL, aucune exposition Internet" },
    { phase: "Injection NoSQL", attack: "Objet {\"$ne\": null} envoyé à la place d'un mot de passe", defense: "Validation de type côté application, sanitizeFilter, validation de schéma, rôle applicatif minimal" },
    { phase: "Mauvaise configuration cloud", attack: "Instantané RDS public ou liste d'accès Atlas 0.0.0.0/0", defense: "Instances privées, points de terminaison privés, CSPM et alertes de posture" },
    { phase: "Identifiants cloud", attack: "Mot de passe maître partagé réutilisé après un départ", defense: "Authentification IAM, Secrets Manager avec rotation, MFA sur la console" },
    { phase: "Fuite hors production", attack: "Copie de la production non masquée en recette", defense: "Masquage statique, pseudonymisation par HMAC, accès recette restreint" },
    { phase: "Inférence", attack: "Reconstitution d'une colonne masquée dynamiquement par requêtes WHERE successives", defense: "Masquage dynamique réservé à l'affichage, vraies restrictions par GRANT et vues" },
  ]}
/>

## Erreurs fréquentes

Ouvrir `bindIp` d'un MongoDB Community sans activer l'autorisation. Donner `root` ou `userAdminAnyDatabase` à l'application. Laisser Redis sans ACL sur un réseau partagé. Croire que le fournisseur cloud « s'occupe de la sécurité » de la base managée. Partager publiquement un instantané pour le transmettre à un prestataire. Hacher des e-mails avec un simple SHA-256 et les qualifier d'anonymes. Présenter le masquage dynamique comme une protection contre les utilisateurs SQL. Oublier que les journaux, les sauvegardes et les copies de recette contiennent eux aussi des données personnelles.

## Lab — Mise en pratique

**Environnement** : ta machine personnelle avec Docker (pas le terminal du lab Nyx). Tu vas comparer un MongoDB 8 ouvert et un MongoDB durci, observer une injection d'opérateurs, puis pseudonymiser des données dans PostgreSQL.

<Steps steps={[
  { title: "Démarrer un MongoDB sans autorisation", description: "L'image officielle démarre sans authentification si aucun compte racine n'est défini. Le port est publié uniquement en local.", code: "docker run -d --name mongo-ouvert -p 127.0.0.1:27018:27017 mongo:8.0\nsleep 5\ndocker exec mongo-ouvert mongosh --quiet --eval 'db.adminCommand({listDatabases: 1}).databases.map(d => d.name)'" },
  { title: "Constater l'accès anonyme", description: "N'importe quel client qui atteint le port peut lire et écrire. C'est exactement ce que cherchent les campagnes de rançon automatisées.", code: "docker exec mongo-ouvert mongosh --quiet --eval 'db.getSiblingDB(\"boutique\").clients.insertOne({email: \"awa@example.com\"}); db.getSiblingDB(\"boutique\").clients.find().toArray()'" },
  { title: "Démarrer un MongoDB avec autorisation", description: "Avec un compte racine défini, l'image active l'autorisation. Une commande anonyme est refusée.", code: "docker run -d --name mongo-durci -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=AdminLab2026 mongo:8.0\nsleep 8\ndocker exec mongo-durci mongosh --quiet --eval 'db.adminCommand({listDatabases: 1})'" },
  { title: "Créer un utilisateur applicatif minimal", description: "L'utilisateur app_web n'a que readWrite sur la base boutique. Vérifie qu'il ne peut pas lister les bases ni lire la base admin.", code: "docker exec mongo-durci mongosh --quiet -u admin -p AdminLab2026 --eval 'db.getSiblingDB(\"boutique\").createUser({user: \"app_web\", pwd: \"AppLab2026\", roles: [{role: \"readWrite\", db: \"boutique\"}]})'\ndocker exec mongo-durci mongosh --quiet -u app_web -p AppLab2026 --authenticationDatabase boutique --eval 'db.getSiblingDB(\"admin\").system.users.find().toArray()'" },
  { title: "Observer l'injection d'opérateurs", description: "Insère un utilisateur, puis exécute la requête qu'une application vulnérable construirait si le mot de passe reçu était l'objet {\"$ne\": null} : elle renvoie l'utilisateur sans connaître le mot de passe. Les droits limitent l'impact, mais seul le contrôle de type côté application corrige la cause.", code: "docker exec mongo-durci mongosh --quiet -u app_web -p AppLab2026 --authenticationDatabase boutique boutique --eval 'db.users.insertOne({user: \"admin\", pass: \"S3cret!\"}); db.users.find({user: \"admin\", pass: {$ne: null}}).toArray()'" },
  { title: "Pseudonymiser avec HMAC dans PostgreSQL", description: "Compare un SHA-256 simple (recalculable par quiconque devine l'e-mail) et un HMAC avec clé secrète (non recalculable sans la clé).", code: "docker run -d --name pg-rgpd -e POSTGRES_PASSWORD=AdminLab2026 postgres:18\nsleep 4\ndocker exec pg-rgpd psql -U postgres -c 'CREATE EXTENSION pgcrypto;' -c \"SELECT encode(digest('awa@example.com', 'sha256'), 'hex') AS sha256_simple, encode(hmac('awa@example.com', 'cle-secrete-du-coffre', 'sha256'), 'hex') AS hmac_pseudonyme;\"" },
  { title: "Nettoyer", description: "Supprime les trois conteneurs.", code: "docker rm -f mongo-ouvert mongo-durci pg-rgpd" },
]} />

## À retenir

- MongoDB n'active pas l'autorisation par défaut : `security.authorization`, `bindIp` interne, rôles minimaux, TLS et JavaScript serveur désactivé si inutile.
- L'injection d'opérateurs NoSQL se corrige par la validation de type côté application ; la base limite l'impact par les rôles et la validation de schéma.
- Redis et les autres magasins de données exigent les mêmes réflexes : authentification (ACL), exposition minimale, commandes dangereuses interdites.
- Dans le cloud, le fournisseur gère l'infrastructure ; l'exposition, les comptes, le chiffrement, les instantanés et l'audit restent ta responsabilité.
- RGPD (articles 5, 25, 32 à 34), lois africaines (Convention de Malabo, loi congolaise n° 29-2019...) et PCI DSS 4.0.1 se traduisent en mesures techniques vues dans tout le cours.
- Les données pseudonymisées restent personnelles ; le HMAC avec clé séparée est une pseudonymisation robuste ; le masquage dynamique n'est pas une frontière de sécurité.

## Questions de révision

1. Pourquoi un MongoDB Community dont on a modifié `bindIp` sans autre changement est-il dangereux ?
2. Explique l'injection d'opérateurs `$ne` et les défenses côté application et côté base.
3. Quelles mesures de durcissement appliquer à une instance Redis utilisée comme cache de sessions ?
4. Dans le modèle de responsabilité partagée, cite trois responsabilités qui restent au client d'une base RDS.
5. Comment chiffrer une instance RDS créée sans chiffrement ?
6. Quelle est la différence juridique entre anonymisation et pseudonymisation au sens du RGPD ?
7. Pourquoi un SHA-256 simple d'une adresse e-mail n'est-il pas une pseudonymisation robuste, contrairement à un HMAC ?
8. Pourquoi le masquage dynamique ne protège-t-il pas contre un utilisateur capable d'écrire des requêtes SQL ?
