---
title: "Le métier d'administrateur : installation, cycle de vie et paquets"
chapter: 1
course: admin-linux-serveur
difficulty: intermediate
duration: 60
tags: [sysadmin, debian, ubuntu, rhel, apt, dnf, mises-a-jour, unattended-upgrades, cycle-de-vie]
objectives:
  - Situer le rôle d'un administrateur de serveurs Linux et ses responsabilités quotidiennes
  - Choisir une distribution serveur en fonction de son cycle de support (Debian 13, Ubuntu 24.04 LTS, RHEL 9 et 10)
  - Décrire le cycle de vie complet d'un serveur, du provisionnement au décommissionnement
  - Administrer les paquets avec apt et dnf, y compris les dépôts, le gel de versions et l'historique
  - Mettre en place des mises à jour de sécurité automatiques et savoir quand redémarrer
---

## Introduction

Un administrateur de serveurs Linux, souvent appelé *sysadmin*, est la personne qui garantit qu'un serveur rend le service attendu, **tous les jours, pendant des années**. Le site web d'une banque, la messagerie d'une université, l'ERP d'une PME de Brazzaville ou la plateforme d'une start-up dakaroise reposent tous sur des serveurs que quelqu'un installe, met à jour, sauvegarde, surveille et finit un jour par remplacer.

Ce cours part du principe que tu maîtrises les bases vues dans le cours **Linux pour la Cybersécurité** : arborescence, permissions, processus et premiers pas avec systemd, Bash, réseau et pare-feu (nftables, ufw), SSH de base, comptes, sudo et PAM (chapitre 6), journaux et auditd (chapitre 7). Nous ne les répéterons pas : quand un sujet y est déjà traité, ce cours y renvoie et se concentre sur ce qui change quand on en est responsable en production. Ici, tu changes de casquette : tu n'es plus celui qui audite un système, mais celui qui en est **responsable**. Pour la vision d'ensemble d'un système d'information d'entreprise (architecture, Windows Server, Active Directory, PRA, IAM à l'échelle de l'organisation), reporte-toi au cours **Administration Systèmes et Réseaux d'Entreprise**, en particulier son chapitre 3 « Administration Linux en production », que ce cours approfondit.

Les exemples couvrent les trois familles que tu rencontreras le plus souvent en 2026 : **Debian 13 « Trixie »**, **Ubuntu 24.04 LTS « Noble Numbat »** (et sa successeure 26.04 LTS) et **Red Hat Enterprise Linux 9 et 10** avec ses dérivés compatibles, AlmaLinux et Rocky Linux. À la fin de ce chapitre, tu sauras choisir une distribution en fonction de son support, décrire le cycle de vie d'un serveur, et gérer proprement les paquets et les mises à jour, ce qui représente à lui seul une bonne part du travail quotidien.

## Le rôle de l'administrateur de serveurs

Le métier se résume souvent par l'acronyme **MCO**, maintien en conditions opérationnelles, auquel on ajoute le **MCS**, maintien en conditions de sécurité. Concrètement, l'administrateur :

- **installe et configure** les serveurs selon un standard documenté ;
- **applique les correctifs** de sécurité dans des délais maîtrisés ;
- **surveille** la disponibilité, les performances et les journaux ;
- **sauvegarde et teste la restauration** ;
- **gère les accès** : comptes, clés SSH, droits sudo ;
- **automatise** ce qui se répète, pour que dix serveurs ne demandent pas dix fois plus de travail qu'un seul ;
- **documente** : procédures, inventaire, changements, incidents.

<TipCallout>
Une règle d'or du métier : tout ce que tu fais deux fois à la main, écris-le ; tout ce que tu fais trois fois, automatise-le. La documentation et l'automatisation ne sont pas des tâches annexes : ce sont elles qui permettent à quelqu'un d'autre (ou à toi, dans six mois, à trois heures du matin) de reprendre le serveur.
</TipCallout>

Le sysadmin travaille avec d'autres métiers : les développeurs qui déploient leurs applications, l'équipe réseau, le SOC qui exploite ses journaux, le RSSI qui fixe la politique de sécurité. Le cours **DevOps Fondamentaux** couvre la culture et l'outillage de déploiement continu ; ici nous restons centrés sur le serveur lui-même.

## Choisir une distribution serveur

Pour un serveur, le critère numéro un n'est pas la nouveauté des logiciels mais la **durée et la qualité du support de sécurité**. Une distribution « stable » gèle les versions des logiciels pendant toute sa vie et n'y applique que des correctifs (*backports* de sécurité) : c'est ce qui rend les mises à jour sûres en production.

<CompareTable
  titleA="Distribution"
  titleB="Cycle de vie et particularités (état fin 2026)"
  rows={[
    { a: "Debian 13 « Trixie » (sortie le 9 août 2025)", b: "Communautaire et gratuite. Environ trois ans de support par l'équipe sécurité, puis le projet Debian LTS porte le total à environ cinq ans. Noyau 6.12, systemd 257, OpenSSH 10.0. Gestion de paquets apt/dpkg." },
    { a: "Ubuntu 24.04 LTS « Noble Numbat »", b: "Éditée par Canonical. Cinq ans de maintenance standard (jusqu'en avril 2029), prolongés jusqu'à dix ans par l'ESM d'Ubuntu Pro, gratuit pour un usage personnel limité. Ubuntu 26.04 LTS est sortie en avril 2026." },
    { a: "RHEL 9 (2022) et RHEL 10 (mai 2025)", b: "Commerciale, sur abonnement (gratuite pour un développeur individuel). Cycle de dix ans par version majeure, versions mineures environ tous les six mois. Paquets RPM gérés par dnf. SELinux actif par défaut." },
    { a: "AlmaLinux et Rocky Linux 9 et 10", b: "Reconstructions communautaires compatibles avec RHEL, gratuites, qui suivent son calendrier. Très utilisées quand on veut l'écosystème Red Hat sans abonnement." },
  ]}
/>

Quelques points pratiques à connaître :

- **RHEL 10 exige un processeur x86-64-v3** (en pratique, des processeurs Intel Haswell ou AMD de 2013-2015 et plus récents). Une vieille machine physique ou une VM mal configurée (type de processeur générique) peut refuser de démarrer l'installateur. AlmaLinux propose une variante x86-64-v2 pour ce cas.
- **CentOS Stream** n'est plus une copie stable de RHEL mais la branche de développement qui la précède : on ne l'utilise pas pour un serveur de production qu'on veut stable.
- **Debian** est la base d'Ubuntu ; les commandes d'administration sont quasi identiques, mais les noms de paquets, les valeurs par défaut et les outils de configuration réseau diffèrent.

<WarningCallout>
Un serveur dont la distribution n'est plus supportée ne reçoit plus aucun correctif, même pour une vulnérabilité critique exploitée activement. Note la date de fin de support de chaque serveur dans ton inventaire et planifie la migration au moins un an avant. Les vérifications de date se font toujours sur les pages officielles (cycle de vie Red Hat, page des versions Ubuntu, wiki Debian LTS), car elles évoluent.
</WarningCallout>

## Le cycle de vie d'un serveur

Un serveur n'est pas « installé puis oublié ». Il suit un cycle qui se répète pour chaque machine du parc.

```mermaid
flowchart LR
    A[Besoin exprimé] --> B[Provisionnement<br/>physique, VM ou cloud]
    B --> C[Installation minimale]
    C --> D[Post-installation<br/>et durcissement]
    D --> E[Mise en production<br/>et inventaire]
    E --> F[MCO / MCS<br/>correctifs, supervision, sauvegardes]
    F --> G{Fin de support<br/>ou fin du besoin ?}
    G -- montée de version --> F
    G -- remplacement --> H[Décommissionnement<br/>effacement des données]
```

**Provisionnement.** Le serveur peut être une machine physique dans une salle informatique, une machine virtuelle sur un hyperviseur (Proxmox VE, VMware, KVM) ou une instance chez un fournisseur cloud. Dans le cloud, l'installation est remplacée par une **image** préparée et un fichier **cloud-init** qui configure au premier démarrage le nom d'hôte, les utilisateurs, les clés SSH et les paquets.

**Installation minimale.** Un serveur n'a pas besoin d'interface graphique. Chaque paquet installé est une surface d'attaque et une mise à jour de plus : on installe le strict nécessaire (option « serveur SSH » et « utilitaires usuels » dans l'installateur Debian, profil « Minimal Install » ou « Server » sous RHEL).

**Post-installation.** C'est là que le serveur devient conforme au standard de l'organisation : comptes nominatifs, SSH par clé, pare-feu, synchronisation de l'heure, mises à jour automatiques, agent de supervision, sauvegarde. Les chapitres suivants détaillent chacun de ces points.

**Mise en production et inventaire.** Le serveur est déclaré dans l'inventaire (on parle parfois de CMDB) : nom, rôle, adresse, propriétaire, distribution, date de fin de support, criticité. Sans inventaire, impossible de savoir quels serveurs sont touchés par la prochaine vulnérabilité critique.

**Décommissionnement.** On arrête les services, on récupère ce qui doit être archivé, on retire le serveur de la supervision, des sauvegardes, du DNS et de l'inventaire, puis on **efface les données** (destruction des disques ou effacement sécurisé, suppression des volumes cloud et des instantanés). Un serveur oublié mais toujours allumé, appelé « serveur zombie », est une porte d'entrée classique pour un attaquant.

<AuditCallout>
En audit, deux questions révèlent vite la maturité d'une équipe : « Peux-tu me donner la liste des serveurs dont la distribution n'est plus supportée ? » et « Quel est le délai moyen entre la publication d'un correctif critique et son déploiement ? ». Une équipe qui répond en quelques minutes, chiffres à l'appui, maîtrise son parc.
</AuditCallout>

## Installation et premières heures du serveur

L'installation elle-même est guidée. Les choix qui comptent vraiment sont ceux qu'on ne peut pas facilement changer ensuite :

- **Le partitionnement** : utiliser LVM pour pouvoir agrandir les volumes plus tard, séparer `/var`, `/var/log` ou `/home` selon le rôle. Le chapitre 4 y est consacré.
- **Le nom d'hôte** et le **domaine** : un schéma de nommage cohérent (par exemple `web-prd-01`) évite les erreurs de manipulation.
- **Le chiffrement du disque** : pertinent pour un serveur physique hors d'un local sécurisé ou un portable, plus délicat pour un serveur qui doit redémarrer sans intervention.

Une fois le système démarré, la première heure suit toujours la même liste. Voici sa version Debian/Ubuntu commentée :

```bash
# 1. Vérifier ce qu'on a installé : distribution, version, noyau
cat /etc/os-release
uname -r
hostnamectl

# 2. Mettre le système à jour immédiatement (l'image d'installation date)
sudo apt update && sudo apt full-upgrade -y

# 3. Fixer le nom d'hôte et le fuseau horaire
sudo hostnamectl set-hostname web-prd-01
sudo timedatectl set-timezone Africa/Brazzaville

# 4. Vérifier la synchronisation de l'heure (indispensable pour les journaux, TLS, Kerberos)
timedatectl status
# Sur RHEL c'est chrony ; sur Debian/Ubuntu, systemd-timesyncd ou chrony
chronyc tracking 2>/dev/null || systemctl status systemd-timesyncd

# 5. Lister ce qui écoute sur le réseau dès l'installation
sudo ss -tulpn
```

Sur RHEL et ses dérivés, les étapes sont les mêmes avec `dnf` et, pour RHEL, l'enregistrement de l'abonnement :

```bash
# Enregistrer la machine auprès de Red Hat (RHEL uniquement, pas Alma ni Rocky)
sudo subscription-manager register
sudo dnf upgrade -y
# Vérifier le mode SELinux (doit être Enforcing)
getenforce
```

<TipCallout>
Une heure juste est une exigence de sécurité, pas un confort. Si les horloges de tes serveurs dérivent, tu ne pourras plus corréler les journaux lors d'une investigation, les certificats TLS peuvent être refusés et l'authentification Kerberos échoue au-delà de cinq minutes d'écart par défaut.
</TipCallout>

Deux nouveautés de Debian 13 surprennent souvent les administrateurs habitués aux versions précédentes : `/tmp` est désormais un **tmpfs** en mémoire (limité par défaut à 50 % de la RAM), nettoyé automatiquement, et **le fichier `/etc/sysctl.conf` n'est plus lu** : les réglages noyau se placent dans `/etc/sysctl.d/*.conf`. Lis toujours les notes de version d'une nouvelle version majeure avant de l'installer en production.

## Gérer les paquets avec apt (Debian, Ubuntu)

Le cours Linux t'a présenté `apt install` et `apt update`. Un administrateur doit aller plus loin : savoir d'où viennent les paquets, quelle version sera installée, comment bloquer une version et comment comprendre ce qu'une mise à jour va changer.

### Les dépôts et le format deb822

Les dépôts sont décrits dans `/etc/apt/sources.list.d/`. Ubuntu 24.04 et les nouvelles installations Debian 13 utilisent le format **deb822**, plus lisible que l'ancienne ligne unique de `/etc/apt/sources.list` :

```text
# /etc/apt/sources.list.d/debian.sources (Debian 13)
Types: deb
URIs: http://deb.debian.org/debian
Suites: trixie trixie-updates
Components: main contrib non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg

Types: deb
URIs: http://security.debian.org/debian-security
Suites: trixie-security
Components: main contrib non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg
```

Le dépôt **security** est celui qui compte le plus : c'est par lui qu'arrivent les correctifs de vulnérabilités. Sur une machine mise à niveau depuis une version ancienne, la commande `apt modernize-sources` d'apt 3.0 (Debian 13) convertit les anciens fichiers vers ce format.

Le champ `Signed-By` lie chaque dépôt à une clé précise. Quand tu ajoutes un dépôt tiers (par exemple celui d'un éditeur de base de données), place sa clé dans `/etc/apt/keyrings/` et référence-la explicitement : ainsi, cette clé ne peut pas signer des paquets se faisant passer pour ceux de Debian.

### Les commandes d'administration

```bash
# Quelles mises à jour sont disponibles ?
apt list --upgradable

# Quelle version sera installée, et depuis quel dépôt ?
apt policy openssl

# Simuler une mise à jour complète sans rien installer (-s = simulate)
sudo apt full-upgrade -s

# Différence : upgrade n'installe ni ne supprime aucun paquet ;
# full-upgrade peut ajouter/retirer des paquets pour résoudre les dépendances
sudo apt upgrade
sudo apt full-upgrade

# Geler une version (ex. un paquet applicatif validé par les développeurs)
sudo apt-mark hold postgresql-17
apt-mark showhold
sudo apt-mark unhold postgresql-17

# Retirer les dépendances devenues inutiles, et purger les fichiers de configuration
sudo apt autoremove --purge

# Historique : qu'a-t-on installé ou mis à jour, et quand ?
less /var/log/apt/history.log
zgrep -h "Upgrade:" /var/log/apt/history.log* | tail

# À quel paquet appartient ce fichier ? Les fichiers d'un paquet ont-ils été modifiés ?
dpkg -S /usr/sbin/sshd
sudo dpkg --verify openssh-server
```

La commande `dpkg --verify` compare les fichiers installés aux sommes de contrôle du paquet : un binaire système modifié hors de toute mise à jour est un indice de compromission que le SOC appréciera que tu saches vérifier.

## Gérer les paquets avec dnf (RHEL et dérivés)

Sur RHEL, AlmaLinux et Rocky, `dnf` joue le rôle d'apt et `rpm` celui de dpkg. Les dépôts sont décrits dans `/etc/yum.repos.d/*.repo`. Sur RHEL, les dépôts principaux sont **BaseOS** (le système) et **AppStream** (applications, langages, bases de données).

```bash
# Lister les dépôts actifs
dnf repolist

# Mises à jour disponibles, et uniquement celles de sécurité
dnf check-update
dnf updateinfo list --security
dnf updateinfo info --security

# Appliquer seulement les correctifs de sécurité
sudo dnf upgrade --security

# Historique des transactions, et annulation d'une transaction précise
dnf history
dnf history info 42
sudo dnf history undo 42

# Geler une version (plugin versionlock, paquet python3-dnf-plugin-versionlock)
sudo dnf install python3-dnf-plugin-versionlock
sudo dnf versionlock add nginx
dnf versionlock list

# À quel paquet appartient ce fichier ? Vérifier l'intégrité des fichiers d'un paquet
rpm -qf /usr/sbin/sshd
rpm -V openssh-server
```

**EPEL** (*Extra Packages for Enterprise Linux*), maintenu par le projet Fedora, fournit de nombreux outils absents des dépôts officiels (par exemple fail2ban). Il est très utilisé, mais il ne bénéficie pas du support Red Hat : documente chaque dépôt tiers ajouté.

<CompareTable
  titleA="Debian / Ubuntu"
  titleB="RHEL / AlmaLinux / Rocky"
  rows={[
    { a: "apt update && apt list --upgradable", b: "dnf check-update" },
    { a: "apt full-upgrade", b: "dnf upgrade" },
    { a: "apt-mark hold paquet", b: "dnf versionlock add paquet" },
    { a: "/var/log/apt/history.log", b: "dnf history" },
    { a: "dpkg -S fichier / dpkg --verify paquet", b: "rpm -qf fichier / rpm -V paquet" },
    { a: "unattended-upgrades", b: "dnf-automatic" },
  ]}
/>

## Mises à jour automatiques de sécurité

Appliquer les correctifs à la main sur deux serveurs est faisable ; sur vingt, quelqu'un oubliera. Les mises à jour de sécurité **automatiques** sont aujourd'hui la recommandation par défaut pour la plupart des serveurs, à condition de les superviser et de garder la main sur les redémarrages.

### unattended-upgrades sur Debian et Ubuntu

Sur Ubuntu Server, `unattended-upgrades` est installé et actif par défaut. Sur Debian, il suffit de l'installer et de l'activer :

```bash
sudo apt install unattended-upgrades apt-listchanges
sudo dpkg-reconfigure -plow unattended-upgrades   # crée 20auto-upgrades

# Les deux fichiers clés
cat /etc/apt/apt.conf.d/20auto-upgrades
# APT::Periodic::Update-Package-Lists "1";
# APT::Periodic::Unattended-Upgrade "1";
```

Le comportement fin se règle dans `/etc/apt/apt.conf.d/50unattended-upgrades`. Par défaut, seules les origines de sécurité sont autorisées. Les options utiles :

```text
// Recevoir un courriel en cas d'erreur seulement
Unattended-Upgrade::Mail "admin@example.org";
Unattended-Upgrade::MailReport "only-on-error";
// Nettoyer les noyaux et dépendances inutiles
Unattended-Upgrade::Remove-Unused-Kernel-Packages "true";
Unattended-Upgrade::Remove-Unused-Dependencies "true";
// Redémarrer automatiquement si nécessaire, à une heure choisie
Unattended-Upgrade::Automatic-Reboot "false";
Unattended-Upgrade::Automatic-Reboot-Time "03:30";
// Ne jamais mettre à jour automatiquement certains paquets
Unattended-Upgrade::Package-Blacklist { "postgresql-.*"; };
```

On teste la configuration sans rien installer, puis on consulte les journaux :

```bash
sudo unattended-upgrade --dry-run --debug
less /var/log/unattended-upgrades/unattended-upgrades.log
```

### dnf-automatic sur RHEL et dérivés

```bash
sudo dnf install dnf-automatic
# Dans /etc/dnf/automatic.conf :
#   [commands]
#   upgrade_type = security
#   apply_updates = yes
sudo systemctl enable --now dnf-automatic.timer
systemctl list-timers dnf-automatic.timer
```

Le déclenchement est assuré par un **timer systemd**, notion que tu approfondiras au chapitre 2.

<WarningCallout>
« Automatique » ne veut pas dire « sans surveillance ». Une mise à jour peut échouer silencieusement (disque plein, dépôt injoignable, conflit). Supervise l'âge de la dernière mise à jour réussie et le nombre de correctifs de sécurité en attente : c'est une métrique que le chapitre 7 t'apprendra à exposer.
</WarningCallout>

### Redémarrer : quand et comment

Mettre à jour un paquet ne suffit pas toujours : un service déjà démarré garde en mémoire l'ancienne version d'une bibliothèque, et un nouveau noyau n'est actif qu'après redémarrage.

```bash
# Debian/Ubuntu : un redémarrage est-il requis ?
cat /var/run/reboot-required 2>/dev/null
cat /var/run/reboot-required.pkgs 2>/dev/null
# needrestart liste (et peut redémarrer) les services utilisant d'anciennes bibliothèques
sudo needrestart -r l

# RHEL et dérivés (paquet dnf-utils / yum-utils)
sudo dnf needs-restarting -r      # code retour 1 si redémarrage nécessaire
sudo dnf needs-restarting -s      # services à redémarrer
```

Sur Ubuntu Server 24.04, `needrestart` est installé par défaut et redémarre automatiquement les services concernés après une mise à jour. Pour le noyau, les solutions de *live patching* (Canonical Livepatch avec Ubuntu Pro, kpatch sur RHEL) appliquent certains correctifs critiques sans redémarrage, mais elles ne remplacent pas un redémarrage planifié régulier.

La bonne pratique consiste à définir une **fenêtre de maintenance** (par exemple un créneau mensuel la nuit), annoncée aux utilisateurs, et à redémarrer les serveurs redondants l'un après l'autre pour ne jamais interrompre le service.

## Montées de version majeures

Tous les deux à quatre ans, il faut passer à la version majeure suivante. Les méthodes officielles :

- **Debian** : remplacer le nom de version dans les sources (`bookworm` par `trixie`), puis `apt update`, `apt upgrade --without-new-pkgs`, `apt full-upgrade`, en suivant pas à pas le chapitre « mise à niveau » des notes de publication.
- **Ubuntu** : `do-release-upgrade`, qui ne propose la nouvelle LTS aux serveurs LTS qu'après sa première version de maintenance (par exemple 26.04.1).
- **RHEL** : l'outil **Leapp** (`leapp preupgrade` puis `leapp upgrade`) gère le passage de RHEL 9 à 10 ; AlmaLinux propose son équivalent ELevate.

En production, on préfère souvent **reconstruire** un serveur neuf dans la nouvelle version, migrer les données et basculer, plutôt que de mettre à niveau en place. C'est plus propre et le retour arrière est trivial : l'ancien serveur est toujours là. Dans tous les cas : instantané (snapshot) ou sauvegarde vérifiée avant de commencer, accès console hors bande disponible, et test préalable sur un serveur de recette.

## Erreurs fréquentes

- **Installer « tout au cas où »** : chaque service inutile est une vulnérabilité potentielle et un paquet à mettre à jour.
- **Ajouter un dépôt tiers sans `Signed-By`** ni documentation, puis oublier qu'il existe.
- **Geler un paquet et l'oublier** : un `apt-mark hold` posé pour une migration bloque aussi ses correctifs de sécurité pendant des mois.
- **Lancer une mise à niveau majeure en SSH sans console de secours** ni instantané.
- **Ne jamais redémarrer** : un serveur avec 600 jours d'uptime tourne avec un noyau vulnérable, quelle que soit la fréquence des `apt upgrade`.
- **Utiliser CentOS Stream ou une version non-LTS** pour un serveur de production à longue durée de vie.

## Lab — Mise en pratique

**Environnement** : une machine virtuelle Debian 13 ou Ubuntu 24.04 LTS avec un compte disposant de sudo (VirtualBox, KVM, Proxmox ou un petit VPS). Le terminal web Nyx est un conteneur sans systemd : ces manipulations se font dans une vraie VM. Si tu disposes aussi d'une VM AlmaLinux ou Rocky 10, refais les étapes dnf.

<Steps steps={[
  { title: "Identifier le système", description: "Relève la distribution, sa version, le noyau et le nom d'hôte. Note la date de fin de support officielle de cette version dans un fichier d'inventaire.", code: "cat /etc/os-release\nuname -r\nhostnamectl\necho \"$(hostname);$(. /etc/os-release; echo $PRETTY_NAME);$(uname -r)\" | tee -a ~/inventaire.csv" },
  { title: "Inspecter les dépôts", description: "Affiche les sources apt au format deb822 et repère le dépôt de sécurité et la clé qui le signe.", code: "ls /etc/apt/sources.list.d/\ncat /etc/apt/sources.list.d/*.sources\napt policy openssl" },
  { title: "Simuler puis appliquer les mises à jour", description: "Liste les mises à jour disponibles, simule une mise à jour complète pour voir ce qui serait ajouté ou retiré, puis applique-la.", code: "sudo apt update\napt list --upgradable\nsudo apt full-upgrade -s | tail -n 20\nsudo apt full-upgrade -y" },
  { title: "Geler et dégeler un paquet", description: "Gèle un paquet, vérifie qu'il est exclu des mises à jour, puis retire le gel pour ne pas bloquer ses correctifs.", code: "sudo apt-mark hold curl\napt-mark showhold\nsudo apt-mark unhold curl" },
  { title: "Vérifier l'intégrité d'un paquet", description: "Retrouve le paquet qui fournit le démon SSH et vérifie que ses fichiers n'ont pas été modifiés. Aucune sortie signifie aucune différence.", code: "dpkg -S \"$(command -v sshd || echo /usr/sbin/sshd)\"\nsudo dpkg --verify openssh-server && echo 'fichiers conformes'" },
  { title: "Activer les mises à jour automatiques de sécurité", description: "Installe et active unattended-upgrades, puis teste la configuration en simulation.", code: "sudo apt install -y unattended-upgrades apt-listchanges\nsudo dpkg-reconfigure -plow unattended-upgrades\ncat /etc/apt/apt.conf.d/20auto-upgrades\nsudo unattended-upgrade --dry-run --debug 2>&1 | tail -n 15" },
  { title: "Savoir s'il faut redémarrer", description: "Vérifie si un redémarrage est requis et quels services utilisent encore d'anciennes bibliothèques.", code: "ls /var/run/reboot-required* 2>/dev/null && cat /var/run/reboot-required.pkgs || echo 'pas de redemarrage requis'\nsudo apt install -y needrestart\nsudo needrestart -r l" },
  { title: "Lire l'historique", description: "Retrouve dans l'historique apt les dernières opérations : date, commande et paquets mis à jour.", code: "tail -n 30 /var/log/apt/history.log" },
  { title: "Équivalent dnf (VM AlmaLinux ou Rocky, facultatif)", description: "Liste les correctifs de sécurité, consulte l'historique des transactions et active dnf-automatic.", code: "dnf updateinfo list --security\nsudo dnf upgrade --security -y\ndnf history | head\nsudo dnf install -y dnf-automatic\nsudo sed -i 's/^apply_updates.*/apply_updates = yes/' /etc/dnf/automatic.conf\nsudo systemctl enable --now dnf-automatic.timer\nsudo dnf needs-restarting -r" }
]} />

## À retenir

- Le métier de sysadmin, c'est le MCO et le MCS : installer, corriger, surveiller, sauvegarder, gérer les accès, automatiser et documenter.
- Pour un serveur, on choisit une distribution d'abord pour la durée de son support de sécurité : Debian stable, Ubuntu LTS, RHEL ou un dérivé compatible.
- Un serveur suit un cycle de vie : provisionnement, installation minimale, post-installation, production, MCO, montée de version, décommissionnement avec effacement des données.
- Les dépôts apt sont au format deb822 dans `/etc/apt/sources.list.d/` ; chaque dépôt tiers doit être lié à sa clé par `Signed-By`.
- `apt-mark hold` et `dnf versionlock` gèlent une version ; un gel oublié bloque aussi les correctifs.
- `dpkg --verify` et `rpm -V` détectent les fichiers d'un paquet modifiés hors mise à jour.
- unattended-upgrades et dnf-automatic appliquent les correctifs de sécurité ; il faut quand même superviser leur réussite et planifier les redémarrages.
- Debian 13 met `/tmp` en tmpfs et ne lit plus `/etc/sysctl.conf` : lis toujours les notes de version.

## Questions de révision

1. Quelle différence fais-tu entre MCO et MCS, et quelles tâches relèvent de chacun ?
2. Pourquoi une distribution stable gèle-t-elle les versions des logiciels, et en quoi est-ce un avantage pour un serveur ?
3. Quelles sont les durées de support approximatives de Debian 13, d'Ubuntu 24.04 LTS et de RHEL 10 ?
4. Pourquoi ne choisit-on pas CentOS Stream pour un serveur de production stable ?
5. Que contient le champ `Signed-By` d'une source apt et quel risque limite-t-il ?
6. Quelle différence y a-t-il entre `apt upgrade` et `apt full-upgrade` ?
7. Comment appliquer uniquement les correctifs de sécurité sur un serveur RHEL ?
8. Comment savoir, sur Debian et sur RHEL, si un redémarrage est nécessaire après une mise à jour ?
9. Quelles étapes doit comporter le décommissionnement d'un serveur, et qu'est-ce qu'un serveur zombie ?
10. Pourquoi préfère-t-on souvent reconstruire un serveur plutôt que de le mettre à niveau en place ?
