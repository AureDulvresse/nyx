---
title: Comptes, sudo, PAM et élévation de privilèges
chapter: 6
course: linux
difficulty: intermediate
duration: 65
tags: [linux, utilisateurs, sudo, pam, privesc, shadow]
ceh_modules: ["Module 06 - System Hacking"]
objectives:
  - Lire et administrer les comptes et les groupes (/etc/passwd, /etc/shadow, /etc/group)
  - Configurer sudo de façon sûre et interpréter la sortie de sudo -l
  - Comprendre le fonctionnement de PAM et ses usages défensifs
  - Appliquer une méthodologie d'énumération pour l'élévation de privilèges locale, et les parades associées
---

## Introduction

Obtenir un premier accès à une machine Linux ne donne presque jamais d'emblée les pleins pouvoirs : on arrive le plus souvent sous l'identité d'un service (`www-data` pour un serveur web) ou d'un utilisateur ordinaire. L'**élévation de privilèges** (privilege escalation, souvent abrégé privesc) est l'étape qui transforme cet accès limité en contrôle total, en exploitant une erreur de configuration ou une vulnérabilité locale. C'est une phase centrale des examens pratiques comme l'OSCP+, et un sujet majeur d'audit pour les défenseurs.

Les chapitres précédents ont posé plusieurs pièces du puzzle : les binaires SUID et les capabilities (chapitre 2), les tâches planifiées et les services (chapitre 3), le détournement de `PATH` (chapitre 4). Ce chapitre les assemble autour de ce qui gouverne réellement les privilèges : les **comptes**, les **groupes**, **sudo** et **PAM**. À la fin, tu sauras lire les fichiers de comptes, configurer sudo sans ouvrir de brèche, comprendre la pile d'authentification PAM, et dérouler une méthodologie d'énumération complète — en sachant, pour chaque vecteur, comment le défenseur le ferme.

<LegalCallout>
Les techniques d'élévation de privilèges de ce chapitre ne s'appliquent qu'aux labs Nyx, à tes propres machines ou dans le cadre d'une mission de test d'intrusion couverte par une autorisation écrite précisant le périmètre. Hors de ce cadre, l'accès et le maintien frauduleux dans un système sont des infractions pénales dans la plupart des pays.
</LegalCallout>

## Les comptes : /etc/passwd, /etc/shadow, /etc/group

### /etc/passwd : l'annuaire des comptes

Le fichier `/etc/passwd` décrit chaque compte sur une ligne de sept champs séparés par des deux-points. Il est **lisible par tous**, car de nombreux programmes ont besoin de traduire un UID en nom.

```text
kali:x:1000:1000:Kali,,,:/home/kali:/usr/bin/zsh
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
```

| Champ | Exemple | Signification |
| --- | --- | --- |
| 1 | `kali` | Nom du compte |
| 2 | `x` | Mot de passe : `x` signifie « voir /etc/shadow » |
| 3 | `1000` | UID (0 = root, quel que soit le nom) |
| 4 | `1000` | GID du groupe principal |
| 5 | `Kali,,,` | Commentaire (nom complet, champ GECOS) |
| 6 | `/home/kali` | Répertoire personnel |
| 7 | `/usr/bin/zsh` | Shell de connexion (`nologin` ou `false` = pas de session interactive) |

Deux détails ont une portée directe en sécurité. D'abord, c'est l'**UID 0** qui fait root, pas le nom : un second compte avec l'UID 0, même nommé `support`, est un administrateur complet — et un grand classique de la persistance. Ensuite, si le deuxième champ contient une empreinte au lieu de `x`, c'est elle qui est utilisée ; un fichier `/etc/passwd` modifiable par un utilisateur ordinaire équivaut donc à un accès root.

```bash
# Comptes ayant l'UID 0 (il ne devrait y avoir que root)
awk -F: '$3 == 0 {print $1}' /etc/passwd

# Comptes disposant d'un shell interactif
grep -Ev 'nologin|false' /etc/passwd
```

### /etc/shadow : les empreintes de mots de passe

Le fichier `/etc/shadow` contient les empreintes (hashes) des mots de passe et leurs règles d'expiration. Il n'est lisible que par root et le groupe `shadow`. Le deuxième champ a la forme `$id$paramètres$sel$empreinte`, où l'identifiant indique l'algorithme :

| Préfixe | Algorithme | Commentaire |
| --- | --- | --- |
| `$y$` | yescrypt | Défaut sur Debian (depuis la version 11), Kali, Ubuntu récents ; volontairement coûteux à calculer |
| `$6$` | SHA-512 crypt | Encore très répandu sur les systèmes plus anciens |
| `$5$` | SHA-256 crypt | Rare |
| `$1$` | MD5 crypt | Obsolète : à remplacer dès qu'on le rencontre |
| `!` ou `*` | — | Compte verrouillé ou sans mot de passe utilisable |

Le **sel** (salt) est une valeur aléatoire propre à chaque compte : deux utilisateurs ayant le même mot de passe obtiennent des empreintes différentes, ce qui empêche l'usage de tables précalculées. Un algorithme lent comme yescrypt multiplie par ailleurs le coût de chaque essai lors d'une attaque par dictionnaire hors ligne. Si un attaquant obtient une copie de `/etc/shadow`, la robustesse des mots de passe devient la dernière ligne de défense.

<AuditCallout>
En audit, trois vérifications rapides sur les comptes : aucun compte autre que root avec l'UID 0, aucun compte avec un champ de mot de passe vide dans `/etc/shadow`, et aucun algorithme obsolète (`$1$`). Les droits de `/etc/passwd` (644), `/etc/shadow` (640, groupe `shadow`) et `/etc/sudoers` (440) font partie des contrôles des CIS Benchmarks.
</AuditCallout>

### Groupes : des privilèges qui ne disent pas leur nom

Un utilisateur appartient à un groupe principal et à des groupes secondaires, listés dans `/etc/group`. Certains groupes confèrent, de fait, des privilèges proches de root. Les connaître est indispensable des deux côtés.

| Groupe | Ce qu'il permet | Pourquoi c'est sensible |
| --- | --- | --- |
| `sudo` (Debian, Kali) / `wheel` (RHEL) | Utiliser sudo pour toute commande | Équivaut à root, protégé par le mot de passe de l'utilisateur |
| `docker` | Piloter le démon Docker | Permet de lancer un conteneur qui monte la racine de l'hôte : équivalent root |
| `lxd` / `incus` | Piloter les conteneurs système | Même risque que `docker` |
| `disk` | Accès brut aux disques (`/dev/sda`) | Lecture de n'importe quel fichier, y compris `/etc/shadow` |
| `adm` | Lire la plupart des journaux | Fuite d'informations (commandes, adresses, parfois secrets) |
| `shadow` | Lire `/etc/shadow` | Accès aux empreintes de mots de passe |

```bash
# Groupes de l'utilisateur courant, puis membres de groupes sensibles
id
getent group sudo docker adm
```

<WarningCallout>
Ajouter un développeur au groupe `docker` « pour lui éviter de taper sudo » revient à lui donner root sans journalisation sudo. C'est l'une des erreurs de configuration les plus fréquentes en entreprise. Préfère le mode rootless de Docker ou une règle sudo précise.
</WarningCallout>

### Administrer les comptes

```bash
# Créer un utilisateur avec répertoire personnel et shell Bash
sudo useradd -m -s /bin/bash analyste
sudo passwd analyste

# Ajouter à un groupe secondaire (-a est crucial : sans lui, les autres groupes sont retirés)
sudo usermod -aG adm analyste

# Verrouiller un compte, puis consulter et imposer l'expiration du mot de passe
sudo passwd -l ancien_stagiaire
sudo chage -l analyste
sudo chage -M 90 analyste

# Supprimer un compte et son répertoire personnel
sudo userdel -r ancien_stagiaire
```

Sur Debian et Kali, `adduser` est une surcouche interactive plus conviviale de `useradd`. L'oubli du `-a` dans `usermod -aG` est un piège classique : `usermod -G adm analyste` remplace tous les groupes secondaires de l'utilisateur par le seul groupe `adm`, ce qui peut lui retirer son accès sudo.

## sudo : déléguer sans tout donner

### su et sudo

`su` (substitute user) ouvre une session sous une autre identité, en demandant **le mot de passe du compte cible** : pour devenir root, il faut connaître le mot de passe de root. `sudo` exécute une commande sous une autre identité en demandant **le mot de passe de l'utilisateur lui-même**, et seulement si une règle l'y autorise. Cette différence change tout : sudo permet de déléguer des droits précis sans partager le mot de passe root, et chaque commande est journalisée avec l'identité réelle de son auteur.

### Lire et écrire une règle sudoers

Les règles vivent dans `/etc/sudoers` et, de préférence, dans des fichiers séparés de `/etc/sudoers.d/`. On ne les édite **jamais** directement avec un éditeur ordinaire, mais avec `visudo`, qui vérifie la syntaxe avant d'enregistrer : une erreur dans ce fichier peut priver tout le monde de sudo.

```text
# Syntaxe : qui  machines=(identité cible)  [options:] commandes
%sudo      ALL=(ALL:ALL) ALL
analyste   ALL=(root) /usr/bin/systemctl restart nginx
backup     ALL=(root) NOPASSWD: /usr/local/bin/sauvegarde.sh
```

La première ligne donne tous les droits aux membres du groupe `sudo`. La deuxième n'autorise `analyste` qu'à redémarrer nginx : c'est le **moindre privilège** appliqué. La troisième permet au compte `backup` de lancer un script sans mot de passe, ce qui est acceptable **à condition** que ce script et son répertoire ne soient modifiables que par root.

```bash
# Créer une règle dans un fichier dédié, avec vérification de syntaxe
sudo visudo -f /etc/sudoers.d/analyste

# Vérifier la syntaxe de toute la configuration sudo
sudo visudo -c

# Ce que l'utilisateur courant a le droit de faire
sudo -l
```

### Les erreurs de configuration qui ouvrent la porte

`sudo -l` est la première commande qu'un pentesteur tape après `id`. Sa sortie se lit avec un œil critique, car plusieurs configurations en apparence restreintes donnent en réalité un shell root :

- **Un programme capable de lancer d'autres commandes** : éditeurs (`vim`, `nano`), paginateurs (`less`, `man`), interpréteurs (`python3`, `perl`), outils comme `find`, `awk` ou `tar`. Autoriser `sudo vim` revient à autoriser un shell root, car vim sait exécuter une commande. GTFOBins documente ces cas dans sa section « Sudo ».
- **Un script modifiable** : si la règle autorise `/home/backup/script.sh` et que l'utilisateur peut modifier ce fichier (ou son répertoire), il y écrit ce qu'il veut.
- **Les jokers** : `/usr/bin/cat /var/log/*` semble limité aux journaux, mais le joker accepte aussi un chemin comme `/var/log/../../etc/shadow`.
- **La conservation de variables d'environnement** : une option `env_keep` qui conserve `LD_PRELOAD` ou `PYTHONPATH` permet d'injecter du code dans la commande autorisée.
- **`NOPASSWD` généralisé** : `ALL=(ALL) NOPASSWD: ALL` signifie qu'un attaquant qui vole une session de cet utilisateur devient root sans rien connaître.

```mermaid
flowchart TD
    A["sudo -l"] --> B{"Règle trouvée ?"}
    B -->|"(ALL) ALL"| C["Root avec le mot de passe de l'utilisateur"]
    B -->|"Binaire précis"| D{"Le binaire peut-il lancer une commande ?"}
    D -->|"Oui : vim, less, find..."| E["Vecteur : vérifier GTFOBins, section Sudo"]
    D -->|"Non"| F{"Le fichier ou son dossier est-il modifiable ?"}
    F -->|"Oui"| G["Vecteur : script modifiable"]
    F -->|"Non"| H["Vérifier jokers, env_keep, version de sudo"]
```

### sudo lui-même peut être vulnérable

sudo est un programme SUID root complexe, et il a connu des failles critiques. **Baron Samedit** (CVE-2021-3156) permettait à n'importe quel utilisateur local de devenir root sur la plupart des distributions de l'époque. En 2025, la faille **CVE-2025-32463** touchait l'option `--chroot` (`-R`) des versions 1.9.14 à 1.9.17 : un utilisateur local pouvait obtenir root même sans aucune règle sudoers. Elle est corrigée depuis sudo 1.9.17p1 (juin 2025), version dans laquelle l'option chroot a été déclarée obsolète. La leçon est double : la version de sudo (`sudo -V`) fait partie de l'énumération, et la mise à jour régulière des paquets est une défense de premier ordre. Les distributions rétroportent souvent les correctifs sans changer le numéro de version principal : on vérifie donc le bulletin de sécurité de sa distribution plutôt que le seul numéro amont.

<TipCallout>
Certaines distributions remplacent progressivement sudo par **sudo-rs**, une réécriture en Rust compatible avec la syntaxe sudoers, conçue pour éliminer les erreurs de gestion mémoire responsables de plusieurs failles historiques. Les commandes et les règles de ce chapitre restent valables.
</TipCallout>

## PAM : la pile d'authentification

### Le principe

**PAM** (Pluggable Authentication Modules) est la couche qui décide comment un programme authentifie un utilisateur. Au lieu que `login`, `sshd`, `su` ou `sudo` implémentent chacun leur propre vérification de mot de passe, ils délèguent cette tâche à PAM, qui enchaîne des **modules** selon un fichier de configuration par service dans `/etc/pam.d/`. C'est ce qui permet d'ajouter une authentification à deux facteurs ou un verrouillage après échecs à tout le système sans modifier les programmes.

Chaque ligne d'un fichier PAM associe un **type**, un **contrôle** et un **module** :

| Type | Rôle |
| --- | --- |
| `auth` | Vérifier l'identité (mot de passe, clé, second facteur) |
| `account` | Vérifier que le compte a le droit de se connecter (expiration, horaires) |
| `password` | Gérer le changement de mot de passe (règles de complexité) |
| `session` | Préparer et clore la session (journalisation, limites, montages) |

| Contrôle | Effet |
| --- | --- |
| `required` | Doit réussir ; en cas d'échec, la pile continue mais le résultat final sera un refus |
| `requisite` | Doit réussir ; en cas d'échec, refus immédiat |
| `sufficient` | Si le module réussit (et rien d'obligatoire n'a échoué avant), accès accordé immédiatement |
| `optional` | Ne compte que s'il est le seul module de son type |

```bash
# Voir la configuration PAM commune et celle de sshd
cat /etc/pam.d/common-auth
cat /etc/pam.d/sshd
```

### Usages défensifs

Deux modules sont des classiques du durcissement. `pam_faillock` verrouille temporairement un compte après plusieurs échecs (réglages dans `/etc/security/faillock.conf`), ce qui ralentit le bruteforce local ; la commande `faillock --user analyste` affiche le compteur, et `faillock --user analyste --reset` le remet à zéro. `pam_pwquality` impose une politique de complexité lors du changement de mot de passe (`/etc/security/pwquality.conf`). L'ajout d'un second facteur, par exemple un code TOTP via un module dédié, se fait également par PAM.

### PAM vu par l'attaquant

Parce que PAM voit passer chaque mot de passe en clair, c'est aussi une cible de **persistance** : un attaquant root peut remplacer un module (par exemple `pam_unix.so`) par une version piégée qui accepte un mot de passe universel ou enregistre les identifiants saisis. La détection repose sur l'intégrité : les modules légitimes proviennent de paquets, et `dpkg --verify` signale tout fichier dont l'empreinte ne correspond plus à celle du paquet.

```bash
# Vérifier l'intégrité des fichiers du paquet qui fournit les modules PAM
dpkg -S pam_unix.so
sudo dpkg --verify libpam-modules
```

Une sortie vide signifie que tous les fichiers sont conformes ; une ligne commençant par `??5` signale un fichier dont le contenu a changé.

## Méthodologie d'élévation de privilèges

### Énumérer avant d'exploiter

L'élévation de privilèges se gagne rarement avec un exploit spectaculaire, presque toujours avec une **énumération méthodique**. L'idée est de dresser l'inventaire de tout ce qui s'exécute avec plus de droits que toi et que tu peux influencer. Le schéma ci-dessous reprend, dans un ordre pratique, les vecteurs vus dans tout le cours.

```mermaid
flowchart LR
    A["Identité : id, groupes"] --> B["sudo -l et version de sudo"]
    B --> C["SUID, SGID, capabilities (ch. 2)"]
    C --> D["Cron, timers, services (ch. 3)"]
    D --> E["Fichiers modifiables et PATH (ch. 4)"]
    E --> F["Secrets : historiques, configurations, clés"]
    F --> G["Services internes : ss -tlnp"]
    G --> H["Noyau et paquets : versions et CVE"]
```

| Vecteur | Commande d'énumération | Ce qu'on cherche |
| --- | --- | --- |
| Identité et groupes | `id` | Groupes sensibles (`docker`, `lxd`, `disk`, `adm`) |
| sudo | `sudo -l` ; `sudo -V` | Règles trop larges, binaires détournables, version vulnérable |
| SUID et capabilities | `find / -perm -4000 -type f 2>/dev/null` ; `getcap -r / 2>/dev/null` | Binaire non standard, interpréteur avec `cap_setuid` |
| Tâches planifiées | `cat /etc/crontab` ; `systemctl list-timers --all` | Script lancé par root mais modifiable par toi |
| Fichiers sensibles modifiables | `find /etc -writable -type f 2>/dev/null` | `/etc/passwd`, unité systemd ou script de service modifiable |
| Secrets | `grep -ri "password" /etc /opt /var/www 2>/dev/null` | Mots de passe réutilisés, clés SSH, fichiers `.env` |
| Historique | `cat ~/.bash_history` | Commandes contenant des identifiants |
| Services internes | `ss -tlnp` | Base de données ou panneau d'administration n'écoutant que sur 127.0.0.1 |
| Noyau | `uname -r` ; `cat /etc/os-release` | Version ancienne affectée par une faille publique connue |

### Les failles du noyau et des composants système

Quand aucune erreur de configuration n'apparaît, reste la piste des **vulnérabilités logicielles** d'un composant privilégié. Quelques noms reviennent dans toutes les formations, parce qu'ils ont touché presque toutes les distributions : **PwnKit** (CVE-2021-4034, dans `pkexec` de polkit), **Dirty Pipe** (CVE-2022-0847, dans le noyau à partir de la version 5.8, avant correctif), **Looney Tunables** (CVE-2023-4911, dans le chargeur dynamique de la glibc). Toutes sont corrigées depuis longtemps par les mises à jour des distributions ; elles ne concernent que des systèmes non maintenus. En mission, l'exploitation d'une faille noyau se manie avec prudence : elle peut faire planter la machine cible, ce qui doit être convenu avec le client avant toute tentative.

### Automatiser l'énumération

Des scripts comme **LinPEAS** (projet PEASS-ng) déroulent automatiquement des centaines de vérifications et colorent les résultats les plus prometteurs. Ils font gagner un temps précieux, mais ne remplacent pas la compréhension : ils produisent beaucoup de faux positifs, et un analyste doit savoir confirmer manuellement chaque piste. Leur exécution est par ailleurs très bruyante et facilement repérée par un EDR ; en mission discrète, l'énumération manuelle ciblée reste préférable.

<CehCallout>
L'élévation de privilèges sous Linux occupe une place importante du module System Hacking du CEH et de l'examen OSCP+. Attends-toi à devoir lire une sortie de `sudo -l`, repérer un groupe sensible dans `id`, identifier un script cron modifiable et associer une version de noyau à une vulnérabilité connue. Le rapport doit aussi proposer la correction de chaque vecteur exploité.
</CehCallout>

## Défense : fermer chaque vecteur

<AttackDefenseTable rows={[
  { phase: "Énumération des comptes", attack: "Lire /etc/passwd pour repérer les comptes à shell et un éventuel second UID 0", defense: "Supprimer les comptes inutiles, shell nologin pour les comptes de service, contrôle régulier des UID 0" },
  { phase: "Abus de sudo", attack: "Exploiter une règle autorisant un éditeur, un interpréteur ou un script modifiable", defense: "Règles sudo limitées à des commandes précises, scripts appartenant à root en 755, pas de NOPASSWD généralisé" },
  { phase: "Groupes sensibles", attack: "Utiliser l'appartenance au groupe docker pour monter la racine de l'hôte", defense: "Réserver docker et lxd aux administrateurs, préférer Docker rootless" },
  { phase: "Vulnérabilités locales", attack: "Exploiter une faille connue de sudo, polkit ou du noyau sur un système non mis à jour", defense: "Mises à jour de sécurité automatiques (unattended-upgrades) et inventaire des versions" },
  { phase: "Persistance", attack: "Remplacer un module PAM pour accepter un mot de passe universel", defense: "Vérification d'intégrité (dpkg --verify, AIDE) et surveillance de /etc/pam.d et des modules PAM installés" }
]} />

Côté organisation, ces mesures relèvent de la gestion des droits d'accès à privilèges (contrôle A.8.2 de l'ISO/IEC 27001:2022), de l'authentification sécurisée (A.8.5) et de la gestion des vulnérabilités techniques (A.8.8). Une revue périodique des membres des groupes `sudo`, `docker` et `adm`, ainsi que du contenu de `/etc/sudoers.d/`, est une mesure simple et très efficace.

## Erreurs fréquentes

- **Éditer `/etc/sudoers` sans `visudo`** : une faute de syntaxe peut rendre sudo inutilisable pour tout le monde.
- **Oublier `-a` dans `usermod -aG`** : l'utilisateur perd tous ses autres groupes secondaires, parfois son accès sudo.
- **Croire qu'une règle sudo sur un seul binaire est forcément sûre** : un éditeur ou un interpréteur autorisé équivaut à un shell root.
- **Considérer le groupe `docker` comme anodin** : c'est un équivalent root sans trace sudo.
- **Tenter un exploit noyau sans accord du client** : un plantage de production engage ta responsabilité.
- **S'en remettre aveuglément à LinPEAS** : chaque résultat se confirme manuellement avant d'être rapporté.

## Angle offensif et défensif

Côté attaquant, la démarche est systématique : identité et groupes, `sudo -l`, binaires privilégiés, tâches planifiées, fichiers modifiables, secrets, services internes, puis version du noyau. On commence par les vecteurs fiables et silencieux (configuration) avant d'envisager les vecteurs risqués (failles du noyau). Chaque vecteur trouvé est documenté avec sa preuve et sa correction.

Côté défenseur, la même liste devient un plan de durcissement : moindre privilège dans sudo, groupes sensibles réservés, scripts privilégiés intouchables, mises à jour automatiques, intégrité des fichiers critiques. Et puisque l'on ne bloque jamais tout, la journalisation des usages de sudo et des modifications de comptes, détaillée au chapitre suivant, permet de détecter l'élévation qui aurait échappé aux protections.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell). Tu vas créer un utilisateur, lui donner une règle sudo volontairement trop large, constater le problème depuis son point de vue, puis corriger.

<Steps steps={[
  { title: "Lire les fichiers de comptes", description: "Repère les comptes ayant l'UID 0 et ceux disposant d'un shell interactif, puis observe l'algorithme utilisé dans /etc/shadow.", code: "awk -F: '$3 == 0 {print $1}' /etc/passwd\ngrep -Ev 'nologin|false' /etc/passwd\nsudo cut -d: -f1,2 /etc/shadow | head -5" },
  { title: "Créer un compte de test", description: "Crée l'utilisateur stagiaire avec un répertoire personnel et un shell Bash, puis vérifie son identité et ses groupes.", code: "sudo useradd -m -s /bin/bash stagiaire\nid stagiaire\ngetent passwd stagiaire" },
  { title: "Écrire une règle sudo trop large", description: "Autorise stagiaire à lancer less en root sans mot de passe, puis vérifie la syntaxe avec visudo.", code: "echo 'stagiaire ALL=(root) NOPASSWD: /usr/bin/less' | sudo tee /etc/sudoers.d/stagiaire\nsudo chmod 440 /etc/sudoers.d/stagiaire\nsudo visudo -c" },
  { title: "Énumérer comme l'attaquant", description: "Depuis le compte stagiaire, affiche les droits sudo. Cherche ensuite less dans la section Sudo de GTFOBins pour comprendre pourquoi cette règle équivaut à un shell root.", code: "su - stagiaire -c 'sudo -l'" },
  { title: "Corriger la règle", description: "Remplace la règle par une commande précise et non détournable, puis vérifie de nouveau ce que voit stagiaire.", code: "echo 'stagiaire ALL=(root) NOPASSWD: /usr/bin/id' | sudo tee /etc/sudoers.d/stagiaire\nsudo visudo -c\nsu - stagiaire -c 'sudo -l'" },
  { title: "Gérer le cycle de vie du mot de passe", description: "Impose une expiration à 90 jours, consulte les paramètres, puis verrouille le compte et observe le ! ajouté dans /etc/shadow.", code: "sudo chage -M 90 stagiaire\nsudo chage -l stagiaire\nsudo passwd -l stagiaire\nsudo grep stagiaire /etc/shadow" },
  { title: "Énumérer les vecteurs courants", description: "Déroule une mini-énumération : groupes, fichiers de /etc modifiables, versions de sudo et du noyau.", code: "id\nfind /etc -writable -type f 2>/dev/null\nsudo -V | head -1\nuname -r" },
  { title: "Vérifier l'intégrité des modules PAM", description: "Identifie le paquet qui fournit pam_unix.so et contrôle que ses fichiers n'ont pas été modifiés. Une sortie vide signifie que tout est conforme.", code: "dpkg -S pam_unix.so\ndpkg --verify libpam-modules" },
  { title: "Nettoyer", description: "Supprime la règle sudo et le compte de test.", code: "sudo rm -f /etc/sudoers.d/stagiaire\nsudo userdel -r stagiaire" }
]} />

## À retenir

- C'est l'UID 0 qui fait root, pas le nom ; un second compte UID 0 ou un `/etc/passwd` modifiable équivaut à un accès root.
- `/etc/shadow` stocke des empreintes salées ; `$y$` (yescrypt) est le défaut moderne, `$1$` (MD5) est obsolète.
- Les groupes `sudo`, `docker`, `lxd`, `disk`, `adm` et `shadow` confèrent des privilèges importants, parfois équivalents à root.
- `su` demande le mot de passe du compte cible, `sudo` celui de l'utilisateur et journalise chaque commande.
- On édite les règles sudo avec `visudo`, dans `/etc/sudoers.d/` ; un éditeur, un interpréteur, un joker ou un script modifiable dans une règle sudo est un vecteur d'élévation.
- PAM enchaîne des modules `auth`, `account`, `password`, `session` ; `pam_faillock` et `pam_pwquality` sont des classiques du durcissement, et `dpkg --verify` détecte un module modifié.
- L'élévation de privilèges commence par une énumération méthodique : identité, sudo, SUID et capabilities, cron et timers, fichiers modifiables, secrets, services internes, noyau.
- Les failles connues (Baron Samedit, PwnKit, Dirty Pipe, CVE-2025-32463) rappellent que la mise à jour régulière est une défense essentielle.

## Questions de révision

1. Que contiennent les sept champs d'une ligne de `/etc/passwd`, et quel champ détermine réellement les droits root ?
2. Que signifie le préfixe `$y$` dans `/etc/shadow`, et à quoi sert le sel ?
3. Pourquoi l'appartenance au groupe `docker` est-elle considérée comme équivalente à un accès root ?
4. Quelle est la différence entre `su` et `sudo` en matière de mot de passe demandé et de traçabilité ?
5. Pourquoi faut-il toujours modifier les règles sudo avec `visudo` ?
6. Pourquoi une règle sudo autorisant `vim` ou `less` est-elle dangereuse ?
7. Quels sont les quatre types de modules PAM, et quel module verrouille un compte après plusieurs échecs ?
8. Quelles sont les grandes étapes d'une énumération d'élévation de privilèges sous Linux ?
9. Que risque-t-on à oublier l'option `-a` dans `usermod -aG` ?
10. Quelles versions de sudo étaient touchées par CVE-2025-32463, et quelle est la meilleure défense contre ce type de faille ?
