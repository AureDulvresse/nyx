---
title: "systemd en profondeur : unités, timers et journald"
chapter: 2
course: admin-linux-serveur
difficulty: intermediate
duration: 65
tags: [systemd, unites, drop-in, timers, journald, cgroups, sandboxing, demarrage]
objectives:
  - Lire et écrire des unités systemd complètes, avec dépendances, ordre et politique de redémarrage
  - Surcharger une unité fournie par un paquet avec un drop-in, sans modifier le fichier d'origine
  - Limiter les ressources et confiner un service (cgroups, options de sandboxing)
  - Remplacer une tâche cron par un timer systemd robuste et testable
  - Configurer journald pour la production (persistance, taille, rétention) et diagnostiquer un démarrage
---

## Introduction

Le cours **Linux pour la Cybersécurité** (chapitre 3) t'a présenté systemd du point de vue de celui qui inspecte une machine : lister les services, lire une unité, repérer une persistance, consulter un journal. Son chapitre 7 a détaillé les filtres de `journalctl` et auditd. Ici, tu passes de l'autre côté : c'est **toi qui écris les unités** et qui réponds de leur comportement à trois heures du matin, quand un service plante en boucle ou qu'un disque se remplit de journaux.

systemd est bien plus qu'un « lanceur de services ». C'est le PID 1 qui orchestre le démarrage, gère les dépendances, place chaque service dans un groupe de contrôle (cgroup) pour limiter ses ressources, applique des options de confinement, planifie des tâches et collecte les journaux. Debian 13 et RHEL 10 livrent systemd 257, Ubuntu 24.04 la version 255 : les notions de ce chapitre sont communes aux trois.

À la fin de ce chapitre, tu sauras écrire une unité de service de qualité production, la surcharger proprement, la confiner, la planifier avec un timer, et régler journald pour qu'il conserve ce qu'il faut sans saturer le disque.

## Les unités : un modèle unique pour tout

Une **unité** est un objet que systemd sait gérer, décrit par un fichier texte. Le suffixe indique le type :

| Type | Rôle | Exemple |
| --- | --- | --- |
| `.service` | Un processus ou un démon | `nginx.service` |
| `.timer` | Un déclenchement planifié d'une autre unité | `logrotate.timer` |
| `.socket` | Un socket qui démarre un service à la première connexion | `ssh.socket` (Ubuntu) |
| `.target` | Un groupe d'unités, équivalent des anciens niveaux d'exécution | `multi-user.target` |
| `.mount` / `.automount` | Un point de montage | `tmp.mount` |
| `.path` | Une surveillance de fichier qui déclenche une unité | `cups.path` |
| `.slice` | Un nœud de l'arbre des cgroups pour répartir les ressources | `system.slice` |

Les fichiers d'unités vivent dans trois emplacements, par ordre de priorité croissante :

- `/usr/lib/systemd/system/` (ou `/lib/systemd/system/` sur les anciennes Debian) : unités **fournies par les paquets**. On n'y touche jamais, une mise à jour écraserait tes modifications.
- `/run/systemd/system/` : unités générées à l'exécution, perdues au redémarrage.
- `/etc/systemd/system/` : unités et surcharges **de l'administrateur**. C'est ton territoire.

```bash
# Voir le fichier effectivement utilisé, et ses surcharges éventuelles
systemctl cat nginx.service

# Voir toutes les propriétés calculées d'une unité (valeurs par défaut comprises)
systemctl show nginx.service -p Restart -p User -p MemoryMax

# Lister les fichiers d'unités modifiés ou surchargés par l'administrateur
systemd-delta --type=extended,overridden
```

## Dépendances et ordre : deux notions distinctes

C'est la source d'erreur la plus fréquente : dans systemd, **dépendre** d'une unité et **démarrer après** elle sont deux choses différentes.

- `Wants=` et `Requires=` expriment une **dépendance** : quand A démarre, B est démarrée aussi. Avec `Wants=`, l'échec de B n'empêche pas A ; avec `Requires=`, si B échoue au démarrage ou est arrêtée, A l'est aussi. `BindsTo=` est encore plus strict.
- `After=` et `Before=` expriment un **ordre** : si les deux unités démarrent dans la même transaction, A attend que B soit prête.

Sans `After=`, deux unités liées par `Requires=` démarrent **en parallèle**. L'exemple classique : une application qui dépend de PostgreSQL.

```ini
[Unit]
Description=API de facturation
Requires=postgresql.service
After=postgresql.service network-online.target
Wants=network-online.target
```

`network-online.target` mérite une explication : `network.target` signifie seulement que la pile réseau est initialisée, pas qu'une adresse IP est configurée. Un service qui doit se connecter à une machine distante au démarrage doit demander `Wants=network-online.target` **et** `After=network-online.target`.

```mermaid
flowchart LR
    A[sysinit.target] --> B[basic.target]
    B --> C[network.target]
    C --> D[network-online.target]
    B --> E[postgresql.service]
    D --> F[api-facturation.service]
    E --> F
    F --> G[multi-user.target]
```

## Écrire une unité de service de qualité production

Prenons une application Python fictive, `facturation`, installée dans `/opt/facturation`. Voici une unité commentée, que tu pourras adapter à la plupart des applications :

```ini
# /etc/systemd/system/facturation.service
[Unit]
Description=API de facturation (Gunicorn)
Documentation=https://wiki.interne.example/facturation
Wants=network-online.target
After=network-online.target postgresql.service

[Service]
Type=notify                 # Gunicorn prévient systemd quand il est prêt
User=facturation            # jamais root
Group=facturation
WorkingDirectory=/opt/facturation
EnvironmentFile=/etc/facturation/env   # secrets hors du fichier d'unité (droits 0640)
ExecStart=/opt/facturation/venv/bin/gunicorn --bind 127.0.0.1:8000 app:app
ExecReload=/bin/kill -HUP $MAINPID

# Redémarrage automatique, mais pas en boucle infinie
Restart=on-failure
RestartSec=5s
StartLimitIntervalSec=300
StartLimitBurst=5

# Arrêt propre : SIGTERM puis SIGKILL après 30 s
TimeoutStopSec=30s

# Ressources (cgroups v2)
MemoryHigh=400M
MemoryMax=512M
CPUQuota=150%
TasksMax=200

# Confinement
NoNewPrivileges=yes
ProtectSystem=strict
ReadWritePaths=/var/lib/facturation
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX
CapabilityBoundingSet=
SystemCallFilter=@system-service

[Install]
WantedBy=multi-user.target
```

Quelques directives à bien comprendre :

**`Type=`** dit à systemd comment savoir que le service est prêt. `simple` (par défaut) considère le service prêt dès le lancement du processus ; `exec` attend que le binaire ait réellement été exécuté ; `notify` attend un message explicite du programme ; `forking` est réservé aux vieux démons qui passent en arrière-plan ; `oneshot` sert aux scripts qui se terminent (souvent avec `RemainAfterExit=yes`). Un mauvais `Type=` donne des services « actifs » qui ne répondent pas encore, et des dépendances qui démarrent trop tôt.

**`Restart=on-failure`** relance le service s'il se termine avec une erreur ou est tué par un signal. Combiné à `StartLimitBurst=5` sur `StartLimitIntervalSec=300`, systemd abandonne après cinq échecs en cinq minutes : l'unité passe à l'état `failed`, ce que ta supervision doit détecter. Sans cette limite, un service qui plante en boucle peut remplir les journaux et masquer le problème.

**`MemoryHigh=` et `MemoryMax=`** utilisent les cgroups v2, seuls disponibles sur les trois distributions de ce cours. Au-delà de `MemoryHigh`, le noyau ralentit le service et récupère sa mémoire ; au-delà de `MemoryMax`, l'OOM killer tue le service, et lui seul, au lieu de choisir une victime au hasard sur la machine.

**`EnvironmentFile=`** sépare la configuration et les secrets de l'unité. Le contenu de `systemctl show` et de `systemctl cat` est lisible par tous les utilisateurs : ne mets jamais un mot de passe dans une ligne `Environment=`.

<TipCallout>
Pour un service qui n'a besoin d'aucun compte persistant, `DynamicUser=yes` crée un utilisateur éphémère à chaque démarrage, et `StateDirectory=facturation` crée automatiquement `/var/lib/facturation` avec les bons droits. C'est la façon la plus simple de ne jamais faire tourner un service en root.
</TipCallout>

### Activer, recharger, vérifier

```bash
# Vérifier la syntaxe et les références de l'unité avant de l'utiliser
sudo systemd-analyze verify /etc/systemd/system/facturation.service

# Faire relire les fichiers d'unités à systemd (après toute création ou modification)
sudo systemctl daemon-reload

# Activer au démarrage et démarrer immédiatement
sudo systemctl enable --now facturation.service

# Recharger la configuration sans couper (si ExecReload est défini), sinon redémarrer
sudo systemctl reload-or-restart facturation.service

# État détaillé, et toutes les unités en échec sur la machine
systemctl status facturation.service
systemctl --failed
```

## Surcharger une unité avec un drop-in

Tu veux que nginx, fourni par le paquet, redémarre automatiquement en cas de crash et ne consomme pas plus de 1 Go de mémoire. Ne modifie **jamais** `/usr/lib/systemd/system/nginx.service` : crée un **drop-in**.

```bash
# Ouvre un éditeur sur /etc/systemd/system/nginx.service.d/override.conf
sudo systemctl edit nginx.service
```

```ini
# Contenu de l'override : seules les directives à ajouter ou changer
[Service]
Restart=on-failure
RestartSec=3s
MemoryMax=1G
```

`systemctl edit` fait le `daemon-reload` pour toi. Les directives qui acceptent plusieurs valeurs (comme `ExecStart=`) s'**ajoutent** au lieu de remplacer : pour remplacer une commande, il faut d'abord la vider par une ligne `ExecStart=` vide, puis donner la nouvelle.

```ini
[Service]
ExecStart=
ExecStart=/usr/sbin/nginx -g 'daemon on; master_process on;' -c /etc/nginx/nginx-prod.conf
```

Les drop-ins sont aussi la bonne façon de gérer une configuration avec un outil d'automatisation (chapitre 8) : on dépose un petit fichier `10-limites.conf` dans le répertoire `.d`, sans jamais toucher au fichier du paquet. Pour annuler, il suffit de supprimer le drop-in, ou `systemctl revert nginx.service`.

## Mesurer l'exposition d'un service

`systemd-analyze security` attribue à chaque service une note d'exposition de 0 (très confiné) à 10 (aucun confinement). Le cours Linux t'a montré la commande ; en tant qu'administrateur, tu l'utilises pour **améliorer** tes propres unités, option par option.

```bash
# Vue d'ensemble de tous les services
systemd-analyze security

# Détail pour un service : chaque option manquante et son poids
systemd-analyze security facturation.service
```

<WarningCallout>
Ajoute les options de confinement une par une et teste après chacune. `ProtectSystem=strict` rend tout le système de fichiers en lecture seule pour le service : s'il écrit dans un répertoire que tu as oublié de déclarer dans `ReadWritePaths=`, il échouera, parfois seulement au premier envoi de fichier ou à la première rotation de journal. Teste sur un serveur de recette avec un vrai scénario d'utilisation.
</WarningCallout>

## Les timers, en remplacement de cron

Le cours Linux t'a montré `systemctl list-timers`. Voyons comment en écrire un. Un timer est une paire d'unités : un `.service` (souvent `Type=oneshot`) qui fait le travail, et un `.timer` du même nom qui le déclenche.

```ini
# /etc/systemd/system/purge-exports.service
[Unit]
Description=Purge des exports de plus de 30 jours

[Service]
Type=oneshot
User=facturation
ExecStart=/usr/bin/find /var/lib/facturation/exports -type f -mtime +30 -delete
```

```ini
# /etc/systemd/system/purge-exports.timer
[Unit]
Description=Purge quotidienne des exports

[Timer]
OnCalendar=*-*-* 02:15:00
RandomizedDelaySec=15min    # étale la charge si cent serveurs ont le même timer
Persistent=true             # rattrape l'exécution manquée si le serveur était éteint
AccuracySec=1min

[Install]
WantedBy=timers.target
```

```bash
# Vérifier une expression OnCalendar et voir les prochaines occurrences
systemd-analyze calendar --iterations=3 '*-*-* 02:15:00'
systemd-analyze calendar 'Mon..Fri *-*-* 07:00'

# Activer le timer (pas le service !), puis tester le service à la main
sudo systemctl enable --now purge-exports.timer
sudo systemctl start purge-exports.service
journalctl -u purge-exports.service -n 20
```

<CompareTable
  titleA="cron"
  titleB="Timer systemd"
  rows={[
    { a: "Sortie envoyée par courriel (souvent perdue)", b: "Sortie dans journald, consultable avec journalctl -u" },
    { a: "Tâche manquée si la machine est éteinte (sauf anacron)", b: "Persistent=true rattrape l'exécution manquée" },
    { a: "Aucune limite de ressources ni confinement", b: "Toutes les options de [Service] : MemoryMax, ProtectSystem, User…" },
    { a: "Deux exécutions peuvent se chevaucher", b: "Un service déjà actif n'est pas relancé" },
    { a: "Syntaxe compacte et universelle", b: "Deux fichiers, mais testables avec systemd-analyze calendar et systemctl start" },
  ]}
/>

Il existe aussi des timers monotones, relatifs à un événement : `OnBootSec=10min` (dix minutes après le démarrage), `OnUnitActiveSec=1h` (une heure après la dernière exécution). Ils conviennent aux tâches périodiques sans heure précise.

## Le démarrage : targets et diagnostic

Les **targets** regroupent des unités. Un serveur démarre normalement sur `multi-user.target` ; `graphical.target` ajoute l'interface graphique ; `rescue.target` et `emergency.target` sont des modes de secours.

```bash
# Target par défaut, et la changer
systemctl get-default
sudo systemctl set-default multi-user.target

# Combien de temps a pris le démarrage, et quelles unités l'ont ralenti ?
systemd-analyze
systemd-analyze blame | head -15
systemd-analyze critical-chain

# Démarrer en mode secours une seule fois : à la ligne de commande du noyau dans GRUB,
# ajouter  systemd.unit=rescue.target  (ou emergency.target si rescue échoue)
```

Le mode `emergency.target` est ton dernier recours quand le serveur ne démarre plus, par exemple à cause d'une ligne erronée dans `/etc/fstab` (chapitre 4). Il nécessite un accès console : sur une VM, la console de l'hyperviseur ; sur un serveur physique, la carte de gestion à distance (iDRAC, iLO, IPMI) ; dans le cloud, la console série du fournisseur.

## journald pour la production

Le cours Linux (chapitre 7) détaille comment **interroger** le journal. L'administrateur, lui, doit décider **ce qu'il conserve et combien de temps**.

### Persistance

Par défaut (`Storage=auto`), journald écrit sur disque seulement si le répertoire `/var/log/journal` existe ; sinon il garde les journaux en mémoire dans `/run/log/journal` et tout est perdu au redémarrage. Debian depuis la version 12 rend le journal persistant par défaut ; sur d'autres systèmes, vérifie :

```bash
# Le journal est-il persistant ? Combien de démarrages sont conservés ?
ls -d /var/log/journal 2>/dev/null && echo persistant
journalctl --list-boots | tail -5
journalctl --disk-usage
```

### Taille et rétention

La configuration se fait par drop-in dans `/etc/systemd/journald.conf.d/` :

```ini
# /etc/systemd/journald.conf.d/50-production.conf
[Journal]
Storage=persistent
SystemMaxUse=2G          # plafond total sur disque
SystemKeepFree=4G        # laisser au moins 4 Go libres sur le système de fichiers
MaxRetentionSec=3month   # au-delà, supprimer même s'il reste de la place
Compress=yes
RateLimitIntervalSec=30s
RateLimitBurst=10000     # un service bavard ne noie pas les autres
```

```bash
sudo systemctl restart systemd-journald
# Faire de la place immédiatement si nécessaire
sudo journalctl --vacuum-size=1G
sudo journalctl --vacuum-time=30d
# Vérifier l'intégrité des fichiers de journal
sudo journalctl --verify
```

<LegalCallout>
La durée de conservation des journaux n'est pas qu'une question technique. Les journaux contiennent des données personnelles (adresses IP, identifiants), soumises au RGPD en Europe et aux lois de protection des données de nombreux pays africains. En France, la CNIL recommande pour les journaux de sécurité une durée de conservation de l'ordre de six mois à un an, sauf obligation particulière. Aligne `MaxRetentionSec` et la rétention de ta centralisation sur la politique écrite de ton organisation.
</LegalCallout>

Un journal local, même bien réglé, peut être effacé par un attaquant devenu root. La centralisation des journaux vers une autre machine est traitée au chapitre 7 de ce cours et, du point de vue détection, au chapitre 7 du cours Linux.

## Diagnostiquer un service qui ne démarre pas

Voici la démarche à suivre, dans l'ordre :

```bash
# 1. L'état et les dernières lignes du journal de l'unité
systemctl status facturation.service --no-pager -l

# 2. Le journal complet du dernier démarrage, avec les explications de systemd (-x)
journalctl -xeu facturation.service

# 3. L'unité effectivement chargée (drop-ins compris) : la configuration est-elle celle que tu crois ?
systemctl cat facturation.service

# 4. Lancer la commande à la main avec la même identité, pour voir l'erreur brute
sudo -u facturation /opt/facturation/venv/bin/gunicorn --bind 127.0.0.1:8000 app:app

# 5. Si l'unité est bloquée en échec après trop de tentatives, réinitialiser le compteur
sudo systemctl reset-failed facturation.service
```

Les erreurs les plus courantes se reconnaissent vite : `status=203/EXEC` signifie que le binaire d'`ExecStart` est introuvable ou non exécutable ; `status=217/USER` que l'utilisateur n'existe pas ; `status=226/NAMESPACE` qu'une option de confinement fait référence à un chemin absent ; `start-limit-hit` que le service a planté trop souvent.

## Erreurs fréquentes

- **Modifier un fichier dans `/usr/lib/systemd/system/`** : la prochaine mise à jour du paquet efface la modification.
- **Oublier `daemon-reload`** après avoir modifié un fichier à la main : systemd continue d'utiliser l'ancienne version.
- **Confondre `Requires=` et `After=`** et obtenir des démarrages en parallèle qui échouent une fois sur deux.
- **Activer le service au lieu du timer** : `systemctl enable purge-exports.service` ne planifie rien.
- **Laisser un journal non persistant** sur un serveur et découvrir, après un redémarrage inattendu, qu'aucune trace de la cause n'a été conservée.
- **Mettre des secrets dans `Environment=`**, lisibles par n'importe quel utilisateur via `systemctl show`.

## Lab — Mise en pratique

**Environnement** : une VM Debian 13, Ubuntu 24.04 LTS ou AlmaLinux/Rocky 10 avec sudo. Le terminal web Nyx est un conteneur dont le PID 1 n'est pas systemd : ces étapes demandent une vraie VM.

<Steps steps={[
  { title: "Créer un petit service web", description: "Crée un compte de service sans shell et une unité qui sert un répertoire avec le serveur HTTP intégré de Python, sur le port 8080 en local uniquement.", code: "sudo useradd --system --no-create-home --shell /usr/sbin/nologin demoweb\nsudo mkdir -p /srv/demoweb && echo 'Bonjour depuis systemd' | sudo tee /srv/demoweb/index.html\nsudo tee /etc/systemd/system/demoweb.service >/dev/null <<'EOF'\n[Unit]\nDescription=Demo web Python\nAfter=network.target\n\n[Service]\nType=exec\nUser=demoweb\nWorkingDirectory=/srv/demoweb\nExecStart=/usr/bin/python3 -m http.server 8080 --bind 127.0.0.1\nRestart=on-failure\nRestartSec=2s\n\n[Install]\nWantedBy=multi-user.target\nEOF\nsudo systemd-analyze verify /etc/systemd/system/demoweb.service\nsudo systemctl daemon-reload\nsudo systemctl enable --now demoweb\ncurl -s http://127.0.0.1:8080/" },
  { title: "Tester le redémarrage automatique", description: "Tue brutalement le processus et observe systemd le relancer après deux secondes. Note le nouveau PID.", code: "systemctl show demoweb -p MainPID\nsudo kill -9 $(systemctl show demoweb -p MainPID --value)\nsleep 3\nsystemctl status demoweb --no-pager | head -5\njournalctl -u demoweb -n 10 --no-pager" },
  { title: "Mesurer l'exposition initiale", description: "Relève la note d'exposition du service avant confinement.", code: "systemd-analyze security demoweb.service | tail -1" },
  { title: "Confiner avec un drop-in", description: "Ajoute des options de confinement et des limites de ressources par un drop-in, redémarre, vérifie que le service répond toujours puis compare la note.", code: "sudo mkdir -p /etc/systemd/system/demoweb.service.d\nsudo tee /etc/systemd/system/demoweb.service.d/10-confinement.conf >/dev/null <<'EOF'\n[Service]\nNoNewPrivileges=yes\nProtectSystem=strict\nProtectHome=yes\nPrivateTmp=yes\nPrivateDevices=yes\nProtectKernelTunables=yes\nProtectKernelModules=yes\nProtectControlGroups=yes\nRestrictAddressFamilies=AF_INET AF_INET6\nCapabilityBoundingSet=\nMemoryMax=128M\nEOF\nsudo systemctl daemon-reload && sudo systemctl restart demoweb\ncurl -s http://127.0.0.1:8080/\nsystemd-analyze security demoweb.service | tail -1\nsystemd-delta --type=extended" },
  { title: "Écrire un timer", description: "Crée un service oneshot qui écrit l'heure dans un fichier, et un timer qui le déclenche toutes les deux minutes. Vérifie l'expression puis observe les exécutions.", code: "sudo tee /etc/systemd/system/horodatage.service >/dev/null <<'EOF'\n[Unit]\nDescription=Ecrit un horodatage\n[Service]\nType=oneshot\nExecStart=/bin/sh -c 'date --iso-8601=seconds >> /var/tmp/horodatage.log'\nEOF\nsudo tee /etc/systemd/system/horodatage.timer >/dev/null <<'EOF'\n[Unit]\nDescription=Horodatage toutes les deux minutes\n[Timer]\nOnCalendar=*:0/2\nPersistent=true\n[Install]\nWantedBy=timers.target\nEOF\nsystemd-analyze calendar --iterations=3 '*:0/2'\nsudo systemctl daemon-reload && sudo systemctl enable --now horodatage.timer\nsystemctl list-timers horodatage.timer" },
  { title: "Régler journald", description: "Rends le journal persistant, plafonne sa taille et vérifie l'espace utilisé.", code: "sudo mkdir -p /etc/systemd/journald.conf.d\nprintf '[Journal]\\nStorage=persistent\\nSystemMaxUse=500M\\nMaxRetentionSec=1month\\n' | sudo tee /etc/systemd/journald.conf.d/50-lab.conf\nsudo systemctl restart systemd-journald\njournalctl --disk-usage\njournalctl --list-boots | tail -3" },
  { title: "Analyser le démarrage", description: "Identifie les cinq unités les plus lentes au démarrage et la chaîne critique jusqu'à multi-user.target.", code: "systemd-analyze\nsystemd-analyze blame | head -5\nsystemd-analyze critical-chain multi-user.target" },
  { title: "Provoquer et diagnostiquer une panne", description: "Introduis une erreur (binaire inexistant) via un drop-in, observe le code 203/EXEC, puis répare en supprimant le drop-in et nettoie le lab.", code: "printf '[Service]\\nExecStart=\\nExecStart=/usr/bin/python4 -m http.server 8080\\n' | sudo tee /etc/systemd/system/demoweb.service.d/20-panne.conf\nsudo systemctl daemon-reload && sudo systemctl restart demoweb\nsystemctl status demoweb --no-pager | grep -E 'Active|status='\nsudo rm /etc/systemd/system/demoweb.service.d/20-panne.conf\nsudo systemctl daemon-reload && sudo systemctl reset-failed demoweb && sudo systemctl restart demoweb\nsudo systemctl disable --now horodatage.timer" }
]} />

## À retenir

- Les unités de l'administrateur vont dans `/etc/systemd/system/` ; celles des paquets dans `/usr/lib/systemd/system/` ne se modifient jamais.
- `Wants=`/`Requires=` expriment une dépendance, `After=`/`Before=` un ordre : il faut souvent les deux.
- `network-online.target` (avec `Wants=` et `After=`) est requis pour un service qui doit joindre le réseau au démarrage.
- `Restart=on-failure` avec `StartLimitBurst` relance un service sans boucle infinie ; l'état `failed` doit être supervisé.
- `MemoryMax=`, `CPUQuota=` et `TasksMax=` limitent les ressources via les cgroups v2 ; les options `Protect*`, `Private*` et `NoNewPrivileges` confinent le service.
- `systemctl edit` crée un drop-in ; une directive multiple comme `ExecStart=` doit être vidée avant d'être redéfinie.
- Un timer, c'est un `.service` plus un `.timer` ; on active le timer, on teste avec `systemd-analyze calendar` et `systemctl start`.
- journald se règle par drop-in : `Storage=persistent`, `SystemMaxUse=`, `MaxRetentionSec=`, en cohérence avec la politique de conservation.

## Questions de révision

1. Pourquoi ne faut-il jamais modifier un fichier d'unité situé dans `/usr/lib/systemd/system/` ?
2. Quelle est la différence entre `Requires=` et `After=`, et que se passe-t-il si l'on utilise seulement `Requires=` ?
3. Pourquoi un service qui interroge une base distante au démarrage doit-il utiliser `network-online.target` ?
4. Que se passe-t-il quand un service dépasse `MemoryMax=` ?
5. Comment remplacer la commande `ExecStart=` d'une unité fournie par un paquet ?
6. Quels avantages un timer systemd offre-t-il par rapport à une tâche cron ?
7. À quoi sert `Persistent=true` dans un timer ?
8. Que signifient les codes `203/EXEC` et `217/USER` dans l'état d'un service ?
9. Comment rendre le journal persistant et limiter sa taille à 2 Go ?
10. Quelle commande indique quelles unités ont le plus ralenti le démarrage ?
