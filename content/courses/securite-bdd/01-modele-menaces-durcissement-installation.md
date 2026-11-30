---
title: Modèle de menaces et durcissement de l'installation
chapter: 1
course: securite-bdd
difficulty: intermediate
duration: 60
tags: [securite-bdd, modele-de-menaces, durcissement, pg-hba, cis-benchmarks, postgresql, mysql, sql-server, mongodb]
objectives:
  - Construire le modèle de menaces d'une base de données de production
  - Savoir quelles versions de PostgreSQL, MySQL, MariaDB, SQL Server et MongoDB sont supportées fin 2026
  - Réduire l'exposition réseau d'une base, y compris lorsqu'elle tourne dans Docker
  - Écrire un pg_hba.conf restrictif et neutraliser les comptes par défaut
  - Durcir le système d'exploitation et le compte de service qui hébergent la base
  - Utiliser les CIS Benchmarks comme référentiel d'audit de configuration
---

## Introduction

Tu as vu dans le cours Fichiers et Bases de Données (chapitre 5) les grands principes de la sécurité d'une base : moindre privilège, restriction réseau, chiffrement, requêtes paramétrées et journalisation. Ce cours reprend ces principes du point de vue de l'**administrateur et du défenseur** qui doit faire tourner une base en production, et les pousse jusqu'au niveau de détail d'un audit réel : quels fichiers ouvrir, quels paramètres vérifier, quelles commandes taper, quels pièges éviter.

Ce premier chapitre pose deux fondations. D'abord le **modèle de menaces** : contre qui et contre quoi protège-t-on une base de données, et par quels chemins un attaquant peut-il l'atteindre ? Ensuite le **durcissement de l'installation** : avant même de parler d'authentification fine ou de chiffrement, une base doit être à jour, joignable uniquement par ceux qui en ont besoin, débarrassée de ses comptes par défaut et installée sur un système lui-même durci.

Les exemples portent sur les moteurs que tu rencontreras le plus souvent : **PostgreSQL** (versions 17 et 18, avec un mot sur la 19 sortie le 19 novembre 2026), **MySQL 8.4 LTS** et **9.7 LTS**, **MariaDB**, **SQL Server** et **MongoDB**. Les principes se transposent à Oracle ou à d'autres moteurs.

<TipCallout>
Les fondamentaux des SGBD (modèle relationnel, transactions, NoSQL) sont traités dans le cours Fichiers et Bases de Données, chapitres 3 et 4. L'injection SQL vue côté attaquant est détaillée dans le cours Sécurité Web (OWASP), chapitre 3, et dans Fichiers et Bases de Données, chapitre 6. Ici, on ne réexplique pas ces notions : on s'en sert.
</TipCallout>

## Théorie

### Pourquoi la base est la cible finale

Dans la plupart des intrusions, l'attaquant ne cherche pas le serveur web pour lui-même : il cherche ce que le serveur web sait atteindre. Les fichiers clients, les historiques de paiement, les identifiants hachés, les dossiers médicaux ou les secrets métier vivent dans une base. La base est donc la **cible finale** (le « joyau de la couronne »), et chaque couche qui l'entoure doit être pensée comme un ralentisseur.

Cela a deux conséquences pratiques. La première : une base ne doit jamais faire confiance à son environnement. Même placée dans un réseau interne, elle doit authentifier fortement, chiffrer, et limiter les droits, parce que le réseau interne finira un jour par contenir un attaquant. C'est l'esprit du Zero Trust vu au cours Cybersécurité Défensive (chapitre 3). La seconde : la base est aussi l'endroit où l'on **détecte** le mieux une exfiltration, car c'est là que les volumes anormaux de lecture deviennent visibles (chapitre 5 de ce cours).

### Le modèle de menaces

Un modèle de menaces répond à quatre questions : que protège-t-on, contre qui, par quels chemins, et avec quelles mesures. Pour une base de données, on peut raisonner avec STRIDE (usurpation, altération, répudiation, divulgation, déni de service, élévation de privilèges), présenté au cours Sécurité des Applications et des API (chapitre 1). Mais l'approche la plus parlante pour un administrateur consiste à dessiner les **chemins d'accès** à la base.

```mermaid
flowchart TB
    subgraph Externe["Acteurs externes"]
        A1["Attaquant Internet"]
        A2["Rançongiciel"]
    end
    subgraph Interne["Acteurs internes"]
        I1["DBA ou développeur malveillant"]
        I2["Compte légitime volé"]
    end
    APP["Application"] -->|"compte applicatif"| DB[("Base de production")]
    A1 -->|"injection via l'application"| APP
    A1 -->|"port exposé, compte par défaut"| DB
    I2 -->|"identifiants valides"| DB
    I1 -->|"accès privilégié direct"| DB
    A2 -->|"chiffre fichiers et sauvegardes"| DB
    DB --> BK[("Sauvegardes et répliques")]
    DB --> CP["Copies hors production"]
    A1 -->|"bucket ou snapshot public"| BK
    I1 -->|"export vers recette non protégée"| CP
```

Ce schéma met en évidence des chemins que l'on oublie souvent. Les **sauvegardes**, les **répliques** et les **copies hors production** (une base de recette alimentée avec des données réelles) contiennent les mêmes données que la production, mais rarement les mêmes protections. Une grande partie des fuites massives des dernières années ne proviennent pas d'une attaque sophistiquée contre le moteur, mais d'un instantané cloud rendu public, d'une sauvegarde laissée dans un stockage ouvert, ou d'une instance Elasticsearch ou MongoDB exposée sans authentification.

On peut résumer les menaces principales en six familles.

1. **Exposition directe** : port de la base joignable depuis Internet ou depuis un réseau trop large, souvent combiné à un compte par défaut ou à une authentification désactivée.
2. **Abus de l'application** : injection SQL ou NoSQL, ou contrôle d'accès cassé, qui détourne le compte applicatif.
3. **Identifiants valides** : mot de passe faible, réutilisé, codé en dur dans un dépôt Git, ou volé sur un poste d'administrateur.
4. **Menace interne** : un administrateur ou un prestataire qui abuse de ses droits légitimes ; c'est la menace la plus difficile, que l'on traite par la séparation des tâches et l'audit.
5. **Vol hors ligne** : disque, sauvegarde, instantané ou fichier d'export copié et lu ailleurs.
6. **Destruction et extorsion** : rançongiciel qui chiffre les fichiers de données et les sauvegardes, ou campagnes automatisées qui vident une base exposée et laissent une demande de rançon.

<CompareTable
  titleA="Menace"
  titleB="Mesure principale (chapitre du cours)"
  rows={[
    { a: "Port exposé, compte par défaut", b: "Restriction réseau, pg_hba.conf, suppression des comptes par défaut (chapitre 1)" },
    { a: "Mot de passe volé ou faible", b: "SCRAM-SHA-256, certificats clients, annuaire, secrets dynamiques (chapitre 2)" },
    { a: "Injection, abus du compte applicatif", b: "Moindre privilège, Row-Level Security, vues, SQL dynamique sûr (chapitre 3)" },
    { a: "Écoute réseau, vol de disque ou de sauvegarde", b: "TLS vérifié, chiffrement au repos, gestion des clés (chapitre 4)" },
    { a: "Menace interne, exfiltration discrète", b: "pgAudit, audit natif, DAM, alertes SIEM (chapitre 5)" },
    { a: "Rançongiciel, destruction", b: "Sauvegardes chiffrées et immuables, restauration testée (chapitre 6)" },
    { a: "Instance NoSQL ou cloud mal configurée", b: "Durcissement MongoDB, RDS, Atlas, responsabilité partagée (chapitre 7)" },
  ]}
/>

### Inventaire et classification : on ne protège pas ce qu'on ignore

Le premier livrable d'un défenseur n'est pas un fichier de configuration, c'est un **inventaire** : quelles instances existent, quelle version elles exécutent, où elles tournent, qui les administre, et surtout quelles **données** elles contiennent. Une instance PostgreSQL qui stocke un catalogue de produits n'appelle pas le même niveau de protection qu'une instance qui stocke des données de santé.

La classification des données (publique, interne, confidentielle, réglementée) pilote toutes les décisions suivantes : niveau de chiffrement, durée de conservation des journaux d'audit, fréquence des tests de restauration, besoin de masquage pour les copies de recette. Le chapitre 7 revient sur les obligations du RGPD et des lois africaines de protection des données, qui rendent cette classification obligatoire de fait.

### Les versions supportées fin 2026

Une base qui tourne sur une version arrivée en fin de support ne reçoit plus de correctifs de sécurité. Or les moteurs de bases de données en reçoivent régulièrement : la seule publication de PostgreSQL du 12 novembre 2026 a corrigé 52 vulnérabilités sur toutes les branches supportées. Tenir l'inventaire des versions est donc une mesure de sécurité à part entière.

<CompareTable
  titleA="Moteur"
  titleB="Branches supportées au 27 novembre 2026 (à revérifier sur le site de l'éditeur)"
  rows={[
    { a: "PostgreSQL", b: "19 (sortie le 19 novembre 2026), 18, 17, 16 et 15 ; chaque version majeure est supportée cinq ans. La 15 s'arrête en novembre 2027." },
    { a: "MySQL", b: "8.4 LTS et 9.7 LTS (sortie en avril 2026) ; la branche 8.0 est en fin de vie depuis avril 2026. Les versions suivantes adoptent une numérotation AA.M." },
    { a: "MariaDB", b: "Branches LTS 12.3, 11.8, 11.4 et 10.11 ; la 10.6 est en fin de vie depuis juillet 2026." },
    { a: "SQL Server", b: "SQL Server 2025 (disponible depuis novembre 2025), 2022, 2019 et versions antérieures selon le cycle de vie Microsoft." },
    { a: "MongoDB", b: "9.0 (septembre 2026), 8.0 et la version mineure 8.3 ; vérifier la date de fin de vie de chaque branche." },
  ]}
/>

Deux règles simples en découlent. Applique systématiquement les **versions mineures** : sous PostgreSQL, passer de 18.6 à 18.7 ne change pas le format des données, se fait en redémarrant sur les nouveaux binaires et corrige des failles. Et planifie les **montées de version majeure** avant la fin de support, avec `pg_upgrade` ou une réplication logique pour PostgreSQL, en respectant la chaîne de mise à niveau de MySQL (on passe de 8.0 à 8.4 puis à 9.7, sans sauter de LTS).

### Exposition réseau : la première ligne

Une base de données ne doit **jamais** être joignable depuis Internet. Ce principe paraît évident, et pourtant les moteurs de recherche d'appareils connectés comme Shodan ou Censys recensent en permanence des centaines de milliers d'instances PostgreSQL, MySQL, MongoDB, Redis ou Elasticsearch accessibles publiquement. Les causes sont presque toujours les mêmes : un paramètre d'écoute trop large, un pare-feu absent, une règle de groupe de sécurité cloud ouverte à `0.0.0.0/0` « pour tester », ou une publication de port Docker.

La restriction réseau se fait à **trois niveaux** indépendants, et il faut les trois.

1. **L'écoute du service** : `listen_addresses` pour PostgreSQL, `bind-address` pour MySQL et MariaDB, `net.bindIp` pour MongoDB. Le service n'écoute que sur l'interface interne nécessaire, ou seulement sur `localhost` s'il est utilisé par une application locale.
2. **Le filtrage réseau** : pare-feu de l'hôte (nftables), règles de sous-réseau, groupes de sécurité cloud. Seuls les serveurs d'application et le bastion d'administration atteignent le port.
3. **Le contrôle d'accès du moteur** : `pg_hba.conf` pour PostgreSQL, comptes de la forme `'utilisateur'@'hôte'` pour MySQL, qui filtrent encore par adresse source, base et utilisateur.

<WarningCallout>
Piège classique avec Docker : publier un port avec `-p 5432:5432` l'expose sur **toutes** les interfaces de l'hôte, et Docker insère ses propres règles de pare-feu qui court-circuitent souvent `ufw` ou `firewalld`. Ta base est alors joignable depuis Internet même si ton pare-feu « dit » le contraire. Publie toujours sur la boucle locale avec `-p 127.0.0.1:5432:5432`, ou mieux, ne publie pas le port et fais communiquer l'application et la base par un réseau Docker interne.
</WarningCallout>

### Le fichier pg_hba.conf en profondeur

Le fichier `pg_hba.conf` (host-based authentication) est la pièce maîtresse du contrôle d'accès réseau de PostgreSQL. Chaque ligne a la forme `TYPE BASE UTILISATEUR ADRESSE MÉTHODE [OPTIONS]`, et le serveur applique la **première ligne qui correspond** à la connexion entrante. Si aucune ligne ne correspond, la connexion est refusée.

Les types de connexion à connaître sont `local` (socket Unix), `host` (TCP, chiffré ou non), `hostssl` (TCP chiffré obligatoirement), `hostnossl` (TCP non chiffré uniquement) et `hostgssenc` (chiffrement GSSAPI). En production, on n'utilise que `local` et `hostssl` : une ligne `host` accepte une connexion en clair si le client ne demande pas TLS.

Les méthodes d'authentification les plus courantes sont `peer` (le nom de l'utilisateur système doit correspondre au rôle, uniquement en local), `scram-sha-256` (mot de passe avec échange cryptographique, voir chapitre 2), `cert` (certificat client), `gss` (Kerberos), `ldap`, `oauth` (nouveauté de PostgreSQL 18), et la méthode `reject` qui refuse explicitement. Les méthodes `trust` (aucune authentification) et `password` (mot de passe envoyé en clair) n'ont pas leur place sur un serveur.

Depuis PostgreSQL 16, le fichier accepte les directives `include`, `include_if_exists` et `include_dir`, ainsi que des expressions régulières pour les noms de bases et d'utilisateurs, ce qui facilite la gestion de grands parcs. La vue `pg_hba_file_rules` permet de vérifier comment le serveur a lu le fichier, erreurs comprises, **avant** de recharger la configuration.

### Les comptes par défaut et les fonctionnalités dangereuses

Chaque moteur arrive avec un compte d'administration connu de tous : `postgres` pour PostgreSQL, `root` pour MySQL et MariaDB, `sa` pour SQL Server. MongoDB, lui, démarre sans authentification du tout tant qu'on n'a pas activé `security.authorization`. Les outils de scan testent ces comptes en premier.

Les bonnes pratiques sont communes à tous les moteurs : un mot de passe long et unique pour le superutilisateur (ou aucun mot de passe et une authentification `peer` locale uniquement), aucune utilisation de ce compte par une application, des comptes d'administration **nominatifs** pour que les journaux disent qui a fait quoi, et la suppression des comptes anonymes et des bases de test. Sous SQL Server, on désactive ou on renomme le compte `sa` et on privilégie l'authentification Windows ou Microsoft Entra ID. Sous MySQL, l'utilitaire `mysql_secure_installation` supprime les comptes anonymes, la base `test` et la connexion distante de `root`.

Le chapitre 5 du cours Fichiers et Bases de Données présente les fonctionnalités qui transforment une injection en exécution de commandes : `xp_cmdshell` sous SQL Server, `COPY ... PROGRAM` sous PostgreSQL, `LOAD DATA LOCAL` et `SELECT ... INTO OUTFILE` sous MySQL. Le durcissement consiste à vérifier qu'elles sont désactivées et que personne ne détient les rôles qui les débloquent : `pg_execute_server_program`, `pg_read_server_files` et `pg_write_server_files` sous PostgreSQL, le privilège `FILE` sous MySQL.

Il faut aussi réduire la **surface des extensions**. Une extension PostgreSQL comme `dblink`, `postgres_fdw`, `adminpack` ou un langage non sûr (`plpython3u`, `plperlu`) étend ce qu'un compte compromis peut faire : connexions sortantes vers d'autres serveurs, lecture de fichiers, exécution de code arbitraire. N'installe que ce qui est nécessaire, et vérifie régulièrement `pg_extension`.

### Durcir l'hôte et le compte de service

La base n'est pas plus sûre que le système qui l'héberge. Les mesures vues au cours Cybersécurité Défensive (chapitre 2) s'appliquent toutes, avec quelques points propres aux bases.

- Le moteur tourne sous un **compte de service dédié** sans shell interactif ni droits `sudo` (`postgres`, `mysql`, `mongodb`), jamais sous `root`. PostgreSQL refuse d'ailleurs de démarrer en tant que `root`.
- Le répertoire de données (`PGDATA`, `/var/lib/mysql`) appartient au compte de service avec des droits `0700`. PostgreSQL vérifie ces droits au démarrage.
- Les fichiers de clés TLS sont en `0600`, propriété du compte de service.
- Les journaux, les sauvegardes et les fichiers temporaires sont sur des volumes séparés, de manière à ce qu'une saturation du disque de journaux n'arrête pas la base.
- Le serveur de base ne sert à **rien d'autre** : pas d'application web, pas d'outils de développement, pas de navigateur.
- L'administration passe par un **bastion** ou une connexion SSH avec authentification forte, jamais par un port de base ouvert sur le poste d'un administrateur.

### Les CIS Benchmarks comme référentiel

Le Center for Internet Security publie des **CIS Benchmarks** pour PostgreSQL, MySQL, MariaDB, SQL Server, Oracle et MongoDB. Chacun liste des centaines de contrôles organisés par thème (installation et correctifs, répertoires et droits, journalisation, utilisateurs et privilèges, connexion et authentification, réplication, chiffrement), avec pour chacun une procédure d'audit (la commande à exécuter) et une procédure de remédiation. Les contrôles sont classés en niveau 1 (mesures de base, peu d'impact) et niveau 2 (défense en profondeur, impact possible sur l'exploitation).

Les CIS Benchmarks se téléchargent gratuitement après inscription. Ils sont la base de la plupart des audits de conformité et de nombreux outils d'évaluation automatique les implémentent. Côté France, l'ANSSI ne publie pas de guide dédié à un moteur précis, mais ses recommandations sur l'administration sécurisée des SI et sur la journalisation s'appliquent directement aux bases.

<AuditCallout>
Lors d'un audit de configuration, ne te contente pas de lire `postgresql.conf` : un paramètre peut être surchargé par `postgresql.auto.conf` (écrit par `ALTER SYSTEM`), par la ligne de commande, ou au niveau d'une base ou d'un rôle (`ALTER ROLE ... SET`). La source de vérité est la vue `pg_settings`, dont les colonnes `source` et `sourcefile` indiquent d'où vient chaque valeur. Sous MySQL, l'équivalent est `performance_schema.variables_info`.
</AuditCallout>

## Pratique

### Un postgresql.conf de production commenté

Voici les paramètres de sécurité que l'on retrouve dans la plupart des configurations durcies de PostgreSQL 17 ou 18. Les chapitres suivants détaillent chaque bloc.

```text
# --- Réseau ---
listen_addresses = '10.20.0.15'          # interface interne uniquement, jamais '*'
port = 5432
max_connections = 200                    # borne l'impact d'une rafale de connexions

# --- Authentification (chapitre 2) ---
password_encryption = 'scram-sha-256'    # valeur par défaut depuis PostgreSQL 14
authentication_timeout = '30s'

# --- TLS (chapitre 4) ---
ssl = on
ssl_cert_file = '/etc/postgresql/tls/server.crt'
ssl_key_file  = '/etc/postgresql/tls/server.key'
ssl_min_protocol_version = 'TLSv1.2'     # TLSv1.3 si tous les clients le supportent

# --- Journalisation (chapitre 5) ---
log_connections = on
log_disconnections = on
log_line_prefix = '%m [%p] user=%u db=%d app=%a client=%h '
log_statement = 'ddl'

# --- Garde-fous ---
statement_timeout = '60s'                # à ajuster par rôle plutôt que globalement
idle_in_transaction_session_timeout = '5min'
```

Le paramètre `statement_timeout` mérite une remarque : il limite la durée d'une requête, ce qui borne aussi certaines techniques d'injection temporelle et les requêtes d'exfiltration massives. On le règle de préférence par rôle (`ALTER ROLE app_web SET statement_timeout = '5s'`) pour ne pas gêner les traitements de nuit.

### Un pg_hba.conf de production commenté

```text
# TYPE    BASE         UTILISATEUR     ADRESSE           MÉTHODE        OPTIONS
# Administration locale uniquement, par le compte système postgres
local     all          postgres                          peer
# Supervision locale (agent de métriques)
local     all          monitoring                        peer
# Application web : sous-réseau applicatif, TLS obligatoire
hostssl   boutique     app_web         10.20.1.0/24      scram-sha-256
# Administrateurs nominatifs depuis le bastion, avec certificat client
hostssl   all          +dba            10.20.9.10/32     cert
# Réplication depuis le serveur secondaire
hostssl   replication  replicator      10.20.0.16/32     scram-sha-256
# Tout le reste est refusé explicitement
host      all          all             0.0.0.0/0         reject
host      all          all             ::/0              reject
```

Le préfixe `+` devant `dba` désigne tous les membres du rôle `dba` : on gère ainsi les administrateurs par appartenance à un groupe plutôt que ligne par ligne. Les deux lignes `reject` finales ne sont pas strictement nécessaires (une connexion sans ligne correspondante est refusée), mais elles documentent l'intention et protègent contre l'ajout ultérieur d'une ligne trop large en fin de fichier.

Pour vérifier la lecture du fichier avant de recharger :

```sql
-- Les erreurs de syntaxe apparaissent dans la colonne error
SELECT line_number, type, database, user_name, address, auth_method, error
FROM pg_hba_file_rules;

-- Puis on recharge sans redémarrer
SELECT pg_reload_conf();
```

### L'équivalent MySQL et MariaDB

Sous MySQL, il n'y a pas de fichier `pg_hba.conf` : l'adresse autorisée fait partie de l'identité du compte. Le compte `'app_web'@'10.20.1.%'` est distinct de `'app_web'@'%'`, et le second, qui accepte n'importe quelle origine, est à proscrire.

```sql
-- my.cnf : [mysqld] bind-address = 10.20.0.15 ; require_secure_transport = ON ; local_infile = 0
-- Repérer les comptes trop ouverts, sans mot de passe ou anonymes
SELECT user, host, plugin, account_locked
FROM mysql.user
WHERE host = '%' OR user = '' OR authentication_string = '';

-- Interdire root à distance et verrouiller les comptes inutilisés
DROP USER IF EXISTS 'root'@'%';
ALTER USER 'ancien_compte'@'10.20.1.%' ACCOUNT LOCK;

-- Vérifier les privilèges dangereux
SELECT grantee, privilege_type FROM information_schema.user_privileges
WHERE privilege_type IN ('FILE', 'SUPER', 'PROCESS', 'SHUTDOWN');
```

### L'équivalent SQL Server

Sous SQL Server, la surface d'attaque se contrôle par des options de configuration et par la gestion des connexions (logins).

```sql
-- Vérifier que les fonctionnalités dangereuses sont désactivées (value_in_use = 0)
SELECT name, value_in_use FROM sys.configurations
WHERE name IN ('xp_cmdshell', 'Ole Automation Procedures', 'clr enabled',
               'Ad Hoc Distributed Queries', 'remote admin connections');

-- Désactiver et renommer le compte sa
ALTER LOGIN sa DISABLE;
ALTER LOGIN sa WITH NAME = [sa_desactive];
```

### Repérer une base exposée depuis l'extérieur

Pour un défenseur, la question « ma base est-elle exposée ? » se vérifie **depuis l'extérieur**, pas en lisant la configuration. Depuis une machine hors du réseau, avec l'autorisation écrite nécessaire si ce n'est pas ton propre périmètre (voir le cours Droit et Réglementation de la Cybersécurité, chapitre 1) :

```bash
# Scan des ports usuels des bases de données
nmap -Pn -sV -p 1433,1521,3306,5432,6379,9200,27017 203.0.113.10
# Sur l'hôte lui-même : qui écoute sur quoi ?
sudo ss -ltnp | grep -E '5432|3306|27017|1433'
```

Une ligne `0.0.0.0:5432` ou `*:5432` dans la sortie de `ss` signifie que PostgreSQL écoute sur toutes les interfaces : ce n'est pas forcément une faille si le pare-feu filtre, mais c'est une couche en moins.

<AttackDefenseTable
  rows={[
    { phase: "Reconnaissance", attack: "Recherche des ports 5432, 3306, 27017 exposés via Shodan ou un scan de masse", defense: "Aucune base joignable depuis Internet, écoute limitée à l'interface interne, surveillance de la surface exposée" },
    { phase: "Accès initial", attack: "Connexion avec postgres, root ou sa et un mot de passe trivial (T1078.001)", defense: "Comptes par défaut neutralisés, admins nominatifs, pg_hba.conf restrictif" },
    { phase: "Exécution", attack: "COPY ... PROGRAM ou xp_cmdshell pour obtenir un shell sur l'hôte", defense: "Fonctionnalités désactivées, rôles pg_execute_server_program non attribués, compte de service sans privilèges" },
    { phase: "Persistance", attack: "Création d'un rôle superutilisateur ou d'une extension malveillante", defense: "Audit des rôles et des extensions, alertes sur CREATE ROLE et CREATE EXTENSION (chapitre 5)" },
    { phase: "Impact", attack: "Suppression des données et demande de rançon", defense: "Sauvegardes immuables hors de portée du compte de base, restauration testée (chapitre 6)" },
  ]}
/>

## Erreurs fréquentes

La première erreur est de croire qu'une base « interne » est protégée par sa position : un poste compromis dans le réseau interne y accède alors sans obstacle. La deuxième est de laisser `listen_addresses = '*'` en comptant sur un pare-feu que personne ne vérifie, ou de publier un port Docker sur toutes les interfaces. La troisième est d'ajouter une ligne `host all all 0.0.0.0/0 scram-sha-256` « temporaire » qui devient permanente. La quatrième est de laisser des copies de production non masquées dans des environnements de recette moins protégés. La cinquième est de différer les mises à jour mineures par peur de casser quelque chose, alors qu'elles ne changent ni le format des données ni le comportement fonctionnel.

## Lab — Mise en pratique

**Environnement** : ta machine personnelle avec Docker (pas le terminal du lab Nyx). Tu vas auditer une instance volontairement mal configurée, puis la durcir.

<Steps steps={[
  { title: "Démarrer une instance mal configurée", description: "Lance PostgreSQL 18 avec la méthode trust, qui n'exige aucun mot de passe. Le port est publié uniquement sur la boucle locale pour ne pas t'exposer pendant le lab.", code: "docker run -d --name pg-audit -e POSTGRES_HOST_AUTH_METHOD=trust -p 127.0.0.1:5433:5432 postgres:18\nsleep 4\ndocker exec pg-audit psql -U postgres -c 'SELECT version();'" },
  { title: "Constater le problème", description: "Connecte-toi sans mot de passe via TCP, comme le ferait un attaquant. Ensuite, lis les règles chargées : la dernière ligne host all all all trust accepte tout le monde.", code: "docker exec pg-audit psql -h 127.0.0.1 -U postgres -c 'SELECT current_user;'\ndocker exec pg-audit psql -U postgres -c 'SELECT line_number, type, database, user_name, address, auth_method FROM pg_hba_file_rules;'" },
  { title: "Auditer la configuration effective", description: "Interroge pg_settings pour connaître la valeur et l'origine des paramètres de sécurité. Note listen_addresses, ssl et log_connections.", code: "docker exec pg-audit psql -U postgres -c \"SELECT name, setting, source FROM pg_settings WHERE name IN ('listen_addresses','ssl','password_encryption','log_connections','log_statement');\"" },
  { title: "Lister les rôles et extensions à risque", description: "Repère les superutilisateurs, les rôles capables de lire des fichiers serveur ou d'exécuter des programmes, et les extensions installées.", code: "docker exec pg-audit psql -U postgres -c \"SELECT rolname, rolsuper, rolcreaterole, rolbypassrls FROM pg_roles WHERE rolname NOT LIKE 'pg_%';\"\ndocker exec pg-audit psql -U postgres -c \"SELECT r.rolname AS membre, g.rolname AS role FROM pg_auth_members m JOIN pg_roles r ON r.oid = m.member JOIN pg_roles g ON g.oid = m.roleid WHERE g.rolname IN ('pg_execute_server_program','pg_read_server_files','pg_write_server_files');\"\ndocker exec pg-audit psql -U postgres -c 'SELECT extname, extversion FROM pg_extension;'" },
  { title: "Donner un mot de passe à postgres et créer un admin nominatif", description: "Le compte postgres reçoit un mot de passe fort. Tu crées un administrateur nominatif membre d'un groupe dba, qui servira dans le pg_hba.conf.", code: "docker exec pg-audit psql -U postgres -c \"ALTER ROLE postgres PASSWORD 'Chang3-Moi-Long-Et-Unique';\"\ndocker exec pg-audit psql -U postgres -c 'CREATE ROLE dba NOLOGIN;' -c \"CREATE ROLE alice LOGIN PASSWORD 'Alice-Lab-2026' IN ROLE dba;\"" },
  { title: "Réécrire pg_hba.conf", description: "Remplace le fichier par une version restrictive : postgres seulement en local via peer, le groupe dba en scram-sha-256, tout le reste rejeté. Vérifie la lecture avec pg_hba_file_rules (colonne error vide) avant de recharger.", code: "docker exec pg-audit bash -c 'printf \"local all postgres peer\\nlocal all all scram-sha-256\\nhost all +dba 127.0.0.1/32 scram-sha-256\\nhost all +dba 172.16.0.0/12 scram-sha-256\\nhost all all 0.0.0.0/0 reject\\n\" > \"$PGDATA/pg_hba.conf\"'\ndocker exec pg-audit psql -U postgres -c 'SELECT line_number, user_name, address, auth_method, error FROM pg_hba_file_rules;'\ndocker exec pg-audit psql -U postgres -c 'SELECT pg_reload_conf();'" },
  { title: "Vérifier le résultat", description: "La connexion TCP de postgres est désormais rejetée ; alice doit fournir son mot de passe. Docker connecte via le réseau bridge, d'où la ligne 172.16.0.0/12.", code: "docker exec pg-audit psql -h 127.0.0.1 -U postgres -c 'SELECT 1;'\ndocker exec -e PGPASSWORD=Alice-Lab-2026 pg-audit psql -h 127.0.0.1 -U alice -d postgres -c 'SELECT current_user;'" },
  { title: "Activer la journalisation des connexions puis nettoyer", description: "Active log_connections, recharge, provoque un échec d'authentification et lis le journal. Supprime ensuite le conteneur.", code: "docker exec pg-audit psql -U postgres -c 'ALTER SYSTEM SET log_connections = on;' -c 'SELECT pg_reload_conf();'\ndocker exec -e PGPASSWORD=faux pg-audit psql -h 127.0.0.1 -U alice -d postgres -c 'SELECT 1;'\ndocker logs --tail 5 pg-audit\ndocker rm -f pg-audit" },
]} />

## À retenir

- La base est la cible finale : ses sauvegardes, répliques et copies hors production font partie de sa surface d'attaque.
- Un inventaire à jour (instances, versions, données classifiées) précède toute mesure technique ; une version hors support est une vulnérabilité.
- La restriction réseau se fait à trois niveaux : écoute du service, filtrage réseau, contrôle d'accès du moteur (`pg_hba.conf`, comptes `utilisateur@hôte`).
- Dans `pg_hba.conf`, la première ligne qui correspond s'applique ; en production, uniquement `local` et `hostssl`, jamais `trust` ni `password`.
- Les comptes par défaut sont neutralisés, les administrateurs sont nominatifs, et les fonctionnalités d'accès au système (fichiers, programmes, extensions non sûres) sont retirées.
- Les CIS Benchmarks fournissent la liste de contrôles d'audit de référence pour chaque moteur.

## Questions de révision

1. Cite quatre chemins par lesquels un attaquant peut accéder aux données d'une base sans exploiter de faille du moteur lui-même.
2. Pourquoi les copies de recette alimentées avec des données de production sont-elles un risque, et quelle mesure du chapitre 7 y répond ?
3. Quels sont les trois niveaux de restriction réseau d'une base, et pourquoi faut-il les trois ?
4. Explique le piège de la publication de port Docker et la manière de l'éviter.
5. Dans un `pg_hba.conf`, quelle est la différence entre les types `host` et `hostssl`, et laquelle utiliser en production ?
6. Comment vérifier qu'un `pg_hba.conf` modifié est correctement lu avant de recharger la configuration ?
7. Pourquoi un paramètre lu dans `postgresql.conf` n'est-il pas forcément la valeur effective, et où trouver la valeur réelle ?
8. Quelles sont les branches de PostgreSQL et de MySQL encore supportées fin 2026, et pourquoi cela compte-t-il pour la sécurité ?
