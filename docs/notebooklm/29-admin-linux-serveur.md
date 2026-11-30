# Administration système et serveurs Linux — consignes NotebookLM

Cours `admin-linux-serveur` · 8 chapitres · catégorie Fondamentaux. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/admin-linux-serveur/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Administration système et serveurs Linux » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Le métier d'administrateur : installation, cycle de vie et paquets

- **Source** : `content/courses/admin-linux-serveur/01-metier-installation-cycle-de-vie-paquets.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 491 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Le métier d'administrateur : installation, cycle de vie et paquets » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : situer le rôle d'un administrateur de serveurs Linux et ses responsabilités quotidiennes ; choisir une distribution serveur en fonction de son cycle de support (Debian 13, Ubuntu 24.04 LTS, RHEL 9 et 10). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Situer le rôle d'un administrateur de serveurs Linux et ses responsabilités quotidiennes
- [ ] Choisir une distribution serveur en fonction de son cycle de support (Debian 13, Ubuntu 24.04 LTS, RHEL 9 et 10)
- [ ] Décrire le cycle de vie complet d'un serveur, du provisionnement au décommissionnement
- [ ] Administrer les paquets avec apt et dnf, y compris les dépôts, le gel de versions et l'historique
- [ ] Mettre en place des mises à jour de sécurité automatiques et savoir quand redémarrer

## Chapitre 2 — systemd en profondeur : unités, timers et journald

- **Source** : `content/courses/admin-linux-serveur/02-systemd-unites-timers-journald.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 465 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « systemd en profondeur : unités, timers et journald » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : lire et écrire des unités systemd complètes, avec dépendances, ordre et politique de redémarrage ; surcharger une unité fournie par un paquet avec un drop-in, sans modifier le fichier d'origine. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Lire et écrire des unités systemd complètes, avec dépendances, ordre et politique de redémarrage
- [ ] Surcharger une unité fournie par un paquet avec un drop-in, sans modifier le fichier d'origine
- [ ] Limiter les ressources et confiner un service (cgroups, options de sandboxing)
- [ ] Remplacer une tâche cron par un timer systemd robuste et testable
- [ ] Configurer journald pour la production (persistance, taille, rétention) et diagnostiquer un démarrage

## Chapitre 3 — Identités sur un parc de serveurs : comptes, sudo et PAM

- **Source** : `content/courses/admin-linux-serveur/03-identites-comptes-sudo-pam.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 479 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Identités sur un parc de serveurs : comptes, sudo et PAM » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : organiser les comptes d'un serveur par rôle (personnes, services, urgence) et gérer leur cycle de vie ; structurer les droits sudo par fichiers dans sudoers.d, avec des règles minimales et journalisées. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Organiser les comptes d'un serveur par rôle (personnes, services, urgence) et gérer leur cycle de vie
- [ ] Structurer les droits sudo par fichiers dans sudoers.d, avec des règles minimales et journalisées
- [ ] Administrer PAM avec les outils de la distribution (pam-auth-update, authselect) sans casser l'authentification
- [ ] Rattacher des serveurs à un annuaire central (SSSD, Active Directory, FreeIPA) et en comprendre les enjeux
- [ ] Mener un départ de collaborateur (offboarding) complet sur un parc de serveurs

## Chapitre 4 — Stockage : partitions, LVM, systèmes de fichiers et quotas

- **Source** : `content/courses/admin-linux-serveur/04-stockage-lvm-systemes-fichiers-quotas.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 500 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Stockage : partitions, LVM, systèmes de fichiers et quotas » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : inventorier les disques, partitions et systèmes de fichiers d'un serveur ; concevoir un partitionnement de serveur et créer des partitions GPT ; choisir entre ext4 et XFS, créer et agrandir un système de fichiers à chaud. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Inventorier les disques, partitions et systèmes de fichiers d'un serveur
- [ ] Concevoir un partitionnement de serveur et créer des partitions GPT
- [ ] Administrer LVM : créer, agrandir, et prendre des instantanés de volumes logiques
- [ ] Choisir entre ext4 et XFS, créer et agrandir un système de fichiers à chaud
- [ ] Écrire des entrées fstab sûres avec les bonnes options de montage, et mettre en place des quotas

## Chapitre 5 — Réseau serveur, pare-feu et accès SSH d'administration

- **Source** : `content/courses/admin-linux-serveur/05-reseau-pare-feu-acces-ssh.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 457 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Réseau serveur, pare-feu et accès SSH d'administration » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : configurer une adresse statique, le DNS et l'agrégation de liens avec l'outil propre à chaque distribution ; appliquer un changement réseau à distance sans perdre l'accès au serveur. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Configurer une adresse statique, le DNS et l'agrégation de liens avec l'outil propre à chaque distribution
- [ ] Appliquer un changement réseau à distance sans perdre l'accès au serveur
- [ ] Maintenir un jeu de règles nftables persistant et lisible, ou des zones firewalld sur RHEL
- [ ] Organiser l'accès d'administration : bastion, ProxyJump, restriction par groupe et par réseau
- [ ] Mettre en place des certificats SSH pour gérer les accès d'un parc sans multiplier les authorized_keys

## Chapitre 6 — Services web : nginx, reverse proxy et TLS

- **Source** : `content/courses/admin-linux-serveur/06-nginx-reverse-proxy-tls.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 420 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Services web : nginx, reverse proxy et TLS » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre l'organisation de la configuration nginx sur Debian, Ubuntu et RHEL ; publier un site statique et une application derrière nginx en reverse proxy. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre l'organisation de la configuration nginx sur Debian, Ubuntu et RHEL
- [ ] Publier un site statique et une application derrière nginx en reverse proxy
- [ ] Obtenir et renouveler automatiquement des certificats TLS avec certbot et Let's Encrypt
- [ ] Appliquer une configuration TLS moderne et des en-têtes de sécurité, puis la vérifier
- [ ] Diagnostiquer les erreurs courantes (502, 504, SELinux, permissions) à partir des journaux

## Chapitre 7 — Sauvegardes, supervision et journaux

- **Source** : `content/courses/admin-linux-serveur/07-sauvegardes-supervision-journaux.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 448 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Sauvegardes, supervision et journaux » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : définir ce qu'il faut sauvegarder sur un serveur Linux et à quelle fréquence ; mettre en œuvre des sauvegardes chiffrées, dédupliquées et externalisées avec restic, et tester la restauration. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Définir ce qu'il faut sauvegarder sur un serveur Linux et à quelle fréquence
- [ ] Mettre en œuvre des sauvegardes chiffrées, dédupliquées et externalisées avec restic, et tester la restauration
- [ ] Sauvegarder une base de données de façon cohérente
- [ ] Superviser un serveur avec Prometheus node_exporter et écrire des règles d'alerte utiles
- [ ] Gérer la rotation des fichiers journaux avec logrotate et centraliser les journaux

## Chapitre 8 — Automatisation et durcissement : Bash, Ansible, CIS, ANSSI et MAC

- **Source** : `content/courses/admin-linux-serveur/08-automatisation-durcissement-ansible-cis-anssi.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 442 caractères
- **Où la publier** : page du chapitre 8 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Automatisation et durcissement : Bash, Ansible, CIS, ANSSI et MAC » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : écrire des scripts Bash d'administration sûrs et idempotents ; décrire l'état d'un parc de serveurs avec Ansible (inventaire, playbooks, modules, handlers, rôles). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Écrire des scripts Bash d'administration sûrs et idempotents
- [ ] Décrire l'état d'un parc de serveurs avec Ansible (inventaire, playbooks, modules, handlers, rôles)
- [ ] Choisir un référentiel de durcissement (CIS Benchmarks, guide ANSSI-BP-028) et un niveau adapté au contexte
- [ ] Mesurer la conformité d'un serveur avec OpenSCAP et corriger les écarts de façon traçable
- [ ] Administrer SELinux et AppArmor au quotidien sans les désactiver
