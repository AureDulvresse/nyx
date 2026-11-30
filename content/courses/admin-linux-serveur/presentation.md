## Pour qui

Ce cours s'adresse à toi si tu es à l'aise avec la ligne de commande Linux et que tu veux exercer le métier d'administrateur de serveurs sur Debian, Ubuntu et RHEL. Le niveau est intermédiaire, avec un dernier chapitre avancé. Un serveur bien administré est la première défense d'un système d'information.

## Ce que tu sauras faire

- Choisir une distribution selon son cycle de support et automatiser les mises à jour de sécurité.
- Écrire des unités et des timers systemd et confiner un service.
- Organiser comptes, sudo et PAM sur un parc, jusqu'au départ d'un collaborateur.
- Agrandir à chaud un volume LVM et changer le réseau ou le pare-feu à distance sans perdre la main.
- Publier une application derrière nginx en TLS, la sauvegarder et la superviser.
- Durcir un parc avec Ansible et mesurer sa conformité avec OpenSCAP.

## Prérequis

Il faut avoir terminé **Linux pour la Cybersécurité** : permissions, processus, Bash, réseau, comptes et sudo, journaux.

## Le parcours

1. **Le métier d'administrateur : installation, cycle de vie et paquets** — tu gères apt et dnf et planifies les mises à jour.
2. **systemd en profondeur : unités, timers et journald** — tu écris des services robustes et remplaces cron.
3. **Identités sur un parc de serveurs : comptes, sudo et PAM** — tu structures les droits par rôle et rattaches un annuaire.
4. **Stockage : partitions, LVM, systèmes de fichiers et quotas** — tu partitionnes, agrandis et limites l'espace consommé.
5. **Réseau serveur, pare-feu et accès SSH d'administration** — tu maintiens nftables ou firewalld et organises l'accès par bastion.
6. **Services web : nginx, reverse proxy et TLS** — tu automatises les certificats et diagnostiques les erreurs 502 et 504.
7. **Sauvegardes, supervision et journaux** — tu mets en place restic, des alertes utiles et la rotation des journaux.
8. **Automatisation et durcissement : Bash, Ansible, CIS, ANSSI et MAC** — tu décris le parc en code et administres SELinux et AppArmor.

Le parcours suit la vie d'un serveur : l'installer, gérer ses services, ses accès, son stockage et son réseau, l'exposer, le protéger, puis l'industrialiser.

## Comment travailler ce cours

Compte environ 9 h de lecture. Deux TP accompagnent le cours : au chapitre 4, un exercice guidé sans terminal pour agrandir le stockage sans interruption ; au chapitre 7, un TP dans le terminal Nyx sur la sauvegarde vérifiée et la restauration.

Chaque chapitre se valide par son quiz (70 %). Les flashcards reviennent en répétition espacée dans Révision, les TP mettent les gestes en pratique, et l'examen final, réussi à 70 %, se débloque quand tous les chapitres sont validés.

<TipCallout>La plupart des labs demandent une vraie VM avec systemd, car le terminal web Nyx est un conteneur. Prépare une VM Debian 13 ou Ubuntu 24.04 LTS et prends un instantané avant chaque lab.</TipCallout>
