---
title: Authentification et gestion des secrets
chapter: 2
course: securite-bdd
difficulty: intermediate
duration: 60
tags: [securite-bdd, authentification, scram-sha-256, mtls, ldap, kerberos, oauth, secrets, vault, rotation]
objectives:
  - Expliquer le fonctionnement de SCRAM-SHA-256 et migrer une base de md5 vers SCRAM
  - Mettre en place une authentification par certificat client (mTLS) sous PostgreSQL et MySQL
  - Choisir entre authentification locale, annuaire (LDAP, Kerberos, Entra ID) et jetons OAuth
  - Appliquer une politique de mots de passe et une protection contre la force brute côté base
  - Sortir les secrets de base de données du code et mettre en place leur rotation, voire des identifiants dynamiques
---

## Introduction

Le chapitre 1 a fermé les portes réseau. Reste la question suivante : quand une connexion arrive par une porte autorisée, **comment la base vérifie-t-elle l'identité** de celui qui se connecte ? C'est l'authentification, et c'est le point où se jouent la majorité des compromissions de bases qui n'exploitent aucune faille logicielle : mot de passe faible, mot de passe réutilisé, mot de passe codé en dur dans un dépôt Git, ou compte partagé entre dix personnes dont personne ne sait qui l'a utilisé.

Ce chapitre couvre trois sujets. D'abord les **mécanismes d'authentification** des moteurs modernes : SCRAM-SHA-256, certificats clients, annuaires d'entreprise, jetons OAuth. Ensuite les **politiques** : complexité, expiration, verrouillage, protection contre la force brute. Enfin la **gestion des secrets** : où ranger le mot de passe du compte applicatif, comment le faire tourner, et comment s'en passer grâce aux identifiants dynamiques.

Le cours Fichiers et Bases de Données (chapitre 5) a posé le principe : SCRAM-SHA-256 plutôt que md5, et jamais de mot de passe dans le code. On va maintenant voir pourquoi, et comment le mettre en œuvre sur un parc réel.

## Théorie

### Pourquoi md5 est abandonné

Historiquement, PostgreSQL stockait les mots de passe sous la forme `md5(motdepasse || nomutilisateur)`, et le protocole d'authentification md5 consistait à envoyer un hachage salé de cette valeur. Ce schéma a deux faiblesses graves. D'abord, la valeur stockée est **équivalente au mot de passe** : quiconque lit `pg_authid` (une sauvegarde volée, un accès superutilisateur) peut s'authentifier sans connaître le mot de passe en clair. Ensuite, MD5 est une fonction rapide et cassée, ce qui rend la recherche exhaustive peu coûteuse.

Depuis PostgreSQL 14, la valeur par défaut de `password_encryption` est `scram-sha-256`. PostgreSQL 18 va plus loin : le support des mots de passe MD5 est officiellement **déprécié** et sera supprimé dans une future version majeure ; `CREATE ROLE` et `ALTER ROLE` émettent désormais un avertissement lorsqu'on définit un mot de passe MD5 (désactivable avec `md5_password_warnings`). Côté MySQL, le plugin `mysql_native_password`, fondé sur SHA-1, est désactivé par défaut depuis MySQL 8.4 et a été retiré de la branche 9 ; le plugin par défaut est `caching_sha2_password`.

### Comment fonctionne SCRAM-SHA-256

SCRAM (Salted Challenge Response Authentication Mechanism, RFC 5802 et RFC 7677 pour la variante SHA-256) est un mécanisme de défi-réponse. Le serveur ne stocke pas le mot de passe, mais un **sel**, un **nombre d'itérations** et deux clés dérivées : `StoredKey` et `ServerKey`.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Serveur PostgreSQL
    C->>S: client-first : nom + nonce client
    S->>C: server-first : nonce combiné + sel + itérations
    Note over C: SaltedPassword = PBKDF2(mdp, sel, itérations)<br/>ClientProof = ClientKey XOR signature
    C->>S: client-final : preuve du client
    Note over S: vérifie la preuve avec StoredKey
    S->>C: server-final : signature du serveur
    Note over C: vérifie que le serveur connaît aussi le secret
```

Trois propriétés rendent SCRAM supérieur à md5. Le mot de passe ne circule jamais, même haché de façon rejouable : chaque échange utilise des nonces frais. La valeur stockée ne permet pas de s'authentifier directement : il faudrait retrouver le mot de passe en attaquant PBKDF2 avec ses milliers d'itérations. Enfin l'authentification est **mutuelle** : le client vérifie que le serveur connaît le secret, ce qui complique l'usurpation d'un serveur.

Une variante, `SCRAM-SHA-256-PLUS`, ajoute le **channel binding** : la preuve est liée au canal TLS, ce qui empêche un intermédiaire de relayer l'authentification même s'il a réussi à placer son propre certificat. Côté client libpq, le paramètre `channel_binding=require` l'impose.

<WarningCallout>
Changer `password_encryption` ne convertit pas les mots de passe existants : un rôle dont le mot de passe a été défini en md5 reste en md5 jusqu'à ce qu'on le redéfinisse. Une migration se fait donc en trois temps : passer `password_encryption` à `scram-sha-256`, faire redéfinir chaque mot de passe (`\password` dans psql), puis seulement remplacer `md5` par `scram-sha-256` dans `pg_hba.conf`. Inverser l'ordre bloque les comptes non migrés.
</WarningCallout>

### Au-delà du mot de passe : certificats clients (mTLS)

Avec TLS mutuel, le client présente lui aussi un certificat signé par une autorité que le serveur reconnaît. L'identité n'est plus un secret mémorisé, mais une **clé privée** qui peut être stockée dans un fichier protégé, un module matériel ou un coffre. C'est une méthode particulièrement adaptée aux comptes de service et aux administrateurs.

Sous PostgreSQL, deux façons de l'utiliser :

- la méthode `cert` dans `pg_hba.conf` : le certificat **est** l'authentification ; le nom commun (CN) du certificat doit correspondre au nom du rôle, ou à une correspondance définie dans `pg_ident.conf` ;
- l'option `clientcert=verify-full` ajoutée à une autre méthode, par exemple `scram-sha-256 clientcert=verify-full` : il faut à la fois un certificat valide dont le CN correspond **et** le mot de passe. C'est une authentification à deux facteurs.

Sous MySQL, on exige un certificat au niveau du compte avec `REQUIRE X509` (n'importe quel certificat signé par l'autorité), ou plus strictement `REQUIRE SUBJECT '...' AND ISSUER '...'`. SQL Server et MongoDB supportent eux aussi l'authentification par certificat X.509 (mécanisme `MONGODB-X509` pour MongoDB).

La contrepartie est l'exploitation d'une **infrastructure à clés publiques** : émission, renouvellement avant expiration, révocation (liste `ssl_crl_file` sous PostgreSQL). Le cours Cryptographie Avancée (chapitre 5) détaille le fonctionnement d'une PKI ; ici, retiens qu'une autorité interne dédiée aux bases, avec des certificats de courte durée émis automatiquement, est préférable à des certificats valables dix ans copiés à la main.

### L'intégration à un annuaire

Dans une organisation, les administrateurs et analystes ont déjà une identité dans un annuaire (Active Directory, Microsoft Entra ID, FreeIPA, OpenLDAP). Les réutiliser pour la base apporte trois bénéfices : un départ de l'entreprise désactive aussi l'accès à la base, la politique de mots de passe et l'authentification multifacteur sont centralisées, et les journaux contiennent des noms de personnes réelles.

<CompareTable
  titleA="Méthode"
  titleB="Points d'attention"
  rows={[
    { a: "Kerberos / GSSAPI (méthode gss sous PostgreSQL, authentification Windows sous SQL Server)", b: "Le mot de passe ne transite pas ; nécessite un keytab pour le service et une horloge synchronisée. Méthode recommandée en environnement Active Directory." },
    { a: "LDAP en mode simple bind ou search+bind (méthode ldap)", b: "Le serveur de base reçoit le mot de passe en clair puis le transmet à l'annuaire : imposer hostssl côté client ET ldaps ou StartTLS vers l'annuaire. Le rôle doit exister dans la base." },
    { a: "Microsoft Entra ID (SQL Server, Azure SQL, Azure Database for PostgreSQL)", b: "Authentification multifacteur et identités managées pour les applications, sans mot de passe stocké. SQL Server 2025 prend en charge les identités managées via Azure Arc." },
    { a: "OAuth 2.0 (méthode oauth, PostgreSQL 18)", b: "Le client présente un jeton émis par un fournisseur d'identité ; le serveur le fait vérifier par une bibliothèque de validation chargée via oauth_validator_libraries. Fonctionnalité récente : vérifie la maturité des validateurs disponibles." },
    { a: "Authentification IAM cloud (RDS, Cloud SQL)", b: "Jeton de courte durée signé par le fournisseur cloud à la place d'un mot de passe (chapitre 7)." },
  ]}
/>

Note que PostgreSQL 19 a **supprimé** la méthode RADIUS : si un ancien serveur l'utilise, la montée de version impose de choisir une autre méthode.

Point important : l'annuaire **authentifie**, mais l'**autorisation** (les GRANT) reste gérée dans la base. Le rôle doit exister dans PostgreSQL avec les bons droits ; seule la vérification du mot de passe est déléguée. Des outils de synchronisation comme `pg-ldap-sync` ou `ldap2pg` créent et retirent les rôles selon les groupes de l'annuaire.

### Politiques de mots de passe et force brute

Quand on garde des mots de passe locaux, il faut une politique. Les recommandations actuelles (NIST SP 800-63B, ANSSI) privilégient la **longueur** (au moins 12 à 15 caractères pour un humain, bien plus pour un compte de service généré aléatoirement), la vérification contre des listes de mots de passe compromis, et l'abandon des expirations périodiques arbitraires pour les humains, au profit d'un changement en cas de suspicion de compromission.

Chaque moteur offre des outils différents :

- **PostgreSQL** : l'extension `passwordcheck` refuse les mots de passe trop faibles (PostgreSQL 18 y ajoute le paramètre `min_password_length`) ; elle ne fonctionne que si le mot de passe arrive en clair au serveur, ce qui n'est pas le cas lorsque le client le hache lui-même avec `\password`. L'attribut `VALID UNTIL` fixe une date d'expiration. L'extension tierce `credcheck` ajoute verrouillage après échecs et règles plus riches. L'extension `auth_delay` ralentit les réponses après un échec.
- **MySQL** : le composant `validate_password` impose longueur et complexité ; le composant `connection_control` ajoute un délai croissant après des échecs successifs ; les options de compte `FAILED_LOGIN_ATTEMPTS` et `PASSWORD_LOCK_TIME` verrouillent temporairement un compte ; `PASSWORD HISTORY` et `PASSWORD REUSE INTERVAL` empêchent la réutilisation.
- **SQL Server** : les connexions SQL peuvent hériter de la politique de mots de passe Windows avec `CHECK_POLICY = ON` et `CHECK_EXPIRATION = ON`.
- **MariaDB** : outre `simple_password_check`, les plugins d'authentification `ed25519` et, dans les versions récentes, `parsec` évitent de stocker un hachage directement réutilisable.

<TipCallout>
Le verrouillage de compte après échecs est une arme à double tranchant : un attaquant qui connaît le nom du compte applicatif peut le verrouiller volontairement et provoquer un déni de service. Pour les comptes de service, on préfère une restriction réseau stricte et des identifiants non devinables ; le verrouillage est réservé aux comptes humains, et l'alerte SIEM sur les échecs répétés (chapitre 5) est indispensable dans tous les cas.
</TipCallout>

### La gestion des secrets

Le mot de passe du compte applicatif doit vivre quelque part. Voici les options, de la pire à la meilleure.

1. **Dans le code source** : il finit dans l'historique Git, dans les images Docker, dans les copies de développeurs. Les outils comme gitleaks ou trufflehog (cours DevSecOps Avancé, chapitre 2) existent précisément parce que c'est l'une des fuites les plus fréquentes.
2. **Dans un fichier de configuration sur le serveur** : mieux, mais souvent lisible par trop de monde et rarement changé.
3. **Dans une variable d'environnement injectée au déploiement** : acceptable, mais visible dans `/proc/<pid>/environ`, dans `docker inspect` et parfois dans les journaux de plantage.
4. **Dans un gestionnaire de secrets** (HashiCorp Vault ou son fork OpenBao, AWS Secrets Manager, Azure Key Vault, Google Secret Manager) : l'application récupère le secret au démarrage avec sa propre identité, chaque lecture est journalisée, et la **rotation** peut être automatisée.
5. **Des identifiants dynamiques** : le gestionnaire de secrets crée à la demande un rôle de base temporaire avec une durée de vie courte (par exemple une heure), puis le supprime. Il n'y a plus de mot de passe permanent à voler.

```mermaid
flowchart LR
    APP["Application"] -->|"1. s'authentifie (identité Kubernetes, IAM...)"| V["Vault / OpenBao"]
    V -->|"2. CREATE ROLE temporaire VALID UNTIL +1h"| DB[("PostgreSQL")]
    V -->|"3. renvoie identifiant + mot de passe"| APP
    APP -->|"4. se connecte avec l'identifiant temporaire"| DB
    V -->|"5. à expiration : DROP ROLE"| DB
```

Les identifiants dynamiques ont un effet secondaire précieux pour l'enquête : chaque instance d'application ayant son propre rôle, les journaux de la base indiquent **quelle instance** a émis une requête suspecte.

<AuditCallout>
Les exigences 8.3 et 8.6 de PCI DSS 4.0.1 imposent l'authentification forte des comptes et la gestion des comptes système et applicatifs : pas de mots de passe codés en dur dans des scripts ou fichiers de configuration, et changement périodique selon une analyse de risque. L'ISO/IEC 27001:2022 traite le sujet dans les mesures A.5.17 (informations d'authentification) et A.8.5 (authentification sécurisée).
</AuditCallout>

## Pratique

### Auditer l'authentification d'un serveur PostgreSQL

```sql
-- 1. Quels rôles ont encore un mot de passe md5 ? (superutilisateur requis)
SELECT rolname,
       CASE WHEN rolpassword LIKE 'md5%' THEN 'md5'
            WHEN rolpassword LIKE 'SCRAM-SHA-256$%' THEN 'scram'
            WHEN rolpassword IS NULL THEN 'aucun' END AS format,
       rolvaliduntil
FROM pg_authid
WHERE rolcanlogin;

-- 2. Quelles règles pg_hba utilisent une méthode faible ?
SELECT line_number, type, database, user_name, address, auth_method
FROM pg_hba_file_rules
WHERE auth_method IN ('trust', 'password', 'md5');

-- 3. Les connexions en cours sont-elles chiffrées, et par qui ?
SELECT a.usename, a.client_addr, s.ssl, s.version, s.client_dn
FROM pg_stat_activity a JOIN pg_stat_ssl s USING (pid)
WHERE a.backend_type = 'client backend';
```

La colonne `client_dn` de `pg_stat_ssl` affiche le nom distinctif du certificat client : c'est la preuve qu'une authentification mTLS est réellement utilisée.

### Configurer une authentification par certificat sous PostgreSQL

```text
# postgresql.conf
ssl = on
ssl_ca_file = '/etc/postgresql/tls/ca.crt'       # autorité qui signe les certificats clients
ssl_crl_file = '/etc/postgresql/tls/ca.crl'      # certificats révoqués

# pg_hba.conf
# Administrateurs : certificat seul, CN = nom du rôle
hostssl  all       +dba       10.20.9.10/32   cert
# Application : certificat ET mot de passe (deux facteurs)
hostssl  boutique  app_web    10.20.1.0/24    scram-sha-256  clientcert=verify-full
```

Côté client :

```bash
psql "host=db.interne.example dbname=boutique user=alice \
      sslmode=verify-full sslrootcert=/etc/ssl/ca-bdd.crt \
      sslcert=$HOME/.postgresql/alice.crt sslkey=$HOME/.postgresql/alice.key"
```

### Les équivalents MySQL

```sql
-- Compte applicatif : plugin moderne, certificat exigé, verrouillage après échecs
CREATE USER 'app_web'@'10.20.1.%'
  IDENTIFIED WITH caching_sha2_password BY 'mot-de-passe-genere-par-le-coffre'
  REQUIRE SUBJECT '/CN=app_web' AND ISSUER '/CN=CA Bases Internes'
  FAILED_LOGIN_ATTEMPTS 5 PASSWORD_LOCK_TIME 1;

-- Comptes qui utilisent encore un plugin obsolète
SELECT user, host, plugin FROM mysql.user WHERE plugin NOT IN ('caching_sha2_password', 'auth_socket');

-- Politique de mots de passe
INSTALL COMPONENT 'file://component_validate_password';
SET PERSIST validate_password.length = 14;
```

### Rotation sans interruption

Changer le mot de passe d'un compte utilisé par vingt instances d'application d'un coup provoque une panne. La technique standard est la rotation à **deux comptes** (ou deux mots de passe) :

1. Créer `app_web_b` avec les mêmes droits que `app_web_a` (via un rôle de groupe commun qui porte les GRANT).
2. Publier les identifiants de `app_web_b` dans le coffre ; les instances les récupèrent au fil de leurs redémarrages.
3. Quand `pg_stat_activity` ne montre plus aucune connexion de `app_web_a`, changer son mot de passe ou le désactiver (`ALTER ROLE app_web_a NOLOGIN`).
4. Au cycle suivant, on inverse.

MySQL propose une alternative native : le **double mot de passe** (`ALTER USER ... IDENTIFIED BY 'nouveau' RETAIN CURRENT PASSWORD`), qui accepte l'ancien et le nouveau pendant la transition, puis `DISCARD OLD PASSWORD`.

<AttackDefenseTable
  rows={[
    { phase: "Accès aux identifiants", attack: "Mot de passe de la base trouvé dans un dépôt Git public ou une image Docker (T1552.001)", defense: "Gestionnaire de secrets, scan de secrets en CI, rotation immédiate en cas de fuite" },
    { phase: "Force brute", attack: "Essais massifs de mots de passe sur le port de la base (T1110)", defense: "Restriction réseau, connection_control ou auth_delay, alerte sur échecs répétés" },
    { phase: "Réutilisation de hachage", attack: "Hachage md5 lu dans une sauvegarde et rejoué pour s'authentifier", defense: "SCRAM-SHA-256 partout, sauvegardes chiffrées (chapitre 6)" },
    { phase: "Usurpation du serveur", attack: "Faux serveur qui intercepte l'authentification", defense: "sslmode=verify-full, channel_binding=require, authentification mutuelle SCRAM" },
    { phase: "Persistance", attack: "Compte de départ jamais désactivé, réutilisé des mois plus tard", defense: "Authentification par annuaire, revue périodique des rôles, identifiants dynamiques" },
  ]}
/>

## Erreurs fréquentes

Passer `pg_hba.conf` en `scram-sha-256` avant d'avoir redéfini les mots de passe md5, et bloquer la moitié des applications. Configurer LDAP sans TLS entre la base et l'annuaire, et faire circuler tous les mots de passe des administrateurs en clair sur le réseau. Utiliser `sslmode=require` côté client en croyant bénéficier de l'authentification mutuelle, alors que le certificat du serveur n'est pas vérifié. Stocker le mot de passe du compte applicatif dans une variable d'environnement visible par toute l'équipe et jamais changé depuis la mise en production. Partager un compte d'administration générique, qui rend les journaux d'audit inutilisables.

## Lab — Mise en pratique

**Environnement** : ta machine personnelle avec Docker et OpenSSL (pas le terminal du lab Nyx). Tu vas migrer un compte de md5 vers SCRAM, puis mettre en place une authentification par certificat client.

<Steps steps={[
  { title: "Démarrer PostgreSQL 18 et créer un compte md5", description: "Tu simules un ancien compte dont le mot de passe a été défini en md5. Observe l'avertissement de dépréciation de PostgreSQL 18.", code: "docker run -d --name pg-auth -e POSTGRES_PASSWORD=AdminLab2026 -p 127.0.0.1:5434:5432 postgres:18\nsleep 4\ndocker exec pg-auth psql -U postgres -c \"SET password_encryption = 'md5';\" -c \"CREATE ROLE legacy LOGIN PASSWORD 'Legacy-2019';\"" },
  { title: "Repérer les formats de mots de passe", description: "Lis pg_authid : legacy est en md5, postgres en SCRAM. Note la forme de la valeur SCRAM : algorithme, itérations, sel, puis les deux clés.", code: "docker exec pg-auth psql -U postgres -c \"SELECT rolname, left(rolpassword, 40) AS debut FROM pg_authid WHERE rolcanlogin;\"" },
  { title: "Migrer le compte vers SCRAM", description: "Redéfinis le mot de passe avec la valeur par défaut password_encryption = scram-sha-256, puis vérifie à nouveau.", code: "docker exec pg-auth psql -U postgres -c \"ALTER ROLE legacy PASSWORD 'Legacy-Migre-2026';\"\ndocker exec pg-auth psql -U postgres -c \"SELECT rolname, left(rolpassword, 14) FROM pg_authid WHERE rolname = 'legacy';\"" },
  { title: "Créer une petite autorité et les certificats", description: "Sur ta machine, crée une autorité de test, un certificat serveur pour localhost et un certificat client dont le CN est alice.", code: "mkdir -p ~/lab-mtls && cd ~/lab-mtls\nopenssl req -x509 -newkey rsa:3072 -nodes -days 30 -keyout ca.key -out ca.crt -subj '/CN=CA Lab BDD'\nopenssl req -newkey rsa:3072 -nodes -keyout server.key -out server.csr -subj '/CN=localhost'\nopenssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 30 -out server.crt -extfile <(printf 'subjectAltName=DNS:localhost')\nopenssl req -newkey rsa:3072 -nodes -keyout alice.key -out alice.csr -subj '/CN=alice'\nopenssl x509 -req -in alice.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 30 -out alice.crt\nchmod 600 *.key" },
  { title: "Installer les certificats dans le conteneur", description: "Copie l'autorité et le certificat serveur, donne-les au compte postgres avec des droits stricts, active TLS et l'autorité cliente.", code: "cd ~/lab-mtls\nfor f in ca.crt server.crt server.key; do docker cp $f pg-auth:/var/lib/postgresql/$f; done\ndocker exec pg-auth bash -c 'cd /var/lib/postgresql && chown postgres:postgres ca.crt server.* && chmod 600 server.key'\ndocker exec pg-auth psql -U postgres -c \"ALTER SYSTEM SET ssl = on;\" -c \"ALTER SYSTEM SET ssl_cert_file = '/var/lib/postgresql/server.crt';\" -c \"ALTER SYSTEM SET ssl_key_file = '/var/lib/postgresql/server.key';\" -c \"ALTER SYSTEM SET ssl_ca_file = '/var/lib/postgresql/ca.crt';\"\ndocker exec pg-auth psql -U postgres -c 'CREATE ROLE alice LOGIN;'" },
  { title: "Exiger le certificat pour alice", description: "Ajoute en tête de pg_hba.conf une règle hostssl avec la méthode cert pour alice, puis recharge et vérifie qu'il n'y a pas d'erreur.", code: "docker exec pg-auth bash -c 'sed -i \"1i hostssl all alice all cert\" \"$PGDATA/pg_hba.conf\"'\ndocker exec pg-auth psql -U postgres -c 'SELECT pg_reload_conf();' -c 'SELECT line_number, type, user_name, auth_method, error FROM pg_hba_file_rules LIMIT 3;'" },
  { title: "Se connecter avec et sans certificat", description: "Depuis ta machine (client psql requis, ou un conteneur postgres:18 jetable avec --network host), la connexion sans certificat échoue, la connexion avec certificat réussit. pg_stat_ssl affiche le DN du client.", code: "cd ~/lab-mtls\npsql \"host=localhost port=5434 user=alice dbname=postgres sslmode=verify-full sslrootcert=ca.crt\" -c 'SELECT 1;'\npsql \"host=localhost port=5434 user=alice dbname=postgres sslmode=verify-full sslrootcert=ca.crt sslcert=alice.crt sslkey=alice.key\" -c 'SELECT current_user, client_dn FROM pg_stat_ssl WHERE pid = pg_backend_pid();'" },
  { title: "Nettoyer", description: "Supprime le conteneur et les fichiers de test, en particulier les clés privées.", code: "docker rm -f pg-auth\nrm -rf ~/lab-mtls" },
]} />

## À retenir

- md5 stocke une valeur équivalente au mot de passe ; il est déprécié depuis PostgreSQL 18. SCRAM-SHA-256 est un défi-réponse salé, itéré et mutuel.
- La migration md5 vers SCRAM se fait dans l'ordre : `password_encryption`, redéfinition des mots de passe, puis `pg_hba.conf`.
- L'authentification par certificat (`cert`, `clientcert=verify-full`, `REQUIRE X509`) remplace ou complète le mot de passe, au prix d'une PKI à exploiter.
- L'annuaire (Kerberos, LDAP sur TLS, Entra ID) centralise les identités humaines ; l'autorisation reste dans la base.
- Les secrets de base vivent dans un gestionnaire de secrets, avec rotation ; les identifiants dynamiques suppriment le mot de passe permanent.

## Questions de révision

1. Pourquoi un hachage md5 volé dans `pg_authid` suffit-il à s'authentifier, alors qu'une valeur SCRAM volée ne suffit pas ?
2. Décris les trois étapes d'une migration de md5 vers SCRAM-SHA-256 et l'erreur à ne pas commettre.
3. Quelle protection apporte le channel binding (`SCRAM-SHA-256-PLUS`) ?
4. Quelle est la différence entre la méthode `cert` et l'option `clientcert=verify-full` dans `pg_hba.conf` ?
5. Pourquoi la méthode `ldap` de PostgreSQL impose-t-elle TLS à la fois côté client et côté annuaire ?
6. Classe les emplacements possibles d'un mot de passe applicatif du moins sûr au plus sûr, et justifie.
7. Quel avantage d'investigation apportent les identifiants dynamiques ?
8. Comment faire tourner le mot de passe d'un compte applicatif sans interruption de service ?
