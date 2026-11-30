---
title: Chiffrement en transit, au repos et gestion des clés
chapter: 4
course: securite-bdd
difficulty: advanced
duration: 70
tags: [securite-bdd, chiffrement, tls, tde, always-encrypted, queryable-encryption, pgcrypto, kms, gestion-des-cles, rotation]
objectives:
  - Configurer et vérifier TLS côté serveur et côté client pour PostgreSQL, MySQL, SQL Server et MongoDB
  - Distinguer chiffrement de volume, TDE, chiffrement de colonnes et chiffrement applicatif, et savoir contre quoi chacun protège
  - Connaître l'offre de chaque moteur en 2026, dont l'absence de TDE natif dans PostgreSQL communautaire
  - Concevoir une hiérarchie de clés avec chiffrement d'enveloppe, KMS ou HSM, et organiser la rotation
  - "Éviter les pièges classiques : clés stockées avec les données, clés dans les journaux, sauvegardes de clés oubliées"
---

## Introduction

Le cours Fichiers et Bases de Données (chapitre 5) a distingué le chiffrement **en transit**, qui protège les données entre l'application et la base, du chiffrement **au repos**, qui protège les fichiers stockés. Il a montré la chaîne de connexion `sslmode=verify-full` et cité TDE et `pgcrypto`. Le cours Cryptographie Avancée a détaillé AES (chapitre 2), la PKI (chapitre 5) et TLS (chapitre 7).

Ce chapitre fait le lien entre les deux, du point de vue de l'administrateur : comment configurer TLS correctement sur chaque moteur et le **prouver** ; quelles options de chiffrement au repos existent réellement en 2026, moteur par moteur ; et surtout comment **gérer les clés**, car un chiffrement n'est jamais plus solide que l'endroit où l'on range la clé.

La question directrice du chapitre est simple : pour chaque mesure, **contre quel attaquant protège-t-elle, et contre lequel ne protège-t-elle pas ?** C'est la seule façon d'éviter le chiffrement « décoratif » qui coche une case d'audit sans réduire le risque.

## Théorie

### Le chiffrement en transit

Entre l'application et la base circulent les requêtes, les résultats, et parfois des secrets d'authentification. Sur un réseau interne, cela semble anodin jusqu'au jour où un attaquant contrôle un équipement intermédiaire, un conteneur voisin sur le même hôte, ou un miroir de port. TLS est donc la norme, y compris en interne : c'est une exigence explicite de PCI DSS 4.0.1 (exigence 4 pour les réseaux publics, et bonne pratique généralisée par le Zero Trust).

Un TLS **utile** a trois composantes : chiffrer, **authentifier le serveur** (sinon un intermédiaire peut présenter son propre certificat), et refuser les connexions non chiffrées (sinon un client mal configuré se connecte en clair sans que personne ne s'en aperçoive).

Côté **client PostgreSQL** (libpq et la plupart des pilotes), tout se joue dans le paramètre `sslmode` :

<CompareTable
  titleA="Valeur de sslmode"
  titleB="Protection obtenue"
  rows={[
    { a: "disable, allow, prefer (défaut de libpq)", b: "Aucune garantie : prefer tente TLS mais accepte le clair si le serveur ou un intermédiaire le refuse. Un attaquant actif peut forcer la connexion en clair." },
    { a: "require", b: "Chiffré, mais le certificat du serveur n'est pas vérifié : protège contre l'écoute passive, pas contre l'homme du milieu." },
    { a: "verify-ca", b: "Vérifie que le certificat est signé par une autorité de confiance, mais pas qu'il correspond au nom du serveur : un autre serveur de la même autorité peut se faire passer pour la base." },
    { a: "verify-full", b: "Chiffré, autorité vérifiée et nom d'hôte vérifié : la seule valeur qui protège contre l'usurpation. À utiliser partout." },
  ]}
/>

Quelques nouveautés récentes de PostgreSQL méritent d'être connues. Depuis PostgreSQL 16, `sslrootcert=system` permet d'utiliser le magasin de certificats du système (utile avec une autorité publique) et force alors `verify-full`. PostgreSQL 17 a introduit la **négociation TLS directe** (`sslnegotiation=direct` côté client) qui démarre TLS dès le premier octet, comme HTTPS, au lieu de l'ancien échange `SSLRequest` en clair ; elle s'appuie sur ALPN. PostgreSQL 18 a ajouté `ssl_tls13_ciphers` pour choisir les suites TLS 1.3 et `ssl_groups` (qui remplace `ssl_ecdh_curve`, avec X25519 par défaut), et a retiré le support d'OpenSSL antérieur à 1.1.1. PostgreSQL 19 ajoute la prise en charge du **SNI** côté serveur, qui permet de présenter des certificats différents selon le nom d'hôte demandé.

Côté **serveur**, on impose TLS avec des règles `hostssl` dans `pg_hba.conf` (chapitre 1) et on fixe `ssl_min_protocol_version` (TLSv1.2 par défaut dans les versions supportées ; TLSv1.3 si tous les clients le permettent).

Les autres moteurs ont leurs équivalents :

- **MySQL 8.4 / 9.7** : TLS est activé automatiquement au démarrage si des certificats sont disponibles (le serveur en génère d'auto-signés à l'installation) ; `require_secure_transport = ON` refuse le clair ; `tls_version` limite les protocoles ; côté client, `--ssl-mode=VERIFY_IDENTITY` est l'équivalent de `verify-full`.
- **SQL Server** : l'option « Force Encryption » côté serveur, et côté client `Encrypt=True` (désormais par défaut dans les pilotes récents) avec `TrustServerCertificate=False`. SQL Server 2022 a introduit le mode `Encrypt=Strict` fondé sur **TDS 8.0**, où TLS précède tout échange du protocole ; SQL Server 2025 étend TDS 8.0 et TLS 1.3 à des composants internes comme les groupes de disponibilité et la copie des journaux.
- **MongoDB** : `net.tls.mode: requireTLS` côté serveur, et côté client `tls=true` sans `tlsAllowInvalidCertificates` ni `tlsAllowInvalidHostnames`.

N'oublie pas les **flux internes** : réplication entre primaire et secondaires, connexions des outils de sauvegarde, liaisons `postgres_fdw` ou serveurs liés SQL Server. Ils transportent l'intégralité des données et sont souvent oubliés.

### Le chiffrement au repos : quatre niveaux

Le chiffrement au repos peut se placer à quatre niveaux. Plus on monte, plus la protection est fine, et plus la mise en œuvre est coûteuse.

```mermaid
flowchart TB
    subgraph N4["4. Applicatif : l'application chiffre avant d'envoyer"]
        subgraph N3["3. Colonne ou champ : pgcrypto, Always Encrypted, Queryable Encryption"]
            subgraph N2["2. TDE : le moteur chiffre ses fichiers de données et journaux"]
                N1["1. Volume ou disque : LUKS, BitLocker, EBS chiffré"]
            end
        end
    end
```

<CompareTable
  titleA="Niveau"
  titleB="Protège contre / ne protège pas contre"
  rows={[
    { a: "1. Volume (LUKS, BitLocker, disque cloud chiffré)", b: "Protège contre le vol du disque ou du support éteint. Ne protège pas contre un attaquant sur le système en marche, un administrateur, ni contre la copie des fichiers par un processus du serveur." },
    { a: "2. TDE (Transparent Data Encryption)", b: "Protège aussi contre la copie des fichiers de données, des journaux de transactions et souvent des sauvegardes physiques hors du serveur. Ne protège pas contre une requête SQL : le moteur déchiffre pour quiconque a les droits." },
    { a: "3. Colonne / champ", b: "Protège un champ précis même contre un DBA ou une injection qui lit la table, si la clé n'est pas dans la base. Coût : recherche, tri et indexation limités." },
    { a: "4. Applicatif (chiffrement d'enveloppe avec KMS)", b: "La base ne voit jamais le clair ni la clé : protège contre la compromission complète de la base. Coût : complexité applicative, gestion des clés côté application." },
  ]}
/>

Le point essentiel est souvent mal compris : **TDE ne protège pas contre l'injection SQL**, ni contre un compte légitime volé, ni contre un DBA malveillant. Ces attaquants passent par le moteur, qui déchiffre. TDE est utile contre le vol de fichiers et de sauvegardes ; pour les données les plus sensibles face aux attaquants « dans la base », il faut le niveau 3 ou 4.

### L'offre de chaque moteur en 2026

**PostgreSQL communautaire** n'a toujours **pas de TDE natif**. Les options sont le chiffrement de volume (le plus courant), des distributions qui ajoutent TDE (l'extension `pg_tde` de Percona, disponible en version stable depuis 2025 mais qui nécessite la distribution Percona Server for PostgreSQL ; les offres EDB ou Fujitsu), et le chiffrement de colonnes avec `pgcrypto` ou dans l'application. Pour `pgcrypto`, retiens un piège majeur : si l'on écrit `pgp_sym_encrypt(donnee, 'ma_cle')` dans une requête, la clé apparaît dans `pg_stat_statements`, dans les journaux si `log_statement` est actif, et dans `pg_stat_activity`. La clé doit être passée en **paramètre** et jamais journalisée, ou mieux, le chiffrement fait côté application.

**MySQL** propose le chiffrement des données InnoDB au repos (tablespaces, journaux redo et undo, binlogs) : `ALTER TABLE ... ENCRYPTION = 'Y'`, `default_table_encryption = ON`, `binlog_encryption = ON`. Les clés maîtres sont gérées par un **composant keyring** : `component_keyring_file` est disponible dans l'édition Community (la clé reste alors sur le même serveur, ce qui limite la protection) ; les keyrings reliés à un KMS ou un HSM (KMIP, Oracle Key Vault, AWS KMS...) relèvent de l'édition Enterprise. **MariaDB** offre son propre chiffrement au repos avec des plugins de gestion de clés (`file_key_management`, et des plugins pour AWS KMS ou HashiCorp Vault).

**SQL Server** propose TDE (disponible dans l'édition Standard depuis SQL Server 2019), avec une hiérarchie précise : clé maître de service, clé maître de la base `master`, **certificat** (ou clé asymétrique dans un module EKM relié à Azure Key Vault ou un HSM), puis clé de chiffrement de la base (DEK). Il propose aussi **Always Encrypted**, où le pilote client chiffre les colonnes et où le moteur ne voit jamais le clair ni la clé ; la variante avec enclaves sécurisées permet certaines comparaisons et recherches sur données chiffrées.

**MongoDB** chiffre les fichiers au repos avec le moteur WiredTiger chiffré (édition Enterprise et Atlas), et propose deux mécanismes côté client : **CSFLE** (Client-Side Field Level Encryption) et **Queryable Encryption**, qui permet des requêtes sur champs chiffrés : égalité et intervalles en production, et, depuis MongoDB 9.0, les recherches par préfixe, suffixe et sous-chaîne (en préversion dans 8.2). Le chapitre 7 y revient.

### La gestion des clés

Un chiffrement se réduit à la protection de sa clé. Trois principes structurent toute bonne gestion des clés, et ils sont détaillés dans la NIST SP 800-57 Part 1 Rev. 5 (Recommendation for Key Management).

**Séparer la clé des données.** Une clé posée dans un fichier sur le même serveur que la base chiffrée protège contre le vol du disque seul, mais pas contre la copie du serveur entier ni contre un attaquant root. Les clés maîtres vivent dans un **KMS** (AWS KMS, Azure Key Vault, Google Cloud KMS, HashiCorp Vault ou OpenBao avec moteur Transit) ou un **HSM** (module matériel certifié, par exemple FIPS 140-3). En Europe, le cloud de confiance (qualification SecNumCloud de l'ANSSI en France) et la localisation des clés hors de portée d'un fournisseur étranger sont des critères de plus en plus exigés pour les données sensibles.

**Le chiffrement d'enveloppe.** On ne chiffre pas les données directement avec la clé maître. On génère une **clé de données** (DEK), on chiffre les données avec elle (AES-256-GCM par exemple), puis on chiffre la DEK avec la **clé maître** (KEK) qui ne quitte jamais le KMS. On stocke la DEK chiffrée à côté des données.

```mermaid
sequenceDiagram
    participant App as Application
    participant KMS as KMS / HSM
    participant DB as Base de données
    App->>KMS: GenerateDataKey (KEK id)
    KMS->>App: DEK en clair + DEK chiffrée par la KEK
    Note over App: chiffre le champ avec la DEK (AES-256-GCM)<br/>efface la DEK en clair de la mémoire
    App->>DB: INSERT champ chiffré + DEK chiffrée
    Note over App,DB: Lecture : l'application envoie la DEK chiffrée au KMS,<br/>qui la déchiffre si l'identité est autorisée
```

Ce schéma a trois avantages. La clé maître n'est jamais exposée. Chaque appel au KMS est **journalisé**, ce qui révèle une lecture massive anormale. Et la **rotation** de la clé maître ne demande pas de rechiffrer toutes les données, seulement les DEK.

**Prévoir la rotation, la sauvegarde et la destruction.** Une clé a un cycle de vie : génération, utilisation, rotation, archivage, destruction. La rotation limite la quantité de données exposée par une clé compromise. La **sauvegarde des clés** est vitale : un certificat TDE de SQL Server perdu rend les sauvegardes de la base **irrécupérables**, définitivement. Inversement, la destruction volontaire d'une clé rend illisibles toutes les données qu'elle protégeait : c'est le principe de l'**effacement cryptographique** (crypto-shredding), utile pour effacer les données d'une personne jusque dans les sauvegardes (chapitre 7).

<WarningCallout>
Le scénario cauchemar d'un administrateur SQL Server : TDE activé, sauvegardes chiffrées envoyées hors site, serveur détruit par un rançongiciel… et le certificat TDE n'a jamais été sauvegardé. Les sauvegardes sont intactes mais inutilisables. Sauvegarde le certificat et sa clé privée (avec un mot de passe fort) dès l'activation de TDE, stocke-les séparément des sauvegardes de données, et teste une restauration sur un autre serveur (chapitre 6).
</WarningCallout>

<LegalCallout>
Le RGPD cite le chiffrement à l'article 32 parmi les mesures de sécurité appropriées. Son article 34 dispense de notifier une violation aux personnes concernées si les données étaient rendues incompréhensibles, « notamment par le chiffrement », à condition que la clé n'ait pas été compromise. Un chiffrement dont la clé est volée en même temps que les données ne bénéficie pas de cette dispense. Les lois africaines inspirées du même modèle, comme la loi congolaise n° 29-2019 du 10 octobre 2019 portant protection des données à caractère personnel, imposent elles aussi une obligation de sécurité au responsable de traitement.
</LegalCallout>

## Pratique

### Configurer TLS sur PostgreSQL

```text
# postgresql.conf
ssl = on
ssl_cert_file = '/etc/postgresql/tls/server.crt'   # chaîne complète si autorité intermédiaire
ssl_key_file  = '/etc/postgresql/tls/server.key'   # 0600, propriétaire postgres
ssl_min_protocol_version = 'TLSv1.3'
ssl_groups = 'X25519:prime256v1'                    # PostgreSQL 18
```

Vérifier que les connexions sont réellement chiffrées :

```sql
SELECT a.usename, a.application_name, a.client_addr, s.ssl, s.version, s.cipher
FROM pg_stat_activity a JOIN pg_stat_ssl s USING (pid)
WHERE a.backend_type = 'client backend'
ORDER BY s.ssl;          -- les lignes ssl = false apparaissent en premier
```

Et depuis l'extérieur, inspecter ce que le serveur présente (OpenSSL 1.1.1 et plus gère le protocole de démarrage de PostgreSQL) :

```bash
openssl s_client -starttls postgres -connect db.interne.example:5432 -brief </dev/null
```

### Configurer TLS sur MySQL

```text
# my.cnf
[mysqld]
require_secure_transport = ON
tls_version = TLSv1.3
ssl_ca   = /etc/mysql/tls/ca.pem
ssl_cert = /etc/mysql/tls/server-cert.pem
ssl_key  = /etc/mysql/tls/server-key.pem
```

```sql
-- Sessions non chiffrées encore présentes ?
SELECT t.PROCESSLIST_USER, t.PROCESSLIST_HOST, sbt.VARIABLE_VALUE AS cipher
FROM performance_schema.threads t
LEFT JOIN performance_schema.status_by_thread sbt
  ON sbt.THREAD_ID = t.THREAD_ID AND sbt.VARIABLE_NAME = 'Ssl_cipher'
WHERE t.PROCESSLIST_USER IS NOT NULL;
```

### Activer TDE sur SQL Server

```sql
USE master;
CREATE MASTER KEY ENCRYPTION BY PASSWORD = '<mot de passe long issu du coffre>';
CREATE CERTIFICATE TDE_Cert WITH SUBJECT = 'Certificat TDE boutique';
-- ÉTAPE VITALE : sauvegarder immédiatement le certificat et sa clé privée
BACKUP CERTIFICATE TDE_Cert TO FILE = 'D:\Coffre\TDE_Cert.cer'
  WITH PRIVATE KEY (FILE = 'D:\Coffre\TDE_Cert.pvk',
                    ENCRYPTION BY PASSWORD = '<autre mot de passe du coffre>');
USE boutique;
CREATE DATABASE ENCRYPTION KEY WITH ALGORITHM = AES_256
  ENCRYPTION BY SERVER CERTIFICATE TDE_Cert;
ALTER DATABASE boutique SET ENCRYPTION ON;
-- Suivi : encryption_state = 3 signifie chiffrée
SELECT DB_NAME(database_id), encryption_state, percent_complete
FROM sys.dm_database_encryption_keys;
```

### Activer le chiffrement InnoDB sur MySQL (Community)

```text
# Fichier de manifeste mysqld.my à côté du binaire, puis configuration du composant
# { "components": "file://component_keyring_file" }
# component_keyring_file.cnf : { "path": "/var/lib/mysql-keyring/component_keyring_file", "read_only": false }
```

```sql
SET PERSIST default_table_encryption = ON;
SET PERSIST binlog_encryption = ON;
ALTER TABLE boutique.clients ENCRYPTION = 'Y';
ALTER INSTANCE ROTATE INNODB MASTER KEY;            -- rotation de la clé maître
SELECT TABLE_SCHEMA, TABLE_NAME, CREATE_OPTIONS
FROM information_schema.TABLES WHERE CREATE_OPTIONS LIKE '%ENCRYPTION%';
```

Rappelle-toi que le fichier keyring sur le même serveur protège contre la copie isolée des fichiers de tables, mais pas contre la copie du serveur entier : pour un vrai cloisonnement, le keyring doit pointer vers un KMS.

### Chiffrement applicatif d'un champ (Python)

```python
# Chiffrement d'enveloppe simplifié : la DEK viendrait du KMS (GenerateDataKey) en production
import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

dek = AESGCM.generate_key(bit_length=256)           # en production : fournie par le KMS
aes = AESGCM(dek)
nonce = os.urandom(12)                               # unique par chiffrement, jamais réutilisé
iban = "FR7630006000011234567890189".encode()
chiffre = nonce + aes.encrypt(nonce, iban, b"clients.iban:42")  # données associées = contexte
# On stocke `chiffre` et la DEK chiffrée par la KEK ; jamais la DEK en clair.
```

Les **données associées** (`clients.iban:42`) lient le chiffré à son contexte : un attaquant qui copie le chiffré de l'IBAN du client 42 dans la ligne du client 43 provoquera un échec de déchiffrement au lieu d'une substitution silencieuse.

<AttackDefenseTable
  rows={[
    { phase: "Interception", attack: "Écoute ou homme du milieu entre l'application et la base (T1557)", defense: "TLS 1.2+ obligatoire (hostssl, require_secure_transport), clients en verify-full ou VERIFY_IDENTITY" },
    { phase: "Vol de fichiers", attack: "Copie des fichiers de données ou d'un instantané de disque", defense: "Chiffrement de volume ou TDE, clé maître dans un KMS distinct" },
    { phase: "Vol de sauvegarde", attack: "Lecture hors ligne d'une sauvegarde copiée (T1530)", defense: "Sauvegardes chiffrées avec clé séparée (chapitre 6)" },
    { phase: "Lecture via le moteur", attack: "Injection SQL ou DBA malveillant qui lit une colonne sensible", defense: "Chiffrement de champ côté client (Always Encrypted, Queryable Encryption, enveloppe applicative)" },
    { phase: "Vol de clé", attack: "Clé pgcrypto lue dans les journaux ou pg_stat_statements", defense: "Clés passées en paramètre, jamais journalisées, idéalement chiffrement hors de la base" },
  ]}
/>

## Erreurs fréquentes

Activer TLS côté serveur sans le rendre obligatoire, et laisser les clients en `prefer`. Utiliser `require` en croyant être protégé contre l'homme du milieu. Oublier les flux de réplication et de sauvegarde. Présenter TDE comme une protection contre l'injection SQL. Stocker le keyring ou la clé de chiffrement sur le même disque que les données. Écrire la clé `pgcrypto` en clair dans les requêtes. Activer TDE sur SQL Server sans sauvegarder le certificat. Ne jamais tester la rotation des clés, puis découvrir le jour où elle devient urgente qu'elle casse l'application.

## Lab — Mise en pratique

**Environnement** : ta machine personnelle avec Docker et OpenSSL (pas le terminal du lab Nyx). Tu vas activer TLS sur PostgreSQL, constater la différence entre `require` et `verify-full`, puis observer le piège de `pgcrypto`.

<Steps steps={[
  { title: "Générer une autorité et un certificat serveur", description: "Le certificat serveur est émis pour le nom db.lab. Tu vas l'utiliser sous un autre nom pour voir verify-full échouer.", code: "mkdir -p ~/lab-tls && cd ~/lab-tls\nopenssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 -keyout ca.key -out ca.crt -subj '/CN=CA Lab'\nopenssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout server.key -out server.csr -subj '/CN=db.lab'\nopenssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 30 -out server.crt -extfile <(printf 'subjectAltName=DNS:db.lab')\nchmod 600 *.key" },
  { title: "Démarrer PostgreSQL avec TLS", description: "Les fichiers sont montés en lecture seule, copiés avec les bons droits, puis TLS est activé avec TLS 1.3 minimum.", code: "docker network create labtls\ndocker run -d --name db.lab --network labtls --network-alias autre-nom -e POSTGRES_PASSWORD=AdminLab2026 -v ~/lab-tls:/tls:ro postgres:18\nsleep 4\ndocker exec db.lab bash -c 'cp /tls/server.* /var/lib/postgresql/ && chown postgres: /var/lib/postgresql/server.* && chmod 600 /var/lib/postgresql/server.key'\ndocker exec db.lab psql -U postgres -c \"ALTER SYSTEM SET ssl = on;\" -c \"ALTER SYSTEM SET ssl_cert_file = '/var/lib/postgresql/server.crt';\" -c \"ALTER SYSTEM SET ssl_key_file = '/var/lib/postgresql/server.key';\" -c \"ALTER SYSTEM SET ssl_min_protocol_version = 'TLSv1.3';\" -c 'SELECT pg_reload_conf();'" },
  { title: "Comparer les modes client", description: "Un client dans le même réseau Docker se connecte avec require (réussit sans rien vérifier), verify-full sur le bon nom (réussit), puis verify-full sur l'alias réseau autre-nom (échoue : le nom ne correspond pas au certificat).", code: "docker run --rm --network labtls -v ~/lab-tls:/tls:ro -e PGPASSWORD=AdminLab2026 postgres:18 psql 'host=db.lab user=postgres sslmode=require' -c 'SELECT ssl, version, cipher FROM pg_stat_ssl WHERE pid = pg_backend_pid();'\ndocker run --rm --network labtls -v ~/lab-tls:/tls:ro -e PGPASSWORD=AdminLab2026 postgres:18 psql 'host=db.lab user=postgres sslmode=verify-full sslrootcert=/tls/ca.crt' -c 'SELECT 1;'\ndocker run --rm --network labtls -v ~/lab-tls:/tls:ro -e PGPASSWORD=AdminLab2026 postgres:18 psql 'host=autre-nom user=postgres sslmode=verify-full sslrootcert=/tls/ca.crt' -c 'SELECT 1;'" },
  { title: "Inspecter le certificat présenté", description: "Depuis un conteneur client, OpenSSL négocie le démarrage TLS propre à PostgreSQL et affiche le protocole et le certificat.", code: "docker run --rm --network labtls postgres:18 bash -c 'openssl s_client -starttls postgres -connect db.lab:5432 -brief </dev/null 2>&1 | head -8'" },
  { title: "Observer le piège de pgcrypto", description: "Active la journalisation de toutes les requêtes, chiffre une valeur avec une clé écrite dans la requête, puis lis les journaux : la clé y apparaît en clair.", code: "docker exec db.lab psql -U postgres -c 'CREATE EXTENSION pgcrypto;' -c \"ALTER SYSTEM SET log_statement = 'all';\" -c 'SELECT pg_reload_conf();'\ndocker exec db.lab psql -U postgres -c \"SELECT pgp_sym_encrypt('IBAN FR76...', 'cle-super-secrete');\"\ndocker logs --tail 5 db.lab 2>&1 | grep cle-super-secrete" },
  { title: "Nettoyer", description: "Supprime le conteneur, le réseau et les clés de test.", code: "docker rm -f db.lab\ndocker network rm labtls\nrm -rf ~/lab-tls" },
]} />

## À retenir

- Un TLS utile chiffre, authentifie le serveur (`verify-full`, `VERIFY_IDENTITY`, `TrustServerCertificate=False`) et refuse le clair côté serveur.
- PostgreSQL 17 apporte la négociation TLS directe, PostgreSQL 18 le choix des suites TLS 1.3, PostgreSQL 19 le SNI ; SQL Server s'appuie sur TDS 8.0 en mode strict.
- Volume, TDE, colonne, application : chaque niveau protège contre des attaquants différents ; TDE ne protège pas contre ce qui passe par le moteur.
- PostgreSQL communautaire n'a pas de TDE natif ; MySQL et MariaDB chiffrent InnoDB avec un keyring ; SQL Server a TDE et Always Encrypted ; MongoDB a CSFLE et Queryable Encryption.
- La clé maître vit dans un KMS ou un HSM, séparée des données ; le chiffrement d'enveloppe facilite rotation et journalisation.
- Les clés se sauvegardent (certificat TDE !) et leur destruction volontaire permet l'effacement cryptographique.

## Questions de révision

1. Pourquoi `sslmode=require` ne protège-t-il pas contre une attaque de l'homme du milieu ?
2. Quelle différence y a-t-il entre `verify-ca` et `verify-full` ?
3. Contre quels attaquants TDE protège-t-il, et contre lesquels ne protège-t-il pas ?
4. Quelles options de chiffrement au repos s'offrent à un administrateur PostgreSQL communautaire ?
5. Explique le chiffrement d'enveloppe et ses avantages pour la rotation des clés.
6. Pourquoi faut-il sauvegarder le certificat TDE de SQL Server séparément, et que se passe-t-il si on l'oublie ?
7. Comment une clé utilisée avec `pgcrypto` peut-elle fuiter, et comment l'éviter ?
8. Qu'est-ce que l'effacement cryptographique et dans quel cas est-il utile ?
