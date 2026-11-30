## Pour qui

Ce cours s'adresse à toi si tu débutes et que le terminal t'impressionne encore : il part de zéro. Linux est le système de référence du pentest comme de la défense : presque tous les cours suivants, des réseaux au DFIR, supposent que tu y sois à l'aise.

## Ce que tu sauras faire

- Naviguer dans un système Kali, gérer les paquets avec APT et repérer les grandes familles d'outils de pentest.
- Lire et régler les permissions, les bits spéciaux, les ACL et les capabilities, et y reconnaître un vecteur d'élévation de privilèges.
- Surveiller les processus, piloter les services systemd et débusquer un mécanisme de persistance suspect.
- Écrire des scripts Bash robustes et traiter la sortie des outils avec grep, sed et awk.
- Durcir un système : pare-feu nftables, accès SSH, paramètres du noyau, sudo et PAM.
- Exploiter journald, les fichiers de /var/log et auditd pour détecter une activité anormale ou un effacement de traces.

## Prérequis

Aucun cours préalable. Savoir utiliser un ordinateur et être prêt à taper des commandes plutôt qu'à cliquer suffit pour commencer.

## Le parcours

1. **Introduction à Linux et Kali** — tu prends en main le terminal, l'arborescence et le gestionnaire de paquets APT.
2. **Système de fichiers et permissions** — tu lis les droits, les bits SUID, SGID et sticky, et tu vérifies un binaire avec GTFOBins.
3. **Gestion des processus et services** — tu observes les processus, envoies des signaux et inspectes systemd et cron.
4. **Scripting Bash pour la sécurité** — tu automatises une reconnaissance et l'analyse des échecs de connexion SSH.
5. **Linux réseau et durcissement** — tu diagnostiques le réseau, poses un pare-feu et audites ton durcissement avec Lynis.
6. **Comptes, sudo, PAM et élévation de privilèges** — tu administres les comptes et déroules une méthode d'élévation de privilèges locale, avec ses parades.
7. **Journaux, audit et détection** — tu interroges journalctl, écris des règles auditd et protèges les journaux.

Les trois premiers chapitres posent les bases du système ; les suivants les réutilisent sous deux angles, offensif et défensif, jusqu'à la détection.

## Comment travailler ce cours

Compte environ 6 h 50 de lecture. Les chapitres 1, 2 et 3 ont chacun un TP dans le terminal Nyx : prise en main de Kali, élévation de privilèges sur une cible Metasploitable2 avec énumération manuelle et LinPEAS, puis audit des processus et services.

Chaque chapitre est validé par son quiz (70 % de bonnes réponses), puis ses flashcards reviennent en révision espacée dans Révision. Les TP mettent la lecture en pratique. L'examen final, réussi à 70 %, se débloque quand tous les chapitres sont validés.

<TipCallout>Tiens un carnet de commandes : pour chaque commande essayée, note ce qu'elle fait, une option utile et ce qu'elle t'a appris. Il te servira dans tous les cours suivants.</TipCallout>
