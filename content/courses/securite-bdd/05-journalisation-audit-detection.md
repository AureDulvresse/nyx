---
title: Journalisation, audit et détection
chapter: 5
course: securite-bdd
difficulty: advanced
duration: 70
tags: [securite-bdd, journalisation, audit, pgaudit, sql-server-audit, mysql-audit, dam, siem, detection, honeytoken]
objectives:
  - Distinguer journal technique, journal d'audit et supervision de l'activité
  - Configurer la journalisation de PostgreSQL et l'extension pgAudit en mode session et en mode objet
  - Connaître les mécanismes d'audit de MySQL, MariaDB, SQL Server et MongoDB, et leurs limites selon l'édition
  - Protéger les journaux d'audit contre l'administrateur de la base lui-même
  - Construire des cas d'usage de détection exploitables par un SOC, y compris les honeytokens
  - Situer les solutions de Database Activity Monitoring (DAM)
---

## Introduction

Les chapitres précédents ont réduit la probabilité d'une compromission. Celui-ci part de l'hypothèse inverse : **un jour, quelqu'un abusera de la base**. Ce sera peut-être une injection SQL que personne n'a vue, un compte d'administrateur volé, un prestataire trop curieux ou un développeur qui exporte la table des clients « pour tester ». La question devient alors : le saura-t-on, et pourra-t-on reconstituer ce qui s'est passé ?

Le cours Fichiers et Bases de Données (chapitre 5) a présenté les paramètres de base (`log_connections`, `log_statement`) et l'existence de pgAudit. Le cours Analyse SOC a décrit le fonctionnement d'un SIEM (chapitre 3) et l'investigation d'une alerte (chapitre 5). Ce chapitre relie les deux : quels événements produire dans la base, comment les rendre fiables et infalsifiables, et quelles règles de détection écrire pour qu'un analyste puisse agir.

## Théorie

### Trois besoins différents

On confond souvent trois choses qui n'ont ni le même objectif ni le même destinataire.

<CompareTable
  titleA="Type de trace"
  titleB="Objectif et destinataire"
  rows={[
    { a: "Journal technique (log du serveur)", b: "Diagnostiquer : erreurs, lenteurs, redémarrages, connexions. Destinataire : DBA et exploitation. Format libre, verbosité variable." },
    { a: "Journal d'audit", b: "Prouver qui a fait quoi, quand, sur quel objet : accès aux données sensibles, changements de droits et de schéma. Destinataire : sécurité, conformité, enquête. Format structuré, complet, protégé contre l'altération." },
    { a: "Supervision de l'activité (DAM, métriques)", b: "Détecter en temps réel un comportement anormal : volume de lecture inhabituel, nouveau client, requête jamais vue. Destinataire : SOC. Alertes et tableaux de bord." },
  ]}
/>

Le journal d'audit répond à l'exigence de **non-répudiation** : un administrateur ne peut pas nier une action qui a été tracée de manière fiable et attribuée à son compte nominatif. C'est pourquoi les comptes partagés (chapitre 1) rendent l'audit presque inutile.

### Que faut-il auditer ?

Tout auditer est impossible : sur une base qui traite des milliers de requêtes par seconde, un audit exhaustif dégrade les performances, sature les disques et noie les analystes. La bonne approche part du **modèle de menaces** et de la **classification des données** (chapitre 1).

On audite en priorité :

1. **L'authentification** : connexions réussies et échouées, avec l'adresse source, le compte et l'application.
2. **Les changements de privilèges** (DCL) : `GRANT`, `REVOKE`, `CREATE ROLE`, `ALTER ROLE`, ajout à un groupe. Un nouveau superutilisateur doit toujours déclencher une alerte.
3. **Les changements de structure** (DDL) : `CREATE`, `ALTER`, `DROP`, en particulier hors des fenêtres de déploiement.
4. **Les accès aux données sensibles** : lecture et modification des tables classées confidentielles ou réglementées (données de santé, de paiement, identifiants).
5. **Les actions des comptes privilégiés** : tout ce que font les administrateurs, car ce sont eux qui peuvent contourner les autres contrôles.
6. **Les changements de configuration et d'audit** : désactivation de l'audit, modification de `pg_hba.conf`, `ALTER SYSTEM`. Un attaquant qui commence par couper l'audit doit être vu à ce moment-là.

### La journalisation native de PostgreSQL

PostgreSQL offre déjà beaucoup avec ses paramètres natifs : `log_connections` et `log_disconnections` (PostgreSQL 18 a rendu `log_connections` plus granulaire, avec une liste d'étapes de connexion à journaliser, les valeurs booléennes restant acceptées), `log_statement` (`none`, `ddl`, `mod` ou `all`), `log_min_duration_statement` pour les requêtes lentes, et surtout `log_line_prefix`, qui décide du contexte attaché à chaque ligne (horodatage, processus, utilisateur, base, application, adresse cliente).

Le format `jsonlog` (`log_destination = 'jsonlog'`, disponible depuis PostgreSQL 15) produit des lignes JSON directement exploitables par un SIEM, sans expression régulière fragile.

Mais `log_statement = 'all'` a deux défauts majeurs pour l'audit. Il journalise le **texte** de la requête tel que reçu, pas les objets réellement touchés : une requête qui passe par une vue, une fonction ou du SQL dynamique ne révèle pas les tables lues. Et il ne permet pas de cibler une table : c'est tout ou rien.

### pgAudit : l'audit structuré de PostgreSQL

L'extension **pgAudit** (PostgreSQL Audit Extension) résout ces deux problèmes. Elle s'appuie sur les mécanismes internes du moteur pour journaliser les objets réellement accédés, avec un format stable, et propose deux modes complémentaires.

**L'audit de session** journalise des **classes** d'instructions pour toutes les sessions, configurées par `pgaudit.log` : `READ` (SELECT, COPY depuis une table), `WRITE` (INSERT, UPDATE, DELETE, TRUNCATE, COPY vers une table), `FUNCTION`, `ROLE` (GRANT, REVOKE, CREATE, ALTER, DROP ROLE), `DDL`, `MISC`, `MISC_SET` et `ALL`. On peut fixer `pgaudit.log` globalement, par base ou par rôle : par exemple `ROLE, DDL` pour tous, et `ALL` pour les administrateurs.

**L'audit objet** journalise uniquement les accès à des **objets précis**. On désigne un rôle d'audit (`pgaudit.role = 'auditeur'`) qui ne sert à rien d'autre, et on lui accorde les privilèges que l'on veut tracer : `GRANT SELECT ON clients TO auditeur` signifie « journalise toute lecture de la table clients, par qui que ce soit ». C'est la manière la plus fine et la plus économique de surveiller les tables sensibles.

Une ligne pgAudit a la forme suivante (après le préfixe défini par `log_line_prefix`) :

```text
AUDIT: SESSION,12,1,READ,SELECT,TABLE,boutique.clients,"SELECT email FROM boutique.clients WHERE id = $1",<not logged>
AUDIT: OBJECT,13,1,READ,SELECT,TABLE,boutique.cartes,"SELECT * FROM boutique.cartes",<not logged>
```

Les champs sont : type d'audit (SESSION ou OBJECT), identifiant d'instruction, identifiant de sous-instruction, classe, commande, type d'objet, nom de l'objet, texte de l'instruction et paramètres. Par défaut, les **paramètres** ne sont pas journalisés (`pgaudit.log_parameter = off`), ce qui est souvent souhaitable : ils peuvent contenir des données personnelles ou des secrets.

<WarningCallout>
Un journal d'audit est lui-même une donnée sensible. Le texte des requêtes peut contenir des valeurs littérales (adresses e-mail, numéros de téléphone, parfois des mots de passe dans un ALTER ROLE ... PASSWORD envoyé en clair). Il faut donc limiter l'accès aux journaux, définir une durée de conservation, et préférer des requêtes paramétrées, dont les valeurs ne figurent pas dans le texte. Le RGPD s'applique aussi aux journaux.
</WarningCallout>

### L'audit sur les autres moteurs

**MySQL** : le journal général (`general_log`) trace toutes les requêtes mais n'est pas un outil d'audit (pas de filtrage fin, impact important). L'audit structuré, **MySQL Enterprise Audit**, est réservé à l'édition commerciale ; dans la branche 9.7, il prend la forme d'un composant `audit_log` qui remplace l'ancien plugin déprécié. En édition Community, on s'appuie sur des alternatives : la distribution Percona Server for MySQL fournit un composant de filtrage d'audit (`audit_log_filter`), et les services managés (RDS, Azure) proposent leurs propres plugins.

**MariaDB** fournit en standard le plugin **MariaDB Audit Plugin** (`server_audit`), qui journalise connexions, requêtes et accès aux tables, avec filtrage par type d'événement (`server_audit_events = CONNECT,QUERY_DDL,QUERY_DCL,TABLE`) et par utilisateur.

**SQL Server** dispose de **SQL Server Audit**, construit sur les Extended Events : on crée un objet `SERVER AUDIT` (la destination : fichier, journal de sécurité Windows ou journal d'application), puis des **spécifications d'audit** au niveau serveur (connexions, changements de rôles) et au niveau base (SELECT, UPDATE sur des objets précis). L'option `ON_FAILURE = SHUTDOWN` peut même arrêter l'instance si l'audit ne peut plus être écrit, pour les environnements où aucune action non tracée n'est tolérable.

**MongoDB** propose l'audit dans les éditions Enterprise et Atlas (`auditLog` avec destination fichier, syslog ou console, filtres JSON sur les types d'actions). Les versions récentes savent produire un format **OCSF** (Open Cybersecurity Schema Framework), directement compréhensible par de nombreux SIEM. MongoDB Community n'a pas d'audit natif.

### Protéger les journaux contre l'administrateur

Un audit que l'administrateur de la base peut désactiver ou effacer ne protège pas contre l'administrateur. Or c'est justement contre lui, ou contre l'attaquant qui a volé ses identifiants, que l'audit est le plus précieux. Les mesures de protection relèvent de la **séparation des tâches**.

- **Externaliser immédiatement** : les journaux partent en temps réel vers un collecteur (rsyslog, Fluent Bit, agent du SIEM) sur une infrastructure que le DBA n'administre pas. Ce qui est déjà dans le SIEM ne peut plus être effacé depuis le serveur de base.
- **Stockage immuable** : rétention en mode WORM (Write Once Read Many), verrouillage d'objet dans un stockage objet, ou chaînage cryptographique des journaux.
- **Alerter sur la désactivation** : un changement de `pgaudit.log`, de `shared_preload_libraries`, de `log_destination`, ou un arrêt d'une `SERVER AUDIT` SQL Server doit générer une alerte. L'absence de journaux pendant une période anormale aussi (« silence » d'une source).
- **Synchroniser les horloges** (NTP) : sans horodatage fiable, la corrélation entre journaux de l'application, de la base et du réseau devient impossible.

<AuditCallout>
L'ISO/IEC 27001:2022 regroupe ces exigences dans les mesures A.8.15 (journalisation), A.8.16 (activités de surveillance) et A.8.17 (synchronisation des horloges). PCI DSS 4.0.1, exigence 10, impose de journaliser tous les accès individuels aux données de titulaires de carte, toutes les actions des comptes administratifs et toute modification des mécanismes d'identification, de protéger les journaux contre la modification, et de les conserver au moins douze mois, dont trois immédiatement disponibles. Le guide de l'ANSSI sur la journalisation (Recommandations de sécurité pour la mise en œuvre d'un système de journalisation) fournit des recommandations directement applicables.
</AuditCallout>

### La supervision de l'activité et les solutions DAM

Le **Database Activity Monitoring** (DAM) désigne les solutions qui observent en continu l'activité d'une base, indépendamment de son administrateur, pour détecter et parfois bloquer les comportements anormaux. Trois architectures existent :

- **Agent local** sur le serveur de base, qui intercepte les requêtes au niveau du système ou de la mémoire, y compris les connexions locales que le réseau ne voit pas ;
- **Capture réseau** (sonde passive ou proxy en coupure), sans impact sur le serveur mais aveugle aux connexions locales et au trafic TLS sans déchiffrement ;
- **Audit natif** collecté et analysé par une plateforme externe : c'est le modèle des services cloud, comme les Database Activity Streams d'Amazon (disponibles pour Aurora et pour RDS for Oracle et SQL Server), qui poussent l'activité vers un flux que le DBA ne peut pas modifier.

Les solutions commerciales connues incluent IBM Guardium, Imperva (Thales) Data Security Fabric ou Oracle Audit Vault and Database Firewall. Leur valeur ajoutée, au-delà de la collecte, tient à la **base de référence comportementale** (quelles requêtes chaque application émet habituellement) et à la **séparation des tâches** intégrée. Pour une petite structure, pgAudit et un SIEM bien configuré couvrent l'essentiel des besoins.

### Construire des cas d'usage de détection

Un SOC ne veut pas des journaux, il veut des **alertes actionnables**. Voici les cas d'usage les plus rentables pour une base, rattachés aux techniques MITRE ATT&CK.

```mermaid
flowchart LR
    DB[("Base")] -->|"pgAudit, jsonlog"| COL["Collecteur<br/>(Fluent Bit, rsyslog)"]
    COL --> SIEM["SIEM<br/>règles + référence comportementale"]
    SIEM -->|"alerte enrichie"| SOC["Analyste SOC"]
    SOC -->|"playbook : verrouiller le compte,<br/>terminer la session"| DB
```

<AttackDefenseTable
  rows={[
    { phase: "Force brute (T1110)", attack: "Rafale d'échecs d'authentification sur un ou plusieurs comptes", defense: "Alerte au-delà de N échecs en M minutes par compte et par source ; corrélation avec un succès ultérieur" },
    { phase: "Comptes valides (T1078)", attack: "Connexion d'un compte d'administration depuis une adresse ou à une heure inhabituelle", defense: "Liste des sources autorisées par compte, alerte sur toute nouvelle source" },
    { phase: "Découverte", attack: "Compte applicatif qui interroge information_schema ou pg_catalog", defense: "Alerte : une application en production n'énumère jamais le catalogue à l'exécution" },
    { phase: "Exploitation (T1190)", attack: "Rafale d'erreurs de syntaxe SQL provenant du compte applicatif", defense: "Alerte sur un pic d'erreurs SQLSTATE 42601 ou 42883, typique d'une injection en cours" },
    { phase: "Persistance et élévation", attack: "CREATE ROLE, ALTER ROLE SUPERUSER, GRANT hors changement planifié", defense: "Alerte systématique sur la classe ROLE de pgAudit, rapprochée des tickets de changement" },
    { phase: "Collecte (T1213)", attack: "Lecture massive d'une table sensible, COPY TO, export complet", defense: "Audit objet sur la table, seuil de lignes lues, honeytoken" },
    { phase: "Défense contournée (T1562)", attack: "Désactivation de l'audit ou modification de la journalisation", defense: "Alerte sur ALTER SYSTEM et sur le silence d'une source de journaux" },
    { phase: "Impact (T1485, T1486)", attack: "DROP ou TRUNCATE massif, chiffrement des fichiers", defense: "Alerte sur DDL destructeur en production, sauvegardes immuables (chapitre 6)" },
  ]}
/>

Les **honeytokens** (ou leurres) méritent une mention particulière, car ils ont un excellent rapport signal sur bruit. On crée une table au nom attirant (`admins_backup`, `cartes_bancaires_old`) ou une ligne factice dans une table réelle (un faux client avec une adresse e-mail unique), à laquelle **aucune application légitime n'accède jamais**. Toute lecture de cet objet est, par construction, suspecte : on la trace avec l'audit objet de pgAudit et on déclenche une alerte de haute priorité. Si l'adresse e-mail factice reçoit un jour un message, c'est que la table a fuité.

## Pratique

### Configuration de journalisation PostgreSQL orientée SIEM

```text
# postgresql.conf
logging_collector = on
log_destination = 'jsonlog'                 # une ligne JSON par événement
log_connections = on
log_disconnections = on
log_statement = 'none'                      # l'audit est confié à pgAudit
log_min_error_statement = 'error'           # garde le texte des requêtes en erreur
log_lock_waits = on

shared_preload_libraries = 'pgaudit'
pgaudit.log = 'role, ddl, misc_set'         # pour tout le monde
pgaudit.log_catalog = off                   # évite le bruit des requêtes sur pg_catalog des outils
pgaudit.log_relation = on                   # une ligne par table touchée
pgaudit.log_parameter = off
pgaudit.role = 'auditeur'                   # audit objet
```

```sql
CREATE EXTENSION pgaudit;
CREATE ROLE auditeur NOLOGIN;
-- Audit objet : toute lecture ou modification de ces tables sera journalisée
GRANT SELECT, UPDATE, DELETE ON boutique.clients, boutique.cartes TO auditeur;
-- Audit complet des administrateurs nominatifs
ALTER ROLE alice SET pgaudit.log = 'all';
```

### SQL Server Audit

```sql
USE master;
CREATE SERVER AUDIT Audit_Securite
  TO FILE (FILEPATH = 'E:\Audit\', MAXSIZE = 256 MB, MAX_ROLLOVER_FILES = 100)
  WITH (QUEUE_DELAY = 1000, ON_FAILURE = CONTINUE);
CREATE SERVER AUDIT SPECIFICATION Spec_Serveur FOR SERVER AUDIT Audit_Securite
  ADD (FAILED_LOGIN_GROUP), ADD (SERVER_ROLE_MEMBER_CHANGE_GROUP),
  ADD (AUDIT_CHANGE_GROUP), ADD (SERVER_PRINCIPAL_CHANGE_GROUP)
  WITH (STATE = ON);
ALTER SERVER AUDIT Audit_Securite WITH (STATE = ON);

USE boutique;
CREATE DATABASE AUDIT SPECIFICATION Spec_Clients FOR SERVER AUDIT Audit_Securite
  ADD (SELECT, UPDATE, DELETE ON OBJECT::dbo.Clients BY public)
  WITH (STATE = ON);

-- Lecture des événements
SELECT event_time, server_principal_name, action_id, object_name, statement
FROM sys.fn_get_audit_file('E:\Audit\*.sqlaudit', DEFAULT, DEFAULT);
```

Le groupe `AUDIT_CHANGE_GROUP` trace toute modification de l'audit lui-même : c'est la protection contre la désactivation silencieuse.

### Audit MariaDB

```sql
INSTALL SONAME 'server_audit';
SET GLOBAL server_audit_events = 'CONNECT,QUERY_DDL,QUERY_DCL';
SET GLOBAL server_audit_output_type = 'syslog';     -- part immédiatement vers le collecteur
SET GLOBAL server_audit_logging = ON;
```

### Exemples de règles de détection

Requête de recherche (pseudo-langage SIEM) pour les erreurs SQL caractéristiques d'une injection en cours :

```text
source=postgresql user=app_web error_severity=ERROR
  state_code IN ("42601", "42883", "42703", "22P02")
| stats count by remote_host, bin(_time, 5m)
| where count > 20
```

Règle de format Sigma pour la création d'un rôle superutilisateur à partir des lignes pgAudit :

```yaml
title: Création ou élévation d'un superutilisateur PostgreSQL
status: experimental
logsource:
  product: postgresql
  service: pgaudit
detection:
  selection:
    message|contains: 'AUDIT:'
    message|contains|all:
      - 'ROLE'
      - 'SUPERUSER'
  condition: selection
level: high
tags:
  - attack.persistence
  - attack.privilege-escalation
```

### Créer un honeytoken

```sql
SET ROLE boutique_owner;
CREATE TABLE boutique.admins_backup (id int, email text, hash text);
INSERT INTO boutique.admins_backup
  VALUES (1, 'compta-archive-7f3k@example.com', '$argon2id$v=19$m=65536,t=3,p=4$leurre');
RESET ROLE;
GRANT SELECT ON boutique.admins_backup TO auditeur;   -- toute lecture est auditée
-- Règle SIEM : toute ligne AUDIT: OBJECT contenant boutique.admins_backup => alerte critique
```

## Erreurs fréquentes

Activer `log_statement = 'all'` en production en pensant faire de l'audit, puis le désactiver une semaine plus tard pour cause de disque plein. Laisser les journaux sur le serveur de base, où l'attaquant ou l'administrateur peut les effacer. Journaliser les paramètres des requêtes et créer une copie non protégée des données personnelles. Utiliser des comptes partagés, ce qui rend les traces impossibles à attribuer. Envoyer tous les journaux au SIEM sans écrire une seule règle de détection. Ne jamais tester les alertes : la première fois qu'on découvre qu'une règle ne fonctionne pas ne doit pas être pendant un incident réel.

## Lab — Mise en pratique

**Environnement** : ta machine personnelle avec Docker (pas le terminal du lab Nyx). L'image officielle `postgres:18` repose sur Debian et sur le dépôt apt.postgresql.org, ce qui permet d'installer pgAudit directement.

<Steps steps={[
  { title: "Démarrer PostgreSQL et installer pgAudit", description: "Installe le paquet pgAudit correspondant à PostgreSQL 18, ajoute-le aux bibliothèques préchargées, puis redémarre le conteneur (ce paramètre exige un redémarrage).", code: "docker run -d --name pg-audit5 -e POSTGRES_PASSWORD=AdminLab2026 postgres:18\nsleep 4\ndocker exec pg-audit5 bash -c 'apt-get update -qq && apt-get install -y -qq postgresql-18-pgaudit'\ndocker exec pg-audit5 psql -U postgres -c \"ALTER SYSTEM SET shared_preload_libraries = 'pgaudit';\"\ndocker restart pg-audit5 && sleep 4\ndocker exec pg-audit5 psql -U postgres -c 'CREATE EXTENSION pgaudit;' -c 'SHOW shared_preload_libraries;'" },
  { title: "Créer les données, le rôle applicatif et le honeytoken", description: "Une table de clients, une table leurre et un rôle applicatif qui n'a accès qu'aux clients.", code: "docker exec -i pg-audit5 psql -U postgres <<'SQL'\nCREATE TABLE clients (id int PRIMARY KEY, email text);\nINSERT INTO clients VALUES (1, 'awa@example.com'), (2, 'koffi@example.com');\nCREATE TABLE admins_backup (id int, email text, hash text);\nINSERT INTO admins_backup VALUES (1, 'leurre-7f3k@example.com', 'x');\nCREATE ROLE app_web LOGIN PASSWORD 'AppLab2026';\nGRANT SELECT ON clients TO app_web;\nGRANT SELECT ON admins_backup TO app_web;\nSQL" },
  { title: "Configurer l'audit de session et l'audit objet", description: "Audit de session des classes ROLE et DDL pour tous ; audit objet de la table leurre via le rôle auditeur.", code: "docker exec -i pg-audit5 psql -U postgres <<'SQL'\nALTER SYSTEM SET pgaudit.log = 'role, ddl';\nALTER SYSTEM SET pgaudit.log_relation = on;\nALTER SYSTEM SET pgaudit.role = 'auditeur';\nSELECT pg_reload_conf();\nCREATE ROLE auditeur NOLOGIN;\nGRANT SELECT ON admins_backup TO auditeur;\nSQL" },
  { title: "Générer des événements", description: "Lecture normale des clients (non auditée), lecture du leurre (auditée), création d'un rôle superutilisateur (auditée), erreurs SQL en rafale (journal d'erreurs).", code: "docker exec pg-audit5 psql -U app_web -d postgres -c 'SELECT * FROM clients;'\ndocker exec pg-audit5 psql -U app_web -d postgres -c 'SELECT * FROM admins_backup;'\ndocker exec pg-audit5 psql -U postgres -c \"CREATE ROLE intrus LOGIN SUPERUSER PASSWORD 'x';\"\nfor i in 1 2 3; do docker exec pg-audit5 psql -U app_web -d postgres -c \"SELECT * FROM clients WHERE id = 1' OR\" 2>/dev/null; done" },
  { title: "Lire et interpréter les traces", description: "Filtre les lignes AUDIT : tu dois voir l'accès au leurre (OBJECT,READ) et la création du rôle (SESSION,ROLE). Les erreurs de syntaxe apparaissent avec leur code. Quelle ligne déclencherait une alerte critique ?", code: "docker logs pg-audit5 2>&1 | grep 'AUDIT:'\ndocker logs pg-audit5 2>&1 | grep -i 'syntax error' | tail -3" },
  { title: "Simuler la neutralisation de l'audit", description: "Un attaquant superutilisateur désactive l'audit. Repère les traces qui subsistent : la commande ALTER SYSTEM elle-même (classée DDL par pgAudit) et, surtout, la ligne du serveur indiquant que le paramètre pgaudit.log a changé lors du rechargement. C'est ce qu'une règle SIEM doit attraper.", code: "docker exec pg-audit5 psql -U postgres -c \"ALTER SYSTEM SET pgaudit.log = 'none';\" -c 'SELECT pg_reload_conf();'\ndocker logs --tail 10 pg-audit5 2>&1 | grep -E 'AUDIT|pgaudit|SIGHUP'" },
  { title: "Nettoyer", description: "Supprime le conteneur.", code: "docker rm -f pg-audit5" },
]} />

## À retenir

- Journal technique, journal d'audit et supervision de l'activité ont des objectifs et des destinataires différents.
- On audite en priorité l'authentification, les privilèges, la structure, les données sensibles, les comptes privilégiés et la configuration de l'audit lui-même.
- pgAudit propose un audit de session (par classes) et un audit objet (par table, via un rôle d'audit) ; MySQL Enterprise Audit, MariaDB server_audit, SQL Server Audit et l'audit MongoDB Enterprise sont les équivalents.
- Les journaux partent immédiatement hors du serveur, vers un stockage que le DBA ne contrôle pas ; la désactivation de l'audit déclenche une alerte.
- Les cas d'usage de détection se rattachent à MITRE ATT&CK ; les honeytokens offrent un signal quasi sans faux positif.

## Questions de révision

1. Pourquoi `log_statement = 'all'` n'est-il pas un véritable audit ?
2. Explique la différence entre l'audit de session et l'audit objet de pgAudit, et donne un cas d'usage pour chacun.
3. Pourquoi faut-il en général laisser `pgaudit.log_parameter` désactivé ?
4. Quelles mesures empêchent un administrateur de base malveillant d'effacer ses traces ?
5. Quelle option de MySQL faut-il pour un audit structuré en édition Community, et pourquoi ?
6. Quelles sont les trois architectures d'un outil DAM, et quelle est la limite de la capture réseau ?
7. Quel signal dans les journaux peut indiquer une injection SQL en cours, et pourquoi ?
8. Comment fonctionne un honeytoken en base de données et pourquoi produit-il peu de faux positifs ?
