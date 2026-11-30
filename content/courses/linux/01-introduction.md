---
title: Introduction à Linux et Kali
chapter: 1
course: linux
difficulty: beginner
duration: 55
tags: [linux, kali, terminal, apt, shell]
ceh_modules: ["Module 01 - Introduction to Ethical Hacking"]
objectives:
  - Comprendre ce qu'est un système Linux et pourquoi il domine la cybersécurité
  - Prendre en main le terminal Kali Linux et naviguer dans l'arborescence
  - Gérer les paquets avec APT et personnaliser son environnement de travail
  - Identifier les grandes familles d'outils de pentest fournies par Kali
---

## Introduction

Linux est le système d'exploitation de référence en cybersécurité, aussi bien offensive que défensive. La quasi-totalité des outils de test d'intrusion, la majorité des serveurs exposés sur Internet et presque toutes les plateformes d'analyse forensique tournent sous Linux. En apprendre la maîtrise n'est donc pas optionnel : c'est le socle sur lequel repose tout le reste de ta progression vers des certifications comme le CEH, l'eJPT ou l'OSCP.

À la fin de ce chapitre, tu sauras ce qui distingue Kali des autres distributions, tu te repéreras dans l'arborescence des fichiers sans hésiter, tu installeras n'importe quel outil manquant avec APT, et tu auras configuré un terminal qui te fera gagner du temps à chaque session. Le terminal est ton établi : plus tu le connais, plus tu es rapide, et en pentest la rapidité se traduit directement en couverture de tests.

## Qu'est-ce que Linux, concrètement ?

Le terme « Linux » désigne d'abord un **noyau** (kernel) : le programme central qui fait l'intermédiaire entre le matériel (processeur, mémoire, disque, carte réseau) et les logiciels que tu lances. Autour de ce noyau, une **distribution** rassemble un gestionnaire de paquets, un ensemble d'outils en ligne de commande, parfois un bureau graphique, et une philosophie d'usage. Debian, Ubuntu, Fedora et Kali sont des distributions différentes partageant le même noyau Linux.

Une notion revient en permanence sous Linux : presque tout est représenté comme un **fichier**. Un document, bien sûr, mais aussi un périphérique matériel (`/dev/sda` pour un disque), une information sur un processus (`/proc/1/status`), ou un paramètre du noyau (`/proc/sys/net/...`). Cette uniformité explique pourquoi quelques commandes simples suffisent à inspecter un système entier : tu lis des fichiers.

### Le shell, interface entre toi et le système

Le **shell** est le programme qui interprète les commandes que tu tapes. Depuis la version 2020.4, le shell interactif par défaut de Kali est **Zsh** ; **Bash** (Bourne Again SHell) reste installé partout, c'est lui qui exécute la grande majorité des scripts, et c'est souvent le seul shell disponible sur un serveur ou dans un conteneur (comme le terminal des labs Nyx). Les deux partagent l'essentiel de leur syntaxe : tout ce que tu apprends ici fonctionne dans l'un comme dans l'autre, à l'exception des fichiers de configuration (`~/.zshrc` pour Zsh, `~/.bashrc` pour Bash).

Quand tu écris une commande, le shell la découpe en mots, remplace les variables, lance le programme correspondant et t'affiche sa sortie. Comprendre que le shell n'est qu'un intermédiaire — et pas le système lui-même — t'évite beaucoup de confusions par la suite. Pour savoir quel shell tu utilises, affiche la variable `$SHELL` (shell de connexion) ou le nom du processus courant avec `ps -p $$`.

### Le modèle utilisateur : root, sudo et comptes standards

Linux est multi-utilisateur depuis sa conception. Chaque compte possède un identifiant numérique, l'**UID** : root a toujours l'UID 0, les comptes système (services) ont des UID bas, et les comptes humains commencent en général à 1000. Le noyau ne raisonne qu'avec ces numéros ; les noms ne sont qu'une commodité d'affichage.

Depuis la version 2020.1, Kali ne fait plus travailler par défaut sous root : l'installation crée un utilisateur standard, qui obtient ponctuellement les droits d'administration en préfixant ses commandes par `sudo`. Ce changement reflète une bonne pratique générale : on n'élève ses privilèges que pour l'action qui l'exige, et chaque élévation est journalisée. Le chapitre 6 détaille ce modèle (sudo, groupes, PAM) et la façon dont un attaquant cherche à le contourner.

```bash
# Qui suis-je, et à quels groupes j'appartiens ?
id
# uid=1000(kali) gid=1000(kali) groups=1000(kali),27(sudo),...

# Quel shell ? (ps -p $$ affiche le processus du shell courant)
echo "$SHELL"
ps -p $$
```

## Pourquoi Kali Linux ?

Kali Linux est une distribution dérivée de **Debian**, maintenue par la société **OffSec** (anciennement Offensive Security), également à l'origine de la certification OSCP. Elle embarque plusieurs centaines d'outils dédiés au test d'intrusion, à l'audit et à l'analyse forensique, déjà installés et configurés. Ce n'est pas un système grand public : c'est un établi d'artisan spécialisé, pensé pour être utilisé par un opérateur qui sait ce qu'il fait.

Kali n'est pas la seule distribution offensive — Parrot OS et BlackArch existent aussi — mais c'est la plus répandue dans la formation et dans les certifications, ce qui en fait le choix par défaut pour apprendre.

### Un modèle « rolling release »

Kali suit un modèle de **publication continue** (rolling release) : la branche `kali-rolling` reçoit des mises à jour en permanence, à partir de la branche de test de Debian. Les versions numérotées (2026.1, 2026.2, 2026.3…) publiées environ chaque trimestre ne sont que des « instantanés » servant à produire des images d'installation à jour ; une Kali installée il y a deux ans et régulièrement mise à jour est donc aussi récente qu'une installation neuve. Conséquence pratique : on met à jour une Kali avec `apt full-upgrade`, qui accepte d'installer ou de retirer des dépendances quand c'est nécessaire, plutôt qu'avec un simple `apt upgrade`, qui peut laisser des paquets bloqués.

Kali propose aussi des **métapaquets** : des paquets vides qui ne servent qu'à tirer un ensemble d'outils cohérent. `kali-linux-default` correspond à l'installation standard, `kali-linux-large` et `kali-linux-everything` ajoutent davantage d'outils, et des métapaquets thématiques (`kali-tools-web`, `kali-tools-passwords`, `kali-tools-forensics`…) permettent d'installer une famille précise. C'est la manière propre de compléter une installation minimale, par exemple dans un conteneur.

```mermaid
flowchart TD
    A["Kali Linux - distribution offensive"] --> B["Reconnaissance"]
    A --> C["Exploitation"]
    A --> D["Post-exploitation"]
    A --> E["Forensique"]
    B --> B1["nmap, recon-ng, dnsenum"]
    C --> C1["metasploit, sqlmap, hydra"]
    D --> D1["linpeas, bloodhound"]
    E --> E1["autopsy, volatility, binwalk"]
```

### Les éditions de Kali

Kali existe sous plusieurs formes selon le contexte d'usage. Le cœur d'outils reste comparable d'une édition à l'autre : seul l'emballage change.

| Édition | Usage visé |
| --- | --- |
| Kali (ISO classique) | Installation sur machine physique ou virtuelle |
| Kali Purple | Orientée défense et SOC, avec des outils Blue Team supplémentaires |
| Kali NetHunter | Adaptation Android pour le pentest mobile |
| Images de machines virtuelles (VirtualBox, VMware, QEMU) | Le choix recommandé pour apprendre : isolée, facile à restaurer par snapshot |
| Conteneurs (`kalilinux/kali-rolling`) | Image minimale sans outils, complétée par APT ou par métapaquets : c'est le principe des labs Nyx |
| Kali sur WSL | Outils Kali en ligne de commande depuis Windows, sans machine virtuelle |
| Images cloud (AWS, Azure) | Campagnes de test à grande échelle, infrastructure jetable |

<WarningCallout>
Ne lance jamais d'outil de scan ou d'exploitation contre une cible que tu n'es pas explicitement autorisé à tester. Toutes les commandes de ce cours doivent être exécutées uniquement dans les labs Nyx ou sur des machines qui t'appartiennent. Scanner un système tiers sans autorisation écrite est une infraction pénale dans la plupart des pays.
</WarningCallout>

## Le terminal : premiers pas

Le terminal affiche une **invite de commande** (prompt) qui t'indique souvent l'utilisateur, la machine et le répertoire courant. Le symbole final renseigne sur ton niveau de privilège : un `$` signale un utilisateur standard, un `#` signale l'utilisateur **root**, l'administrateur tout-puissant du système.

Trois commandes forment la base de toute navigation : `pwd` affiche le répertoire courant, `ls` liste son contenu, et `cd` change de répertoire.

```bash
# Afficher le répertoire de travail courant
pwd

# Lister le contenu, y compris les fichiers cachés (-a) au format détaillé (-l)
ls -la

# Se déplacer dans un répertoire, puis revenir au répertoire parent
cd /usr/share
cd ..
```

```text
total 20
drwxr-xr-x 1 root root 4096 nov.   9 10:12 .
drwxr-xr-x 1 root root 4096 nov.   9 10:12 ..
-rw-r--r-- 1 root root  220 nov.   9 10:12 .bashrc
-rw-r--r-- 1 root root  807 nov.   9 10:12 .profile
```

Dans cette sortie, chaque ligne décrit un élément : la première colonne donne le type et les permissions, puis le nombre de liens, le propriétaire, le groupe, la taille, la date, et enfin le nom. Les entrées `.` et `..` désignent respectivement le répertoire courant et son parent ; les fichiers dont le nom commence par un point (comme `.bashrc`) sont **cachés** et n'apparaissent qu'avec l'option `-a`.

<TipCallout>
Le raccourci `cd -` te ramène instantanément au répertoire précédent, comme un bouton « retour ». Très utile quand tu fais des allers-retours entre deux dossiers de travail pendant un audit. Tapé seul, `cd` sans argument te renvoie dans ton répertoire personnel.
</TipCallout>

## L'arborescence du système de fichiers

Contrairement à Windows et ses lettres de lecteur (C:, D:), Linux organise tout à partir d'une **racine unique** notée `/`. Chaque disque, chaque périphérique, chaque dossier se greffe quelque part sous cette racine. Voici les répertoires que tu croiseras le plus souvent ; le chapitre suivant détaillera cette hiérarchie et ses implications de sécurité.

| Répertoire | Contenu |
| --- | --- |
| `/etc` | Fichiers de configuration du système et des services |
| `/var/log` | Journaux système, précieux en investigation |
| `/home` | Répertoires personnels des utilisateurs standards |
| `/root` | Répertoire personnel de l'administrateur (root) |
| `/usr/bin` | La plupart des programmes exécutables installés |
| `/usr/share/wordlists` | Dictionnaires utilisés pour les attaques par bruteforce |
| `/tmp` | Fichiers temporaires, effaçables à tout moment |

```bash
# Explorer l'arborescence depuis la racine
ls -la /

# Afficher les deux premiers niveaux d'un répertoire sous forme d'arbre
# (tree n'est pas toujours installé : find -maxdepth donne la même information)
tree -L 2 /usr/share/wordlists
find /usr/share/wordlists -maxdepth 2
```

Le répertoire `/usr/share/wordlists` mérite une attention particulière : sur une Kali de bureau, il regroupe les dictionnaires livrés avec la distribution, dont la célèbre liste `rockyou.txt` (fournie compressée en `rockyou.txt.gz`, à décompresser avec `gunzip` avant usage), utilisée par les outils de cassage de mots de passe. Sur une image minimale ou un conteneur, ce répertoire peut être absent ou vide : il suffit alors d'installer le paquet `wordlists` ou `seclists`. Savoir où ils se trouvent t'évite de les chercher à chaque fois.

## Gérer les paquets avec APT

Kali hérite de Debian son gestionnaire de paquets, **APT** (Advanced Package Tool). Un paquet est une archive contenant un logiciel et la liste de ses dépendances. APT se charge de télécharger, installer, mettre à jour et désinstaller ces paquets depuis des **dépôts** (serveurs officiels). Dès qu'un outil te manque, c'est par APT que tu l'obtiens.

```bash
# Synchroniser la liste des paquets disponibles avec les dépôts
# (à faire avant toute installation)
sudo apt update

# Installer un outil, ici la collection de dictionnaires SecLists
sudo apt install -y seclists

# Rechercher un paquet par mot-clé
apt search wordlist

# Mettre à jour tout le système (recommandé sur Kali, distribution rolling)
sudo apt full-upgrade -y

# Savoir quel paquet fournit un fichier installé, et lister le contenu d'un paquet
dpkg -S /usr/bin/nmap
dpkg -L nmap | head

# Installer toute une famille d'outils via un métapaquet
sudo apt install -y kali-tools-web
```

`apt` est l'interface interactive pensée pour un humain ; dans un script, on préfère `apt-get`, dont la sortie est stable d'une version à l'autre. En dessous, `dpkg` gère les paquets un par un sur la machine locale : c'est lui qu'on interroge pour savoir à quel paquet appartient un fichier, un réflexe utile en investigation pour repérer un binaire qui ne provient d'aucun paquet officiel.

Les dépôts sont déclarés dans `/etc/apt/sources.list` (ou dans des fichiers de `/etc/apt/sources.list.d/`). Sur Kali, une seule ligne suffit : `deb http://http.kali.org/kali kali-rolling main contrib non-free non-free-firmware`. Chaque dépôt est signé : APT vérifie la signature avec un trousseau de clés publiques (`/usr/share/keyrings/kali-archive-keyring.gpg`) et refuse un dépôt dont il ne peut pas vérifier la signature. C'est ce qui empêche un attaquant placé sur le réseau de te servir des paquets piégés.

<TipCallout>
En avril 2025, l'équipe Kali a remplacé la clé qui signe ses dépôts. Sur une installation antérieure jamais mise à jour, `apt update` échoue alors avec une erreur de clé manquante (« Missing key »). La correction officielle, décrite sur le blog de Kali, consiste à télécharger le nouveau trousseau `kali-archive-keyring.gpg` depuis archive.kali.org vers `/usr/share/keyrings/`. Ne contourne jamais l'erreur en désactivant la vérification des signatures.
</TipCallout>

<WarningCallout>
Sans `apt update` préalable, la commande `apt install` échoue souvent avec le message « Unable to locate package ». La raison est simple : la liste locale des paquets disponibles n'a pas encore été synchronisée avec les dépôts, donc APT ignore que le paquet existe. Le réflexe est de toujours lancer `apt update` avant une première installation.
</WarningCallout>

## Manipuler les fichiers et enchaîner les commandes

Naviguer ne suffit pas : il faut aussi lire, copier, déplacer et chercher. Une poignée de commandes couvre l'essentiel du travail quotidien.

| Commande | Rôle | Exemple |
| --- | --- | --- |
| `cat`, `less` | Afficher un fichier (en entier, ou page par page) | `less /etc/passwd` |
| `head`, `tail` | Début ou fin d'un fichier ; `tail -f` suit les ajouts en direct | `tail -n 20 notes.txt` |
| `cp`, `mv`, `rm` | Copier, déplacer ou renommer, supprimer | `cp -r loot/ sauvegarde/` |
| `mkdir`, `touch` | Créer un répertoire, créer un fichier vide | `mkdir -p projet/scans` |
| `find` | Chercher des fichiers selon des critères | `find / -name "*.conf" 2>/dev/null` |
| `grep` | Chercher un motif dans le contenu des fichiers | `grep -ri "password" /etc 2>/dev/null` |
| `file` | Identifier le vrai type d'un fichier | `file mystere.bin` |

### Redirections et pipes

La vraie puissance du shell vient de la combinaison des commandes. Chaque programme dispose de trois **flux** : l'entrée standard (stdin, numéro 0), la sortie standard (stdout, 1) et la sortie d'erreur (stderr, 2). Le shell te permet de rediriger ces flux vers des fichiers ou vers d'autres programmes.

```bash
# > écrit la sortie dans un fichier (en l'écrasant), >> l'ajoute à la fin
ip a > reseau.txt
date >> journal_audit.txt

# 2> redirige les erreurs ; /dev/null est un "trou noir" qui avale tout
find / -name "id_rsa" 2>/dev/null

# Le pipe | envoie la sortie d'une commande dans l'entrée de la suivante
cat /etc/passwd | grep "/bin/bash"

# tee affiche la sortie ET l'enregistre : idéal pour garder une trace de ses tests
nmap -sn 10.10.0.0/24 | tee decouverte.txt
```

Le pipe illustre la philosophie Unix : chaque outil fait une seule chose et la fait bien, et l'on assemble les outils comme des briques. Une commande comme `grep "/bin/bash" /etc/passwd | cut -d: -f1` liste en une ligne les comptes disposant d'un shell interactif — exactement le genre d'information qu'on cherche dès l'arrivée sur une machine.

### Obtenir de l'aide sans quitter le terminal

Personne ne retient toutes les options de toutes les commandes. Le réflexe est de consulter la documentation intégrée : `man nmap` ouvre le manuel complet (on cherche un mot avec `/`, on quitte avec `q`), `nmap --help` affiche un résumé, et `apropos firewall` cherche les pages de manuel liées à un mot-clé. Pour une commande intégrée au shell comme `cd`, c'est `help cd` sous Bash.

<TipCallout>
Prends l'habitude de lire `man` avant de chercher sur Internet. En examen pratique comme en mission, l'accès au web peut être limité, et les pages de manuel sont toujours à jour pour la version exacte installée sur la machine.
</TipCallout>

## Permissions : première approche

Chaque fichier Linux appartient à un **propriétaire** et à un **groupe**, et porte des permissions de lecture (`r`), écriture (`w`) et exécution (`x`) pour trois catégories : le propriétaire, le groupe, et les autres utilisateurs. La commande `ls -l` affiche ces permissions dans sa première colonne ; par exemple `-rwxr-xr-x` se lit de gauche à droite : type de fichier, puis trois blocs de trois caractères.

Ces permissions se notent aussi en **octal**, où chaque chiffre résume un bloc : lecture vaut 4, écriture vaut 2, exécution vaut 1, et on additionne. Ainsi `rwx` donne 7, `r-x` donne 5, et l'ensemble `rwxr-xr-x` s'écrit 755.

<CompareTable
  titleA="Notation symbolique"
  titleB="Notation octale"
  rows={[
    { a: "rwxr-xr-x", b: "755" },
    { a: "rw-r--r--", b: "644" },
    { a: "rwx------", b: "700" }
  ]}
/>

```bash
# Rendre un script exécutable pour tous, modifiable par le seul propriétaire
chmod 755 script.sh

# Changer le propriétaire et le groupe d'un fichier
sudo chown user:group fichier.txt
```

Nous n'effleurons ici que les bases ; le chapitre 2 est entièrement consacré aux permissions, y compris les bits spéciaux comme SUID qui constituent un vecteur d'élévation de privilèges majeur.

## Personnaliser son environnement de travail

Un opérateur passe des centaines d'heures dans un terminal. Quelques réglages simples, chargés automatiquement à chaque ouverture du shell, font gagner un temps considérable sur la durée. Le fichier à modifier dépend du shell : `~/.zshrc` pour Zsh (le défaut d'une Kali de bureau), `~/.bashrc` pour Bash (le défaut des labs Nyx et de la plupart des serveurs). Les exemples ci-dessous utilisent `~/.bashrc` ; transpose-les à `~/.zshrc` si tu travailles sous Zsh.

```bash
# Créer des alias permanents en les ajoutant à ~/.bashrc
echo "alias ll='ls -la'" >> ~/.bashrc
echo "alias ports='ss -tulpn'" >> ~/.bashrc

# Recharger la configuration sans fermer le terminal
source ~/.bashrc

# Définir une variable d'environnement pour la session de test
export TARGET=10.10.0.10
echo "$TARGET"
```

Une **variable d'environnement** comme `TARGET` est une valeur nommée que le shell et les programmes peuvent réutiliser. Définir `TARGET` une fois t'évite de retaper l'adresse de la cible dans chaque commande ; tu écris `$TARGET` à la place.

<TipCallout>
Garde tes alias et variables dans un fichier versionné en dépôt Git privé. Tu retrouveras un environnement de travail identique sur chaque nouvelle machine Kali, sans tout reconfigurer à la main.
</TipCallout>

## Erreurs fréquentes

- **Oublier `apt update`** avant une installation et conclure à tort qu'un outil n'existe pas.
- **Confondre `/` et `~`** : `cd /` va à la racine du système, `cd ~` va à ton répertoire personnel. Lancer une suppression récursive à la mauvaise racine est catastrophique.
- **Travailler en permanence en root** : utiliser root pour tout banalise les erreurs destructrices. Privilégie un utilisateur standard et `sudo` au cas par cas.
- **Confondre `>` et `>>`** : une simple redirection `>` écrase le fichier cible. Rediriger par erreur vers un fichier de notes ou de résultats efface des heures de travail.
- **Modifier `~/.bashrc` sous Zsh** (ou l'inverse) et s'étonner que l'alias n'existe pas : vérifie d'abord ton shell avec `echo $SHELL`.
- **Ignorer les fichiers cachés** : beaucoup d'informations sensibles (clés, historiques, configurations) sont dans des fichiers commençant par un point, invisibles sans `ls -a`.
- **Chemins relatifs mal maîtrisés** : vérifie toujours ton répertoire courant avec `pwd` avant une commande sensible.

## Angle offensif et défensif

Du point de vue de l'attaquant, la première chose faite après avoir obtenu un accès sur une machine Linux est la **reconnaissance du système** : qui suis-je (`whoami`, `id`), quelle est la version du système (`uname -a`, `cat /etc/os-release`), qu'y a-t-il d'intéressant dans les fichiers cachés du répertoire personnel. Ces informations orientent toute la suite.

Du point de vue du défenseur, un système bien tenu applique le **principe du moindre privilège** dès l'installation : pas de compte root utilisé au quotidien, paquets réduits au strict nécessaire pour diminuer la surface d'attaque, et mises à jour régulières via APT pour fermer les failles connues.

<CehCallout>
La reconnaissance locale fait partie des tout premiers réflexes évalués en certification pratique. Savoir identifier rapidement l'utilisateur courant, la version du noyau et la distribution est attendu, car ces éléments conditionnent le choix d'un éventuel exploit local.
</CehCallout>

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell)

<Steps steps={[
  { title: "Identifier le système", description: "Observe l'utilisateur courant, la version du noyau et la distribution. Ces trois informations sont la base de toute reconnaissance locale.", code: "whoami\nid\nuname -a\ncat /etc/os-release" },
  { title: "Explorer l'arborescence", description: "Liste la racine et repère les répertoires clés. Remarque l'absence de lettres de lecteur : tout part de la racine.", code: "ls -la /\nfind / -maxdepth 1 -type d" },
  { title: "Révéler les fichiers cachés", description: "Affiche le contenu complet de ton répertoire personnel. Les fichiers commençant par un point n'apparaissent qu'avec -a.", code: "cd ~\nls -la" },
  { title: "Enchaîner les commandes", description: "Liste les comptes disposant d'un shell interactif en combinant grep et cut, puis enregistre le résultat avec tee.", code: "grep -E 'sh$' /etc/passwd | cut -d: -f1 | tee comptes_shell.txt" },
  { title: "Retrouver l'origine d'un binaire", description: "Demande à dpkg quel paquet a installé la commande ls. Un binaire qu'aucun paquet ne revendique mérite une enquête.", code: "dpkg -S /usr/bin/ls" },
  { title: "Mettre à jour et installer un outil", description: "Synchronise les dépôts puis installe SecLists. Observe que l'installation échouerait sans la synchronisation préalable.", code: "sudo apt update\nsudo apt install -y seclists" },
  { title: "Créer un alias utile", description: "Ajoute un alias permanent et recharge la configuration. Teste-le aussitôt.", code: "echo \"alias ll='ls -la'\" >> ~/.bashrc\nsource ~/.bashrc\nll" },
  { title: "Définir une variable de cible", description: "Enregistre l'adresse de la cible du lab dans une variable réutilisable pour tes prochaines commandes.", code: "export TARGET=10.10.0.10\necho \"Cible definie : $TARGET\"" }
]} />

## À retenir

- Linux désigne un noyau ; une distribution comme Kali l'habille d'outils et d'un gestionnaire de paquets.
- Kali Linux est une distribution Debian maintenue par OffSec (ex-Offensive Security), taillée pour le pentest, en publication continue (rolling).
- Sous Linux, tout part d'une racine unique `/` ; il n'y a pas de lettres de lecteur.
- `ls -la` révèle les fichiers cachés, `cd -` revient au répertoire précédent.
- APT gère les paquets ; `apt update` doit précéder toute première installation, et `apt full-upgrade` met à jour une Kali (distribution rolling).
- Les dépôts sont signés : une erreur de clé se corrige en mettant à jour le trousseau officiel, jamais en désactivant la vérification.
- Les redirections (`>`, `>>`, `2>`) et le pipe `|` permettent d'assembler les commandes ; `tee` garde une trace de ce qu'on affiche.
- Le shell par défaut de Kali est Zsh (`~/.zshrc`) ; Bash (`~/.bashrc`) reste le shell des scripts et des serveurs.
- Les permissions `rwx` se notent aussi en octal (lecture 4, écriture 2, exécution 1).
- Personnaliser `~/.bashrc` avec des alias et des variables fait gagner du temps à chaque session.

## Questions de révision

1. Quelle est la différence entre le noyau Linux et une distribution comme Kali ?
2. Quelle commande liste les fichiers cachés d'un répertoire, et à quoi reconnaît-on un fichier caché ?
3. Pourquoi `apt install` échoue-t-il souvent si `apt update` n'a pas été exécuté auparavant ?
4. Que fait le raccourci `cd -` dans un terminal ?
5. Qui maintient la distribution Kali Linux, et quelle édition est orientée défense et SOC ?
6. Comment se traduit la permission symbolique `rwxr-xr-x` en notation octale ?
7. Dans quel répertoire trouve-t-on par défaut les dictionnaires de bruteforce sous Kali ?
8. Pourquoi est-il déconseillé de travailler en permanence sous le compte root ?
9. Quelle est la différence entre `>` et `>>`, et à quoi sert `2>/dev/null` ?
10. Pourquoi met-on à jour une Kali avec `apt full-upgrade` plutôt qu'avec `apt upgrade` ?
