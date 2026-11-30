---
title: Gestion des processus et services
chapter: 3
course: linux
difficulty: beginner
duration: 55
tags: [linux, processus, systemd, signaux, cron, journalctl]
ceh_modules: ["Module 06 - System Hacking"]
objectives:
  - Lister, filtrer et interpréter les processus en cours d'exécution
  - Maîtriser les signaux Unix pour piloter les processus
  - Comprendre systemd, les services, les timers et les journaux
  - Identifier un processus ou un mécanisme de persistance suspect
---

## Introduction

Un système compromis laisse presque toujours une trace au niveau des processus : un reverse shell qui tourne en arrière-plan, un service qui écoute sur un port inhabituel, une tâche planifiée qui relance un script malveillant. Un **reverse shell** est une connexion qu'une machine victime ouvre vers l'attaquant pour lui donner un accès au terminal ; c'est l'un des mécanismes les plus courants après une première intrusion.

Savoir lire l'état des processus d'une machine est donc une compétence à double tranchant : elle sert à maintenir un accès côté attaquant, et à détecter une intrusion côté défenseur. À la fin de ce chapitre, tu sauras explorer l'arborescence des processus, les piloter avec les bons signaux, comprendre comment **systemd** gère les services d'un système moderne, et repérer les anomalies qui trahissent une compromission.

## Les processus : PID, PPID et arborescence

Un **processus** est une instance d'un programme en cours d'exécution. Chaque processus possède un identifiant numérique unique, le **PID** (Process ID), et connaît son processus parent via le **PPID** (Parent Process ID). Tout processus est en effet créé par un autre, ce qui forme une arborescence dont la racine est le processus de PID 1 — historiquement `init`, aujourd'hui `systemd` sur la plupart des distributions.

```bash
# Vue arborescente de tous les processus (hiérarchie parent/enfant)
ps auxf

# Même hiérarchie, format System V
ps -ef --forest

# Vue temps réel triée par consommation CPU
top

# Alternative moderne, plus lisible et interactive
htop
```

```text
USER  PID  PPID %CPU %MEM COMMAND
root    1     0  0.0  0.4 /sbin/init
root  412     1  0.0  0.2 /usr/sbin/sshd -D
root  980   412  0.0  0.3  \_ sshd: kali [priv]
kali 1004   980  0.1  0.5      \_ -bash
```

Dans l'option `ps aux`, chaque lettre a un sens : `a` affiche les processus de tous les utilisateurs, `u` ajoute le propriétaire et la consommation de ressources, `x` inclut les processus sans terminal associé. L'option `f` (pour forest) dessine la hiérarchie, où l'indentation révèle d'un coup d'œil quel processus a lancé quel autre.

<CompareTable
  titleA="Commande"
  titleB="Usage"
  rows={[
    { a: "ps aux", b: "Lister tous les processus, tous utilisateurs confondus" },
    { a: "ps -ef --forest", b: "Afficher la hiérarchie parent/enfant des processus" },
    { a: "pgrep nginx", b: "Récupérer les PID des processus portant un nom" },
    { a: "pkill nginx", b: "Envoyer un signal à tous les processus d'un nom donné" }
  ]}
/>

<TipCallout>
Un PPID égal à 1 pour un processus suspect signifie qu'il a été « orphelinisé » : son parent d'origine a disparu et le processus a été rattaché à `systemd` (PID 1). C'est souvent le signe d'un processus volontairement détaché de son terminal, une technique classique pour faire survivre un reverse shell à la fermeture de la session. Nuance : sur un poste de bureau, un orphelin peut aussi être recueilli par un « subreaper » comme l'instance utilisateur `systemd --user`, et de nombreux démons légitimes ont un PPID de 1. Le PPID est donc un indice à croiser avec le nom, le chemin du binaire et les connexions réseau, jamais une preuve isolée.
</TipCallout>

### /proc : l'identité réelle d'un processus

Le nom affiché par `ps` se falsifie facilement : un programme peut se renommer `[kworker/0:1]` pour se fondre parmi les threads du noyau. Le répertoire virtuel `/proc/PID/` donne en revanche des informations difficiles à maquiller, directement issues du noyau.

| Entrée | Contenu |
| --- | --- |
| `/proc/PID/exe` | Lien vers le binaire réellement exécuté (suffixé `(deleted)` s'il a été effacé) |
| `/proc/PID/cmdline` | Ligne de commande complète (arguments séparés par des octets nuls) |
| `/proc/PID/cwd` | Répertoire de travail courant du processus |
| `/proc/PID/environ` | Variables d'environnement au lancement (lisible par le propriétaire ou root) |
| `/proc/PID/fd/` | Descripteurs ouverts : fichiers, sockets, pipes |
| `/proc/PID/status` | État, UID réel et effectif, capabilities |

```bash
# Examiner un processus suspect (remplacer 2051 par le PID réel)
ls -l /proc/2051/exe /proc/2051/cwd
tr '\0' ' ' < /proc/2051/cmdline; echo
ls -l /proc/2051/fd

# Lister les fichiers et sockets ouverts par un processus
lsof -p 2051
```

Un processus dont le `exe` pointe vers `/dev/shm/.x` ou `/tmp/.cache/sshd`, ou dont le répertoire de travail est un dossier caché, n'a rien d'un service système, quel que soit le nom qu'il affiche.

### États, priorités et tâches de fond

La colonne `STAT` de `ps` indique l'état du processus : `R` en exécution, `S` en attente (endormi), `D` en attente non interruptible (souvent des entrées-sorties disque), `T` arrêté, `Z` **zombie** (terminé, mais son parent n'a pas encore récupéré son code de retour). Quelques zombies sont normaux ; des centaines signalent un programme parent défaillant.

La **priorité** d'ordonnancement se règle avec la valeur de *nice*, de -20 (le plus prioritaire) à 19 (le moins prioritaire). `nice -n 19 commande` lance une tâche lourde (un cassage de mots de passe, une compression) sans pénaliser le reste du système ; seul root peut abaisser la valeur sous 0.

Le shell sait aussi gérer plusieurs tâches : `commande &` la lance en arrière-plan, `jobs` liste les tâches de la session, `fg` et `bg` les ramènent au premier plan ou les relancent en arrière-plan, et Ctrl-Z suspend la tâche courante. Pour qu'une commande survive à la fermeture du terminal, on utilise `nohup`, ou mieux un multiplexeur comme `tmux`, indispensable pour ne pas perdre un long scan quand la connexion SSH tombe.

## Les signaux Unix

Piloter un processus, c'est lui envoyer un **signal** : un message asynchrone que le noyau transmet au processus pour lui demander d'agir. La commande `kill` ne « tue » pas forcément ; elle envoie le signal de ton choix. Chaque signal porte un nom et un numéro.

<CompareTable
  titleA="Signal"
  titleB="Effet"
  rows={[
    { a: "SIGTERM (15, défaut)", b: "Demande poliment au processus de se terminer proprement" },
    { a: "SIGKILL (9)", b: "Termine immédiatement, sans nettoyage possible — dernier recours" },
    { a: "SIGHUP (1)", b: "Souvent utilisé pour recharger la configuration d'un service sans l'arrêter" },
    { a: "SIGSTOP / SIGCONT", b: "Suspend puis reprend l'exécution d'un processus" }
  ]}
/>

```bash
# Arrêt propre (SIGTERM implicite) : à privilégier
kill 1234

# Arrêt forcé (SIGKILL) : seulement si le processus ignore SIGTERM
kill -9 1234

# Recharger la configuration d'un service sans coupure de service
kill -HUP $(pgrep nginx)
```

La différence entre SIGTERM et SIGKILL est essentielle : SIGTERM laisse au processus le temps de fermer ses fichiers et de libérer ses ressources, tandis que SIGKILL le stoppe net, au risque de laisser des données incohérentes. On n'emploie SIGKILL qu'en dernier recours.

<WarningCallout>
Un processus malveillant bien conçu peut intercepter et ignorer SIGTERM pour éviter d'être arrêté proprement. Si un processus résiste à SIGTERM et ne cède qu'à SIGKILL, c'est un indice de sophistication à noter en investigation.
</WarningCallout>

## systemd et la gestion des services

**systemd** est le système d'initialisation et le gestionnaire de services de la majorité des distributions modernes (Debian, Ubuntu, Kali, Fedora, RHEL récents). Il a remplacé les anciens scripts SysV. Un **service** (ou démon) est un programme qui tourne en arrière-plan en continu — un serveur SSH, un serveur web, une base de données. systemd décrit chaque service par une **unité**, un fichier de configuration dont l'extension indique le type : `.service` pour un démon, `.timer` pour une tâche planifiée, `.socket` pour une activation sur connexion.

```bash
# Consulter l'état d'un service
systemctl status ssh

# Démarrer, arrêter, activer au démarrage un service
sudo systemctl start ssh
sudo systemctl stop ssh
sudo systemctl enable ssh

# Lister tous les services actuellement démarrés
systemctl list-units --type=service --state=running

# Lister les services activés au démarrage (persistance potentielle)
systemctl list-unit-files --state=enabled
```

```mermaid
flowchart TD
    A["systemd (PID 1)"] --> B["ssh.service"]
    A --> C["cron.service"]
    A --> D["nginx.service"]
    C --> E["Tâches planifiées cron"]
    B --> F["Connexions SSH entrantes"]
    D --> G["Requêtes web"]
```

### Anatomie d'une unité de service

Une unité est un simple fichier texte. Les unités fournies par les paquets vivent dans `/usr/lib/systemd/system/` ; celles créées ou surchargées par l'administrateur dans `/etc/systemd/system/`, qui est prioritaire. Savoir lire ce format est indispensable pour juger si un service est légitime.

```ini
# /etc/systemd/system/sauvegarde.service
[Unit]
Description=Sauvegarde nocturne des rapports
After=network-online.target

[Service]
Type=oneshot
User=backup
ExecStart=/usr/local/bin/sauvegarde.sh
# Options de confinement : le service ne voit pas /home et ne peut pas devenir root
ProtectHome=yes
NoNewPrivileges=yes

[Install]
WantedBy=multi-user.target
```

La ligne `ExecStart` dit ce qui s'exécute, `User` sous quelle identité (root si elle est absente), et la section `[Install]` ce qui déclenche le démarrage automatique. Après toute modification, `systemctl daemon-reload` fait relire les fichiers à systemd. La commande `systemctl cat nom.service` affiche l'unité effective, surcharges comprises : c'est la façon fiable de savoir ce qu'un service exécute vraiment.

systemd propose de nombreuses options de confinement (`ProtectSystem`, `PrivateTmp`, `NoNewPrivileges`, `CapabilityBoundingSet`…). La commande `systemd-analyze security` attribue à chaque service une note d'exposition, de 0 (bien confiné) à 10 (aucune restriction) : un excellent point de départ pour durcir un serveur.

### Les timers, successeurs de cron

Un **timer** systemd (`.timer`) déclenche une unité `.service` du même nom à une date ou à intervalle régulier, par exemple `OnCalendar=daily`. Plus verbeux que cron, il apporte la journalisation de chaque exécution dans journalctl et le rattrapage des exécutions manquées (`Persistent=true`). Les distributions modernes utilisent de plus en plus les timers pour leurs tâches de maintenance, ce qui en fait un emplacement de persistance à inspecter au même titre que cron.

```bash
# Lister les timers, leur prochaine et leur dernière exécution
systemctl list-timers --all
```

### journalctl, la mémoire de systemd

systemd centralise les journaux de tous les services dans un format binaire interrogeable via **journalctl**, bien plus riche et filtrable que les anciens fichiers texte épars de `/var/log`. Depuis Debian 12, rsyslog n'est plus installé par défaut : sur une installation récente, des fichiers classiques comme `/var/log/syslog` ou `/var/log/auth.log` peuvent tout simplement ne pas exister, et le journal (stocké dans `/var/log/journal/`) devient la source principale. Le chapitre 7 approfondit l'exploitation des journaux.

```bash
# Journaux d'un service précis, par exemple le serveur SSH
journalctl -u ssh

# Journaux depuis le dernier démarrage, en continu (comme tail -f)
journalctl -b -f

# Entrées récentes avec contexte d'erreur
journalctl -xe --since "1 hour ago"
```

<CehCallout>
Un attaquant disposant d'un accès root persiste souvent en créant un service systemd malveillant dans `/etc/systemd/system/`, qui relance un reverse shell à chaque redémarrage. En réponse à incident, l'inspection de ce répertoire et des services activés (`systemctl list-unit-files --state=enabled`) est une vérification systématique.
</CehCallout>

## cron, l'autre vecteur de persistance

Au-delà des services systemd, les **tâches cron** restent un mécanisme de persistance très utilisé, car souvent moins surveillé. cron est un planificateur qui exécute des commandes à intervalles réguliers, décrits par une syntaxe de cinq champs (minute, heure, jour du mois, mois, jour de la semaine).

```bash
# Tâches cron de l'utilisateur courant
crontab -l

# Tâches cron système
cat /etc/crontab
ls -la /etc/cron.d/ /etc/cron.daily/

# Crontabs de tous les utilisateurs (nécessite root)
ls -la /var/spool/cron/crontabs/
```

```text
# Exemple d'entrée suspecte dans une crontab : relance toutes les 5 minutes
*/5 * * * * /tmp/.update.sh
```

Une tâche planifiée pointant vers un script caché (nom commençant par un point) dans un répertoire inscriptible comme `/tmp` est un drapeau rouge classique. En réponse à incident, on inspecte `/etc/crontab`, `/etc/cron.d/` et les crontabs utilisateurs au même titre que les services systemd.

## Détecter un processus ou un service suspect

<AttackDefenseTable rows={[
  { phase: "Persistance", attack: "Créer un service systemd déguisé en processus légitime dans /etc/systemd/system", defense: "Auditer /etc/systemd/system et comparer avec une baseline connue" },
  { phase: "Camouflage", attack: "Renommer un binaire malveillant avec un nom de processus système courant", defense: "Vérifier l'intégrité des binaires avec un outil comme AIDE" },
  { phase: "Réseau", attack: "Ouvrir un port d'écoute non déclaré pour recevoir un reverse shell", defense: "Croiser ss -tulpn avec la liste des ports autorisés par la politique de sécurité" }
]} />

Un réflexe puissant consiste à croiser la liste des processus avec celle des ports en écoute, puis à repérer les processus dont le binaire a disparu du disque — une astuce fréquente des malwares qui s'effacent après exécution tout en restant en mémoire.

```bash
# Croiser processus et ports en écoute (-t TCP, -u UDP, -l écoute, -p processus, -n numérique)
ss -tulpn

# Repérer les processus dont le binaire a été supprimé du disque
ls -la /proc/*/exe 2>/dev/null | grep deleted
```

```text
tcp LISTEN 0 128 0.0.0.0:22   0.0.0.0:* users:(("sshd",pid=412,fd=3))
tcp LISTEN 0 1   0.0.0.0:4444 0.0.0.0:* users:(("nc",pid=2051,fd=3))
```

Dans cette sortie, le port 22 et `sshd` sont attendus ; en revanche un processus `nc` (Netcat) à l'écoute sur le port 4444 n'a rien à faire sur un serveur de production et trahit très probablement un accès malveillant.

<WarningCallout>
La technique `ls -la /proc/*/exe | grep deleted` est une méthode légitime d'investigation forensique. Ne l'utilise que sur des systèmes que tu es explicitement autorisé à auditer.
</WarningCallout>

## Erreurs fréquentes

- **Dégainer `kill -9` d'emblée** : SIGKILL empêche tout nettoyage. Commence toujours par SIGTERM.
- **Confondre `systemctl stop` et `systemctl disable`** : `stop` arrête le service maintenant, `disable` l'empêche de redémarrer au prochain démarrage. Les deux sont souvent nécessaires.
- **Ne regarder que les services systemd** et oublier cron : les deux doivent être inspectés en réponse à incident.
- **Se fier au seul nom d'un processus** : un malware se renomme facilement en `sshd` ou `kworker`. Vérifie le chemin du binaire (`/proc/PID/exe`) et son intégrité.
- **Oublier `systemctl daemon-reload`** après avoir modifié une unité, et tester l'ancienne version sans le savoir.
- **Oublier les timers systemd** dans la chasse à la persistance : `systemctl list-timers --all` complète l'inspection de cron.
- **Oublier `-n` avec `ss`** : sans cette option, la résolution DNS et de services peut ralentir la sortie et masquer les numéros de port réels.

## Angle offensif et défensif

Côté attaquant, la post-exploitation passe par l'énumération des processus (`ps auxf`), des services (`systemctl`), des ports (`ss -tulpn`) et des tâches planifiées (`crontab -l`, `/etc/cron.d`), à la recherche d'un service tournant en root qui pourrait être détourné, ou d'un script planifié inscriptible qui offrirait une élévation de privilèges.

Côté défenseur, la détection repose sur une **baseline** : une photographie de l'état normal du système (processus, ports, services, tâches planifiées) à laquelle comparer l'état courant. Toute déviation — un nouveau service, un port inattendu, un binaire supprimé encore actif — devient alors visible. Les journaux centralisés par journalctl fournissent la chronologie qui relie ces anomalies à un événement d'intrusion.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell). Le terminal des labs est un conteneur : son PID 1 n'est pas systemd, et `systemctl` ou `journalctl` n'y fonctionnent pas. Les étapes marquées « VM » se font sur une Kali installée en machine virtuelle.

<Steps steps={[
  { title: "Explorer l'arborescence des processus", description: "Affiche tous les processus avec leur hiérarchie. Remonte jusqu'au PID 1 pour comprendre qui a lancé quoi.", code: "ps -ef --forest | head -40" },
  { title: "Identifier le PID 1", description: "Regarde quel programme occupe le PID 1. Dans le conteneur du lab, ce n'est pas systemd : compare avec une VM Kali, où c'est systemd.", code: "ps -p 1 -o pid,ppid,comm,args" },
  { title: "Examiner un processus par /proc", description: "Lance un processus de test puis lis son binaire réel, sa ligne de commande et son répertoire de travail depuis /proc.", code: "sleep 900 &\nPID=$!\nls -l /proc/$PID/exe /proc/$PID/cwd\ntr '\\0' ' ' < /proc/$PID/cmdline; echo\ngrep -E 'State|Uid' /proc/$PID/status" },
  { title: "Gérer les tâches de fond", description: "Liste les tâches de la session, puis observe l'état S (endormi) du processus de test dans ps.", code: "jobs -l\nps -o pid,stat,ni,comm -p $PID" },
  { title: "Expérimenter les signaux", description: "Arrête le processus de test proprement avec SIGTERM, puis vérifie qu'il a bien disparu.", code: "kill $PID\nsleep 1\nps -p $PID || echo 'processus termine'" },
  { title: "Croiser processus et ports réseau", description: "Ouvre un port d'écoute de test avec netcat, puis repère-le dans ss comme le ferait un analyste. Un port inhabituel associé à nc ou bash est suspect.", code: "nc -lvnp 4444 &\nNC=$!\nsleep 1\nss -tulpn\nkill $NC" },
  { title: "Inspecter les tâches planifiées", description: "Recense les tâches cron du système. Une tâche pointant vers un script dans /tmp est un drapeau rouge.", code: "cat /etc/crontab 2>/dev/null\nls -la /etc/cron.d/ /etc/cron.daily/ 2>/dev/null" },
  { title: "Services, timers et journaux (VM)", description: "Sur une VM Kali : liste les services démarrés et les timers, affiche une unité complète, puis lis le journal de SSH.", code: "systemctl list-units --type=service --state=running\nsystemctl list-timers --all\nsystemctl cat ssh.service\njournalctl -u ssh --no-pager -n 20" },
  { title: "Noter le confinement des services (VM)", description: "Toujours sur la VM, affiche la note d'exposition de chaque service. Les services notés UNSAFE sont les premiers à durcir.", code: "systemd-analyze security" }
]} />

## À retenir

- Chaque processus a un PID et un PPID ; l'arborescence remonte jusqu'au PID 1, qui est systemd.
- Un PPID égal à 1 pour un processus suspect signale qu'il a été orphelinisé, souvent pour faire persister un accès.
- `kill` envoie des signaux : SIGTERM (15) demande un arrêt propre, SIGKILL (9) force l'arrêt, SIGHUP (1) recharge une configuration.
- systemd gère les services via des unités `.service`, `.timer`, `.socket` ; journalctl centralise leurs journaux.
- La persistance se cache dans `/etc/systemd/system`, les services activés, ou les tâches cron.
- Croiser processus, ports (`ss -tulpn`) et intégrité des binaires permet de détecter une anomalie.
- `/proc/PID/` (exe, cmdline, cwd, fd) révèle l'identité réelle d'un processus, quel que soit le nom qu'il affiche.
- Une unité systemd se lit avec `systemctl cat` : `ExecStart` (ce qui s'exécute), `User` (sous quelle identité), `[Install]` (le déclenchement).
- Les timers systemd (`systemctl list-timers --all`) sont, comme cron, un emplacement de persistance à inspecter.
- Depuis Debian 12, rsyslog n'est plus installé par défaut : le journal de systemd devient la source principale.
- Une baseline de l'état normal du système est la clé pour repérer rapidement une déviation.

## Questions de révision

1. Que signifie un PPID égal à 1 pour un processus suspect, et pourquoi est-ce révélateur ?
2. Quelle est la différence pratique entre les signaux SIGTERM et SIGKILL ?
3. Quel signal est généralement utilisé pour recharger la configuration d'un service sans l'arrêter ?
4. Quelle commande liste les services systemd actuellement démarrés ?
5. Où un attaquant dépose-t-il typiquement un service malveillant pour persister au redémarrage ?
6. Comment croiser les processus en cours et les ports réseau en écoute, et que révèle un port inattendu ?
7. Quelle commande consulte les journaux d'un service systemd précis comme SSH ?
8. Quelle technique permet de repérer un processus dont le binaire a été supprimé du disque après son lancement ?
9. Quelles entrées de `/proc/PID/` consulter pour connaître le binaire réel et la ligne de commande d'un processus ?
10. Dans une unité systemd, que se passe-t-il si la directive `User=` est absente ?
11. Quelle commande liste les timers systemd, et pourquoi faut-il les inspecter en réponse à incident ?
