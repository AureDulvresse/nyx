## Pour qui

Ce cours s'adresse à toi si tu sais administrer un système Linux et que tu veux comprendre comment une équipe livre et exploite un logiciel en continu. Le niveau va de débutant à intermédiaire. Pour un profil cyber, c'est une base utile : on sécurise mieux une chaîne de livraison que l'on comprend.

## Ce que tu sauras faire

- Évaluer la performance d'une équipe avec les métriques DORA et animer un postmortem sans blâme.
- Organiser un dépôt Git : rebase ou merge, workflow d'équipe, hooks anti-secret, versionnage sémantique.
- Écrire un pipeline d'intégration continue qui bloque le merge quand le build casse.
- Construire des images Docker légères et déployer une application sur Kubernetes.
- Décrire une infrastructure en code avec Terraform et Ansible, et détecter la dérive.
- Définir un SLO avec son error budget et prévoir un rollback fiable.

## Prérequis

Il faut avoir terminé **Linux pour la Cybersécurité** (ligne de commande, permissions, processus, Bash) et **Administration Systèmes et Réseaux d'Entreprise** (Linux en production, virtualisation, supervision).

## Le parcours

1. **Culture DevOps et boucle CALMS** — tu poses le cadre : sortir des silos, CALMS, métriques DORA.
2. **Git avancé et workflows collaboratifs** — tu choisis un workflow et poses des garde-fous locaux et côté serveur.
3. **Intégration continue (CI) et pipelines automatisés** — tu écris un pipeline lint, build, test, package avec cache et matrix builds.
4. **Conteneurisation avec Docker** — tu construis des images multi-stage et un environnement multi-services avec Compose.
5. **Orchestration avec Kubernetes** — tu manipules un cluster avec kubectl et diagnostiques un Pod en panne.
6. **Infrastructure as Code (Terraform, Ansible)** — tu combines approche déclarative et playbooks idempotents.
7. **Observabilité : logs, métriques et alerting** — tu instrumentes, interroges Prometheus et fixes des SLO.
8. **Déploiement continu (CD) et stratégies cloud** — tu choisis une stratégie de déploiement, adoptes GitOps et prépares le rollback.

Le cours suit le trajet d'une modification, du commit à la production : versionner, tester, empaqueter, orchestrer, provisionner, observer, livrer.

## Comment travailler ce cours

Compte environ 8 h 45 de lecture. Il n'y a pas de TP dédié : la pratique passe par le lab de fin de chapitre, dans le terminal Nyx Shell, sauf le premier, qui est un exercice d'analyse sur papier ou tableur.

Chaque chapitre se valide par son quiz (70 %). Tes erreurs deviennent des flashcards qui reviennent en répétition espacée dans Révision, et l'examen final, réussi à 70 %, se débloque quand tous les chapitres sont validés.

<TipCallout>Rejoue les labs dans un dépôt Git personnel avec une même petite application : la faire passer par le pipeline, l'image, le cluster puis le déploiement t'apprendra plus qu'une relecture.</TipCallout>
