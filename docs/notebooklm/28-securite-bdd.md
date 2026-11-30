# Sécurité des bases de données — consignes NotebookLM

Cours `securite-bdd` · 7 chapitres · catégorie Défensif. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/securite-bdd/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Sécurité des bases de données » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Modèle de menaces et durcissement de l'installation

- **Source** : `content/courses/securite-bdd/01-modele-menaces-durcissement-installation.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 444 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Modèle de menaces et durcissement de l'installation » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : construire le modèle de menaces d'une base de données de production ; savoir quelles versions de PostgreSQL, MySQL, MariaDB, SQL Server et MongoDB sont supportées fin 2026. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Construire le modèle de menaces d'une base de données de production
- [ ] Savoir quelles versions de PostgreSQL, MySQL, MariaDB, SQL Server et MongoDB sont supportées fin 2026
- [ ] Réduire l'exposition réseau d'une base, y compris lorsqu'elle tourne dans Docker
- [ ] Écrire un pg_hba.conf restrictif et neutraliser les comptes par défaut
- [ ] Durcir le système d'exploitation et le compte de service qui hébergent la base
- [ ] Utiliser les CIS Benchmarks comme référentiel d'audit de configuration

## Chapitre 2 — Authentification et gestion des secrets

- **Source** : `content/courses/securite-bdd/02-authentification-gestion-secrets.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 435 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Authentification et gestion des secrets » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer le fonctionnement de SCRAM-SHA-256 et migrer une base de md5 vers SCRAM ; mettre en place une authentification par certificat client (mTLS) sous PostgreSQL et MySQL. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer le fonctionnement de SCRAM-SHA-256 et migrer une base de md5 vers SCRAM
- [ ] Mettre en place une authentification par certificat client (mTLS) sous PostgreSQL et MySQL
- [ ] Choisir entre authentification locale, annuaire (LDAP, Kerberos, Entra ID) et jetons OAuth
- [ ] Appliquer une politique de mots de passe et une protection contre la force brute côté base
- [ ] Sortir les secrets de base de données du code et mettre en place leur rotation, voire des identifiants dynamiques

## Chapitre 3 — Autorisations, moindre privilège et défense contre l'injection côté base

- **Source** : `content/courses/securite-bdd/03-autorisations-moindre-privilege.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 473 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Autorisations, moindre privilège et défense contre l'injection côté base » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : concevoir un modèle de rôles séparant propriétaire, migrations, application, lecture et administration ; maîtriser les privilèges par défaut, PUBLIC et les rôles prédéfinis de PostgreSQL. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Concevoir un modèle de rôles séparant propriétaire, migrations, application, lecture et administration
- [ ] Maîtriser les privilèges par défaut, PUBLIC et les rôles prédéfinis de PostgreSQL
- [ ] Mettre en œuvre la Row-Level Security pour isoler des locataires ou des services
- [ ] Utiliser les vues (security_barrier, security_invoker) et les fonctions SECURITY DEFINER sans créer de faille
- [ ] Limiter côté base l'impact d'une injection SQL et écrire du SQL dynamique sûr

## Chapitre 4 — Chiffrement en transit, au repos et gestion des clés

- **Source** : `content/courses/securite-bdd/04-chiffrement-transit-repos-cles.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 496 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Chiffrement en transit, au repos et gestion des clés » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : configurer et vérifier TLS côté serveur et côté client pour PostgreSQL, MySQL, SQL Server et MongoDB ; distinguer chiffrement de volume, TDE, chiffrement de colonnes et chiffrement applicatif, et savoir contre quoi chacun protège. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Configurer et vérifier TLS côté serveur et côté client pour PostgreSQL, MySQL, SQL Server et MongoDB
- [ ] Distinguer chiffrement de volume, TDE, chiffrement de colonnes et chiffrement applicatif, et savoir contre quoi chacun protège
- [ ] Connaître l'offre de chaque moteur en 2026, dont l'absence de TDE natif dans PostgreSQL communautaire
- [ ] Concevoir une hiérarchie de clés avec chiffrement d'enveloppe, KMS ou HSM, et organiser la rotation
- [ ] Éviter les pièges classiques : clés stockées avec les données, clés dans les journaux, sauvegardes de clés oubliées

## Chapitre 5 — Journalisation, audit et détection

- **Source** : `content/courses/securite-bdd/05-journalisation-audit-detection.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 500 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Journalisation, audit et détection » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : distinguer journal technique, journal d'audit et supervision de l'activité ; configurer la journalisation de PostgreSQL et l'extension pgAudit en mode session et en mode objet ; protéger les journaux d'audit contre l'administrateur de la base lui-même. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Distinguer journal technique, journal d'audit et supervision de l'activité
- [ ] Configurer la journalisation de PostgreSQL et l'extension pgAudit en mode session et en mode objet
- [ ] Connaître les mécanismes d'audit de MySQL, MariaDB, SQL Server et MongoDB, et leurs limites selon l'édition
- [ ] Protéger les journaux d'audit contre l'administrateur de la base lui-même
- [ ] Construire des cas d'usage de détection exploitables par un SOC, y compris les honeytokens
- [ ] Situer les solutions de Database Activity Monitoring (DAM)

## Chapitre 6 — Sauvegardes chiffrées, restauration testée et résilience

- **Source** : `content/courses/securite-bdd/06-sauvegardes-restauration-resilience.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 436 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Sauvegardes chiffrées, restauration testée et résilience » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : traiter les sauvegardes comme une cible d'attaque à part entière ; choisir une stratégie de sauvegarde (logique, physique, PITR, incrémentale) selon le RPO et le RTO. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Traiter les sauvegardes comme une cible d'attaque à part entière
- [ ] Choisir une stratégie de sauvegarde (logique, physique, PITR, incrémentale) selon le RPO et le RTO
- [ ] Chiffrer les sauvegardes et séparer leurs clés et leurs identifiants de ceux de la production
- [ ] Rendre les sauvegardes résistantes à un rançongiciel (immutabilité, copie hors ligne, règle 3-2-1-1-0)
- [ ] Organiser des tests de restauration réguliers et mesurés, et vérifier l'intégrité des données restaurées

## Chapitre 7 — NoSQL, cloud managé et conformité

- **Source** : `content/courses/securite-bdd/07-nosql-cloud-conformite.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 407 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « NoSQL, cloud managé et conformité » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : durcir une instance MongoDB 8 (authentification, exposition, rôles, TLS, chiffrement côté client) ; se défendre côté base contre l'injection d'opérateurs NoSQL. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Durcir une instance MongoDB 8 (authentification, exposition, rôles, TLS, chiffrement côté client)
- [ ] Se défendre côté base contre l'injection d'opérateurs NoSQL
- [ ] Appliquer le modèle de responsabilité partagée à une base managée (Amazon RDS, MongoDB Atlas)
- [ ] Relier les obligations du RGPD, de PCI DSS et des lois africaines de protection des données aux mesures techniques du cours
- [ ] Distinguer anonymisation, pseudonymisation, masquage statique et masquage dynamique, et savoir lequel utiliser
