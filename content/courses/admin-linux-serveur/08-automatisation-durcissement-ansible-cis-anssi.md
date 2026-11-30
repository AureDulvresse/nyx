---
title: "Automatisation et durcissement : Bash, Ansible, CIS, ANSSI et MAC"
chapter: 8
course: admin-linux-serveur
difficulty: advanced
duration: 75
tags: [automatisation, bash, ansible, idempotence, durcissement, cis-benchmarks, anssi-bp-028, openscap, selinux, apparmor]
objectives:
  - Écrire des scripts Bash d'administration sûrs et idempotents
  - Décrire l'état d'un parc de serveurs avec Ansible (inventaire, playbooks, modules, handlers, rôles)
  - Choisir un référentiel de durcissement (CIS Benchmarks, guide ANSSI-BP-028) et un niveau adapté au contexte
  - Mesurer la conformité d'un serveur avec OpenSCAP et corriger les écarts de façon traçable
  - Administrer SELinux et AppArmor au quotidien sans les désactiver
---

## Introduction

Les chapitres précédents t'ont appris à configurer un serveur : paquets, services, comptes, stockage, réseau, web, sauvegardes, supervision. Il reste deux questions décisives. La première : **comment faire tout cela sur cinquante serveurs**, de façon identique, sans oubli, et en pouvant prouver ce qui a été fait ? La seconde : **comment savoir si ces serveurs sont suffisamment durcis**, et par rapport à quelle référence ?

La réponse à la première est l'**automatisation** : décrire la configuration dans des fichiers versionnés, appliqués par un outil, plutôt que de la taper à la main. La réponse à la seconde est un **référentiel de durcissement** reconnu (CIS Benchmarks, guide de l'ANSSI), mesuré par un outil de conformité. Les deux se rejoignent : un durcissement appliqué à la main dérive en quelques mois ; un durcissement décrit dans du code reste appliqué.

Le cours **Linux pour la Cybersécurité** a présenté le scripting Bash (chapitre 4), les premiers réglages sysctl, AppArmor et SELinux ainsi que l'audit avec Lynis (chapitre 5). Le cours **DevOps Fondamentaux** (chapitre 6) traite l'Infrastructure as Code au sens large (Terraform, provisionnement cloud), et le cours **Administration Systèmes et Réseaux d'Entreprise** (chapitre 8) la démarche de durcissement et de maintenance à l'échelle du SI. Ce chapitre se concentre sur les outils que l'administrateur Linux utilise directement.

## Bash pour l'administration : sûr et idempotent

Bash reste l'outil le plus immédiat pour automatiser une tâche sur un serveur. Le cours Linux t'a montré `set -euo pipefail`, les fonctions et `trap`. Pour un script d'administration, deux exigences s'ajoutent.

**L'idempotence** : exécuter le script deux fois doit donner le même résultat qu'une seule fois, sans erreur ni doublon. Un script qui fait `echo 'ligne' >> fichier` ajoute une ligne à chaque exécution ; un script idempotent vérifie d'abord si la ligne est présente.

**La sûreté** : le script doit refuser de s'exécuter dans un contexte inattendu, journaliser ce qu'il fait, et ne jamais laisser un fichier de configuration à moitié écrit.

```bash
#!/usr/bin/env bash
# /usr/local/sbin/regler-sysctl.sh — applique un réglage noyau de façon idempotente
set -euo pipefail

readonly FICHIER=/etc/sysctl.d/60-durcissement.conf
log() { logger -t regler-sysctl "$*"; echo "$*"; }

[[ $EUID -eq 0 ]] || { echo "À exécuter en root" >&2; exit 1; }

assurer_ligne() {
  local cle=$1 valeur=$2
  if grep -qE "^${cle}\s*=" "$FICHIER" 2>/dev/null; then
    # La clé existe : la mettre à jour seulement si la valeur diffère
    if ! grep -qE "^${cle}\s*=\s*${valeur}$" "$FICHIER"; then
      sed -i -E "s|^${cle}\s*=.*|${cle} = ${valeur}|" "$FICHIER"
      log "modifié : ${cle} = ${valeur}"
    fi
  else
    echo "${cle} = ${valeur}" >> "$FICHIER"
    log "ajouté : ${cle} = ${valeur}"
  fi
}

touch "$FICHIER"
assurer_ligne net.ipv4.conf.all.accept_redirects 0
assurer_ligne net.ipv4.conf.all.send_redirects 0
assurer_ligne kernel.kptr_restrict 2
sysctl --system >/dev/null
log "réglages appliqués"
```

Pour écrire un fichier de configuration complet, écris-le d'abord dans un fichier temporaire du **même système de fichiers**, valide-le avec l'outil adapté (`nginx -t -c`, `visudo -c -f`, `sshd -t -f`), puis remplace l'original par un `mv`, qui est atomique : à aucun moment un service ne lira un fichier incomplet.

<TipCallout>
Passe tes scripts dans **ShellCheck** (`shellcheck script.sh`, paquet `shellcheck`) : il détecte les variables non protégées par des guillemets, les erreurs de test et des dizaines de pièges classiques de Bash. Au-delà d'une centaine de lignes, ou dès qu'un script gère plusieurs serveurs, passe à un outil de gestion de configuration.
</TipCallout>

## Ansible : décrire l'état du parc

### Le principe

**Ansible** est l'outil de gestion de configuration le plus utilisé pour Linux. Il ne nécessite **aucun agent** sur les serveurs : il s'y connecte en SSH, avec les clés et le bastion du chapitre 5, et exécute de petits programmes appelés **modules**. Tu décris l'**état souhaité** (« le paquet nginx est installé », « ce fichier a ce contenu », « ce service est démarré ») ; Ansible ne modifie que ce qui n'est pas déjà conforme. Les modules sont idempotents par conception.

```mermaid
flowchart LR
    G[Dépôt Git<br/>inventaire, playbooks, rôles] --> C[Poste ou serveur de contrôle<br/>ansible-playbook]
    C -->|SSH + ProxyJump| S1[web-prd-01]
    C -->|SSH + ProxyJump| S2[web-prd-02]
    C -->|SSH + ProxyJump| S3[db-prd-01]
    C --> R[Rapport : ok, changed, failed]
```

### Inventaire

```ini
# inventaire/production.ini
[web]
web-prd-01.prd.interne
web-prd-02.prd.interne

[bdd]
db-prd-01.prd.interne

[production:children]
web
bdd

[production:vars]
ansible_user=andiaye
```

```bash
# Installer Ansible sur le poste de contrôle (paquet de la distribution, ou pipx install ansible)
sudo apt install ansible        # ou : sudo dnf install ansible-core

# Vérifier la connexion à tous les serveurs
ansible -i inventaire/production.ini production -m ansible.builtin.ping
# Commande ponctuelle sur un groupe : espace disque
ansible -i inventaire/production.ini web -m ansible.builtin.command -a 'df -h /'
```

### Un playbook

```yaml
# socle.yml — le socle commun à tous les serveurs
- name: Socle commun des serveurs
  hosts: production
  become: true
  vars:
    admins_groupe: adm-systeme

  tasks:
    - name: Paquets de base présents
      ansible.builtin.package:
        name: [chrony, nftables, prometheus-node-exporter, restic]
        state: present

    - name: Groupe d'administration présent
      ansible.builtin.group:
        name: "{{ admins_groupe }}"
        state: present

    - name: Règle sudo du groupe d'administration
      ansible.builtin.copy:
        dest: /etc/sudoers.d/10-adm-systeme
        content: "%{{ admins_groupe }} ALL=(ALL:ALL) ALL\n"
        mode: "0440"
        validate: /usr/sbin/visudo -cf %s     # refuse d'installer un fichier invalide

    - name: Durcissement SSH
      ansible.builtin.template:
        src: templates/10-durcissement.conf.j2
        dest: /etc/ssh/sshd_config.d/10-durcissement.conf
        mode: "0644"
        validate: /usr/sbin/sshd -t -f %s
      notify: Recharger SSH

    - name: Pare-feu
      ansible.builtin.template:
        src: templates/nftables.conf.j2
        dest: /etc/nftables.conf
        mode: "0600"
        validate: /usr/sbin/nft -c -f %s
      notify: Recharger nftables

    - name: nftables démarré au boot
      ansible.builtin.systemd_service:
        name: nftables
        enabled: true
        state: started

  handlers:
    - name: Recharger SSH
      ansible.builtin.systemd_service:
        name: "{{ 'sshd' if ansible_facts['os_family'] == 'RedHat' else 'ssh' }}"
        state: reloaded

    - name: Recharger nftables
      ansible.builtin.command: nft -f /etc/nftables.conf
```

Quelques notions clés :

- **`become: true`** exécute les tâches avec sudo.
- **`validate:`** fait vérifier le fichier par l'outil adapté **avant** de le mettre en place : c'est l'équivalent automatisé des réflexes `visudo -c`, `sshd -t` et `nft -c` des chapitres précédents.
- Les **handlers** ne s'exécutent qu'**une fois**, à la fin, et seulement si une tâche qui les notifie a effectivement changé quelque chose : SSH n'est rechargé que si sa configuration a changé.
- Les **faits** (`ansible_facts`) décrivent chaque serveur (famille de distribution, version, interfaces) et permettent d'adapter le comportement, ici le nom du service SSH qui diffère entre RHEL et Debian.
- Les **templates** Jinja2 (`.j2`) génèrent des fichiers adaptés à chaque serveur à partir de variables.

```bash
# Toujours commencer par une simulation qui montre les différences
ansible-playbook -i inventaire/production.ini socle.yml --check --diff
# Appliquer sur un seul serveur d'abord, puis sur tout le groupe
ansible-playbook -i inventaire/production.ini socle.yml --limit web-prd-01.prd.interne
ansible-playbook -i inventaire/production.ini socle.yml
# Vérifier la qualité du code
ansible-lint socle.yml
```

Une seconde exécution du playbook doit afficher `changed=0` sur tous les serveurs : c'est la preuve que la configuration est idempotente et que le parc est conforme à ce qui est décrit.

### Rôles, secrets et organisation

Quand les playbooks grossissent, on les découpe en **rôles** réutilisables (`roles/socle`, `roles/nginx`, `roles/sauvegarde`), chacun avec ses tâches, templates, handlers et variables par défaut. Les secrets (mots de passe de base de données, clés de dépôt restic) ne sont jamais écrits en clair dans le dépôt Git : on les chiffre avec **Ansible Vault** (`ansible-vault encrypt_string`) ou on les lit depuis un gestionnaire de secrets.

<WarningCallout>
Un dépôt Ansible qui configure tout le parc est, en pratique, un accès root à tous les serveurs. Protège-le comme tel : accès restreint au dépôt, revue des modifications (*merge requests*) avant application en production, poste de contrôle durci, journalisation des exécutions. Et une fois l'automatisation en place, **interdis les modifications manuelles** : elles seraient écrasées à la prochaine exécution, ou pire, créeraient des écarts invisibles.
</WarningCallout>

## Les référentiels de durcissement

Durcir un serveur, c'est réduire sa surface d'attaque et limiter l'impact d'une compromission. Plutôt que d'inventer sa propre liste, on s'appuie sur un référentiel reconnu, qui sert aussi de base d'audit.

<CompareTable
  titleA="CIS Benchmarks"
  titleB="Guide ANSSI-BP-028"
  rows={[
    { a: "Publiés par le Center for Internet Security, un benchmark par distribution et par version (Ubuntu 24.04, Debian 13, RHEL 9, RHEL 10…)", b: "« Recommandations de configuration d'un système GNU/Linux », version 2.0 (octobre 2022), publié par l'ANSSI, indépendant de la distribution" },
    { a: "Contrôles très précis, avec commande d'audit et de correction pour chacun", b: "Recommandations de principe et de configuration, à traduire selon la distribution" },
    { a: "Profils Level 1 (base raisonnable, peu d'impact) et Level 2 (défense en profondeur, plus contraignant), en variantes Server et Workstation", b: "Quatre niveaux : minimal, intermédiaire, renforcé et élevé, selon la sensibilité du système" },
    { a: "Référence internationale, demandée par de nombreux clients et assureurs", b: "Référence de l'administration française et des opérateurs régulés, très suivie dans l'espace francophone" },
    { a: "Téléchargement gratuit pour un usage non commercial ; outils d'évaluation réservés aux membres", b: "Guide gratuit, publié sous Licence Ouverte" },
  ]}
/>

Les deux référentiels convergent largement : partitions séparées avec options de montage, services inutiles supprimés, journalisation et audit actifs, SSH durci, droits sudo restreints, paramètres noyau, mises à jour, contrôle d'accès obligatoire (SELinux ou AppArmor) actif. Le guide ANSSI insiste aussi sur des principes d'architecture : minimisation, moindre privilège, défense en profondeur, cloisonnement des services.

**Choisir un niveau** dépend du contexte : un serveur web public exposé n'a pas les mêmes besoins qu'un serveur de calcul interne. Un bon point de départ est le **CIS Level 1 Server** ou le niveau **intermédiaire** de l'ANSSI pour la plupart des serveurs, en réservant les niveaux supérieurs aux systèmes sensibles. Appliquer aveuglément tout un niveau élevé casse régulièrement des applications : on procède par **mesure, analyse des écarts, correction testée, puis exceptions documentées**.

<AuditCallout>
En audit, l'important n'est pas un score de 100 % mais la maîtrise : un référentiel choisi et justifié, un niveau adapté à la sensibilité, une mesure régulière, et pour chaque écart une décision écrite (corrigé, accepté avec mesure compensatoire, ou non applicable). Une exception documentée et validée par le responsable vaut mieux qu'une règle appliquée sans comprendre.
</AuditCallout>

## Mesurer la conformité avec OpenSCAP

**OpenSCAP** évalue un système par rapport à un profil de contrôles écrit au format SCAP. Le projet **ComplianceAsCode** (paquet `scap-security-guide`) fournit ces profils, dont les profils CIS et ANSSI-BP-028 pour RHEL et ses dérivés. Red Hat fournit ce contenu avec RHEL et documente quels profils sont pris en charge pour chaque version mineure.

```bash
# RHEL, AlmaLinux, Rocky
sudo dnf install openscap-scanner scap-security-guide

# Lister les profils disponibles dans le contenu de la distribution (ici RHEL 9 ; ssg-rhel10-ds.xml pour RHEL 10)
oscap info /usr/share/xml/scap/ssg/content/ssg-rhel9-ds.xml | grep -E 'Id:|Title' | grep -iE 'anssi|cis'

# Évaluer le serveur selon le niveau intermédiaire de l'ANSSI, avec un rapport HTML
sudo oscap xccdf eval \
  --profile xccdf_org.ssgproject.content_profile_anssi_bp28_intermediary \
  --results /root/resultats.xml --report /root/rapport-anssi.html \
  /usr/share/xml/scap/ssg/content/ssg-rhel9-ds.xml

# Générer un playbook Ansible de correction à partir des résultats (à relire avant usage)
sudo oscap xccdf generate fix --fix-type ansible \
  --result-id "" --output /root/correction.yml /root/resultats.xml
```

Le rapport HTML liste chaque règle en *pass*, *fail* ou *notapplicable*, avec sa justification et la façon de la corriger. Le playbook de correction généré est un point de départ précieux, **jamais** à appliquer en production sans relecture : certaines règles (désactivation de modules, restrictions de montage, politique de mots de passe) peuvent casser un service.

Sur **Ubuntu**, l'équivalent officiel est l'**Ubuntu Security Guide** (`usg`), inclus dans Ubuntu Pro, qui audite et corrige selon les profils CIS et DISA-STIG (par exemple `sudo usg audit cis_level1_server`). Sur **Debian**, le paquet `ssg-debian` fournit du contenu ComplianceAsCode, mais avec une couverture moindre ; **Lynis**, vu dans le cours Linux, reste un bon outil d'évaluation générale. Dans tous les cas, la démarche est la même : mesurer, corriger dans l'automatisation, mesurer de nouveau.

## SELinux et AppArmor au quotidien

Le contrôle d'accès obligatoire (MAC) limite ce qu'un processus peut faire **même s'il tourne en root** : un nginx compromis sous SELinux ne peut pas lire `/etc/shadow` ni écrire dans `/home`. Les deux référentiels exigent qu'il reste actif. Le cours Linux t'en a présenté les principes ; voici les gestes d'administration courants.

### SELinux (RHEL et dérivés)

SELinux attribue à chaque fichier, processus et port un **contexte** (`utilisateur:rôle:type:niveau`) ; la politique décide quels types de processus peuvent accéder à quels types d'objets.

```bash
# Mode courant (Enforcing attendu) et configuration permanente
getenforce
sestatus
grep ^SELINUX= /etc/selinux/config

# Voir les contextes : fichiers, processus, ports
ls -Z /var/www/html
ps -eZ | grep nginx
sudo semanage port -l | grep http_port_t

# Les booléens : interrupteurs prévus par la politique
getsebool -a | grep httpd
sudo setsebool -P httpd_can_network_connect on

# Contexte d'un nouveau répertoire de données : règle permanente puis application
sudo semanage fcontext -a -t httpd_sys_content_t '/srv/www(/.*)?'
sudo restorecon -Rv /srv/www

# Diagnostiquer un refus
sudo ausearch -m AVC,USER_AVC -ts recent
sudo ausearch -m AVC -ts recent | audit2why
```

La démarche face à un refus est toujours la même : **lire** le refus (`ausearch`), **comprendre** (`audit2why` indique souvent le booléen ou le contexte à régler), **corriger** avec le mécanisme prévu (booléen, `semanage fcontext`, `semanage port`). Ce n'est qu'en dernier recours, pour une application vraiment spécifique, qu'on écrit un module de politique avec `audit2allow -M`, en relisant ce qu'il autorise.

Pour tester sans bloquer, on peut placer **un seul domaine** en mode permissif (`semanage permissive -a httpd_t`) au lieu de tout le système, puis le retirer (`semanage permissive -d httpd_t`).

<WarningCallout>
`setenforce 0` ou `SELINUX=disabled` « pour que ça marche » est la pire réponse : elle supprime une protection pour tout le système afin de régler un problème local. Pire, repasser d'un système désactivé à `enforcing` impose de réétiqueter tout le système de fichiers (`touch /.autorelabel` et redémarrage). Un audit CIS ou ANSSI relève immédiatement un SELinux désactivé.
</WarningCallout>

### AppArmor (Debian et Ubuntu)

AppArmor, actif par défaut sur Debian et Ubuntu, confine les programmes par **profils** fondés sur les chemins de fichiers, stockés dans `/etc/apparmor.d/`.

```bash
# Profils chargés et leur mode (enforce ou complain)
sudo aa-status

# Installer les profils supplémentaires et les outils
sudo apt install apparmor-utils apparmor-profiles apparmor-profiles-extra

# Passer un profil en mode apprentissage (journalise sans bloquer), puis le réactiver
sudo aa-complain /etc/apparmor.d/usr.sbin.nginx 2>/dev/null
sudo aa-enforce /etc/apparmor.d/usr.sbin.nginx 2>/dev/null

# Consulter les refus récents
sudo journalctl -k --since '1 hour ago' | grep -i 'apparmor="DENIED"'

# Mettre à jour un profil à partir des refus journalisés (interactif)
sudo aa-logprof
```

Les ajustements locaux d'un profil fourni par un paquet se placent dans `/etc/apparmor.d/local/`, qui n'est pas écrasé par les mises à jour. Après modification, on recharge le profil avec `sudo apparmor_parser -r /etc/apparmor.d/<profil>`.

<CompareTable
  titleA="SELinux"
  titleB="AppArmor"
  rows={[
    { a: "Actif par défaut sur RHEL, AlmaLinux, Rocky, Fedora", b: "Actif par défaut sur Debian, Ubuntu, SUSE" },
    { a: "Fondé sur des étiquettes (contextes) attachées aux fichiers", b: "Fondé sur les chemins des fichiers" },
    { a: "Politique globale couvrant tout le système", b: "Profils par programme ; un programme sans profil n'est pas confiné" },
    { a: "Réglages : booléens, semanage fcontext et port, restorecon", b: "Réglages : profils, mode complain/enforce, répertoire local/" },
    { a: "Diagnostic : ausearch -m AVC, audit2why", b: "Diagnostic : journal noyau (apparmor=\"DENIED\"), aa-logprof" },
  ]}
/>

## Erreurs fréquentes

- **Des scripts non idempotents**, qui dupliquent des lignes de configuration à chaque exécution.
- **Appliquer un playbook en production sans `--check --diff`** ni test sur un serveur.
- **Modifier à la main un serveur géré par Ansible** : l'écart est écrasé ou, pire, reste invisible.
- **Stocker des secrets en clair dans le dépôt** d'automatisation.
- **Appliquer un profil de durcissement complet sans analyse** et casser une application en production.
- **Viser 100 % de conformité** au lieu de documenter les exceptions justifiées.
- **Désactiver SELinux ou AppArmor** pour contourner un refus au lieu de le comprendre.

## Lab — Mise en pratique

**Environnement** : une VM de contrôle Debian 13 ou Ubuntu 24.04 LTS avec Ansible, et une ou deux VM cibles joignables en SSH par clé (une seule VM peut se cibler elle-même avec `localhost`). Une VM AlmaLinux ou Rocky est nécessaire pour les étapes OpenSCAP et SELinux. Le TP du chapitre (onglet Pratique) propose un exercice de classement des mesures de durcissement sans terminal.

<Steps steps={[
  { title: "Vérifier un script avec ShellCheck", description: "Écris un petit script volontairement fragile, observe les avertissements de ShellCheck, puis corrige-le.", code: "sudo apt install -y shellcheck\nprintf '%s\\n' '#!/bin/bash' 'for f in $(ls /etc/*.conf); do' '  cp $f /tmp/sauve/$f' 'done' > ~/fragile.sh\nshellcheck ~/fragile.sh || true" },
  { title: "Préparer Ansible et l'inventaire", description: "Installe Ansible, crée un inventaire contenant ta ou tes VM et vérifie la connexion.", code: "sudo apt install -y ansible\nmkdir -p ~/parc/templates && cd ~/parc\nprintf '%s\\n' '[lab]' 'localhost ansible_connection=local' > inventaire.ini\nansible -i inventaire.ini lab -m ansible.builtin.ping\nansible -i inventaire.ini lab -m ansible.builtin.setup -a 'filter=ansible_distribution*'" },
  { title: "Écrire un playbook de socle", description: "Écris un playbook qui installe chrony, crée un groupe d'administration, dépose une règle sudo validée par visudo et un réglage sysctl.", code: "cat > socle.yml <<'EOF'\n- name: Socle du lab\n  hosts: lab\n  become: true\n  tasks:\n    - name: chrony present\n      ansible.builtin.package:\n        name: chrony\n        state: present\n    - name: Groupe adm-systeme\n      ansible.builtin.group:\n        name: adm-systeme\n    - name: Regle sudo\n      ansible.builtin.copy:\n        dest: /etc/sudoers.d/10-adm-systeme\n        content: \"%adm-systeme ALL=(ALL:ALL) ALL\\n\"\n        mode: \"0440\"\n        validate: /usr/sbin/visudo -cf %s\n    - name: Refuser les ICMP redirect\n      ansible.posix.sysctl:\n        name: net.ipv4.conf.all.accept_redirects\n        value: \"0\"\n        sysctl_file: /etc/sysctl.d/60-lab.conf\nEOF\nansible-playbook -i inventaire.ini socle.yml --check --diff -K" },
  { title: "Appliquer et prouver l'idempotence", description: "Applique le playbook, puis relance-le : la seconde exécution doit afficher changed=0.", code: "ansible-playbook -i inventaire.ini socle.yml -K\nansible-playbook -i inventaire.ini socle.yml -K | tail -3" },
  { title: "Créer une dérive et la corriger", description: "Modifie à la main un fichier géré, constate que le mode --check le détecte, puis rétablis la conformité.", code: "echo '%adm-systeme ALL=(ALL) NOPASSWD: ALL' | sudo tee /etc/sudoers.d/10-adm-systeme\nansible-playbook -i inventaire.ini socle.yml --check --diff -K | grep -A3 -i 'regle sudo'\nansible-playbook -i inventaire.ini socle.yml -K | tail -3\nsudo cat /etc/sudoers.d/10-adm-systeme" },
  { title: "Mesurer la conformité avec OpenSCAP (VM AlmaLinux ou Rocky)", description: "Installe OpenSCAP et le contenu ComplianceAsCode, liste les profils ANSSI et CIS disponibles, puis évalue le niveau minimal de l'ANSSI et ouvre le rapport.", code: "sudo dnf install -y openscap-scanner scap-security-guide\nDS=$(ls /usr/share/xml/scap/ssg/content/ssg-*-ds.xml | head -1); echo $DS\noscap info $DS | grep -E 'Id: xccdf_org.ssgproject.content_profile_(anssi|cis)'\nsudo oscap xccdf eval --profile xccdf_org.ssgproject.content_profile_anssi_bp28_minimal --results /root/res.xml --report /root/rapport.html $DS | grep -c 'Result.*fail'" },
  { title: "Analyser un refus SELinux (VM AlmaLinux ou Rocky)", description: "Sers un répertoire non étiqueté avec nginx, observe le refus 403, lis l'AVC puis corrige avec semanage fcontext et restorecon.", code: "sudo dnf install -y nginx policycoreutils-python-utils setroubleshoot-server\nsudo mkdir -p /srv/www && echo ok | sudo tee /srv/www/index.html\nsudo sed -i 's|/usr/share/nginx/html|/srv/www|' /etc/nginx/nginx.conf\nsudo systemctl restart nginx; curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1/\nsudo ausearch -m AVC -ts recent | audit2why | head -15\nsudo semanage fcontext -a -t httpd_sys_content_t '/srv/www(/.*)?' && sudo restorecon -Rv /srv/www\ncurl -s http://127.0.0.1/" },
  { title: "Inspecter AppArmor (VM Debian ou Ubuntu)", description: "Liste les profils AppArmor chargés et leur mode, puis recherche d'éventuels refus récents dans le journal du noyau.", code: "sudo apt install -y apparmor-utils\nsudo aa-status | head -20\nsudo journalctl -k --since '1 day ago' | grep -i 'apparmor=\"DENIED\"' | tail -5 || echo 'aucun refus'" }
]} />

## À retenir

- Un script d'administration doit être idempotent et sûr : vérifications préalables, journalisation, écriture atomique (fichier temporaire, validation, `mv`), ShellCheck.
- Ansible décrit l'état souhaité du parc, sans agent, en SSH ; ses modules sont idempotents et `validate:` vérifie un fichier avant de l'installer.
- `--check --diff`, puis un seul serveur, puis tout le groupe ; une seconde exécution à `changed=0` prouve la conformité.
- Handlers pour recharger un service seulement si nécessaire ; rôles pour organiser ; Ansible Vault pour les secrets ; plus de modifications manuelles.
- CIS Benchmarks (Level 1 et 2, par distribution) et guide ANSSI-BP-028 v2.0 (minimal, intermédiaire, renforcé, élevé) sont les deux référentiels de durcissement de référence.
- OpenSCAP avec ComplianceAsCode mesure la conformité (profils CIS et ANSSI) et génère des corrections à relire ; `usg` joue ce rôle sur Ubuntu Pro.
- SELinux et AppArmor restent actifs : on lit le refus, on le comprend, on corrige avec booléens, contextes ou profils, sans jamais désactiver le MAC.

## Questions de révision

1. Qu'est-ce que l'idempotence, et pourquoi est-elle essentielle pour un script d'administration ?
2. Comment écrire un fichier de configuration de façon atomique et validée ?
3. Pourquoi Ansible est-il dit « sans agent », et comment se connecte-t-il aux serveurs ?
4. À quoi sert l'option `validate:` d'un module `copy` ou `template` ?
5. Quand un handler Ansible est-il exécuté ?
6. Que prouve une seconde exécution d'un playbook qui affiche `changed=0` ?
7. Quelles différences fais-tu entre les CIS Benchmarks et le guide ANSSI-BP-028 ?
8. Quels sont les niveaux du guide ANSSI et les profils des CIS Benchmarks ?
9. Comment OpenSCAP mesure-t-il la conformité, et pourquoi faut-il relire les corrections générées ?
10. Quelle démarche suivre face à un refus SELinux, et pourquoi ne faut-il pas le désactiver ?
