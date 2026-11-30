---
title: "Sauvegardes, supervision et journaux"
chapter: 7
course: admin-linux-serveur
difficulty: intermediate
duration: 70
tags: [sauvegarde, restauration, restic, borg, pg_dump, prometheus, node_exporter, alertes, logrotate, journald, centralisation]
objectives:
  - Définir ce qu'il faut sauvegarder sur un serveur Linux et à quelle fréquence
  - Mettre en œuvre des sauvegardes chiffrées, dédupliquées et externalisées avec restic, et tester la restauration
  - Sauvegarder une base de données de façon cohérente
  - Superviser un serveur avec Prometheus node_exporter et écrire des règles d'alerte utiles
  - Gérer la rotation des fichiers journaux avec logrotate et centraliser les journaux
---

## Introduction

Deux questions résument la tranquillité d'esprit d'un administrateur : « Si ce serveur disparaît maintenant, combien de temps me faut-il pour le reconstruire, et combien de données ai-je perdu ? » et « Si quelque chose se dégrade, est-ce que je le saurai avant les utilisateurs ? ». La première relève des **sauvegardes**, la seconde de la **supervision**. Les journaux font le lien entre les deux : ils racontent ce qui s'est passé.

Le cours **Administration Systèmes et Réseaux d'Entreprise** traite la stratégie à l'échelle de l'organisation : règle 3-2-1, PRA, PCA, RTO et RPO (chapitre 5), architecture de supervision et observabilité (chapitre 6). Le cours **Linux pour la Cybersécurité** (chapitre 7) détaille l'interrogation du journal et auditd sous l'angle de la détection, et le cours **DevOps Fondamentaux** l'observabilité des applications. Ce chapitre est leur pendant opérationnel sur un serveur Linux : les commandes, les fichiers et les vérifications que tu mets en place toi-même.

## Que sauvegarder ?

Un serveur bien construit se reconstruit à partir de trois éléments : une **installation standard** (automatisée, chapitre 8), sa **configuration** et ses **données**. Ce qu'il faut sauvegarder, ce sont donc les éléments qu'on ne peut pas recréer :

| Élément | Exemples | Remarque |
| --- | --- | --- |
| Données applicatives | `/srv`, `/var/www`, fichiers envoyés par les utilisateurs | Le cœur de la sauvegarde |
| Bases de données | PostgreSQL, MariaDB | Jamais en copiant les fichiers à chaud : un export ou un outil dédié |
| Configuration | `/etc`, unités dans `/etc/systemd/system`, crontabs | Inutile si tout est dans un dépôt d'automatisation, mais utile en filet de sécurité |
| Secrets | Clés TLS, clés SSH d'hôte, clés de chiffrement | À sauvegarder chiffrés, avec un accès restreint |
| Inventaire des paquets | `dpkg --get-selections`, `rpm -qa` | Permet de reconstruire à l'identique |

En revanche, on exclut ce qui se recrée ou n'a pas de valeur : `/proc`, `/sys`, `/dev`, `/run`, `/tmp`, caches, et les binaires du système, réinstallables depuis les dépôts.

Les objectifs viennent du métier, pas de la technique : le **RPO** (perte de données maximale admissible) fixe la fréquence des sauvegardes ; le **RTO** (durée d'interruption maximale admissible) fixe la méthode de restauration. Un RPO d'une heure sur une base de données impose autre chose qu'une sauvegarde nocturne : réplication, ou archivage continu des journaux de transactions.

<WarningCallout>
Les rançongiciels ciblent en priorité les sauvegardes : un attaquant devenu root sur le serveur qui peut aussi effacer le dépôt de sauvegarde détruit ta seule chance de restauration. Au moins une copie doit être **hors ligne ou immuable** (stockage objet avec verrouillage, serveur de sauvegarde qui tire les données au lieu de les recevoir, support déconnecté), et les identifiants qui permettent de supprimer des sauvegardes ne doivent pas résider sur le serveur sauvegardé.
</WarningCallout>

## restic : sauvegardes chiffrées et dédupliquées

Les outils modernes de sauvegarde de fichiers, comme **restic** et **BorgBackup**, partagent trois propriétés précieuses :

- **Déduplication** : les fichiers sont découpés en blocs ; un bloc déjà présent n'est jamais stocké deux fois. Chaque sauvegarde est complète du point de vue de la restauration, mais ne coûte que la taille de ce qui a changé.
- **Chiffrement côté client** : les données sont chiffrées avant de quitter le serveur ; le stockage distant ne voit que des blocs opaques.
- **Instantanés** (*snapshots*) : chaque exécution crée un instantané daté, et une politique de rétention décide lesquels conserver.

restic, disponible dans les dépôts de Debian, d'Ubuntu et dans EPEL, gère de nombreux types de dépôts : répertoire local, SFTP, stockage objet compatible S3, serveur REST dédié (`rest-server`, avec un mode *append-only* qui interdit la suppression depuis le client).

```bash
sudo apt install restic          # ou : sudo dnf install restic (EPEL)

# Variables d'environnement : emplacement du dépôt et fichier contenant le mot de passe
export RESTIC_REPOSITORY=sftp:sauvegarde@backup.interne:/depots/web-prd-01
export RESTIC_PASSWORD_FILE=/root/.restic-pass     # droits 0600, ET copie dans le coffre-fort de l'équipe

# Initialiser le dépôt (une seule fois)
restic init

# Sauvegarder avec exclusions et une étiquette
restic backup /etc /srv /var/backups/db \
  --exclude-caches --exclude '/srv/*/cache' --tag quotidien

# Lister les instantanés
restic snapshots

# Appliquer la rétention : 7 quotidiennes, 4 hebdomadaires, 12 mensuelles, puis libérer l'espace
restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 12 --prune

# Vérifier l'intégrité du dépôt (et lire un échantillon des données)
restic check --read-data-subset=5%
```

<WarningCallout>
Sans le mot de passe du dépôt, les sauvegardes restic sont **irrécupérables** : c'est le principe du chiffrement. Conserve-le hors du serveur (coffre-fort de mots de passe de l'équipe), et vérifie régulièrement qu'une autre personne sait où le trouver.
</WarningCallout>

### Automatiser avec un timer systemd

Applique ce que tu as appris au chapitre 2 : un service `oneshot` et un timer.

```ini
# /etc/systemd/system/sauvegarde.service
[Unit]
Description=Sauvegarde restic
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
EnvironmentFile=/etc/restic/env          # RESTIC_REPOSITORY et RESTIC_PASSWORD_FILE
ExecStartPre=/usr/local/sbin/export-bdd.sh
ExecStart=/usr/bin/restic backup /etc /srv /var/backups/db --exclude-caches --tag quotidien
ExecStartPost=/usr/bin/restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 12 --prune
Nice=10
IOSchedulingClass=idle
```

```ini
# /etc/systemd/system/sauvegarde.timer
[Timer]
OnCalendar=*-*-* 01:30:00
RandomizedDelaySec=30min
Persistent=true

[Install]
WantedBy=timers.target
```

Le résultat de chaque exécution est dans `journalctl -u sauvegarde.service`, et l'échec d'une sauvegarde met l'unité à l'état `failed` : la supervision doit le détecter (voir plus bas).

## Bases de données : la cohérence d'abord

Copier les fichiers d'une base de données pendant qu'elle tourne produit une sauvegarde incohérente, souvent inutilisable. On utilise les outils de la base :

```bash
#!/usr/bin/env bash
# /usr/local/sbin/export-bdd.sh — export cohérent de toutes les bases PostgreSQL
set -euo pipefail
dest=/var/backups/db
install -d -m 700 -o postgres "$dest"
# Format « custom » : compressé, restauration sélective possible avec pg_restore
for base in $(sudo -u postgres psql -Atc "SELECT datname FROM pg_database WHERE NOT datistemplate"); do
  sudo -u postgres pg_dump --format=custom --file="$dest/$base.dump" "$base"
done
# Rôles et paramètres globaux (absents des exports par base)
sudo -u postgres pg_dumpall --globals-only > "$dest/globals.sql"
```

Pour MariaDB ou MySQL, l'équivalent est `mariadb-dump --single-transaction` (tables InnoDB). Pour un RPO de quelques minutes ou des bases volumineuses, on passe à des outils de sauvegarde physique avec archivage continu (par exemple pgBackRest ou Barman pour PostgreSQL), qui permettent une restauration à un instant précis.

## Une sauvegarde non testée n'existe pas

La phrase est connue, et pourtant la plupart des organisations découvrent leurs problèmes de sauvegarde le jour où elles en ont besoin : mot de passe du dépôt perdu, base exportée vide depuis des mois, répertoire oublié dans la liste. **Teste la restauration régulièrement**, et pas seulement l'existence des fichiers.

```bash
# Restaurer le dernier instantané dans un répertoire temporaire
restic restore latest --target /tmp/restauration --include /etc/nginx

# Comparer avec l'original
diff -r /etc/nginx /tmp/restauration/etc/nginx && echo 'restauration conforme'

# Restaurer une base dans une instance de test et vérifier son contenu
sudo -u postgres createdb facturation_test
sudo -u postgres pg_restore --dbname=facturation_test /tmp/restauration/var/backups/db/facturation.dump
sudo -u postgres psql -d facturation_test -c 'SELECT count(*) FROM factures;'
```

<AuditCallout>
Un auditeur demandera la preuve du dernier test de restauration : date, périmètre restauré, durée mesurée, écart constaté par rapport au RTO. Planifie un test au moins trimestriel, documente-le, et alterne les scénarios : un fichier supprimé, une base corrompue, un serveur entièrement perdu reconstruit à partir de zéro.
</AuditCallout>

## Superviser avec Prometheus et node_exporter

### Le principe

**Prometheus** est un système de supervision par métriques, très répandu et libre. Son modèle est le *pull* : le serveur Prometheus interroge à intervalle régulier (*scrape*) des **exporteurs** qui exposent des métriques sur une page HTTP. Pour un serveur Linux, l'exporteur de base est **node_exporter**, qui publie sur le port **9100** des centaines de métriques système : CPU, mémoire, disques, système de fichiers, réseau, état des unités systemd.

```mermaid
flowchart LR
    subgraph Serveurs
      N1[web-prd-01<br/>node_exporter :9100]
      N2[db-prd-01<br/>node_exporter :9100]
    end
    P[Prometheus<br/>collecte et règles d'alerte] -->|scrape HTTP| N1
    P -->|scrape HTTP| N2
    P --> AM[Alertmanager<br/>regroupement, routage]
    AM --> M[Courriel, messagerie,<br/>astreinte]
    P --> G[Grafana<br/>tableaux de bord]
```

```bash
# Installer node_exporter depuis la distribution
sudo apt install prometheus-node-exporter        # Debian/Ubuntu
# sur RHEL et dérivés : paquet de la distribution ou binaire officiel du projet Prometheus
systemctl status prometheus-node-exporter --no-pager

# Voir les métriques exposées
curl -s http://127.0.0.1:9100/metrics | grep -E '^node_filesystem_avail_bytes' | head -3
```

node_exporter ne doit être joignable **que par le serveur Prometheus** : le pare-feu du chapitre 5 l'ouvrait uniquement à son adresse. Les métriques révèlent beaucoup sur un serveur (versions de noyau, interfaces, points de montage).

### Côté Prometheus

```yaml
# /etc/prometheus/prometheus.yml (extrait)
scrape_configs:
  - job_name: noeuds
    static_configs:
      - targets: ['web-prd-01:9100', 'db-prd-01:9100']

rule_files:
  - /etc/prometheus/regles/*.yml
```

### Des alertes utiles, pas du bruit

Une alerte doit signaler un problème qui demande une **action humaine**. Trop d'alertes, et l'équipe finit par les ignorer toutes : c'est la *fatigue d'alerte*. Les bonnes alertes portent sur des symptômes et des tendances, avec une durée minimale (`for`) qui évite de réveiller quelqu'un pour un pic de quelques secondes.

```yaml
# /etc/prometheus/regles/noeuds.yml
groups:
  - name: noeuds
    rules:
      - alert: InstanceInjoignable
        expr: up{job="noeuds"} == 0
        for: 5m
        labels: { severity: critique }
        annotations:
          summary: "{{ $labels.instance }} ne répond plus depuis 5 minutes"

      # Prévoir plutôt que constater : le disque sera-t-il plein dans 24 h au rythme actuel ?
      - alert: DisqueBientotPlein
        expr: predict_linear(node_filesystem_avail_bytes{fstype!~"tmpfs|overlay"}[6h], 24*3600) < 0
        for: 30m
        labels: { severity: attention }
        annotations:
          summary: "{{ $labels.mountpoint }} sur {{ $labels.instance }} sera plein dans moins de 24 h"

      - alert: UniteSystemdEnEchec
        expr: node_systemd_unit_state{state="failed"} == 1
        for: 10m
        labels: { severity: attention }
        annotations:
          summary: "{{ $labels.name }} en échec sur {{ $labels.instance }}"

      - alert: MemoireDisponibleFaible
        expr: node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes < 0.10
        for: 15m
        labels: { severity: attention }
```

La métrique `node_systemd_unit_state` exige d'activer le collecteur systemd de node_exporter (option `--collector.systemd`), désactivé par défaut. Pour surveiller ce que node_exporter ne voit pas, le **textfile collector** lit des fichiers `.prom` déposés dans un répertoire : un script peut y écrire la date de la dernière sauvegarde réussie, ou le nombre de mises à jour de sécurité en attente (chapitre 1).

```bash
# À la fin d'une sauvegarde réussie : publier son horodatage pour node_exporter
echo "sauvegarde_derniere_reussite_timestamp $(date +%s)" \
  > /var/lib/prometheus/node-exporter/sauvegarde.prom
# Règle d'alerte correspondante : time() - sauvegarde_derniere_reussite_timestamp > 26*3600
```

Le chemin du répertoire du textfile collector dépend du paquet (option `--collector.textfile.directory`) : vérifie-le dans les arguments du service. L'**expiration des certificats TLS** (chapitre 6) se surveille avec le *blackbox exporter*, qui teste les sites de l'extérieur et expose la date d'expiration du certificat.

## Les journaux : rotation, conservation, centralisation

### Deux mondes qui coexistent

Sur un serveur moderne, deux systèmes de journaux coexistent : **journald** (chapitre 2), qui gère lui-même sa taille et sa rétention, et les **fichiers texte** écrits directement par certaines applications (nginx, PostgreSQL, applications métier) ou par rsyslog s'il est installé. Ces fichiers ne s'arrêtent jamais de grossir : c'est le rôle de **logrotate** de les faire tourner.

### logrotate

logrotate est déclenché chaque jour par un timer systemd (`logrotate.timer`) sur les trois distributions. Sa configuration générale est dans `/etc/logrotate.conf`, et chaque paquet dépose ses règles dans `/etc/logrotate.d/`.

```text
# /etc/logrotate.d/facturation
/var/log/facturation/*.log {
    daily                  # rotation quotidienne
    rotate 30              # conserver 30 fichiers
    maxsize 500M           # tourner plus tôt si un fichier dépasse 500 Mo
    compress               # compresser les anciens fichiers
    delaycompress          # ... sauf le plus récent, encore utile au diagnostic
    missingok              # pas d'erreur si le fichier n'existe pas
    notifempty             # ne pas tourner un fichier vide
    create 0640 facturation adm
    sharedscripts
    postrotate
        systemctl kill -s HUP facturation.service >/dev/null 2>&1 || true
    endscript
}
```

Le bloc `postrotate` est important : après la rotation, l'application continue d'écrire dans l'ancien fichier (renommé) tant qu'elle ne l'a pas rouvert. Le signal `HUP` (ou une commande `reload`) lui demande de rouvrir ses journaux. Pour une application qui ne sait pas le faire, l'option `copytruncate` copie puis vide le fichier, au prix de quelques lignes perdues possibles.

```bash
# Tester une configuration sans rien faire (mode debug)
sudo logrotate -d /etc/logrotate.d/facturation
# Forcer une rotation pour vérifier le comportement complet
sudo logrotate -f /etc/logrotate.d/facturation
# Quand chaque fichier a-t-il tourné pour la dernière fois ?
sudo cat /var/lib/logrotate/status | head
```

### Centraliser

Les journaux locaux ont deux défauts : ils disparaissent avec le serveur, et un attaquant devenu root peut les modifier. La **centralisation** envoie une copie en temps réel vers un serveur dédié, sur lequel les administrateurs des serveurs sources n'ont pas les droits d'effacement. C'est aussi la condition d'une corrélation par le SOC.

Plusieurs approches existent :

- **rsyslog** en client, qui transmet les journaux (y compris ceux de journald, via `ForwardToSyslog` ou le module `imjournal`) vers un serveur rsyslog central, de préférence en TCP avec TLS.
- **systemd-journal-upload** et **systemd-journal-remote**, qui transmettent le journal au format natif vers un autre serveur journald.
- **Un agent de collecte** (Fluent Bit, Vector, Grafana Alloy, l'agent d'un SIEM comme Wazuh ou Elastic) qui lit journald et les fichiers, puis envoie vers une plateforme d'analyse (Loki, Elasticsearch, OpenSearch, SIEM).

```text
# Exemple rsyslog client : /etc/rsyslog.d/90-central.conf
# File d'attente sur disque si le serveur central est injoignable (aucune perte)
action(type="omfwd" target="journaux.interne" port="6514" protocol="tcp"
       StreamDriver="gtls" StreamDriverMode="1" StreamDriverAuthMode="x509/name"
       queue.type="LinkedList" queue.filename="central" queue.saveOnShutdown="on"
       action.resumeRetryCount="-1")
```

Le cours Linux (chapitre 7) détaille ce que le SOC fait de ces journaux et comment détecter les tentatives d'effacement.

<LegalCallout>
Les journaux centralisés contiennent des données personnelles et doivent respecter une durée de conservation définie (en France, la CNIL recommande de l'ordre de six mois à un an pour les journaux de sécurité, sauf obligation légale particulière). Certains secteurs imposent des durées minimales ou des exigences de traçabilité spécifiques (opérateurs soumis à la directive NIS 2 en Europe, secteur bancaire, opérateurs télécoms). Documente la politique de conservation et applique-la aux deux extrémités : serveur source et plateforme centrale.
</LegalCallout>

## Erreurs fréquentes

- **Sauvegarder sur le même disque ou le même serveur** que les données.
- **Laisser le serveur sauvegardé capable d'effacer ses propres sauvegardes**, ce qui en fait la première cible d'un rançongiciel.
- **Copier les fichiers d'une base de données en fonctionnement** au lieu d'utiliser `pg_dump` ou un outil dédié.
- **Ne jamais tester la restauration**, ou ne tester que la présence des fichiers.
- **Perdre le mot de passe du dépôt chiffré.**
- **Alerter sur tout**, jusqu'à ce que plus personne ne lise les alertes.
- **Exposer node_exporter à tout le réseau**, voire à Internet.
- **Oublier `postrotate`** : l'application écrit indéfiniment dans un fichier renommé, puis supprimé, et le disque se remplit sans fichier visible.

## Lab — Mise en pratique

**Environnement** : une VM Debian 13 ou Ubuntu 24.04 LTS avec sudo. Les étapes restic et logrotate fonctionnent aussi dans une VM sans réseau ; l'étape node_exporter demande systemd. Le TP du chapitre (onglet Pratique) propose une version de la sauvegarde et de la restauration réalisable dans le terminal Nyx.

<Steps steps={[
  { title: "Préparer des données à protéger", description: "Crée un répertoire de données fictives et un dépôt restic local (sur un vrai serveur, il serait distant).", code: "sudo apt install -y restic\nsudo mkdir -p /srv/donnees && for i in $(seq 1 20); do echo \"facture $i $(date)\" | sudo tee /srv/donnees/facture-$i.txt >/dev/null; done\nsudo install -d -m 700 /etc/restic\nhead -c 32 /dev/urandom | base64 | sudo tee /etc/restic/pass >/dev/null && sudo chmod 600 /etc/restic/pass\nexport RESTIC_REPOSITORY=/var/backups/restic RESTIC_PASSWORD_FILE=/etc/restic/pass\nsudo -E restic init" },
  { title: "Sauvegarder et observer la déduplication", description: "Fais une première sauvegarde, modifie un seul fichier, refais une sauvegarde et compare la quantité de données ajoutées.", code: "sudo -E restic backup /srv/donnees /etc --tag lab\necho 'modification' | sudo tee -a /srv/donnees/facture-1.txt\nsudo -E restic backup /srv/donnees /etc --tag lab\nsudo -E restic snapshots" },
  { title: "Simuler une perte et restaurer", description: "Supprime un fichier, restaure-le depuis le dernier instantané dans un répertoire temporaire et vérifie son contenu.", code: "sudo rm /srv/donnees/facture-5.txt\nsudo -E restic restore latest --target /tmp/restauration --include /srv/donnees/facture-5.txt\ncat /tmp/restauration/srv/donnees/facture-5.txt\nsudo cp /tmp/restauration/srv/donnees/facture-5.txt /srv/donnees/" },
  { title: "Appliquer une rétention et vérifier le dépôt", description: "Applique une politique de rétention en simulation puis réellement, et vérifie l'intégrité du dépôt.", code: "sudo -E restic forget --keep-last 1 --dry-run\nsudo -E restic forget --keep-daily 7 --keep-weekly 4 --prune\nsudo -E restic check" },
  { title: "Installer et interroger node_exporter", description: "Installe node_exporter, vérifie qu'il écoute sur le port 9100 et lis quelques métriques d'espace disque et de mémoire.", code: "sudo apt install -y prometheus-node-exporter\nss -tlnp | grep 9100\ncurl -s http://127.0.0.1:9100/metrics | grep -E '^node_filesystem_avail_bytes\\{.*mountpoint=\"/\"'\ncurl -s http://127.0.0.1:9100/metrics | grep -E '^node_memory_MemAvailable_bytes'" },
  { title: "Publier une métrique personnalisée", description: "Trouve le répertoire du textfile collector, publie l'horodatage de la dernière sauvegarde réussie et vérifie qu'il apparaît dans les métriques.", code: "DIR=$(ps -o args= -C prometheus-node-exporter | grep -o 'textfile.directory[= ][^ ]*' | cut -d= -f2)\nDIR=${DIR:-/var/lib/prometheus/node-exporter}\necho \"sauvegarde_derniere_reussite_timestamp $(date +%s)\" | sudo tee $DIR/sauvegarde.prom\nsleep 1 && curl -s http://127.0.0.1:9100/metrics | grep sauvegarde_derniere" },
  { title: "Écrire une règle logrotate", description: "Crée un journal applicatif fictif et une règle logrotate, teste-la en mode debug puis force une rotation.", code: "sudo mkdir -p /var/log/demoapp && seq 1 1000 | sudo tee /var/log/demoapp/app.log >/dev/null\nprintf '%s\\n' '/var/log/demoapp/*.log {' '    daily' '    rotate 7' '    compress' '    delaycompress' '    missingok' '    notifempty' '    create 0640 root adm' '}' | sudo tee /etc/logrotate.d/demoapp\nsudo logrotate -d /etc/logrotate.d/demoapp 2>&1 | tail -5\nsudo logrotate -f /etc/logrotate.d/demoapp\nls -l /var/log/demoapp/" },
  { title: "Vérifier les timers de maintenance", description: "Vérifie que les timers de rotation des journaux et de maintenance tournent bien, et quand ils se déclencheront.", code: "systemctl list-timers --all | grep -E 'logrotate|apt|certbot|restic|sauvegarde'\njournalctl -u logrotate.service -n 5 --no-pager" }
]} />

## À retenir

- On sauvegarde ce qu'on ne peut pas recréer : données, bases, configuration, secrets ; le RPO fixe la fréquence, le RTO la méthode de restauration.
- Au moins une copie hors ligne ou immuable, et le serveur sauvegardé ne doit pas pouvoir effacer ses sauvegardes.
- restic et Borg offrent déduplication, chiffrement côté client et instantanés ; sans le mot de passe du dépôt, rien n'est récupérable.
- Une base de données se sauvegarde avec ses outils (`pg_dump`, `mariadb-dump --single-transaction`), jamais par copie de fichiers à chaud.
- Une sauvegarde n'existe que si sa restauration a été testée, mesurée et documentée.
- node_exporter expose les métriques système sur le port 9100, à réserver au serveur Prometheus ; le textfile collector ajoute des métriques maison.
- De bonnes alertes demandent une action, ont une durée minimale et anticipent (`predict_linear`) plutôt que de constater.
- logrotate fait tourner les fichiers journaux ; `postrotate` fait rouvrir les fichiers à l'application ; la centralisation protège les journaux et permet la corrélation.

## Questions de révision

1. Quels éléments d'un serveur faut-il sauvegarder, et lesquels peut-on exclure ?
2. Comment le RPO et le RTO influencent-ils la stratégie de sauvegarde ?
3. Pourquoi un rançongiciel vise-t-il les sauvegardes, et quelles mesures limitent ce risque ?
4. Qu'apporte la déduplication dans un outil comme restic ?
5. Pourquoi ne faut-il pas copier les fichiers d'une base PostgreSQL en fonctionnement ?
6. Que doit contenir un test de restauration pour être probant ?
7. Comment fonctionne le modèle pull de Prometheus, et sur quel port écoute node_exporter ?
8. Pourquoi l'alerte `predict_linear` sur l'espace disque est-elle plus utile qu'un seuil fixe de 90 % ?
9. À quoi sert le bloc `postrotate` dans une règle logrotate ?
10. Quels sont les avantages de la centralisation des journaux, et quelles approches existent ?
