---
title: Sauvegardes chiffrées, restauration testée et résilience
chapter: 6
course: securite-bdd
difficulty: advanced
duration: 65
tags: [securite-bdd, sauvegarde, restauration, pitr, chiffrement, immutabilite, rancongiciel, rpo, rto, pgbackrest]
objectives:
  - Traiter les sauvegardes comme une cible d'attaque à part entière
  - Choisir une stratégie de sauvegarde (logique, physique, PITR, incrémentale) selon le RPO et le RTO
  - Chiffrer les sauvegardes et séparer leurs clés et leurs identifiants de ceux de la production
  - Rendre les sauvegardes résistantes à un rançongiciel (immutabilité, copie hors ligne, règle 3-2-1-1-0)
  - Organiser des tests de restauration réguliers et mesurés, et vérifier l'intégrité des données restaurées
---

## Introduction

Le cours Fichiers et Bases de Données (chapitre 7) a posé les bases : la règle 3-2-1, la différence entre sauvegarde logique et physique, l'importance du hachage des sauvegardes et des tests de restauration. Le cours Cybersécurité Défensive (chapitre 7) a traité la continuité d'activité à l'échelle du système d'information. On ne les réexplique pas ici.

Ce chapitre adopte l'angle de l'**attaquant qui vise les sauvegardes**. Un rançongiciel moderne ne se contente plus de chiffrer les serveurs : il cherche d'abord les sauvegardes, les supprime ou les chiffre, puis exfiltre une copie pour faire chanter la victime (double extorsion). Des campagnes automatisées vident les bases exposées sur Internet et laissent une simple note de rançon, sans même conserver les données. Face à cela, une sauvegarde n'a de valeur que si elle est **chiffrée**, **hors de portée** de l'attaquant, et **restaurable** dans un délai connu.

## Théorie

### Les sauvegardes, une surface d'attaque

Une sauvegarde est une copie complète des données, souvent moins protégée que l'original. Elle est stockée sur un partage réseau, un bucket de stockage objet ou une bande, accessible par un compte de service aux droits larges, et rarement surveillée. C'est pourquoi elle intéresse l'attaquant à trois titres.

1. **Confidentialité** : voler une sauvegarde, c'est voler la base entière sans déclencher les alertes de lecture massive vues au chapitre 5. Des fuites importantes proviennent d'un fichier `.sql` ou `.bak` oublié sur un serveur web ou dans un bucket public.
2. **Disponibilité** : supprimer ou chiffrer les sauvegardes avant de frapper la production, pour rendre la rançon inévitable.
3. **Intégrité** : modifier une sauvegarde pour réintroduire une porte dérobée (un rôle superutilisateur, une fonction piégée) lors de la restauration.

Les rapports d'incidents récents montrent que dans une grande majorité d'attaques par rançongiciel, les attaquants tentent de compromettre les sauvegardes. La question n'est donc pas « ai-je des sauvegardes ? » mais « mes sauvegardes survivent-elles à un attaquant qui est administrateur de mon domaine ? ».

<CehCallout>
Dans MITRE ATT&CK, la suppression des sauvegardes et des points de restauration correspond à la technique T1490 (Inhibit System Recovery), la destruction de données à T1485 et le chiffrement à des fins d'impact à T1486. Les opérateurs de rançongiciels recherchent explicitement les consoles d'administration des logiciels de sauvegarde et les identifiants des comptes de stockage cloud.
</CehCallout>

### RPO, RTO et choix de la stratégie

Deux indicateurs pilotent la conception :

- le **RPO** (Recovery Point Objective) : la quantité maximale de données que l'on accepte de perdre, exprimée en temps (« au plus 5 minutes de transactions ») ;
- le **RTO** (Recovery Time Objective) : la durée maximale d'interruption acceptable avant que le service soit rétabli.

Ces valeurs sont des décisions **métier**, pas techniques. Elles déterminent la stratégie.

<CompareTable
  titleA="Stratégie"
  titleB="RPO, RTO et usage"
  rows={[
    { a: "Sauvegarde logique (pg_dump, mysqldump, MySQL Shell dump, mongodump)", b: "RPO = intervalle entre deux dumps (souvent 24 h) ; RTO long sur une grosse base (rechargement et reconstruction des index). Portable entre versions, utile pour extraire une table." },
    { a: "Sauvegarde physique complète (pg_basebackup, Percona XtraBackup, mariadb-backup, BACKUP DATABASE)", b: "Restauration plus rapide d'une grosse base ; liée à la version majeure du moteur." },
    { a: "Physique + archivage continu des journaux (WAL, binlogs, journaux de transactions SQL Server)", b: "Restauration à un instant précis (PITR) : RPO de quelques secondes à quelques minutes. Permet de revenir juste avant un DROP malveillant." },
    { a: "Sauvegarde incrémentale (PostgreSQL 17+ : pg_basebackup --incremental et pg_combinebackup)", b: "Réduit la durée et le volume des sauvegardes quotidiennes ; la restauration exige la chaîne complète." },
    { a: "Réplication (secondaire en continu)", b: "RTO très court en cas de panne matérielle, mais ce n'est PAS une sauvegarde : un DROP TABLE ou un chiffrement logique se réplique immédiatement." },
  ]}
/>

La **restauration à un instant précis** (PITR) est l'outil le plus précieux face à une attaque : si un attaquant supprime une table à 14 h 32, on restaure la sauvegarde physique de la nuit et on rejoue les journaux jusqu'à 14 h 31. Sous PostgreSQL, cela repose sur `archive_mode`, une commande ou une bibliothèque d'archivage des WAL, puis `recovery_target_time` lors de la restauration. Sous MySQL, on rejoue les binlogs avec `mysqlbinlog --stop-datetime`. Sous SQL Server, on restaure la sauvegarde complète, la différentielle, puis les sauvegardes de journal avec `STOPAT`.

### Les outils en 2026

Pour PostgreSQL, les outils de référence sont **pgBackRest**, **Barman** et **WAL-G**. Ils gèrent sauvegardes complètes, différentielles et incrémentales, archivage des WAL, compression, chiffrement, rétention et vérification. Un point d'actualité : en 2026, la maintenance de pgBackRest a traversé une période d'incertitude après l'annonce du retrait de son mainteneur principal, avant d'être reprise grâce à des sponsors (la version 2.60 est sortie en octobre 2026). Vérifie toujours l'état de maintenance d'un outil critique avant de l'adopter : c'est une question de chaîne d'approvisionnement logicielle (cours DevSecOps Avancé, chapitre 6).

Pour MySQL, l'utilitaire `mysqlpump` a été supprimé dans MySQL 8.4 ; on utilise `mysqldump`, les utilitaires de dump de **MySQL Shell** (`util.dumpInstance`, parallèles et plus rapides), **Percona XtraBackup** pour les sauvegardes physiques à chaud, ou MySQL Enterprise Backup. MariaDB fournit `mariadb-backup`. SQL Server intègre `BACKUP DATABASE` et `BACKUP LOG` avec chiffrement natif. MongoDB propose `mongodump` pour les petites bases et des solutions de sauvegarde continue dans Atlas ou Ops Manager.

### Chiffrer les sauvegardes

Une sauvegarde doit être chiffrée **avant** de quitter le serveur, avec une clé qui n'est pas stockée à côté d'elle. Plusieurs approches existent.

- **Chiffrement natif de l'outil** : pgBackRest (`repo1-cipher-type=aes-256-cbc` et une phrase de passe), `BACKUP ... WITH ENCRYPTION` de SQL Server (AES-256 avec un certificat ou une clé asymétrique), chiffrement de Percona XtraBackup.
- **Chiffrement en flux** : `pg_dump` envoyé directement dans `gpg`, `age` ou `openssl`, sans jamais écrire le clair sur le disque.
- **Chiffrement côté serveur du stockage** (SSE-KMS sur un bucket S3, par exemple) : utile, mais il ne protège pas contre quelqu'un qui a les droits de lecture sur le bucket, car le service déchiffre pour lui. Il complète le chiffrement côté client, il ne le remplace pas.

La gestion des clés suit les règles du chapitre 4. Le chiffrement **asymétrique** (gpg ou age avec une clé publique) a un avantage précieux : le serveur de base n'a besoin que de la clé **publique** pour chiffrer ; la clé privée qui permet de déchiffrer reste hors ligne ou dans un coffre, et un attaquant qui compromet le serveur ne peut pas lire les sauvegardes passées. Rappelle-toi aussi le piège de TDE : une base chiffrée par TDE produit des sauvegardes illisibles sans le certificat ou le keyring, qui doivent donc être sauvegardés séparément.

### Rendre les sauvegardes inaccessibles à l'attaquant

Le chiffrement protège la confidentialité ; il ne protège pas contre la **suppression**. Pour cela, il faut que l'attaquant, même administrateur de la production, ne puisse pas effacer les sauvegardes. On combine plusieurs mesures, que résume la règle **3-2-1-1-0** : trois copies, sur deux supports différents, dont une hors site, une **hors ligne ou immuable**, et **zéro** erreur lors des tests de restauration.

```mermaid
flowchart LR
    DB[("Production")] -->|"push chiffré<br/>compte en écriture seule"| REPO["Dépôt de sauvegarde<br/>(serveur dédié)"]
    REPO -->|"réplication"| S3["Stockage objet hors site<br/>Object Lock (mode compliance)"]
    REPO -->|"rotation hebdomadaire"| OFF["Copie hors ligne<br/>(bande, disque déconnecté)"]
    ADM["Admin sauvegarde<br/>(identité séparée, MFA)"] -.->|"seul à gérer la rétention"| REPO
```

- **Séparation des identités** : le compte qui écrit les sauvegardes depuis la production ne peut ni les lire ni les supprimer (droit `PutObject` sans `DeleteObject`, par exemple). L'administration de la sauvegarde utilise des identités distinctes de celles du domaine de production, avec authentification multifacteur.
- **Modèle « pull » plutôt que « push »** : quand c'est possible, c'est le serveur de sauvegarde qui vient chercher les données ; la production n'a alors aucun identifiant vers le dépôt.
- **Immutabilité** : le verrouillage d'objet (S3 Object Lock en mode compliance, ou fonctions équivalentes des autres fournisseurs et des appliances) interdit toute suppression avant l'expiration de la période de rétention, y compris par le compte racine.
- **Copie hors ligne** : une copie physiquement déconnectée (bande, disque en coffre) reste le dernier recours contre un attaquant qui contrôle tout le système d'information.
- **Surveillance** : une suppression de sauvegarde, un changement de politique de rétention ou une baisse brutale de la taille des sauvegardes (signe que la base a été chiffrée ou vidée avant d'être sauvegardée) doivent déclencher une alerte.

### Une sauvegarde non testée n'existe pas

La phrase est connue, mais elle est rarement appliquée. Un test de restauration sérieux vérifie quatre choses.

1. **La sauvegarde est lisible** : l'archive se déchiffre, son hachage correspond, le manifeste est cohérent (`pg_verifybackup` pour une sauvegarde `pg_basebackup`, `RESTORE VERIFYONLY` pour SQL Server).
2. **La restauration aboutit** sur une infrastructure **propre et isolée**, sans dépendre du serveur d'origine (qui, en cas de rançongiciel, n'existe plus).
3. **Les données sont intègres et complètes** : vérification des sommes de contrôle de pages (activées par défaut dans `initdb` depuis PostgreSQL 18), contrôle de cohérence avec `pg_amcheck` ou `DBCC CHECKDB`, comptages de lignes et requêtes de contrôle métier comparés à la production.
4. **Le délai respecte le RTO** : on chronomètre, et on documente l'écart.

Ces tests s'automatisent : un pipeline restaure chaque nuit la dernière sauvegarde dans un environnement jetable, exécute les contrôles et publie le résultat. Ils se complètent par un **exercice de crise** annuel qui simule la perte complète du site, y compris la récupération des clés de chiffrement depuis leur coffre. C'est souvent là qu'on découvre que la seule personne qui connaissait la phrase de passe a quitté l'entreprise.

<WarningCallout>
Avant de restaurer après une compromission, demande-toi depuis quand l'attaquant était présent. Restaurer la sauvegarde de la veille peut réintroduire la porte dérobée qu'il a installée trois semaines plus tôt (rôle caché, fonction SECURITY DEFINER piégée, déclencheur). Après restauration, rejoue les contrôles d'audit du chapitre 3 : liste des rôles et de leurs attributs, fonctions privilégiées, extensions, politiques RLS. Les journaux d'audit externalisés (chapitre 5) aident à dater le début de la compromission.
</WarningCallout>

### Données personnelles et sauvegardes

Les sauvegardes contiennent des données personnelles et sont soumises au RGPD comme le reste. Deux points posent régulièrement question. La **durée de conservation** des sauvegardes doit être définie et justifiée (par exemple 35 jours de sauvegardes quotidiennes, 12 mois de mensuelles), et non « pour toujours ». Le **droit à l'effacement** : il est généralement admis qu'on ne modifie pas une sauvegarde pour en retirer une personne, mais qu'on documente la procédure (la donnée disparaît à l'expiration de la sauvegarde, et on la supprime à nouveau si une restauration la réintroduit). L'effacement cryptographique vu au chapitre 4 offre une alternative élégante pour les données chiffrées par personne. Le chapitre 7 revient sur ces obligations.

## Pratique

### Sauvegarde logique chiffrée en flux

```bash
# Chiffrement asymétrique : le serveur n'a que la clé PUBLIQUE de l'équipe sauvegarde
pg_dump -Fc -d boutique \
  | gpg --batch --encrypt --recipient sauvegarde@exemple.org \
  > /backup/boutique_$(date +%F).dump.gpg
sha256sum /backup/boutique_$(date +%F).dump.gpg > /backup/boutique_$(date +%F).sha256
# Restauration (sur le serveur de restauration, qui détient la clé privée)
gpg --decrypt boutique_2026-11-27.dump.gpg | pg_restore -d boutique_restauree --no-owner
```

Le format personnalisé (`-Fc`) permet une restauration sélective et parallèle. L'option `--no-owner` évite d'exiger que les rôles d'origine existent, ce qui est pratique pour un test mais doit être pensé pour une vraie restauration.

### Sauvegarde physique, incrémentale et vérification (PostgreSQL 17+)

```bash
# Prérequis pour l'incrémental : summarize_wal = on dans postgresql.conf
pg_basebackup -D /backup/full_lundi -Fp -X stream --checkpoint=fast --manifest-checksums=SHA256
pg_basebackup -D /backup/incr_mardi --incremental=/backup/full_lundi/backup_manifest
pg_verifybackup /backup/full_lundi
# Reconstituer une sauvegarde complète synthétique avant restauration
pg_combinebackup /backup/full_lundi /backup/incr_mardi -o /restore/mardi
```

### pgBackRest avec chiffrement du dépôt

```ini
# /etc/pgbackrest/pgbackrest.conf
[global]
repo1-type=s3
repo1-s3-bucket=sauvegardes-bdd
repo1-s3-region=eu-west-3
repo1-path=/boutique
repo1-cipher-type=aes-256-cbc
repo1-cipher-pass=<phrase de passe longue, fournie par le coffre>
repo1-retention-full=4
start-fast=y

[boutique]
pg1-path=/var/lib/postgresql/18/main
```

```bash
pgbackrest --stanza=boutique stanza-create
pgbackrest --stanza=boutique --type=full backup
pgbackrest --stanza=boutique check          # vérifie l'archivage des WAL
pgbackrest --stanza=boutique --type=time --target="2026-11-27 14:31:00+01" restore   # PITR
```

### SQL Server : sauvegarde chiffrée et vérification

```sql
BACKUP DATABASE boutique TO DISK = 'F:\Backup\boutique_full.bak'
  WITH COMPRESSION, CHECKSUM,
  ENCRYPTION (ALGORITHM = AES_256, SERVER CERTIFICATE = Cert_Sauvegarde);
RESTORE VERIFYONLY FROM DISK = 'F:\Backup\boutique_full.bak' WITH CHECKSUM;
-- Sur le serveur de test, après restauration :
DBCC CHECKDB (boutique_restauree) WITH NO_INFOMSGS;
```

### Politique de bucket en écriture seule (AWS, extrait)

```json
{
  "Effect": "Allow",
  "Action": ["s3:PutObject"],
  "Resource": "arn:aws:s3:::sauvegardes-bdd/boutique/*"
}
```

Le rôle utilisé par le serveur de base n'a que `PutObject` : il ne peut ni lister, ni lire, ni supprimer. Le bucket est créé avec Object Lock en mode compliance et une rétention par défaut. Le cycle de vie (expiration) est géré par une autre identité.

<AttackDefenseTable
  rows={[
    { phase: "Reconnaissance", attack: "Recherche de fichiers .sql, .dump, .bak sur les partages et serveurs web", defense: "Aucune sauvegarde sur un serveur applicatif, inventaire des emplacements, sauvegardes chiffrées" },
    { phase: "Accès aux identifiants", attack: "Vol des clés du compte de stockage dans un script de sauvegarde", defense: "Rôle en écriture seule, modèle pull, identités séparées avec MFA" },
    { phase: "Inhibition de la restauration (T1490)", attack: "Suppression des sauvegardes et des instantanés avant le chiffrement", defense: "Object Lock en mode compliance, copie hors ligne, alerte sur suppression" },
    { phase: "Impact (T1486)", attack: "Chiffrement de la base et des sauvegardes accessibles", defense: "PITR depuis une copie immuable, RTO testé" },
    { phase: "Exfiltration (double extorsion)", attack: "Copie d'une sauvegarde complète pour chantage", defense: "Chiffrement côté client avec clé privée hors du serveur, surveillance des lectures du dépôt" },
    { phase: "Persistance", attack: "Porte dérobée réintroduite par une sauvegarde postérieure à l'intrusion", defense: "Datation de la compromission par l'audit, contrôle des rôles et fonctions après restauration" },
  ]}
/>

## Erreurs fréquentes

Confondre réplication et sauvegarde. Stocker les sauvegardes sur le même serveur, ou sur un partage accessible avec les identifiants du domaine. Chiffrer les sauvegardes avec une phrase de passe écrite dans le script cron. Utiliser un compte de stockage capable de supprimer ses propres sauvegardes. Oublier de sauvegarder le certificat TDE ou le keyring. Ne tester que la présence du fichier de sauvegarde, jamais la restauration. Restaurer après une compromission sans vérifier que la sauvegarde est antérieure à l'intrusion. Conserver les sauvegardes indéfiniment, au mépris de la limitation de conservation du RGPD.

## Lab — Mise en pratique

**Environnement** : ta machine personnelle avec Docker et GnuPG (pas le terminal du lab Nyx). Tu vas produire une sauvegarde chiffrée, simuler une destruction, restaurer sur une instance neuve et vérifier l'intégrité.

<Steps steps={[
  { title: "Préparer une base de production fictive", description: "Démarre PostgreSQL 18 et crée une table de commandes avec 10 000 lignes. Note le comptage et une somme de contrôle métier.", code: "docker run -d --name pg-prod -e POSTGRES_PASSWORD=AdminLab2026 postgres:18\nsleep 4\ndocker exec pg-prod psql -U postgres -c 'CREATE DATABASE boutique;'\ndocker exec pg-prod psql -U postgres -d boutique -c 'CREATE TABLE commandes AS SELECT g AS id, (random()*500)::numeric(10,2) AS montant FROM generate_series(1,10000) g;'\ndocker exec pg-prod psql -U postgres -d boutique -Atc 'SELECT count(*), sum(montant) FROM commandes;' | tee ~/controle_prod.txt" },
  { title: "Sauvegarder en chiffrant en flux", description: "Le dump au format personnalisé est chiffré à la volée avec GnuPG (AES-256, chiffrement symétrique pour le lab ; en production, préfère une clé publique). Le clair ne touche jamais le disque. Calcule ensuite l'empreinte.", code: "mkdir -p ~/lab-backup && cd ~/lab-backup\ndocker exec pg-prod pg_dump -U postgres -Fc boutique | gpg --batch --symmetric --cipher-algo AES256 --passphrase 'Phrase-De-Lab-2026' -o boutique.dump.gpg\nsha256sum boutique.dump.gpg | tee boutique.sha256\nfile boutique.dump.gpg" },
  { title: "Simuler l'attaque", description: "Un attaquant détruit la table et laisse une note de rançon, comme dans les campagnes contre les bases exposées.", code: "docker exec pg-prod psql -U postgres -d boutique -c 'DROP TABLE commandes;' -c \"CREATE TABLE LISEZ_MOI AS SELECT 'Vos données ont été copiées. Payez pour les récupérer.' AS message;\"" },
  { title: "Vérifier l'intégrité de la sauvegarde", description: "Avant toute restauration, contrôle l'empreinte : si elle ne correspond pas, la sauvegarde a été altérée.", code: "cd ~/lab-backup && sha256sum -c boutique.sha256" },
  { title: "Restaurer sur une instance neuve et isolée", description: "On ne restaure pas sur le serveur compromis : on démarre une instance propre, sans réseau partagé avec l'ancienne, puis on déchiffre et restaure en flux.", code: "docker run -d --name pg-restore -e POSTGRES_PASSWORD=Autre-Mdp-2026 postgres:18\nsleep 4\ndocker exec pg-restore psql -U postgres -c 'CREATE DATABASE boutique;'\ncd ~/lab-backup && gpg --batch --decrypt --passphrase 'Phrase-De-Lab-2026' boutique.dump.gpg | docker exec -i pg-restore pg_restore -U postgres -d boutique --no-owner" },
  { title: "Contrôler la restauration", description: "Compare le comptage et la somme avec la valeur notée avant l'attaque, puis vérifie la cohérence physique avec pg_amcheck. Les deux doivent être identiques et sans erreur.", code: "docker exec pg-restore psql -U postgres -d boutique -Atc 'SELECT count(*), sum(montant) FROM commandes;'\ncat ~/controle_prod.txt\ndocker exec pg-restore bash -c 'psql -U postgres -d boutique -c \"CREATE EXTENSION amcheck;\" && pg_amcheck -U postgres -d boutique && echo AMCHECK_OK'" },
  { title: "Vérifier l'absence de porte dérobée et nettoyer", description: "Liste les rôles et leurs attributs sur l'instance restaurée, comme après tout incident. Supprime ensuite les conteneurs et les fichiers.", code: "docker exec pg-restore psql -U postgres -c \"SELECT rolname, rolsuper, rolcanlogin FROM pg_roles WHERE rolname NOT LIKE 'pg_%';\"\ndocker rm -f pg-prod pg-restore\nrm -rf ~/lab-backup ~/controle_prod.txt" },
]} />

## À retenir

- Les sauvegardes sont une cible : vol (confidentialité), suppression (disponibilité), altération (intégrité).
- Le RPO et le RTO, décidés par le métier, déterminent la stratégie ; le PITR permet de revenir juste avant une action malveillante ; la réplication n'est pas une sauvegarde.
- On chiffre avant de quitter le serveur, idéalement avec une clé publique dont la clé privée reste hors ligne ; on sauvegarde aussi les clés TDE.
- Identités séparées, écriture seule, immutabilité et copie hors ligne (règle 3-2-1-1-0) mettent les sauvegardes hors de portée d'un attaquant administrateur.
- Une restauration testée vérifie lisibilité, aboutissement sur une infrastructure propre, intégrité des données et respect du RTO.
- Après une compromission, on vérifie que la sauvegarde est antérieure à l'intrusion et qu'elle ne contient pas de porte dérobée.

## Questions de révision

1. Pourquoi un attaquant cherche-t-il les sauvegardes avant de chiffrer la production ?
2. Quelle est la différence entre RPO et RTO, et qui doit les fixer ?
3. Pourquoi la réplication ne remplace-t-elle pas la sauvegarde ?
4. Explique comment le PITR permet de récupérer après un `DROP TABLE` malveillant.
5. Quel avantage apporte le chiffrement asymétrique des sauvegardes par rapport à une phrase de passe stockée sur le serveur ?
6. Que signifie la règle 3-2-1-1-0 ?
7. Quels sont les quatre points vérifiés par un test de restauration sérieux ?
8. Pourquoi faut-il dater la compromission avant de choisir la sauvegarde à restaurer ?
