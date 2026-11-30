---
title: "Identités sur un parc de serveurs : comptes, sudo et PAM"
chapter: 3
course: admin-linux-serveur
difficulty: intermediate
duration: 60
tags: [comptes, sudo, sudoers, pam, authselect, sssd, annuaire, comptes-de-service, offboarding]
objectives:
  - Organiser les comptes d'un serveur par rôle (personnes, services, urgence) et gérer leur cycle de vie
  - Structurer les droits sudo par fichiers dans sudoers.d, avec des règles minimales et journalisées
  - Administrer PAM avec les outils de la distribution (pam-auth-update, authselect) sans casser l'authentification
  - Rattacher des serveurs à un annuaire central (SSSD, Active Directory, FreeIPA) et en comprendre les enjeux
  - Mener un départ de collaborateur (offboarding) complet sur un parc de serveurs
---

## Introduction

Le cours **Linux pour la Cybersécurité** (chapitre 6) explique le fonctionnement des comptes, de `/etc/passwd` et `/etc/shadow`, la syntaxe d'une règle sudoers, la pile PAM et toutes les erreurs de configuration qu'un attaquant exploite pour devenir root. Relis-le si ces notions ne sont pas fraîches : ce chapitre ne les répète pas.

Ici, la question n'est plus « comment ça marche ? » mais « **comment l'organiser pour qu'un parc de vingt ou deux cents serveurs reste maîtrisé** ? ». Qui a un compte sur quel serveur ? Qui peut devenir root, pour faire quoi ? Que se passe-t-il le jour où un collègue quitte l'entreprise ? Comment modifier PAM sans s'enfermer dehors ? Ce sont des questions d'administrateur, et la plupart des incidents de sécurité sur des serveurs Linux commencent par une mauvaise réponse à l'une d'elles.

Pour la gouvernance des identités à l'échelle de toute l'entreprise (IAM, revues d'accès, Active Directory côté Windows), reporte-toi au cours **Administration Systèmes et Réseaux d'Entreprise**, chapitres 2 et 7.

## Trois familles de comptes

Sur un serveur bien tenu, chaque compte appartient à une famille claire, avec des règles différentes.

<CompareTable
  titleA="Famille de compte"
  titleB="Règles de gestion"
  rows={[
    { a: "Comptes nominatifs (une personne = un compte)", b: "Créés à l'arrivée, supprimés ou verrouillés au départ. Connexion SSH par clé. Droits d'administration via sudo, jamais par le mot de passe root partagé." },
    { a: "Comptes de service (nginx, postgres, application)", b: "Créés avec --system, sans mot de passe utilisable, shell /usr/sbin/nologin, propriétaires uniquement de leurs données. Jamais de connexion interactive." },
    { a: "Compte d'urgence (root ou compte break-glass)", b: "Mot de passe long, unique par serveur, conservé dans un coffre-fort de mots de passe avec traçabilité. Utilisé seulement en console quand tout le reste a échoué, puis changé." },
  ]}
/>

La règle centrale est la **traçabilité** : chaque action d'administration doit pouvoir être rattachée à une personne. C'est impossible si trois administrateurs partagent le compte `admin` ou le mot de passe root. Le guide de l'ANSSI « Recommandations de configuration d'un système GNU/Linux » insiste sur ce point : comptes nominatifs, privilèges attribués au plus juste, root non utilisé directement.

### Créer les comptes de manière reproductible

```bash
# Compte nominatif : groupe principal personnel, shell bash, répertoire personnel
sudo useradd --create-home --shell /bin/bash --comment "Awa Ndiaye, équipe infra" andiaye
# Pas de mot de passe : connexion par clé uniquement (le compte reste verrouillé pour le mot de passe)
sudo install -d -m 700 -o andiaye -g andiaye /home/andiaye/.ssh
echo 'ssh-ed25519 AAAAC3Nza... andiaye@poste' | sudo tee /home/andiaye/.ssh/authorized_keys
sudo chown andiaye:andiaye /home/andiaye/.ssh/authorized_keys && sudo chmod 600 /home/andiaye/.ssh/authorized_keys

# Ajouter à un groupe de rôle (défini plus bas pour sudo)
sudo usermod -aG adm-web andiaye

# Compte de service : système (UID bas), sans répertoire personnel ni shell
sudo useradd --system --no-create-home --home-dir /var/lib/facturation --shell /usr/sbin/nologin facturation
```

Note le `-aG` : sans le `-a` (*append*), `usermod -G` **remplace** tous les groupes secondaires de l'utilisateur. C'est l'une des erreurs les plus classiques, qui retire par exemple à quelqu'un ses droits sudo.

Les valeurs par défaut de création (plages d'UID, durée de vie des mots de passe, umask) sont dans `/etc/login.defs`. Sur Debian et Ubuntu, `adduser` est une surcouche interactive plus confortable ; dans un script ou un outil d'automatisation, préfère `useradd`, identique sur toutes les distributions.

### Politique de mots de passe : ce qui a changé

Pendant longtemps, on imposait un changement de mot de passe tous les 90 jours (`chage -M 90`). Les recommandations actuelles sont différentes : la publication NIST SP 800-63B (révision 4, publiée en juillet 2025) demande de **ne pas imposer de changement périodique** sans raison (compromission soupçonnée), mais d'exiger une longueur suffisante et de refuser les mots de passe connus comme compromis. Sur un serveur, la meilleure politique reste de **ne pas utiliser de mot de passe pour se connecter** : clés SSH, et mot de passe réservé à `sudo` ou à la console.

```bash
# Voir la politique d'expiration d'un compte
sudo chage -l andiaye
# Expirer un compte à une date (fin de contrat d'un prestataire)
sudo chage -E 2027-03-31 prestataire1
```

## sudo organisé par rôles

### Un fichier par rôle dans sudoers.d

Plutôt que d'empiler des règles dans `/etc/sudoers`, crée un fichier par rôle dans `/etc/sudoers.d/`. Chaque fichier est lisible, versionnable et déployable par un outil d'automatisation. Les droits sont attribués à des **groupes**, pas à des personnes.

```text
# /etc/sudoers.d/10-adm-systeme : administrateurs système, accès complet
%adm-systeme ALL=(ALL:ALL) ALL

# /etc/sudoers.d/20-adm-web : équipe web, seulement ce dont elle a besoin
Cmnd_Alias WEB_SVC = /usr/bin/systemctl reload nginx, \
                     /usr/bin/systemctl restart nginx, \
                     /usr/bin/systemctl status nginx, \
                     /usr/sbin/nginx -t
%adm-web ALL=(root) WEB_SVC

# /etc/sudoers.d/30-deploiement : le compte de déploiement relance l'application, sans mot de passe
deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart facturation.service
```

```bash
# Toujours éditer avec visudo, qui vérifie la syntaxe avant d'enregistrer
sudo visudo -f /etc/sudoers.d/20-adm-web
# Vérifier la syntaxe de tous les fichiers
sudo visudo -c
# Voir ce qu'un utilisateur a le droit de faire
sudo -l -U andiaye
```

<WarningCallout>
Un fichier sudoers invalide peut empêcher **tout le monde** d'utiliser sudo. Utilise toujours `visudo` (ou `visudo -c -f fichier` dans un script), garde une seconde session root ouverte pendant la modification, et donne aux fichiers de `sudoers.d` des droits `0440`. Attention aussi aux noms : les fichiers contenant un point ou finissant par `~` sont ignorés par sudo.
</WarningCallout>

Le cours Linux détaille les règles dangereuses (éditeurs, interpréteurs, `find`, `tar` ou `less` autorisés en root, qui donnent un shell). Retiens la conséquence pour l'administrateur : **autorise des commandes complètes avec leurs arguments**, jamais un programme capable d'exécuter d'autres programmes.

### Journaliser l'usage de sudo

Chaque appel à sudo est déjà journalisé dans journald (et dans `/var/log/auth.log` ou `/var/log/secure` si rsyslog est présent). Pour les serveurs sensibles, on peut aller plus loin :

```text
# /etc/sudoers.d/00-defaults
Defaults use_pty                       # session dans un pseudo-terminal dédié
Defaults logfile="/var/log/sudo.log"   # journal dédié en plus de journald
Defaults log_output                    # enregistrer la sortie des sessions (rejouables)
Defaults timestamp_timeout=5           # redemander le mot de passe après 5 minutes
```

```bash
# Rejouer une session enregistrée (sudo classique)
sudo sudoreplay -l
sudo sudoreplay 00/00/01
```

L'enregistrement des sessions (`log_output`) produit beaucoup de données : réserve-le aux serveurs critiques et intègre ces fichiers à ta politique de conservation.

### sudo-rs sur Ubuntu 26.04

Depuis Ubuntu 25.10, et donc dans **Ubuntu 26.04 LTS**, la commande `sudo` est fournie par défaut par **sudo-rs**, une réécriture en Rust destinée à éliminer les failles de gestion mémoire. Le sudo historique reste installé et sélectionnable. sudo-rs lit les mêmes fichiers `/etc/sudoers` et `/etc/sudoers.d/`, mais n'implémente pas toutes les options du sudo historique et interprète certaines règles plus strictement (par exemple les jokers dans les arguments). Avant de migrer un parc, vérifie tes fichiers sudoers sur une machine de test et consulte la documentation de compatibilité de sudo-rs. Ubuntu 24.04, Debian 13 et RHEL utilisent toujours le sudo historique par défaut.

## PAM : modifier sans casser

Le cours Linux t'a expliqué la pile PAM (types `auth`, `account`, `password`, `session` et contrôles `required`, `requisite`, `sufficient`). La règle d'or de l'administrateur est simple : **sur Debian, Ubuntu et RHEL, on ne modifie presque jamais les fichiers de `/etc/pam.d/` à la main**. Chaque distribution fournit un outil qui génère ces fichiers de façon cohérente.

### Debian et Ubuntu : pam-auth-update

Les fichiers `common-auth`, `common-account`, `common-password` et `common-session` sont générés par `pam-auth-update` à partir des profils installés par les paquets (dans `/usr/share/pam-configs/`).

```bash
# Voir et activer/désactiver les profils (interface texte)
sudo pam-auth-update
# Exemple : création automatique du répertoire personnel à la première connexion (annuaire)
sudo pam-auth-update --enable mkhomedir
```

### RHEL et dérivés : authselect

Sur RHEL 8, 9 et 10, `authselect` gère les fichiers `system-auth` et `password-auth` à partir d'un **profil** (`local` pour les comptes locaux, `sssd` pour un annuaire) et de **fonctionnalités** optionnelles.

```bash
authselect current
# Activer le verrouillage après échecs répétés
sudo authselect enable-feature with-faillock
# Créer le répertoire personnel à la première connexion
sudo authselect enable-feature with-mkhomedir
# Vérifier que les fichiers n'ont pas été modifiés à la main
sudo authselect check
```

Si quelqu'un a édité `/etc/pam.d/system-auth` à la main, `authselect check` le signale, et la prochaine commande authselect écrasera la modification. Pour une personnalisation durable, on crée un profil personnalisé (`authselect create-profile`).

### Les réglages courants

```text
# /etc/security/faillock.conf : verrouiller 10 minutes après 5 échecs
deny = 5
unlock_time = 600
# even_deny_root est possible, mais peut te bloquer toi-même : à manier avec un compte d'urgence

# /etc/security/pwquality.conf : exigence de longueur (paquet libpam-pwquality sur Debian)
minlen = 14
dictcheck = 1
```

```bash
# Voir et lever un verrouillage faillock
sudo faillock --user andiaye
sudo faillock --user andiaye --reset
```

<TipCallout>
Avant toute modification de PAM ou de sudo sur un serveur distant, ouvre **deux** sessions root et teste la connexion depuis une **troisième** session neuve. Si la nouvelle connexion échoue, tu as encore une session ouverte pour annuler. C'est la même discipline que pour SSH et le pare-feu (chapitre 5).
</TipCallout>

## Centraliser les identités

Gérer des comptes locaux sur chaque serveur ne passe pas à l'échelle : au-delà de quelques machines, créer, modifier et surtout supprimer un compte partout devient source d'oublis. La solution est un **annuaire central** auquel les serveurs délèguent l'authentification.

```mermaid
flowchart LR
    U[Administrateur] -->|SSH| S1[Serveur Linux 1]
    U -->|SSH| S2[Serveur Linux 2]
    S1 --> D[(SSSD<br/>cache local)]
    S2 --> D2[(SSSD<br/>cache local)]
    D -->|LDAP + Kerberos| A[Annuaire central<br/>Active Directory ou FreeIPA]
    D2 -->|LDAP + Kerberos| A
    A --> G[Groupes : adm-systeme, adm-web]
```

**SSSD** (*System Security Services Daemon*) est le composant standard sur les trois distributions : il interroge l'annuaire, met en cache les identités (ce qui permet de se connecter même si l'annuaire est momentanément injoignable) et s'intègre à PAM et à NSS. Deux cas sont fréquents :

- **Rattachement à Active Directory**, très courant en entreprise : l'outil `realm` (paquet `realmd`) détecte le domaine et configure SSSD et Kerberos.
- **FreeIPA**, ou sa version supportée par Red Hat, **Identity Management (IdM)** : un annuaire conçu pour Linux, qui gère aussi les règles sudo, les clés SSH et les règles d'accès par hôte (HBAC) de façon centralisée.

```bash
# Rattacher un serveur à un domaine Active Directory (exemple)
sudo realm discover ad.example.org
sudo realm join --user=adm-jonction ad.example.org
# N'autoriser la connexion qu'à certains groupes de l'annuaire
sudo realm permit -g adm-systeme@ad.example.org adm-web@ad.example.org
# Vérifier qu'une identité de l'annuaire est résolue
id andiaye@ad.example.org
```

Avec un annuaire, les groupes de rôle utilisés dans sudoers (`%adm-web`) deviennent des groupes de l'annuaire : ajouter ou retirer quelqu'un d'un groupe agit sur tous les serveurs à la fois.

<AuditCallout>
Un annuaire central est aussi un point de défaillance et une cible : s'il est compromis, tous les serveurs le sont. Vérifie que la communication est chiffrée (LDAPS ou Kerberos), que le compte utilisé pour la jonction au domaine a des droits limités, et qu'un compte d'urgence local permet d'accéder aux serveurs si l'annuaire est indisponible.
</AuditCallout>

## Le départ d'un collaborateur

L'offboarding est le moment où les erreurs se paient. Un ancien prestataire dont la clé SSH est restée dans un `authorized_keys` garde un accès des années après la fin de sa mission. Voici une procédure complète :

<Steps steps={[
  { title: "Désactiver l'identité centrale", description: "Désactive le compte dans l'annuaire et retire-le de tous les groupes de rôle. Avec SSSD, l'effet est immédiat sur les nouvelles connexions, après expiration du cache." },
  { title: "Verrouiller les comptes locaux", description: "Sur chaque serveur où un compte local existe : verrouille-le et fais-le expirer, plutôt que de le supprimer immédiatement, pour conserver la propriété des fichiers pendant l'analyse." },
  { title: "Retirer les clés SSH", description: "Recherche la clé publique de la personne dans tous les fichiers authorized_keys, y compris ceux des comptes partagés ou de service, et dans les autorités de certification SSH si tu en utilises (chapitre 5)." },
  { title: "Changer les secrets partagés", description: "Mots de passe d'urgence, mots de passe de bases de données, jetons d'API ou clés de déploiement que la personne a pu connaître doivent être renouvelés." },
  { title: "Terminer les sessions et tâches", description: "Termine ses sessions ouvertes, et vérifie qu'aucune tâche cron, timer ou service ne tourne sous son identité." },
  { title: "Tracer et archiver", description: "Documente ce qui a été fait, quand et par qui. Après le délai prévu par la politique, supprime les comptes et archive ou réattribue leurs données." },
]} />

```bash
# Verrouiller et expirer un compte local
sudo usermod --lock --expiredate 1 ancien
# Terminer ses sessions et processus
sudo loginctl terminate-user ancien
sudo pkill -KILL -u ancien
# Rechercher une clé (par son empreinte ou son commentaire) dans tous les authorized_keys
sudo grep -rn 'ancien@portable' /home/*/.ssh/authorized_keys /root/.ssh/authorized_keys 2>/dev/null
# Tâches planifiées à son nom
sudo crontab -l -u ancien 2>/dev/null
# Fichiers dont il est propriétaire, hors de son répertoire personnel
sudo find / -xdev -user ancien -not -path '/home/ancien/*' 2>/dev/null | head
```

## Revue périodique des accès

Les droits s'accumulent : une personne change d'équipe et garde ses anciens groupes, un accès temporaire devient permanent. Une **revue des accès** trimestrielle, demandée par la plupart des référentiels (ISO/IEC 27001, CIS Controls), consiste à extraire qui a accès à quoi et à faire valider la liste par les responsables.

```bash
# Comptes ayant un shell de connexion
awk -F: '$7 !~ /(nologin|false)$/ {print $1, $3, $7}' /etc/passwd
# Membres des groupes donnant des privilèges
getent group sudo wheel adm-systeme adm-web
# Dernières connexions de chaque compte (détecter les comptes dormants)
lastlog 2>/dev/null | grep -v 'Never'   # Debian 13 : lastlog2
last -n 20 2>/dev/null || wtmpdb last | head -20
# Toutes les règles sudo effectives
sudo cat /etc/sudoers /etc/sudoers.d/* | grep -vE '^\s*(#|$)'
```

Attention : Debian 13 a retiré `last`, `lastb` et `lastlog`, dont les fichiers ne passeront pas l'an 2038. Leurs remplaçants sont `wtmpdb last` (paquets `wtmpdb` et `libpam-wtmpdb`) et `lastlog2` (paquets `lastlog2` et `libpam-lastlog2`), à installer explicitement. Ubuntu 24.04 et RHEL conservent les anciennes commandes.

## Erreurs fréquentes

- **Partager un compte d'administration** entre plusieurs personnes : plus aucune traçabilité.
- **`usermod -G` sans `-a`** : la personne perd tous ses autres groupes.
- **Éditer `/etc/sudoers` sans visudo**, ou un fichier PAM à la main sur RHEL, écrasé ensuite par authselect.
- **Donner `ALL` à une équipe qui n'a besoin que de recharger un service.**
- **Oublier les clés SSH lors d'un départ** : le compte est désactivé dans l'annuaire, mais une clé dans `authorized_keys` d'un compte partagé ouvre toujours la porte.
- **Activer faillock pour root sans compte d'urgence** et se bloquer soi-même pendant une attaque par force brute.

## Lab — Mise en pratique

**Environnement** : une VM Debian 13 ou Ubuntu 24.04 LTS avec sudo (AlmaLinux ou Rocky 10 pour l'étape authselect). Le terminal web Nyx peut servir pour les étapes sur les comptes et sudoers, mais les sessions SSH et systemd demandent une VM.

<Steps steps={[
  { title: "Créer des groupes de rôle", description: "Crée deux groupes correspondant à des rôles, puis deux comptes nominatifs, chacun dans un rôle. Vérifie le résultat.", code: "sudo groupadd adm-systeme\nsudo groupadd adm-web\nsudo useradd -m -s /bin/bash -c 'Admin systeme' asys\nsudo useradd -m -s /bin/bash -c 'Admin web' aweb\nsudo usermod -aG adm-systeme asys\nsudo usermod -aG adm-web aweb\nid asys; id aweb" },
  { title: "Créer un compte de service", description: "Crée un compte système sans shell ni mot de passe et vérifie qu'il ne peut pas ouvrir de session.", code: "sudo useradd --system --no-create-home --shell /usr/sbin/nologin svc-demo\ngetent passwd svc-demo\nsudo -u svc-demo bash -c 'echo test' ; sudo su - svc-demo" },
  { title: "Écrire des règles sudo par rôle", description: "Crée un fichier par rôle avec visudo : accès complet pour adm-systeme, seulement la gestion de nginx pour adm-web. Vérifie la syntaxe et les droits effectifs.", code: "echo '%adm-systeme ALL=(ALL:ALL) ALL' | sudo tee /etc/sudoers.d/10-adm-systeme\nprintf '%s\\n' 'Cmnd_Alias WEB_SVC = /usr/bin/systemctl reload nginx, /usr/bin/systemctl restart nginx, /usr/sbin/nginx -t' '%adm-web ALL=(root) WEB_SVC' | sudo tee /etc/sudoers.d/20-adm-web\nsudo chmod 0440 /etc/sudoers.d/10-adm-systeme /etc/sudoers.d/20-adm-web\nsudo visudo -c\nsudo -l -U aweb" },
  { title: "Provoquer une erreur de syntaxe sans danger", description: "Vérifie un fichier volontairement faux avec visudo -c -f avant de l'installer : c'est le réflexe à automatiser dans tes scripts.", code: "echo '%adm-web ALL=(root) /usr/bin/systemctl reload nginx,' > /tmp/test-sudoers\nsudo visudo -c -f /tmp/test-sudoers || echo 'fichier refuse, rien installe'" },
  { title: "Configurer la journalisation de sudo", description: "Ajoute un journal dédié et use_pty, exécute une commande sudo puis retrouve-la dans le journal dédié et dans journald.", code: "printf '%s\\n' 'Defaults use_pty' 'Defaults logfile=\"/var/log/sudo.log\"' | sudo tee /etc/sudoers.d/00-defaults\nsudo chmod 0440 /etc/sudoers.d/00-defaults && sudo visudo -c\nsudo true\nsudo tail -n 3 /var/log/sudo.log\njournalctl _COMM=sudo -n 5 --no-pager" },
  { title: "Explorer PAM avec l'outil de la distribution", description: "Sur Debian/Ubuntu, liste les profils PAM gérés ; sur RHEL et dérivés, affiche le profil authselect et active faillock.", code: "ls /usr/share/pam-configs/\ngrep -v '^#' /etc/pam.d/common-auth | grep -v '^$'\n# Sur AlmaLinux/Rocky :\n# authselect current && sudo authselect enable-feature with-faillock && sudo authselect check" },
  { title: "Simuler un départ", description: "Le collaborateur aweb quitte l'entreprise. Verrouille et expire son compte, retire-le de son groupe, recherche ses processus et fichiers, puis vérifie qu'il n'a plus aucun droit sudo.", code: "sudo usermod --lock --expiredate 1 aweb\nsudo gpasswd -d aweb adm-web\nsudo pkill -u aweb ; sudo find / -xdev -user aweb 2>/dev/null | head\nsudo chage -l aweb | head -4\nsudo -l -U aweb" },
  { title: "Faire une revue des accès", description: "Produis la liste des comptes ayant un shell de connexion, des membres des groupes privilégiés et des règles sudo effectives, puis nettoie le lab.", code: "awk -F: '$7 !~ /(nologin|false)$/ {print $1, $3, $7}' /etc/passwd\ngetent group sudo adm-systeme adm-web\nsudo grep -hvE '^\\s*(#|$)' /etc/sudoers.d/*\nsudo userdel -r asys; sudo userdel -r aweb; sudo userdel svc-demo\nsudo rm /etc/sudoers.d/10-adm-systeme /etc/sudoers.d/20-adm-web" }
]} />

## À retenir

- Trois familles de comptes : nominatifs, de service (`--system`, `nologin`) et d'urgence conservé dans un coffre-fort ; chaque action doit être attribuable à une personne.
- `usermod -aG` ajoute un groupe ; sans `-a`, les autres groupes sont perdus.
- Un fichier par rôle dans `/etc/sudoers.d/`, droits `0440`, toujours vérifié par `visudo -c` ; des commandes complètes plutôt que `ALL`.
- `Defaults use_pty`, `logfile` et `log_output` renforcent la traçabilité de sudo.
- Ubuntu 26.04 utilise sudo-rs par défaut : mêmes fichiers, mais une compatibilité à vérifier.
- PAM se modifie avec `pam-auth-update` (Debian/Ubuntu) ou `authselect` (RHEL), pas à la main.
- Au-delà de quelques serveurs, on centralise les identités : SSSD avec Active Directory ou FreeIPA/IdM, en gardant un compte d'urgence local.
- Un départ se traite par une procédure : annuaire, comptes locaux, clés SSH, secrets partagés, sessions et tâches, traçabilité.

## Questions de révision

1. Quelles sont les trois familles de comptes d'un serveur et la règle de gestion propre à chacune ?
2. Pourquoi un compte d'administration partagé est-il un problème, même avec un mot de passe robuste ?
3. Que se passe-t-il si l'on exécute `usermod -G adm-web andiaye` sans l'option `-a` ?
4. Pourquoi attribuer des droits sudo à des groupes plutôt qu'à des personnes ?
5. Quels droits et quelles précautions de nommage s'appliquent aux fichiers de `/etc/sudoers.d/` ?
6. Pourquoi ne faut-il pas éditer `/etc/pam.d/system-auth` à la main sur RHEL ?
7. Quel est le rôle de SSSD, et pourquoi son cache est-il important ?
8. Que recommande la révision 4 du NIST SP 800-63B au sujet du changement périodique des mots de passe ?
9. Quelles étapes comporte un offboarding complet sur un parc de serveurs Linux ?
10. Quelles commandes utiliserais-tu pour préparer une revue trimestrielle des accès sur un serveur ?
