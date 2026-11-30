---
title: Autorisations, moindre privilège et défense contre l'injection côté base
chapter: 3
course: securite-bdd
difficulty: advanced
duration: 70
tags: [securite-bdd, moindre-privilege, roles, grant, row-level-security, vues, security-definer, injection-sql, postgresql, mysql, sql-server]
ceh_modules: ["Module 15 - SQL Injection"]
objectives:
  - Concevoir un modèle de rôles séparant propriétaire, migrations, application, lecture et administration
  - Maîtriser les privilèges par défaut, PUBLIC et les rôles prédéfinis de PostgreSQL
  - Mettre en œuvre la Row-Level Security pour isoler des locataires ou des services
  - Utiliser les vues (security_barrier, security_invoker) et les fonctions SECURITY DEFINER sans créer de faille
  - Limiter côté base l'impact d'une injection SQL et écrire du SQL dynamique sûr
---

## Introduction

Une fois l'identité vérifiée (chapitre 2), la base doit décider **ce que cette identité a le droit de faire**. C'est l'autorisation, et c'est ici que s'applique le moindre privilège. Le cours Fichiers et Bases de Données (chapitre 5) en a posé le principe et montré un premier exemple avec un rôle applicatif limité en lecture. Ce chapitre va beaucoup plus loin : comment structurer les rôles d'un vrai projet, comment éviter les privilèges hérités sans s'en rendre compte, comment filtrer les **lignes** avec la Row-Level Security, et comment écrire des fonctions privilégiées qui ne deviennent pas des portes dérobées.

La dernière partie traite de l'**injection SQL vue depuis la base**. Les techniques d'attaque sont décrites dans le cours Sécurité Web (OWASP), chapitre 3, et dans Fichiers et Bases de Données, chapitre 6 ; le correctif applicatif (requêtes paramétrées) est rappelé dans Fichiers et Bases de Données, chapitre 5. Ici, on se place du côté de l'administrateur : en supposant qu'une injection finira par passer, que peut faire la base pour qu'elle ne mène nulle part ?

## Théorie

### Le modèle d'autorisation de PostgreSQL en bref

Sous PostgreSQL, tout est **rôle** : un utilisateur est un rôle avec l'attribut `LOGIN`, un groupe est un rôle sans `LOGIN` dont d'autres rôles sont membres. Les privilèges s'accordent sur des objets (bases, schémas, tables, colonnes, séquences, fonctions) avec `GRANT` et se retirent avec `REVOKE`. Quatre notions conditionnent tout le reste.

- **Le propriétaire** : le rôle qui crée un objet en est propriétaire et possède implicitement tous les droits dessus, y compris `DROP` et `ALTER`, sans qu'aucun `GRANT` n'apparaisse. Un rôle applicatif propriétaire de ses tables peut donc les supprimer, quel que soit le reste de la configuration.
- **PUBLIC** : un pseudo-rôle dont tout le monde est membre. Certains privilèges lui sont accordés par défaut : `CONNECT` et `TEMPORARY` sur les bases, `EXECUTE` sur les fonctions, `USAGE` sur les langages. Jusqu'à PostgreSQL 14, PUBLIC pouvait aussi créer des objets dans le schéma `public` ; ce n'est plus le cas depuis PostgreSQL 15, mais une base mise à niveau depuis une version ancienne conserve parfois l'ancien comportement.
- **Les attributs de rôle** : `SUPERUSER` (contourne toute vérification), `CREATEROLE`, `CREATEDB`, `REPLICATION`, `BYPASSRLS`. Chacun est un privilège d'administration à attribuer avec parcimonie.
- **L'héritage** : un membre d'un groupe hérite par défaut de ses privilèges (`INHERIT`). PostgreSQL 16 a affiné ce modèle avec les options `INHERIT`, `SET` et `ADMIN` par appartenance.

### Un modèle de rôles type

Pour une application réelle, on sépare au minimum cinq profils. L'objectif est qu'aucun compte utilisé au quotidien n'ait de droit dont il n'a pas besoin, et que les droits structurels (créer, modifier, supprimer des tables) ne soient utilisés qu'au moment des migrations.

```mermaid
flowchart TB
    OWN["boutique_owner (NOLOGIN)<br/>propriétaire des objets"]
    MIG["boutique_migrator (LOGIN, CI/CD)<br/>SET ROLE boutique_owner"]
    RW["boutique_rw (NOLOGIN)<br/>SELECT, INSERT, UPDATE, DELETE ciblés"]
    RO["boutique_ro (NOLOGIN)<br/>SELECT sur les vues de reporting"]
    APP["app_web (LOGIN)"]
    BI["outil_bi (LOGIN)"]
    DBA["alice, bob (LOGIN)<br/>membres de dba"]
    MIG -->|"membre"| OWN
    APP -->|"membre"| RW
    BI -->|"membre"| RO
    DBA -->|"SET ROLE ponctuel"| OWN
```

Le **propriétaire** n'a pas de `LOGIN` : personne ne se connecte directement avec lui. Le pipeline de déploiement se connecte avec `boutique_migrator`, puis exécute `SET ROLE boutique_owner` le temps des migrations. L'application utilise un rôle de connexion membre d'un groupe `boutique_rw`, qui porte des droits **ciblés** : par exemple `INSERT` sur la table des commandes mais pas `DELETE`, `UPDATE` uniquement sur certaines colonnes. Le reporting n'accède qu'à des **vues** qui excluent les colonnes sensibles. Les administrateurs nominatifs ne sont pas superutilisateurs au quotidien.

### Les privilèges par défaut

Un `GRANT SELECT ON ALL TABLES IN SCHEMA` ne concerne que les tables **existantes**. Les tables créées par la migration suivante n'auront aucun droit pour l'application, et la tentation sera grande de « tout ouvrir » pour régler l'incident. La bonne solution est `ALTER DEFAULT PRIVILEGES`, qui définit les droits accordés automatiquement aux futurs objets créés par un rôle donné dans un schéma donné.

### Les rôles prédéfinis

PostgreSQL fournit des rôles prédéfinis (préfixe `pg_`) qui évitent de donner `SUPERUSER` pour des tâches courantes. Les plus utiles pour un défenseur :

<CompareTable
  titleA="Rôle prédéfini"
  titleB="Usage et risque"
  rows={[
    { a: "pg_monitor (et pg_read_all_stats, pg_read_all_settings)", b: "Pour les agents de supervision : statistiques et configuration, sans accès aux données. À préférer à un superutilisateur pour Prometheus ou Zabbix." },
    { a: "pg_read_all_data / pg_write_all_data (PostgreSQL 14+)", b: "Lecture ou écriture de toutes les tables, sans être propriétaire. Pratique pour une sauvegarde logique, mais équivaut à un accès complet aux données : à réserver à des comptes techniques surveillés." },
    { a: "pg_maintain (PostgreSQL 17+)", b: "VACUUM, ANALYZE, REINDEX, REFRESH MATERIALIZED VIEW sur toutes les tables, sans accès aux données. Idéal pour un compte de maintenance." },
    { a: "pg_signal_backend, pg_signal_autovacuum_worker (PostgreSQL 18)", b: "Annuler ou terminer des sessions. Utile pour l'astreinte, mais permet un déni de service." },
    { a: "pg_read_server_files, pg_write_server_files, pg_execute_server_program", b: "Accès au système de fichiers et exécution de programmes sur l'hôte. Équivalent pratique de superutilisateur : ne les accorder à personne." },
    { a: "pg_create_subscription, pg_checkpoint, pg_use_reserved_connections", b: "Tâches d'administration ciblées ; à accorder au cas par cas." },
  ]}
/>

### Restreindre les colonnes : privilèges de colonne et vues

Le moindre privilège ne s'arrête pas à la table. PostgreSQL et MySQL permettent des privilèges **par colonne** : `GRANT SELECT (id, nom, ville) ON clients TO support` interdit au support de lire l'adresse e-mail ou la date de naissance. Attention : un `SELECT *` échoue alors avec une erreur de droits, ce qui oblige les requêtes à nommer leurs colonnes (ce qui est une bonne pratique de toute façon).

Les **vues** sont l'autre outil. Une vue expose un sous-ensemble calculé de colonnes et de lignes, éventuellement transformées (initiales au lieu du nom, tranche d'âge au lieu de la date de naissance). Deux options de PostgreSQL méritent d'être connues.

- **`security_barrier`** : sans elle, l'optimiseur peut évaluer une fonction fournie par l'utilisateur **avant** le filtre de la vue, et faire fuiter des lignes filtrées via un message d'erreur ou un `RAISE NOTICE`. Une vue utilisée comme frontière de sécurité doit être déclarée `WITH (security_barrier)`.
- **`security_invoker`** (PostgreSQL 15+) : par défaut, une vue vérifie les droits sur les tables sous-jacentes avec les privilèges de son **propriétaire**. Avec `security_invoker = true`, ce sont les droits de l'**utilisateur qui interroge** qui s'appliquent, y compris ses politiques RLS. C'est presque toujours ce que l'on veut quand on combine vues et RLS.

### La Row-Level Security

La Row-Level Security (RLS) filtre les **lignes** qu'un rôle peut voir ou modifier, selon une expression évaluée pour chaque ligne. C'est l'outil idéal pour une application multi-locataire (chaque client ne voit que ses données) ou pour cloisonner des services (chaque agence ne voit que ses dossiers).

Le fonctionnement sous PostgreSQL :

1. On active la RLS sur la table : `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`. Dès cet instant, en l'absence de politique, **aucune ligne** n'est visible pour les rôles soumis à la RLS (principe du refus par défaut).
2. On crée des **politiques** avec `CREATE POLICY`. La clause `USING` filtre les lignes existantes (lecture, mise à jour, suppression) ; la clause `WITH CHECK` valide les lignes écrites (insertion, mise à jour). Sans `WITH CHECK`, un locataire pourrait insérer une ligne au nom d'un autre.
3. Les politiques sont **permissives** par défaut (combinées par OU) ; une politique `AS RESTRICTIVE` s'ajoute par ET, ce qui permet d'imposer une condition supplémentaire à toutes les autres.

Trois exceptions doivent être maîtrisées, car ce sont elles qui provoquent les fuites.

- Le **propriétaire** de la table n'est pas soumis à la RLS, sauf avec `ALTER TABLE ... FORCE ROW LEVEL SECURITY`. Si l'application se connecte avec le propriétaire, la RLS ne sert à rien.
- Les rôles **superutilisateurs** et ceux qui ont l'attribut **BYPASSRLS** ignorent les politiques.
- Les contraintes d'**unicité** et de clé étrangère sont vérifiées sur toutes les lignes : un message d'erreur « clé dupliquée » peut révéler l'existence d'une ligne invisible. On en tient compte dans la conception (par exemple une unicité composée avec l'identifiant du locataire).

Comment la politique connaît-elle le locataire courant ? Deux approches. Soit chaque locataire a son propre rôle de base, et la politique compare une colonne à `current_user`. Soit l'application utilise un rôle unique et positionne une variable de session au début de chaque transaction (`SET LOCAL app.tenant_id = '42'`), que la politique lit avec `current_setting('app.tenant_id')`. La seconde approche est plus répandue mais suppose que l'application **ne puisse pas être trompée** sur la valeur : si une injection SQL permet d'exécuter `SET app.tenant_id`, la barrière tombe. On la renforce en positionnant la variable via une fonction `SECURITY DEFINER` qui la déduit d'un jeton vérifié, ou en combinant RLS et rôles distincts pour les données les plus sensibles.

L'équivalent sous SQL Server est la **Row-Level Security** avec des fonctions de prédicat et une `SECURITY POLICY` (prédicats de filtre et de blocage). MySQL et MariaDB n'ont pas de RLS native : on l'approche avec des vues filtrées par `CURRENT_USER()` et des droits uniquement sur ces vues.

### Les fonctions SECURITY DEFINER et le piège du search_path

Une fonction `SECURITY DEFINER` s'exécute avec les droits de son **propriétaire**, comme un binaire SUID sous Linux. C'est utile pour exposer une opération précise (« réinitialiser le mot de passe de ce client ») sans donner l'accès à la table entière. Mais c'est aussi un vecteur classique d'élévation de privilèges, pour deux raisons.

La première est le **search_path** : si la fonction appelle `lower(x)` ou fait référence à une table sans préciser son schéma, un attaquant qui peut créer des objets dans un schéma situé plus tôt dans le chemin de recherche (par exemple un schéma temporaire ou `public` sur une ancienne base) peut faire exécuter **sa** fonction `lower` avec les droits du propriétaire. La parade est de fixer le chemin dans la définition : `SET search_path = pg_catalog, boutique, pg_temp` (avec `pg_temp` en dernier), et de qualifier les noms.

La seconde est **EXECUTE accordé à PUBLIC par défaut** : toute nouvelle fonction est exécutable par tout le monde. Pour une fonction privilégiée, on révoque immédiatement : `REVOKE EXECUTE ON FUNCTION ... FROM PUBLIC`, puis on accorde au seul rôle prévu.

<WarningCallout>
L'analogie avec SUID est exacte : une fonction SECURITY DEFINER appartenant à un superutilisateur, avec un search_path non fixé et exécutable par PUBLIC, est l'équivalent d'un binaire SUID root qui appelle une commande sans chemin absolu. La CVE-2018-1058 de PostgreSQL a précisément rappelé ce risque et motivé le durcissement du schéma public.
</WarningCallout>

### MySQL, MariaDB et SQL Server en deux paragraphes

**MySQL 8.4 et MariaDB** gèrent des comptes `'utilisateur'@'hôte'` et, depuis MySQL 8.0 et MariaDB 10.0.5, des **rôles** (`CREATE ROLE`, `GRANT rôle TO compte`). Attention à un piège de MySQL : un rôle accordé n'est pas actif par défaut à la connexion ; il faut `SET DEFAULT ROLE` pour le compte, ou `activate_all_roles_on_login = ON`. Les privilèges globaux à surveiller sont `FILE`, `SUPER` (déprécié au profit de privilèges dynamiques comme `SYSTEM_VARIABLES_ADMIN`), `PROCESS`, `GRANT OPTION` et `CREATE USER`. L'option `partial_revokes` permet de retirer un droit sur une base précise à un compte qui a un droit global. Les procédures stockées ont un équivalent de SECURITY DEFINER : la clause `SQL SECURITY DEFINER`, avec le même danger.

**SQL Server** distingue les **connexions** (niveau instance) et les **utilisateurs** (niveau base), avec des rôles serveur fixes (`sysadmin`, `securityadmin`...) et des rôles de base fixes (`db_owner`, `db_datareader`, `db_datawriter`...). Les bonnes pratiques : aucun compte applicatif dans `sysadmin` ni `db_owner`, droits accordés sur des **schémas** plutôt que table par table, utilisateurs de base contenus (contained users) pour les applications, et `EXECUTE AS` utilisé avec la même prudence que SECURITY DEFINER. SQL Server propose aussi le **Dynamic Data Masking**, qui n'est pas une frontière de sécurité (chapitre 7).

### Limiter l'impact d'une injection : ce que la base peut faire

Le seul correctif de la **cause** d'une injection SQL reste la requête paramétrée côté application. Mais un défenseur raisonne en défense en profondeur : si une injection passe, la base doit transformer un désastre potentiel en incident contenu.

<AttackDefenseTable
  rows={[
    { phase: "Découverte", attack: "Lecture d'information_schema et de pg_catalog pour cartographier les tables", defense: "Le compte applicatif ne voit que les objets sur lesquels il a des droits ; alerte sur requêtes de catalogue inhabituelles (chapitre 5)" },
    { phase: "Extraction", attack: "UNION SELECT sur la table des administrateurs ou des cartes", defense: "Aucun droit sur ces tables pour le rôle applicatif ; données sensibles chiffrées au niveau applicatif (chapitre 4)" },
    { phase: "Extraction massive", attack: "Requêtes longues ou injections temporelles pour vider la base", defense: "statement_timeout par rôle, limite de connexions par rôle, détection de volume anormal" },
    { phase: "Altération", attack: "Requêtes empilées DROP TABLE ou UPDATE massif", defense: "Rôle non propriétaire, pas de DELETE ni d'UPDATE non nécessaires, pilotes qui n'autorisent pas les requêtes multiples" },
    { phase: "Évasion vers l'hôte", attack: "COPY ... PROGRAM, xp_cmdshell, INTO OUTFILE", defense: "Rôles pg_execute_server_program et privilège FILE jamais accordés, fonctionnalités désactivées (chapitre 1)" },
    { phase: "Élévation dans la base", attack: "Abus d'une fonction SECURITY DEFINER mal écrite", defense: "search_path fixé, EXECUTE révoqué de PUBLIC, revue des fonctions privilégiées" },
  ]}
/>

Il reste un point où la base elle-même peut **créer** une injection : le **SQL dynamique** dans les procédures stockées. Une fonction PL/pgSQL qui construit une requête par concaténation (`EXECUTE 'SELECT ... WHERE nom = ''' || p_nom || ''''`) est aussi vulnérable qu'un code PHP mal écrit. On utilise à la place `EXECUTE ... USING` pour les valeurs, et `format()` avec `%I` pour les identifiants (nom de table ou de colonne, échappé comme identifiant) et `%L` pour les littéraux. Sous SQL Server, on utilise `sp_executesql` avec des paramètres plutôt que `EXEC` sur une chaîne concaténée, et `QUOTENAME()` pour les identifiants.

## Pratique

### Mettre en place le modèle de rôles sous PostgreSQL

```sql
-- Rôles de groupe, sans connexion
CREATE ROLE boutique_owner NOLOGIN;
CREATE ROLE boutique_rw    NOLOGIN;
CREATE ROLE boutique_ro    NOLOGIN;

-- Rôles de connexion
CREATE ROLE boutique_migrator LOGIN IN ROLE boutique_owner;  -- utilisé par la CI/CD
CREATE ROLE app_web           LOGIN IN ROLE boutique_rw;
CREATE ROLE outil_bi          LOGIN IN ROLE boutique_ro;
ALTER ROLE app_web  SET statement_timeout = '5s';
ALTER ROLE app_web  CONNECTION LIMIT 50;

-- Fermer les accès implicites
REVOKE ALL ON DATABASE boutique FROM PUBLIC;
GRANT CONNECT ON DATABASE boutique TO boutique_rw, boutique_ro, boutique_owner;
CREATE SCHEMA boutique AUTHORIZATION boutique_owner;
REVOKE ALL ON SCHEMA public FROM PUBLIC;

-- Droits sur le schéma et privilèges par défaut des futurs objets
GRANT USAGE ON SCHEMA boutique TO boutique_rw, boutique_ro;
ALTER DEFAULT PRIVILEGES FOR ROLE boutique_owner IN SCHEMA boutique
  GRANT SELECT, INSERT, UPDATE ON TABLES TO boutique_rw;
ALTER DEFAULT PRIVILEGES FOR ROLE boutique_owner IN SCHEMA boutique
  GRANT USAGE ON SEQUENCES TO boutique_rw;
ALTER DEFAULT PRIVILEGES FOR ROLE boutique_owner IN SCHEMA boutique
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
```

Note l'absence de `DELETE` dans les privilèges par défaut : on l'accorde table par table quand c'est justifié, et beaucoup d'applications préfèrent une suppression logique (colonne `supprime_le`).

### Isoler des locataires avec la RLS

```sql
SET ROLE boutique_owner;
CREATE TABLE boutique.factures (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id  int    NOT NULL,
  montant    numeric(12,2) NOT NULL,
  UNIQUE (tenant_id, id)
);
ALTER TABLE boutique.factures ENABLE ROW LEVEL SECURITY;
ALTER TABLE boutique.factures FORCE ROW LEVEL SECURITY;   -- même le propriétaire est filtré

-- Lecture et écriture limitées au locataire courant
CREATE POLICY isolement_locataire ON boutique.factures
  USING      (tenant_id = current_setting('app.tenant_id', true)::int)
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::int);
RESET ROLE;

-- Côté application, au début de chaque transaction :
-- BEGIN; SET LOCAL app.tenant_id = '42'; ... ; COMMIT;
```

Le second argument `true` de `current_setting` renvoie `NULL` si la variable n'est pas définie : la comparaison donne alors « inconnu » et aucune ligne n'est visible. C'est le comportement sûr par défaut, préférable à une erreur que l'application pourrait mal gérer.

### Une fonction privilégiée bien écrite

```sql
CREATE FUNCTION boutique.desactiver_client(p_id bigint)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, boutique, pg_temp   -- chemin figé, pg_temp en dernier
AS $$
BEGIN
  UPDATE boutique.clients SET actif = false WHERE id = p_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION boutique.desactiver_client(bigint) FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION boutique.desactiver_client(bigint) TO support;
```

### SQL dynamique sûr

```sql
-- VULNÉRABLE : le nom de colonne et la valeur sont concaténés
-- EXECUTE 'SELECT id FROM boutique.clients ORDER BY ' || p_tri || ' WHERE ville = ''' || p_ville || '''';

-- SÛR : identifiant contrôlé par liste blanche et format(%I), valeur passée avec USING
IF p_tri NOT IN ('nom', 'ville', 'cree_le') THEN
  RAISE EXCEPTION 'tri non autorisé';
END IF;
RETURN QUERY EXECUTE format('SELECT id, nom FROM boutique.clients WHERE ville = $1 ORDER BY %I', p_tri)
  USING p_ville;
```

### Auditer les droits existants

```sql
-- Qui a des attributs dangereux ?
SELECT rolname, rolsuper, rolcreaterole, rolcreatedb, rolbypassrls, rolreplication
FROM pg_roles WHERE rolname NOT LIKE 'pg\_%' ORDER BY rolsuper DESC;

-- Fonctions SECURITY DEFINER sans search_path fixé
SELECT p.oid::regprocedure, pg_get_userbyid(p.proowner) AS proprietaire
FROM pg_proc p
WHERE p.prosecdef
  AND NOT EXISTS (SELECT 1 FROM unnest(p.proconfig) c WHERE c LIKE 'search_path=%');

-- Tables avec RLS activée mais non forcée
SELECT relname, relrowsecurity, relforcerowsecurity
FROM pg_class WHERE relkind = 'r' AND relrowsecurity AND NOT relforcerowsecurity;
```

## Erreurs fréquentes

Connecter l'application avec le rôle propriétaire des tables, ce qui lui donne `DROP` et la fait échapper à la RLS. Oublier `ALTER DEFAULT PRIVILEGES` et « réparer » la première migration en accordant `ALL` sur tout le schéma. Activer la RLS sans `WITH CHECK`, ce qui permet d'écrire chez le voisin. Créer une vue de reporting sans `security_barrier` ni `security_invoker` et croire qu'elle protège les données. Donner `pg_read_all_data` à un outil de BI par commodité. Écrire des fonctions SECURITY DEFINER sans figer le `search_path`. Sous MySQL, accorder un rôle sans l'activer par défaut, puis contourner le problème en donnant les droits directement au compte.

## Lab — Mise en pratique

**Environnement** : ta machine personnelle avec Docker (pas le terminal du lab Nyx). Tu vas construire un cloisonnement multi-locataire et vérifier qu'il résiste.

<Steps steps={[
  { title: "Démarrer PostgreSQL et créer la structure", description: "Crée un propriétaire sans connexion, un rôle applicatif et une table de factures pour deux locataires.", code: "docker run -d --name pg-rls -e POSTGRES_PASSWORD=AdminLab2026 postgres:18\nsleep 4\ndocker exec -i pg-rls psql -U postgres <<'SQL'\nCREATE ROLE boutique_owner NOLOGIN;\nCREATE ROLE app_web LOGIN PASSWORD 'AppLab2026';\nCREATE SCHEMA boutique AUTHORIZATION boutique_owner;\nSET ROLE boutique_owner;\nCREATE TABLE boutique.factures (id int PRIMARY KEY, tenant_id int NOT NULL, montant numeric);\nINSERT INTO boutique.factures VALUES (1, 1, 100), (2, 1, 250), (3, 2, 9999);\nGRANT USAGE ON SCHEMA boutique TO app_web;\nGRANT SELECT, INSERT ON boutique.factures TO app_web;\nSQL" },
  { title: "Constater l'absence de cloisonnement", description: "Sans RLS, le rôle applicatif voit les factures des deux locataires, même en positionnant la variable de locataire.", code: "docker exec pg-rls psql -U app_web -d postgres -c \"SET app.tenant_id = '1';\" -c 'SELECT * FROM boutique.factures;'" },
  { title: "Activer et forcer la RLS", description: "Active la RLS, force-la pour le propriétaire et crée une politique avec USING et WITH CHECK.", code: "docker exec -i pg-rls psql -U postgres <<'SQL'\nALTER TABLE boutique.factures ENABLE ROW LEVEL SECURITY;\nALTER TABLE boutique.factures FORCE ROW LEVEL SECURITY;\nCREATE POLICY isolement ON boutique.factures\n  USING (tenant_id = current_setting('app.tenant_id', true)::int)\n  WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::int);\nSQL" },
  { title: "Vérifier le filtrage", description: "Sans variable, aucune ligne. Avec le locataire 1, deux lignes. Une insertion au nom du locataire 2 est refusée par WITH CHECK.", code: "docker exec pg-rls psql -U app_web -d postgres -c 'SELECT count(*) FROM boutique.factures;'\ndocker exec pg-rls psql -U app_web -d postgres -c \"SET app.tenant_id = '1';\" -c 'SELECT * FROM boutique.factures;'\ndocker exec pg-rls psql -U app_web -d postgres -c \"SET app.tenant_id = '1';\" -c 'INSERT INTO boutique.factures VALUES (4, 2, 1);'" },
  { title: "Observer la fuite par contrainte d'unicité", description: "Le locataire 1 tente d'insérer une facture avec l'identifiant 3, qui appartient au locataire 2 : l'erreur de clé dupliquée révèle son existence. Réfléchis à la correction (identifiants générés, unicité composée).", code: "docker exec pg-rls psql -U app_web -d postgres -c \"SET app.tenant_id = '1';\" -c 'INSERT INTO boutique.factures VALUES (3, 1, 5);'" },
  { title: "Montrer la limite de la variable de session", description: "Si une injection permet d'exécuter SET, l'attaquant change de locataire. C'est pourquoi la valeur doit être positionnée par une couche de confiance, et la RLS complétée par d'autres mesures.", code: "docker exec pg-rls psql -U app_web -d postgres -c \"SET app.tenant_id = '2';\" -c 'SELECT * FROM boutique.factures;'" },
  { title: "Auditer et nettoyer", description: "Liste les politiques et l'état RLS des tables, puis supprime le conteneur.", code: "docker exec pg-rls psql -U postgres -c 'SELECT schemaname, tablename, policyname, cmd, qual, with_check FROM pg_policies;'\ndocker exec pg-rls psql -U postgres -c \"SELECT relname, relrowsecurity, relforcerowsecurity FROM pg_class WHERE relname = 'factures';\"\ndocker rm -f pg-rls" },
]} />

## À retenir

- Le propriétaire d'un objet a tous les droits dessus, implicitement : l'application ne doit jamais être propriétaire de ses tables.
- PUBLIC reçoit des droits par défaut (CONNECT, EXECUTE sur les fonctions) qu'il faut révoquer explicitement.
- `ALTER DEFAULT PRIVILEGES` règle les droits des objets futurs ; les rôles prédéfinis (`pg_monitor`, `pg_maintain`) évitent le superutilisateur.
- La RLS filtre les lignes ; elle exige `FORCE` pour le propriétaire, une clause `WITH CHECK`, et ne s'applique ni aux superutilisateurs ni à `BYPASSRLS`.
- Une vue de sécurité utilise `security_barrier` ou `security_invoker` ; une fonction SECURITY DEFINER fige son `search_path` et révoque EXECUTE de PUBLIC.
- Côté base, on limite l'impact d'une injection (droits, timeouts, fonctionnalités retirées) et on écrit du SQL dynamique avec `USING` et `format(%I, %L)`.

## Questions de révision

1. Pourquoi un rôle applicatif propriétaire de ses tables annule-t-il une bonne partie du moindre privilège, y compris la RLS ?
2. Que fait `ALTER DEFAULT PRIVILEGES` et quel problème opérationnel résout-il ?
3. Quelle est la différence entre `pg_read_all_data` et `pg_monitor`, et lequel donner à un agent de supervision ?
4. Explique le rôle des clauses `USING` et `WITH CHECK` d'une politique RLS.
5. Pourquoi une vue sans `security_barrier` peut-elle laisser fuiter des lignes ?
6. Décris l'attaque par `search_path` sur une fonction SECURITY DEFINER et sa parade.
7. Cite quatre mesures côté base qui limitent l'impact d'une injection SQL réussie.
8. Comment écrire en PL/pgSQL une requête dynamique dont le nom de colonne de tri est choisi par l'utilisateur ?
