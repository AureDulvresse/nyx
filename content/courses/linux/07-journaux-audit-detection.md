---
title: Journaux, audit et détection
chapter: 7
course: linux
difficulty: intermediate
duration: 60
tags: [linux, journald, logs, auditd, detection, forensics]
ceh_modules: ["Module 06 - System Hacking"]
objectives:
  - Savoir où Linux enregistre ses événements (journald, rsyslog, fichiers de /var/log, connexions)
  - Interroger efficacement le journal systemd avec journalctl et ses filtres
  - Mettre en place des règles auditd pour tracer les fichiers sensibles et les commandes
  - Repérer les signes d'effacement de traces et protéger les journaux par la centralisation
---

## Introduction

Tout ce qui précède dans ce cours — permissions, services, sudo, pare-feu — vise à empêcher une intrusion. Mais aucune défense n'est parfaite, et la question décisive devient : **saura-t-on qu'une intrusion a eu lieu, et pourra-t-on la reconstituer ?** La réponse tient dans les journaux. Un système dont les journaux sont absents, incomplets ou modifiables par l'attaquant est un système où l'on enquête à l'aveugle.

Les journaux intéressent tout le monde. L'analyste SOC y cherche les signaux d'une attaque en cours ; l'enquêteur forensique y reconstitue une chronologie ; l'auditeur vérifie qu'ils existent et sont protégés ; le pentesteur, enfin, doit savoir quelles traces il laisse, parce que son client lui demandera ce que sa supervision aurait dû voir. À la fin de ce chapitre, tu sauras où Linux écrit ses événements, interroger le journal systemd avec précision, tracer les actions sensibles avec auditd, et reconnaître les signes d'un effacement de traces.

## Le paysage de la journalisation sous Linux

### Plusieurs sources, un même objectif

Un système Linux moderne enregistre ses événements à plusieurs endroits, qui se complètent :

| Source | Emplacement | Contenu |
| --- | --- | --- |
| **systemd-journald** | `/var/log/journal/` (binaire) | Messages des services, du noyau, de l'authentification ; source principale sur un système récent |
| **rsyslog** (si installé) | `/var/log/syslog`, `/var/log/auth.log` | Copie texte des messages, format historique |
| Journaux applicatifs | `/var/log/apache2/`, `/var/log/nginx/`, `/var/log/apt/` | Accès web, installations de paquets |
| Connexions | `/var/log/wtmp`, `/var/log/btmp` ou base wtmpdb | Sessions ouvertes, échecs de connexion |
| **auditd** (si installé) | `/var/log/audit/audit.log` | Événements du noyau choisis par règles : accès à des fichiers, appels système |
| Historique du shell | `~/.bash_history`, `~/.zsh_history` | Commandes tapées par l'utilisateur (aucune garantie de fiabilité) |

```mermaid
flowchart LR
    A["Services, noyau, sshd, sudo"] --> B["systemd-journald"]
    B --> C["/var/log/journal (binaire)"]
    B -->|"si installé"| D["rsyslog : /var/log/*.log"]
    E["Noyau : sous-système audit"] --> F["auditd : /var/log/audit/audit.log"]
    C --> G["Envoi vers un SIEM ou un serveur central"]
    D --> G
    F --> G
```

### Ce qui a changé ces dernières années

Beaucoup de tutoriels décrivent encore un monde où tout se trouve dans `/var/log/auth.log` et `/var/log/syslog`. Ce n'est plus vrai partout. Depuis **Debian 12**, rsyslog n'est plus installé par défaut : journald conserve les messages de façon persistante dans `/var/log/journal/`, et les fichiers texte classiques n'existent que si l'on installe rsyslog. Depuis **Debian 13**, les commandes historiques `last`, `lastb` et `lastlog` ont été retirées du paquet util-linux, au profit de **wtmpdb** (sessions, dans une base SQLite) et de **lastlog2**. Kali, qui suit la branche de test de Debian, hérite de ces évolutions sur une installation récente.

Conséquence pratique : face à une machine inconnue, le premier réflexe est de **vérifier quelles sources existent** avant de conclure qu'il n'y a « pas de logs ».

```bash
# Quels journaux texte existent ?
ls -la /var/log/

# Le journal systemd est-il persistant, et combien d'espace occupe-t-il ?
ls -d /var/log/journal 2>/dev/null && journalctl --disk-usage

# rsyslog et auditd sont-ils installés ?
dpkg -l rsyslog auditd 2>/dev/null | grep '^ii'
```

## Interroger le journal avec journalctl

### Les filtres essentiels

Le journal de systemd n'est pas un simple fichier texte : chaque entrée porte des **champs structurés** (service, PID, UID, priorité, numéro de démarrage…), ce qui permet des filtres précis sans grep fragile.

```bash
# Par service, sur une période
journalctl -u ssh --since "2026-11-26 08:00" --until "2026-11-26 12:00"

# Par priorité : err et plus grave (emerg, alert, crit, err)
journalctl -p err -b

# Messages du noyau uniquement (équivalent de dmesg, mais historisé)
journalctl -k

# Lister les démarrages, puis lire le démarrage précédent (-b -1)
journalctl --list-boots
journalctl -b -1

# Par programme ou par utilisateur (champs structurés)
journalctl _COMM=sudo
journalctl _UID=1000

# Suivre en direct, sans pagination
journalctl -f --no-pager
```

Pour l'analyse automatisée, `journalctl -o json` (une entrée JSON par ligne) se combine avec `jq` ; pour un humain, `-o short-iso` affiche des horodatages complets et non ambigus, indispensables pour construire une chronologie.

### Lire les événements d'authentification

Quelques messages reviennent constamment en investigation. Savoir les reconnaître permet de lire un journal d'authentification en quelques minutes.

| Message (extrait) | Source | Signification |
| --- | --- | --- |
| `Accepted publickey for kali from 10.10.0.5` | sshd | Connexion SSH réussie par clé |
| `Accepted password for admin from 203.0.113.7` | sshd | Connexion réussie par mot de passe (suspect si ce mode devait être désactivé) |
| `Failed password for invalid user oracle` | sshd | Tentative sur un compte inexistant : signe d'un bruteforce |
| `kali : TTY=pts/0 ; PWD=/home/kali ; USER=root ; COMMAND=/usr/bin/apt update` | sudo | Commande exécutée via sudo, avec son auteur réel |
| `pam_unix(sudo:auth): authentication failure` | sudo via PAM | Mauvais mot de passe saisi pour sudo |
| `new user: name=support, UID=0` | useradd | Création de compte — alarmante avec un UID 0 |

```bash
# Toutes les commandes passées via sudo, avec horodatage complet
journalctl _COMM=sudo -o short-iso | grep COMMAND

# Connexions SSH réussies sur les 7 derniers jours
journalctl -u ssh --since "7 days ago" | grep Accepted

# Sessions ouvertes : wtmpdb sur un système récent, last sur un système plus ancien
wtmpdb last 2>/dev/null || last -a
```

<TipCallout>
Sur une machine qui n'a pas de journal persistant (répertoire `/var/log/journal` absent), journald ne garde les messages qu'en mémoire, et tout est perdu au redémarrage. Avant d'éteindre une machine suspecte, exporte le journal : `journalctl -o export > journal.export`, ou au minimum `journalctl -o short-iso > journal.txt`.
</TipCallout>

## auditd : tracer ce que les journaux ne voient pas

### Pourquoi un second système ?

Les journaux classiques n'enregistrent que ce que les programmes choisissent d'écrire. Si un attaquant lit `/etc/shadow` avec `cat`, ou modifie une unité systemd avec un éditeur, aucun service ne le signale. Le **sous-système d'audit du noyau**, piloté par le démon **auditd**, comble ce manque : on lui donne des règles, et le noyau consigne chaque événement correspondant, quel que soit le programme qui l'a déclenché, avec l'identité de l'utilisateur à l'origine de la session (l'**auid**, qui reste le même après un `sudo` ou un `su`).

### Écrire des règles

Il existe deux grandes familles de règles. Les **surveillances de fichiers** (`-w`) tracent l'accès à un fichier ou à un répertoire selon des permissions : `r` lecture, `w` écriture, `x` exécution, `a` changement d'attribut. Les **règles d'appels système** (`-a`) tracent un appel système précis, par exemple `execve`, qui lance chaque programme. Chaque règle reçoit une **clé** (`-k`) qui sert ensuite à retrouver ses événements.

```bash
# Installer et démarrer auditd
sudo apt install -y auditd
sudo systemctl enable --now auditd
```

```text
# /etc/audit/rules.d/50-nyx.rules
# Modifications des comptes et des droits
-w /etc/passwd -p wa -k comptes
-w /etc/shadow -p rwa -k comptes
-w /etc/sudoers -p wa -k sudoers
-w /etc/sudoers.d/ -p wa -k sudoers

# Persistance : services, tâches planifiées, clés SSH de root
-w /etc/systemd/system/ -p wa -k persistance
-w /etc/cron.d/ -p wa -k persistance
-w /root/.ssh/ -p wa -k persistance

# Commandes lancées avec les droits root par un utilisateur humain
-a always,exit -F arch=b64 -S execve -F euid=0 -F auid>=1000 -F auid!=unset -k exec_root
```

```bash
# Charger les règles du répertoire rules.d, puis les lister
sudo augenrules --load
sudo auditctl -l
```

La forme `-w` reste la plus lisible et fonctionne toujours, mais la page de manuel actuelle d'`auditctl` la déclare **obsolète** pour des raisons de performance et recommande la forme équivalente par appel système : `-a always,exit -F path=/etc/shadow -F perm=rwa -k comptes` pour un fichier, ou `-F dir=/etc/sudoers.d/` pour un répertoire. Tu rencontreras les deux syntaxes dans les jeux de règles en circulation.

La dernière règle mérite une explication : elle enregistre chaque programme lancé avec un UID effectif root (`euid=0`) par une session ouverte par un humain (`auid>=1000`). Elle capture donc toutes les commandes passées après un `sudo` ou un `su`, y compris celles tapées dans un shell root, ce que le journal de sudo seul ne voit pas.

<WarningCallout>
Une règle trop large (tracer tous les `execve` de tous les utilisateurs, ou les lectures de répertoires très actifs) peut produire des millions d'événements par jour, saturer le disque et ralentir le système. Commence par un petit jeu de règles ciblées, mesure le volume, puis élargis. Des jeux de règles de référence existent, par exemple dans les CIS Benchmarks.
</WarningCallout>

### Interroger l'audit

```bash
# Événements d'une clé, avec traduction des UID et des appels système (-i)
sudo ausearch -k comptes -i

# Événements depuis ce matin pour une clé donnée
sudo ausearch -k exec_root --start today -i

# Rapports de synthèse : authentifications, modifications de comptes, exécutables
sudo aureport --auth
sudo aureport -m
sudo aureport -x --summary
```

Chaque événement `ausearch` indique notamment l'`auid` (l'utilisateur d'origine), l'`uid` et l'`euid` (l'identité effective), le programme (`comm`, `exe`), le fichier concerné et le résultat (`success=yes` ou `no`). Une lecture de `/etc/shadow` par un `auid` qui n'est pas un administrateur, ou par un programme inattendu, est un signal fort.

<AuditCallout>
La journalisation des événements (contrôle A.8.15 de l'ISO/IEC 27001:2022) et la surveillance des activités (A.8.16) exigent que les journaux existent, soient protégés contre la modification et soient analysés. auditd et la centralisation des journaux répondent directement à ces contrôles, tout comme à la fonction « Détecter » (Detect) du NIST Cybersecurity Framework 2.0.
</AuditCallout>

## Effacement de traces et contre-mesures

### Ce que fait un attaquant

Un attaquant expérimenté cherche à limiter les traces qu'il laisse, une étape que le CEH appelle « Covering Tracks ». Les techniques les plus courantes sont rudimentaires, ce qui les rend aussi faciles à détecter qu'à employer :

- **désactiver l'historique du shell** (variable `HISTFILE` vidée, `unset HISTFILE`, ou `~/.bash_history` lié à `/dev/null`) ;
- **vider ou tronquer des fichiers texte** comme `auth.log`, ou en supprimer des lignes ;
- **supprimer les fichiers du journal systemd** ou arrêter journald et auditd ;
- **modifier les dates** d'un fichier déposé (`touch -r` pour copier la date d'un fichier voisin) afin qu'il ne ressorte pas dans une chronologie.

### Comment le défenseur le voit

Chacune de ces actions laisse elle-même des indices. Un `~/.bash_history` qui est un lien vers `/dev/null`, ou vide sur un compte pourtant actif, est en soi suspect. Un « trou » de plusieurs heures dans un journal par ailleurs régulier signale une suppression. L'arrêt d'auditd est lui-même consigné, et un journal systemd modifié est détecté par sa vérification d'intégrité.

```bash
# Repérer un historique neutralisé
ls -la ~/.bash_history /root/.bash_history 2>/dev/null

# Vérifier la cohérence interne des fichiers du journal systemd
sudo journalctl --verify

# Trouver les fichiers de /etc modifiés au cours des dernières 24 heures
sudo find /etc -mtime -1 -type f 2>/dev/null

# Les trois dates d'un fichier : accès, modification du contenu, changement d'inode
stat /etc/passwd
```

La commande `stat` est précieuse : `touch` permet de falsifier la date de modification (**mtime**) et d'accès (**atime**), mais pas la date de changement d'inode (**ctime**), mise à jour par le noyau à chaque modification. Un fichier dont la mtime est ancienne mais la ctime toute récente a probablement été retouché.

### La vraie parade : la centralisation

Toutes ces techniques ont un point commun : elles supposent que les journaux sont sur la machine compromise. Un attaquant root peut toujours effacer ce qui est stocké localement. La parade de fond est donc d'**envoyer les journaux, au fil de l'eau, vers un serveur central** qu'il ne contrôle pas : un SIEM, un serveur rsyslog distant, ou le duo `systemd-journal-upload` et `systemd-journal-remote`. Les événements émis avant l'effacement sont alors déjà à l'abri.

Deux mesures complètent ce dispositif : la **rotation** des journaux (gérée par `logrotate` pour les fichiers texte, par les paramètres `SystemMaxUse` et `MaxRetentionSec` de `/etc/systemd/journald.conf` pour journald), qui évite la saturation du disque tout en garantissant une durée de conservation définie ; et la **synchronisation horaire** (NTP, `timedatectl`), sans laquelle il est impossible de corréler les événements de plusieurs machines.

<AttackDefenseTable rows={[
  { phase: "Effacement de l'historique", attack: "Vider HISTFILE ou lier ~/.bash_history à /dev/null", defense: "Règles auditd sur execve : les commandes sont tracées par le noyau, pas par le shell" },
  { phase: "Altération des journaux", attack: "Tronquer auth.log ou supprimer les fichiers de /var/log/journal", defense: "Envoi en temps réel vers un serveur central ou un SIEM, vérification avec journalctl --verify" },
  { phase: "Neutralisation de l'audit", attack: "Arrêter auditd ou supprimer ses règles", defense: "Alerte sur l'arrêt du service, règles verrouillées avec -e 2 (modifiables seulement après redémarrage)" },
  { phase: "Falsification de dates", attack: "Copier la date d'un fichier légitime avec touch -r", defense: "Comparer mtime et ctime avec stat, contrôle d'intégrité AIDE" }
]} />

<LegalCallout>
Effacer ou altérer des journaux sur un système tiers aggrave l'infraction d'intrusion et peut constituer une infraction distincte (entrave, destruction de preuves). En mission de pentest, on ne supprime jamais les journaux du client : on documente au contraire ce que l'on a fait, avec horodatage, pour que le client puisse vérifier ce que sa supervision a détecté.
</LegalCallout>

## Erreurs fréquentes

- **Conclure qu'il n'y a « pas de logs »** parce que `/var/log/auth.log` est absent, alors que tout est dans le journal systemd.
- **Redémarrer une machine suspecte sans exporter le journal**, alors qu'il n'est pas persistant.
- **Construire une chronologie avec des heures locales ambiguës** : utilise `-o short-iso` et vérifie le fuseau et la synchronisation horaire.
- **Écrire des règles auditd trop larges**, qui noient les événements utiles et saturent le disque.
- **Faire confiance à l'historique du shell** : il est facultatif, modifiable, et n'est écrit qu'à la fermeture de la session.
- **Garder les journaux uniquement en local** : un attaquant root peut les effacer.

## Angle offensif et défensif

Côté attaquant, connaître la journalisation permet de comprendre ce qui sera détecté : une connexion SSH, chaque commande sudo, et, si auditd est configuré, chaque programme lancé en root. Un pentesteur consigne précisément ses actions et leurs horaires, ce qui permet au client de vérifier, alerte par alerte, ce que sa supervision a vu ou manqué — c'est souvent l'enseignement le plus précieux d'une mission.

Côté défenseur, la démarche se résume en quatre mots : **produire** (journald persistant, auditd avec des règles ciblées), **protéger** (centralisation, droits restreints, verrouillage des règles), **conserver** (rotation et durée de rétention définies) et **exploiter** (requêtes, alertes, revue régulière). Un journal que personne ne lit ne protège de rien.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell) pour l'analyse de fichiers ; machine virtuelle Kali pour les étapes marquées « VM ». Le conteneur du lab ne dispose ni de journald ni du sous-système d'audit du noyau.

<Steps steps={[
  { title: "Inventorier les sources de journaux", description: "Liste le contenu de /var/log et vérifie si rsyslog et auditd sont installés.", code: "ls -la /var/log/\ndpkg -l rsyslog auditd 2>/dev/null | grep '^ii' || echo 'ni rsyslog ni auditd'" },
  { title: "Analyser un journal d'authentification", description: "Crée un extrait de journal sshd, puis compte les échecs par adresse IP et repère la connexion réussie qui suit.", code: "printf 'Failed password for invalid user oracle from 203.0.113.7 port 50122 ssh2\\nFailed password for root from 203.0.113.7 port 50124 ssh2\\nFailed password for admin from 198.51.100.9 port 40211 ssh2\\nAccepted password for admin from 203.0.113.7 port 50190 ssh2\\n' > auth_extrait.log\ngrep Failed auth_extrait.log | grep -oE 'from [0-9.]+' | sort | uniq -c | sort -rn\ngrep Accepted auth_extrait.log" },
  { title: "Comparer mtime et ctime", description: "Crée un fichier, falsifie sa date de modification avec touch, puis constate avec stat que la ctime trahit la retouche.", code: "echo test > preuve.txt\ntouch -d '2024-01-01 10:00' preuve.txt\nstat preuve.txt" },
  { title: "Repérer les fichiers récemment modifiés", description: "Recherche les fichiers de /etc modifiés au cours des dernières 24 heures, un réflexe de réponse à incident.", code: "find /etc -mtime -1 -type f 2>/dev/null" },
  { title: "Interroger le journal systemd (VM)", description: "Sur une VM Kali, liste les démarrages, affiche les erreurs du démarrage courant puis toutes les commandes passées via sudo.", code: "journalctl --list-boots\njournalctl -p err -b --no-pager | tail -20\njournalctl _COMM=sudo -o short-iso --no-pager | grep COMMAND" },
  { title: "Installer auditd et poser des règles (VM)", description: "Installe auditd, ajoute une surveillance sur /etc/passwd et /etc/shadow, puis vérifie que les règles sont chargées.", code: "sudo apt install -y auditd\nsudo auditctl -w /etc/passwd -p wa -k comptes\nsudo auditctl -w /etc/shadow -p rwa -k comptes\nsudo auditctl -l" },
  { title: "Déclencher et retrouver un événement (VM)", description: "Lis /etc/shadow via sudo, puis retrouve l'événement correspondant et identifie l'auid, le programme et le résultat.", code: "sudo cat /etc/shadow > /dev/null\nsudo ausearch -k comptes -i | tail -20" },
  { title: "Vérifier l'intégrité du journal (VM)", description: "Contrôle la cohérence interne des fichiers du journal systemd et relève l'espace qu'ils occupent.", code: "sudo journalctl --verify\njournalctl --disk-usage" }
]} />

## À retenir

- Sur un système récent, journald (`/var/log/journal/`) est la source principale ; rsyslog et ses fichiers `auth.log`/`syslog` ne sont plus installés par défaut depuis Debian 12.
- Depuis Debian 13, `last`, `lastb` et `lastlog` sont remplacés par wtmpdb et lastlog2.
- journalctl filtre par service (`-u`), priorité (`-p`), démarrage (`-b`), période (`--since`), programme (`_COMM=`) ou utilisateur (`_UID=`) ; `-o short-iso` donne des horodatages non ambigus.
- auditd trace au niveau du noyau les accès aux fichiers (`-w ... -p wa -k clé`) et les appels système (`-a always,exit -S execve`) ; `ausearch -k` et `aureport` les exploitent, et l'auid identifie l'utilisateur d'origine même après sudo.
- L'effacement de traces (historique neutralisé, journaux tronqués, dates falsifiées) laisse lui-même des indices : trous dans les journaux, ctime récente, `journalctl --verify`.
- La parade de fond est la centralisation en temps réel des journaux, complétée par la rotation, la rétention et la synchronisation horaire.
- La journalisation répond aux contrôles A.8.15 et A.8.16 de l'ISO/IEC 27001:2022 et à la fonction Detect du NIST CSF 2.0.

## Questions de révision

1. Pourquoi le fichier `/var/log/auth.log` peut-il être absent sur une Debian ou une Kali récente, et où chercher à la place ?
2. Quelle commande affiche les messages de priorité « err » et plus graves du démarrage courant ?
3. Comment lister toutes les commandes exécutées via sudo à partir du journal systemd ?
4. Qu'apporte auditd par rapport aux journaux produits par les services ?
5. Que signifie la règle `-w /etc/shadow -p rwa -k comptes`, et comment retrouver ses événements ?
6. Qu'est-ce que l'auid, et pourquoi est-il précieux en investigation ?
7. Pourquoi comparer la mtime et la ctime d'un fichier avec `stat` ?
8. Pourquoi la centralisation des journaux est-elle la meilleure parade contre leur effacement ?
9. Que faut-il faire avant de redémarrer une machine suspecte dont le journal n'est pas persistant ?
10. Par quels outils les commandes `last` et `lastlog` ont-elles été remplacées dans Debian 13 ?

Félicitations, tu viens de terminer le cours **Linux pour la Cybersécurité**. Direction le cours **Réseaux Informatiques** pour approfondir les protocoles que tu viens de manipuler.
