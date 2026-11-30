# Linux pour la Cybersécurité — consignes NotebookLM

Cours `linux` · 7 chapitres · catégorie Offensif. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/linux/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Linux pour la Cybersécurité » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Introduction à Linux et Kali

- **Source** : `content/courses/linux/01-introduction.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 471 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Introduction à Linux et Kali » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre ce qu'est un système Linux et pourquoi il domine la cybersécurité ; prendre en main le terminal Kali Linux et naviguer dans l'arborescence. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre ce qu'est un système Linux et pourquoi il domine la cybersécurité
- [ ] Prendre en main le terminal Kali Linux et naviguer dans l'arborescence
- [ ] Gérer les paquets avec APT et personnaliser son environnement de travail
- [ ] Identifier les grandes familles d'outils de pentest fournies par Kali

## Chapitre 2 — Système de fichiers et permissions

- **Source** : `content/courses/linux/02-systeme-fichiers-permissions.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 493 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Système de fichiers et permissions » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : connaître la hiérarchie du système de fichiers Linux (FHS) et savoir où chercher ; maîtriser les permissions classiques et les bits spéciaux SUID, SGID et sticky bit. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Connaître la hiérarchie du système de fichiers Linux (FHS) et savoir où chercher
- [ ] Maîtriser les permissions classiques et les bits spéciaux SUID, SGID et sticky bit
- [ ] Utiliser les ACL et les capabilities pour un contrôle d'accès plus fin
- [ ] Identifier les vecteurs d'élévation de privilèges liés aux permissions

## Chapitre 3 — Gestion des processus et services

- **Source** : `content/courses/linux/03-processus-services.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 448 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Gestion des processus et services » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : lister, filtrer et interpréter les processus en cours d'exécution ; maîtriser les signaux Unix pour piloter les processus. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Lister, filtrer et interpréter les processus en cours d'exécution
- [ ] Maîtriser les signaux Unix pour piloter les processus
- [ ] Comprendre systemd, les services, les timers et les journaux
- [ ] Identifier un processus ou un mécanisme de persistance suspect

## Chapitre 4 — Scripting Bash pour la sécurité

- **Source** : `content/courses/linux/04-scripting-bash-securite.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 489 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Scripting Bash pour la sécurité » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : écrire des scripts Bash structurés et robustes (variables, conditions, boucles, fonctions) ; automatiser des tâches de reconnaissance et d'audit reproductibles. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Écrire des scripts Bash structurés et robustes (variables, conditions, boucles, fonctions)
- [ ] Automatiser des tâches de reconnaissance et d'audit reproductibles
- [ ] Traiter du texte avec grep, sed et awk pour parser la sortie des outils
- [ ] Éviter les failles de sécurité classiques dans un script Bash

## Chapitre 5 — Linux réseau et durcissement

- **Source** : `content/courses/linux/05-reseau-durcissement.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 464 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Linux réseau et durcissement » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : diagnostiquer la configuration réseau d'un système Linux avec les outils modernes ; mettre en place un pare-feu avec nftables ou iptables. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Diagnostiquer la configuration réseau d'un système Linux avec les outils modernes
- [ ] Mettre en place un pare-feu avec nftables ou iptables
- [ ] Durcir l'accès SSH et les paramètres du noyau
- [ ] Auditer son propre niveau de durcissement

## Chapitre 6 — Comptes, sudo, PAM et élévation de privilèges

- **Source** : `content/courses/linux/06-comptes-sudo-privileges.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 497 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Comptes, sudo, PAM et élévation de privilèges » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : lire et administrer les comptes et les groupes (/etc/passwd, /etc/shadow, /etc/group) ; configurer sudo de façon sûre et interpréter la sortie de sudo -l. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Lire et administrer les comptes et les groupes (/etc/passwd, /etc/shadow, /etc/group)
- [ ] Configurer sudo de façon sûre et interpréter la sortie de sudo -l
- [ ] Comprendre le fonctionnement de PAM et ses usages défensifs
- [ ] Appliquer une méthodologie d'énumération pour l'élévation de privilèges locale, et les parades associées

## Chapitre 7 — Journaux, audit et détection

- **Source** : `content/courses/linux/07-journaux-audit-detection.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 498 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Journaux, audit et détection » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : savoir où Linux enregistre ses événements (journald, rsyslog, fichiers de /var/log, connexions) ; interroger efficacement le journal systemd avec journalctl et ses filtres. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Savoir où Linux enregistre ses événements (journald, rsyslog, fichiers de /var/log, connexions)
- [ ] Interroger efficacement le journal systemd avec journalctl et ses filtres
- [ ] Mettre en place des règles auditd pour tracer les fichiers sensibles et les commandes
- [ ] Repérer les signes d'effacement de traces et protéger les journaux par la centralisation
