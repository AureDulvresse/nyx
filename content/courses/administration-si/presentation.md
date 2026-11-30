## Pour qui

Ce cours s'adresse à toi si tu maîtrises les bases de Linux et des réseaux et que tu veux comprendre comment fonctionne un système d'information d'entreprise au quotidien. Il va du niveau débutant à l'intermédiaire. Pour défendre ou auditer un SI, il faut d'abord savoir l'administrer : l'administrateur et le défenseur partagent le même métier, avec deux réflexes différents.

## Ce que tu sauras faire

- Lire et construire une matrice de flux entre les zones d'un SI (DMZ, LAN, zone critique).
- Administrer utilisateurs, groupes, OU et GPO d'un Active Directory en PowerShell.
- Diagnostiquer un service Linux en production avec systemd, les journaux et les métriques, puis automatiser les tâches récurrentes.
- Sécuriser une infrastructure de conteneurs et choisir l'isolation adaptée au besoin.
- Concevoir une sauvegarde 3-2-1-1-0 et calculer le RTO et le RPO d'un système.
- Appliquer le moindre privilège, le MFA et une checklist de durcissement reproductible.

## Prérequis

Deux cours doivent être terminés. **Linux pour la Cybersécurité** apporte les permissions, les processus, le scripting Bash, les comptes, sudo et les journaux. **Réseaux Informatiques** apporte l'adressage IP, TCP/UDP, les VLAN, les pare-feu et le VPN.

## Le parcours

1. **Architecture d'un système d'information d'entreprise** — tu identifies les briques d'un SI et la logique de zonage réseau.
2. **Administration Windows Server et Active Directory** — tu gères les objets de l'annuaire et déploies des GPO.
3. **Administration Linux en production** — tu pilotes les services avec systemd, cron et Ansible, et tu diagnostiques un incident.
4. **Virtualisation et conteneurs** — tu compares les deux niveaux d'isolation et sécurises privilèges, socket et images.
5. **Sauvegarde, PRA et PCA** — tu distingues reprise et continuité et quantifies la résilience.
6. **Supervision et monitoring** — tu fixes des seuils d'alerte pertinents et centralises les journaux.
7. **Gestion des identités et des accès (IAM)** — tu conçois RBAC, SSO et le cycle de vie complet d'un accès.
8. **Durcissement et maintenance en conditions réelles** — tu gères la dette technique et une routine de maintenance préventive.

Le cours part de la carte du SI, administre ses systèmes un par un, puis ajoute les couches qui le rendent résilient et sûr.

## Comment travailler ce cours

Compte environ 7 h 15 de lecture. Le chapitre 3 a un TP sur le terminal : diagnostiquer un service en panne avec systemd. Les autres chapitres se terminent par un lab mêlant observation et réflexion guidée.

Chaque chapitre est validé par son quiz à 70 %, puis ses flashcards reviennent en Révision selon la répétition espacée. L'examen final se débloque quand tous les chapitres sont validés ; il se réussit à 70 %.

<TipCallout>Dessine dès le chapitre 1 le schéma d'un petit SI fictif et enrichis-le à chaque chapitre : annuaire, sauvegarde, supervision, accès.</TipCallout>
