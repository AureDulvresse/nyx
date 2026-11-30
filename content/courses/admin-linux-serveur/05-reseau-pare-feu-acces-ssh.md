---
title: "Réseau serveur, pare-feu et accès SSH d'administration"
chapter: 5
course: admin-linux-serveur
difficulty: intermediate
duration: 70
tags: [reseau, netplan, systemd-networkd, networkmanager, nmcli, nftables, firewalld, ssh, bastion, certificats-ssh]
objectives:
  - Configurer une adresse statique, le DNS et l'agrégation de liens avec l'outil propre à chaque distribution
  - Appliquer un changement réseau à distance sans perdre l'accès au serveur
  - Maintenir un jeu de règles nftables persistant et lisible, ou des zones firewalld sur RHEL
  - "Organiser l'accès d'administration : bastion, ProxyJump, restriction par groupe et par réseau"
  - Mettre en place des certificats SSH pour gérer les accès d'un parc sans multiplier les authorized_keys
---

## Introduction

Un serveur n'existe que par le réseau : c'est par lui qu'il rend son service et par lui que tu l'administres. Une erreur de configuration réseau ou de pare-feu a donc une conséquence particulière : elle peut **te couper de la machine que tu es en train de configurer**. Tout administrateur a vécu ce moment où la session SSH se fige après un `systemctl restart` de trop, et où il faut appeler quelqu'un sur site ou ouvrir la console de l'hyperviseur.

Le cours **Linux pour la Cybersécurité** (chapitre 5) couvre le diagnostic avec `ip`, `ss` et `dig`, la politique de pare-feu *deny-by-default* avec nftables et ufw, et le durcissement de base de SSH (clés Ed25519, interdiction de root et des mots de passe, fail2ban). Ce chapitre suppose ces notions acquises et se concentre sur ce que fait l'administrateur au quotidien : configurer durablement le réseau sur chaque famille de distributions, maintenir un pare-feu de serveur dans un fichier versionné, et organiser l'accès d'administration à tout un parc. Pour l'architecture réseau de l'entreprise (VLAN, DMZ, segmentation), reporte-toi au cours **Réseaux** et au cours **Administration Systèmes et Réseaux d'Entreprise**.

## Qui configure le réseau ?

Chaque famille de distributions a son outil de configuration, et c'est souvent le premier piège quand on passe de l'une à l'autre.

<CompareTable
  titleA="Distribution"
  titleB="Outil de configuration réseau (serveur)"
  rows={[
    { a: "Ubuntu Server 24.04 LTS", b: "Netplan : fichiers YAML dans /etc/netplan/, traduits pour systemd-networkd (le moteur par défaut sur serveur). Appliqués avec netplan try ou netplan apply." },
    { a: "Debian 13", b: "Selon l'installation : ifupdown (/etc/network/interfaces) sur une installation classique sans bureau, NetworkManager si un bureau est installé, systemd-networkd ou Netplan sur certaines images cloud. Vérifie ce qui est actif avant de modifier." },
    { a: "RHEL 9 et 10, AlmaLinux, Rocky", b: "NetworkManager, piloté par nmcli ou nmtui. Profils au format keyfile dans /etc/NetworkManager/system-connections/ ; les anciens fichiers ifcfg ne sont plus pris en charge par RHEL 10." },
  ]}
/>

```bash
# Quel gestionnaire est actif sur cette machine ?
systemctl is-active systemd-networkd NetworkManager networking 2>/dev/null
ls /etc/netplan/ /etc/network/interfaces /etc/NetworkManager/system-connections/ 2>/dev/null

# État réseau vu par chaque outil
networkctl status 2>/dev/null
nmcli device status 2>/dev/null
resolvectl status 2>/dev/null
```

<WarningCallout>
N'utilise **qu'un seul** gestionnaire par interface. Si NetworkManager et systemd-networkd, ou ifupdown, se disputent la même carte réseau, le comportement devient imprévisible : adresse qui disparaît au bout de quelques minutes, routes en double, DNS écrasé. C'est une cause classique de pannes intermittentes difficiles à diagnostiquer.
</WarningCallout>

### Ubuntu : Netplan

```yaml
# /etc/netplan/60-statique.yaml  (droits 0600 : le fichier peut contenir des secrets Wi-Fi ou VPN)
network:
  version: 2
  renderer: networkd
  ethernets:
    enp1s0:
      dhcp4: false
      addresses: [192.168.10.20/24]
      routes:
        - to: default
          via: 192.168.10.1
      nameservers:
        addresses: [192.168.10.53, 192.168.10.54]
        search: [interne.example.org]
```

```bash
# Valider la syntaxe et voir la configuration générée
sudo netplan generate
sudo netplan get
# Appliquer avec retour arrière automatique si tu ne confirmes pas dans 120 secondes
sudo netplan try --timeout 120
```

`netplan try` est l'outil de sécurité par excellence : si la nouvelle configuration te coupe l'accès, tu ne pourras pas appuyer sur Entrée, et l'ancienne configuration est restaurée automatiquement.

### RHEL et dérivés : nmcli

```bash
# Lister les profils de connexion
nmcli connection show
# Passer le profil de l'interface en adresse statique
sudo nmcli connection modify enp1s0 \
  ipv4.method manual \
  ipv4.addresses 192.168.10.21/24 \
  ipv4.gateway 192.168.10.1 \
  ipv4.dns "192.168.10.53 192.168.10.54" \
  ipv4.dns-search interne.example.org
# Appliquer (réactive le profil)
sudo nmcli connection up enp1s0
# Le profil est stocké au format keyfile
sudo cat /etc/NetworkManager/system-connections/enp1s0.nmconnection
```

Pour appliquer un changement risqué à distance avec NetworkManager, la commande `nmcli device reapply` modifie la configuration d'une interface sans la désactiver ; et l'outil `nmstatectl` (déclaratif, en YAML) propose lui aussi un mode avec retour arrière automatique (`nmstatectl apply --timeout`).

### Debian : ifupdown

```text
# /etc/network/interfaces
auto enp1s0
iface enp1s0 inet static
    address 192.168.10.22/24
    gateway 192.168.10.1
    dns-nameservers 192.168.10.53 192.168.10.54
```

Avec ifupdown, il n'existe pas de retour arrière automatique intégré : prépare une tâche de secours qui restaure l'ancienne configuration si tu ne l'annules pas (voir plus bas).

### Agrégation de liens

Sur un serveur physique, on agrège souvent deux cartes réseau en un **bond** pour la redondance (mode `active-backup`) ou le débit (mode `802.3ad`, qui exige une configuration LACP côté commutateur).

```yaml
# Netplan : bond actif/passif sur deux interfaces
network:
  version: 2
  ethernets:
    eno1: {}
    eno2: {}
  bonds:
    bond0:
      interfaces: [eno1, eno2]
      parameters:
        mode: active-backup
        mii-monitor-interval: 100
      addresses: [192.168.10.30/24]
      routes:
        - to: default
          via: 192.168.10.1
```

```bash
# Équivalent NetworkManager
sudo nmcli connection add type bond con-name bond0 ifname bond0 bond.options "mode=active-backup,miimon=100"
sudo nmcli connection add type ethernet slave-type bond con-name bond0-eno1 ifname eno1 master bond0
sudo nmcli connection add type ethernet slave-type bond con-name bond0-eno2 ifname eno2 master bond0
cat /proc/net/bonding/bond0
```

### Noms de machine et résolution

Un serveur a besoin d'une résolution DNS fiable : sans elle, les mises à jour, la synchronisation de l'heure, l'annuaire et une partie de la supervision cessent de fonctionner. Ubuntu et la plupart des systèmes avec systemd-networkd utilisent **systemd-resolved** : `/etc/resolv.conf` y pointe vers un résolveur local (`127.0.0.53`) et la vraie configuration se consulte avec `resolvectl status`. Déclare toujours au moins deux serveurs DNS, et inscris le nom complet du serveur dans `/etc/hosts` ou dans le DNS interne.

## Changer le réseau ou le pare-feu à distance sans se couper

La discipline est la même pour le réseau, le pare-feu, SSH et PAM :

<Steps steps={[
  { title: "Avoir un accès de secours", description: "Vérifie avant de commencer que tu disposes d'une console hors bande : console de l'hyperviseur, console série du fournisseur cloud, carte iDRAC/iLO/IPMI. Sans elle, une erreur peut coûter un déplacement." },
  { title: "Garder la session ouverte", description: "Garde la session SSH actuelle ouverte pendant toute la modification : les connexions établies survivent souvent à un changement de règles, ce qui te laisse le temps de corriger." },
  { title: "Programmer un retour arrière", description: "Programme la restauration automatique de l'ancienne configuration dans quelques minutes (netplan try, ou un timer systemd-run), et annule-la seulement après avoir vérifié." },
  { title: "Tester depuis une nouvelle connexion", description: "Ouvre une nouvelle session SSH depuis ton poste. Si elle réussit, la configuration est bonne ; sinon, tu corriges depuis la session restée ouverte." },
  { title: "Rendre persistant et documenter", description: "Enregistre la configuration dans le fichier versionné, vérifie qu'elle survivrait à un redémarrage, et note le changement dans le journal des changements." },
]} />

```bash
# Filet de sécurité universel : restaurer l'ancien pare-feu dans 5 minutes, sauf annulation
sudo cp /etc/nftables.conf /root/nftables.conf.ok
sudo systemd-run --on-active=5min --unit=retour-pare-feu \
  /bin/sh -c 'cp /root/nftables.conf.ok /etc/nftables.conf && nft -f /etc/nftables.conf'
# ... appliquer et tester la nouvelle configuration ...
# Tout va bien : annuler le retour arrière
sudo systemctl stop retour-pare-feu.timer
```

## Le pare-feu d'un serveur en production

### nftables comme fichier de configuration

Le cours Linux t'a montré les commandes `nft add rule`. En production, on ne tape pas les règles une à une : on maintient un **fichier unique, commenté et versionné**, chargé atomiquement (tout ou rien) par `nft -f`.

```text
#!/usr/sbin/nft -f
# /etc/nftables.conf — serveur web-prd-01
flush ruleset

define ADMIN_NETS = { 10.20.0.0/24, 10.20.1.10 }   # réseau d'administration et bastion
define SUPERVISION = 10.20.2.15                    # serveur Prometheus

table inet filtre {
    set bannis {
        type ipv4_addr
        flags timeout
        timeout 1h
    }

    chain entree {
        type filter hook input priority filter; policy drop;

        iif "lo" accept
        ct state established,related accept
        ct state invalid drop
        ip saddr @bannis drop

        # ICMP utile au diagnostic et à IPv6 (découverte de voisins, PMTU)
        meta l4proto { icmp, ipv6-icmp } accept

        # Administration : SSH seulement depuis le réseau d'admin, avec limitation de débit
        ip saddr $ADMIN_NETS tcp dport 22 ct state new limit rate 10/minute accept

        # Service public
        tcp dport { 80, 443 } accept

        # Supervision : node_exporter seulement depuis Prometheus
        ip saddr $SUPERVISION tcp dport 9100 accept

        # Journaliser (avec limite) ce qui est refusé, pour le diagnostic
        limit rate 5/minute log prefix "nft-refus: " level info
    }

    chain transit {
        type filter hook forward priority filter; policy drop;
    }

    chain sortie {
        type filter hook output priority filter; policy accept;
    }
}
```

```bash
# Vérifier la syntaxe sans appliquer
sudo nft -c -f /etc/nftables.conf
# Appliquer (atomique : en cas d'erreur, rien n'est changé)
sudo nft -f /etc/nftables.conf
# Voir les règles avec leurs compteurs et numéros (handles)
sudo nft -a list ruleset
# Bannir une adresse une heure, à chaud
sudo nft add element inet filtre bannis '{ 203.0.113.50 }'
# Charger au démarrage
sudo systemctl enable nftables
```

Les **ensembles** (`set`) permettent de gérer des listes d'adresses sans réécrire les règles ; avec `flags timeout`, les entrées expirent seules. C'est ce mécanisme qu'utilisent fail2ban ou CrowdSec avec leur action nftables.

<TipCallout>
Une politique de sortie restrictive (`policy drop` sur `sortie`, puis autorisation des seules destinations nécessaires : dépôts de paquets, DNS, NTP, serveur de journaux) complique beaucoup la vie d'un attaquant qui voudrait télécharger ses outils ou exfiltrer des données. Elle demande un inventaire précis des flux sortants : commence par journaliser sans bloquer.
</TipCallout>

### firewalld sur RHEL et dérivés

Sur RHEL, AlmaLinux et Rocky, le pare-feu par défaut est **firewalld**, qui génère des règles nftables à partir de **zones** et de **services**. Ne mélange pas firewalld et un fichier nftables écrit à la main sur la même machine.

```bash
# État, zone par défaut, et configuration de la zone active
sudo firewall-cmd --state
sudo firewall-cmd --get-active-zones
sudo firewall-cmd --list-all

# Ouvrir HTTP et HTTPS de façon permanente, puis recharger
sudo firewall-cmd --permanent --add-service=http --add-service=https
sudo firewall-cmd --reload

# Restreindre SSH au réseau d'administration : une zone dédiée liée à une source
sudo firewall-cmd --permanent --new-zone=admin
sudo firewall-cmd --permanent --zone=admin --add-source=10.20.0.0/24
sudo firewall-cmd --permanent --zone=admin --add-service=ssh
sudo firewall-cmd --permanent --zone=public --remove-service=ssh
sudo firewall-cmd --reload

# Tester une règle sans la rendre permanente : elle disparaît au prochain reload
sudo firewall-cmd --add-port=8080/tcp --timeout=10m
```

Le mécanisme `--permanent` versus « à chaud » est une protection : une règle ajoutée sans `--permanent` est perdue au rechargement, ce qui permet de tester. Une règle seulement `--permanent` n'est appliquée qu'après `--reload`. Sur Ubuntu, **ufw** remplit le même rôle de surcouche simplifiée (voir le cours Linux, chapitre 5).

## Organiser l'accès d'administration

Durcir `sshd_config` sur chaque serveur est nécessaire mais pas suffisant. À l'échelle d'un parc, la question devient : **par où passent les administrateurs, et comment gère-t-on leurs clés ?**

### Bastion et ProxyJump

Un **bastion** (ou *jump host*) est un serveur dédié, durci et très surveillé, seul autorisé à ouvrir des connexions SSH vers les serveurs internes. Les serveurs n'acceptent SSH que depuis le bastion ; le bastion n'est accessible que depuis le VPN ou le réseau d'administration, avec une authentification forte.

```mermaid
flowchart LR
    P[Poste d'administration] -->|VPN + SSH clé| B[Bastion<br/>journalisation des sessions]
    B -->|SSH| S1[web-prd-01]
    B -->|SSH| S2[db-prd-01]
    B -->|SSH| S3[app-prd-01]
    X[Internet] -.->|refusé par le pare-feu| S1
```

L'option `ProxyJump` d'OpenSSH rend le bastion transparent : la connexion vers le serveur cible est tunnelisée à travers le bastion, **sans que la clé privée ne quitte ton poste** (contrairement à l'*agent forwarding*, déconseillé, qui permet à un root malveillant sur le bastion d'utiliser ton agent).

```text
# ~/.ssh/config sur le poste d'administration
Host bastion
    HostName bastion.example.org
    User andiaye
    IdentityFile ~/.ssh/id_ed25519

Host *.prd.interne
    User andiaye
    ProxyJump bastion
    IdentityFile ~/.ssh/id_ed25519
```

```bash
# Connexion directe au serveur interne, via le bastion
ssh web-prd-01.prd.interne
# Équivalent ponctuel en ligne de commande
ssh -J andiaye@bastion.example.org andiaye@10.30.0.21
```

### Configuration du démon SSH par fichiers

Sur Debian 13, Ubuntu 24.04 et RHEL 9/10, `sshd_config` inclut `/etc/ssh/sshd_config.d/*.conf`. Comme pour sudoers, place tes réglages dans un fichier dédié plutôt que de modifier le fichier du paquet. Attention : pour chaque option, **c'est la première valeur lue qui l'emporte**, d'où l'usage de noms commençant par un petit numéro.

```text
# /etc/ssh/sshd_config.d/10-durcissement.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
AuthenticationMethods publickey
AllowGroups adm-systeme adm-web
MaxAuthTries 3
LoginGraceTime 30
ClientAliveInterval 300
ClientAliveCountMax 2
X11Forwarding no
AllowAgentForwarding no

# Le compte de déploiement : uniquement depuis le serveur d'intégration continue, sans tunnel
Match User deploy
    AllowTcpForwarding no
    PermitTTY no
```

```bash
# Tester la configuration (indispensable) puis voir la configuration effective
sudo sshd -t
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|allowgroups'
# Recharger sans couper les sessions en cours (ssh sur Debian/Ubuntu, sshd sur RHEL)
sudo systemctl reload ssh 2>/dev/null || sudo systemctl reload sshd
```

Sur Ubuntu 24.04, sshd est démarré **à la demande par un socket systemd** (`ssh.socket`) : le port d'écoute se change alors via le socket (drop-in sur `ssh.socket`), pas seulement avec la directive `Port`. Sur Debian 13, OpenSSH 10.0 utilise par défaut un échange de clés hybride post-quantique (`mlkem768x25519-sha256`) et ne gère plus du tout les clés DSA.

### Certificats SSH : gérer un parc sans authorized_keys

Avec des clés classiques, chaque serveur doit connaître la clé publique de chaque administrateur : ajouter ou retirer une personne impose de modifier des dizaines de fichiers `authorized_keys`, et une clé oubliée reste valable indéfiniment. Les **certificats SSH** d'OpenSSH résolvent ce problème : une **autorité de certification** (CA) signe les clés des utilisateurs pour une durée limitée et pour des **principaux** (noms de rôle) précis ; les serveurs font confiance à la CA, pas aux clés individuelles.

```bash
# 1. Créer la CA (sur une machine très protégée, hors ligne si possible)
ssh-keygen -t ed25519 -f ca_utilisateurs -C "CA SSH utilisateurs"

# 2. Sur chaque serveur : faire confiance à la CA et définir les principaux autorisés par compte
sudo cp ca_utilisateurs.pub /etc/ssh/ca_utilisateurs.pub
echo 'TrustedUserCAKeys /etc/ssh/ca_utilisateurs.pub' | sudo tee /etc/ssh/sshd_config.d/20-ca.conf
echo 'AuthorizedPrincipalsFile /etc/ssh/principaux/%u' | sudo tee -a /etc/ssh/sshd_config.d/20-ca.conf
sudo mkdir -p /etc/ssh/principaux && echo 'adm-systeme' | sudo tee /etc/ssh/principaux/andiaye
sudo sshd -t && sudo systemctl reload ssh

# 3. Signer la clé publique d'un administrateur : identité, principaux, validité de 8 heures
ssh-keygen -s ca_utilisateurs -I andiaye@2026-11-27 -n adm-systeme -V +8h id_ed25519.pub
# Produit id_ed25519-cert.pub, utilisé automatiquement par ssh à côté de la clé privée
ssh-keygen -L -f id_ed25519-cert.pub
```

Avec des certificats de quelques heures émis chaque matin (souvent par un service qui vérifie d'abord l'identité dans l'annuaire, avec double authentification), le départ d'un collaborateur ne laisse aucune clé valable derrière lui. Une CA d'**hôtes** (`HostCertificate` côté serveur, `@cert-authority` dans `known_hosts` côté client) supprime aussi l'avertissement « The authenticity of host can't be established », que trop d'administrateurs acceptent sans vérifier.

<AttackDefenseTable rows={[
  { phase: "Accès initial", attack: "Clé SSH d'un ancien prestataire restée dans un authorized_keys", defense: "Certificats SSH à courte durée de validité, revue des authorized_keys, AllowGroups" },
  { phase: "Mouvement latéral", attack: "Utilisation de l'agent SSH transféré sur un bastion compromis", defense: "ProxyJump au lieu d'AllowAgentForwarding, bastion durci et surveillé" },
  { phase: "Reconnaissance", attack: "SSH exposé sur Internet, scanné et attaqué en permanence", defense: "SSH filtré par le pare-feu sur le seul réseau d'administration ou le VPN" },
  { phase: "Interception", attack: "Usurpation d'un serveur, acceptée par un administrateur pressé", defense: "Certificats d'hôtes ou empreintes publiées et vérifiées (SSHFP dans un DNS signé)" }
]} />

## Erreurs fréquentes

- **Deux gestionnaires réseau sur la même interface**, source de pannes intermittentes.
- **Modifier le réseau ou le pare-feu à distance sans retour arrière programmé** ni console de secours.
- **Mélanger firewalld et des règles nftables manuelles**, ou ufw et un `nftables.conf`, sur la même machine.
- **Ajouter une règle firewalld sans `--permanent`** et la perdre au prochain rechargement, ou l'inverse en oubliant `--reload`.
- **Mettre un réglage SSH à la fin de `sshd_config`** alors qu'un fichier de `sshd_config.d` lu avant fixe déjà la valeur.
- **Recharger sshd sans `sshd -t`** et découvrir l'erreur à la connexion suivante.
- **Activer l'agent forwarding** pour « rebondir » plus facilement.

## Lab — Mise en pratique

**Environnement** : une VM Debian 13 ou Ubuntu 24.04 LTS (une VM AlmaLinux/Rocky 10 pour l'étape firewalld), avec un accès console de secours (console de l'hyperviseur). Le terminal web Nyx est un conteneur : on n'y modifie ni le réseau ni le pare-feu de l'hôte.

<Steps steps={[
  { title: "Identifier le gestionnaire réseau", description: "Détermine quel outil configure le réseau de ta VM et relève adresse, passerelle et DNS.", code: "systemctl is-active systemd-networkd NetworkManager networking 2>/dev/null\nls /etc/netplan/ /etc/network/interfaces /etc/NetworkManager/system-connections/ 2>/dev/null\nip -br addr; ip route; resolvectl status 2>/dev/null | head -20" },
  { title: "Tester un changement réseau avec retour arrière (Ubuntu)", description: "Ajoute une seconde adresse IP de test à l'interface par un fichier Netplan, applique avec netplan try et confirme, puis vérifie. Adapte le nom d'interface.", code: "IF=$(ip -br link | awk '$1!=\"lo\"{print $1; exit}')\nprintf 'network:\\n  version: 2\\n  ethernets:\\n    %s:\\n      addresses: [192.0.2.10/24]\\n' $IF | sudo tee /etc/netplan/90-lab.yaml\nsudo chmod 600 /etc/netplan/90-lab.yaml\nsudo netplan generate && sudo netplan try --timeout 60\nip -br addr show $IF" },
  { title: "Écrire un pare-feu nftables complet", description: "Rédige un fichier nftables avec politique drop, SSH limité à ton réseau, HTTP/HTTPS ouverts et un ensemble de bannis. Vérifie la syntaxe sans l'appliquer.", code: "MON_RESEAU=$(ip -o -4 route show default | awk '{print $3}' | sed 's/\\.[0-9]*$/.0\\/24/')\necho $MON_RESEAU\nsudo tee /etc/nftables.lab.conf >/dev/null <<EOF\nflush ruleset\ntable inet filtre {\n  set bannis { type ipv4_addr; flags timeout; timeout 1h; }\n  chain entree {\n    type filter hook input priority filter; policy drop;\n    iif \"lo\" accept\n    ct state established,related accept\n    ct state invalid drop\n    ip saddr @bannis drop\n    meta l4proto { icmp, ipv6-icmp } accept\n    ip saddr $MON_RESEAU tcp dport 22 ct state new limit rate 10/minute accept\n    tcp dport { 80, 443 } accept\n    limit rate 5/minute log prefix \"nft-refus: \"\n  }\n}\nEOF\nsudo nft -c -f /etc/nftables.lab.conf && echo 'syntaxe OK'" },
  { title: "Appliquer avec un filet de sécurité", description: "Sauvegarde les règles actuelles, programme leur restauration dans 5 minutes, applique les nouvelles règles, puis teste une NOUVELLE connexion SSH depuis ton poste avant d'annuler le retour arrière.", code: "sudo nft list ruleset | sudo tee /root/regles-avant.nft >/dev/null\nsudo systemd-run --on-active=5min --unit=retour-pare-feu /usr/sbin/nft -f /root/regles-avant.nft\nsudo nft -f /etc/nftables.lab.conf\nsudo nft list ruleset | head -20\n# Après avoir vérifié une nouvelle connexion SSH :\nsudo systemctl stop retour-pare-feu.timer" },
  { title: "Bannir une adresse à chaud", description: "Ajoute une adresse de documentation à l'ensemble des bannis et vérifie qu'elle y figure avec son délai d'expiration.", code: "sudo nft add element inet filtre bannis '{ 203.0.113.50 }'\nsudo nft list set inet filtre bannis" },
  { title: "Durcir SSH par un fichier dédié", description: "Crée un fichier de durcissement dans sshd_config.d, teste-le, vérifie la configuration effective et recharge le démon. Garde ta session ouverte et teste une nouvelle connexion.", code: "printf '%s\\n' 'PermitRootLogin no' 'PasswordAuthentication no' 'KbdInteractiveAuthentication no' 'MaxAuthTries 3' 'AllowAgentForwarding no' 'X11Forwarding no' | sudo tee /etc/ssh/sshd_config.d/10-durcissement.conf\nsudo sshd -t && sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|maxauthtries'\nsudo systemctl reload ssh 2>/dev/null || sudo systemctl reload sshd" },
  { title: "Mettre en place un certificat SSH", description: "Crée une CA de test, fais-lui confiance sur la VM, signe ta clé publique pour une heure avec le principal adm-systeme, et connecte-toi avec le certificat.", code: "ssh-keygen -t ed25519 -f ~/ca_lab -N '' -C 'CA lab'\nsudo cp ~/ca_lab.pub /etc/ssh/ca_lab.pub\nprintf '%s\\n' 'TrustedUserCAKeys /etc/ssh/ca_lab.pub' 'AuthorizedPrincipalsFile /etc/ssh/principaux/%u' | sudo tee /etc/ssh/sshd_config.d/20-ca.conf\nsudo mkdir -p /etc/ssh/principaux && echo adm-systeme | sudo tee /etc/ssh/principaux/$USER\nsudo sshd -t && (sudo systemctl reload ssh 2>/dev/null || sudo systemctl reload sshd)\nssh-keygen -t ed25519 -f ~/.ssh/id_lab -N ''\nssh-keygen -s ~/ca_lab -I $USER@lab -n adm-systeme -V +1h ~/.ssh/id_lab.pub\nssh-keygen -L -f ~/.ssh/id_lab-cert.pub | head -8\nssh -i ~/.ssh/id_lab -o IdentitiesOnly=yes $USER@localhost 'echo connexion par certificat OK'" },
  { title: "Zones firewalld (VM AlmaLinux ou Rocky, facultatif)", description: "Crée une zone d'administration liée à ton réseau, déplace SSH dans cette zone et ouvre HTTP/HTTPS dans la zone publique.", code: "sudo firewall-cmd --permanent --new-zone=admin\nsudo firewall-cmd --permanent --zone=admin --add-source=192.168.0.0/16\nsudo firewall-cmd --permanent --zone=admin --add-service=ssh\nsudo firewall-cmd --permanent --zone=public --add-service=http --add-service=https\nsudo firewall-cmd --reload\nsudo firewall-cmd --get-active-zones\nsudo firewall-cmd --zone=admin --list-all" }
]} />

## À retenir

- Ubuntu configure le réseau avec Netplan (moteur systemd-networkd), RHEL avec NetworkManager (`nmcli`, profils keyfile), Debian souvent avec ifupdown : un seul gestionnaire par interface.
- `netplan try` et un retour arrière programmé (`systemd-run --on-active`) évitent de se couper l'accès ; une console hors bande reste indispensable.
- En production, le pare-feu nftables est un fichier commenté et versionné, chargé atomiquement par `nft -f`, testé avec `nft -c`.
- Sur RHEL, firewalld gère zones et services ; `--permanent` puis `--reload`, sans le mélanger à des règles nftables manuelles.
- Un bastion et `ProxyJump` concentrent et tracent l'accès d'administration sans exposer les clés ; on évite l'agent forwarding.
- Les réglages SSH vont dans `/etc/ssh/sshd_config.d/` (la première valeur lue l'emporte), toujours vérifiés avec `sshd -t`.
- Les certificats SSH (CA, principaux, validité courte) remplacent la gestion de clés serveur par serveur et rendent les départs sans risque.

## Questions de révision

1. Quel outil configure le réseau par défaut sur Ubuntu Server 24.04, sur RHEL 10 et sur une installation Debian 13 classique ?
2. Pourquoi ne faut-il pas laisser deux gestionnaires réseau piloter la même interface ?
3. Que fait `netplan try`, et pourquoi est-ce précieux à distance ?
4. Quelles précautions prends-tu avant de modifier le pare-feu d'un serveur distant ?
5. Quel est l'intérêt d'un ensemble (`set`) avec `flags timeout` dans nftables ?
6. Quelle est la différence entre une règle firewalld ajoutée avec et sans `--permanent` ?
7. Qu'est-ce qu'un bastion, et pourquoi `ProxyJump` est-il préférable à l'agent forwarding ?
8. Dans `/etc/ssh/sshd_config.d/`, quelle valeur l'emporte si une option est définie deux fois ?
9. Comment les certificats SSH simplifient-ils le départ d'un administrateur ?
10. Qu'est-ce qu'un principal dans un certificat SSH, et où le serveur le vérifie-t-il ?
