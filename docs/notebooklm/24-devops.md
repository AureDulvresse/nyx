# DevOps Fondamentaux — consignes NotebookLM

Cours `devops` · 8 chapitres · catégorie Fondamentaux. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/devops/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « DevOps Fondamentaux » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Culture DevOps et boucle CALMS

- **Source** : `content/courses/devops/01-culture-devops-calms.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 462 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Culture DevOps et boucle CALMS » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre l'origine du mouvement DevOps et la rupture qu'il propose face aux silos Dev/Ops ; expliquer chacune des cinq dimensions du framework CALMS ; situer les étapes de la boucle infinie DevOps (plan à monitor). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre l'origine du mouvement DevOps et la rupture qu'il propose face aux silos Dev/Ops
- [ ] Expliquer chacune des cinq dimensions du framework CALMS
- [ ] Situer les étapes de la boucle infinie DevOps (plan à monitor)
- [ ] Interpréter les métriques DORA (et leur évolution récente) pour évaluer la performance d'une équipe
- [ ] Situer DevOps par rapport au SRE, au platform engineering et aux Team Topologies
- [ ] Animer un postmortem sans blâme et éviter les anti-patterns classiques d'une transformation DevOps

## Chapitre 2 — Git avancé et workflows collaboratifs

- **Source** : `content/courses/devops/02-git-avance-workflows.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 441 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Git avancé et workflows collaboratifs » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : choisir entre rebase et merge selon l'historique voulu et l'expliquer en revue de code ; comparer GitFlow et trunk-based development pour sélectionner un workflow adapté à une équipe. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Choisir entre rebase et merge selon l'historique voulu et l'expliquer en revue de code
- [ ] Comparer GitFlow et trunk-based development pour sélectionner un workflow adapté à une équipe
- [ ] Sécuriser un dépôt avec des git hooks (dont un garde-fou anti-secret) et résoudre un conflit de merge pas à pas
- [ ] Appliquer le semantic versioning et les Conventional Commits pour tagger des releases de façon cohérente
- [ ] Configurer des garde-fous côté serveur (rulesets, merge queue, commits signés) en complément des hooks locaux

## Chapitre 3 — Intégration continue (CI) et pipelines automatisés

- **Source** : `content/courses/devops/03-integration-continue-pipelines.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 438 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Intégration continue (CI) et pipelines automatisés » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre les stages d'un pipeline CI (lint, build, test, package) et leur enchaînement ; écrire et comprendre un pipeline GitHub Actions complet pour un projet réel. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre les stages d'un pipeline CI (lint, build, test, package) et leur enchaînement
- [ ] Écrire et comprendre un pipeline GitHub Actions complet pour un projet réel
- [ ] Distinguer tests unitaires et tests d'intégration dans une logique fail-fast
- [ ] Maîtriser artifacts, cache et matrix builds pour des pipelines rapides et fiables
- [ ] Transposer un pipeline vers GitLab CI et appliquer les réglages modernes (permissions, concurrency, services)

## Chapitre 4 — Conteneurisation avec Docker

- **Source** : `content/courses/devops/04-conteneurisation-docker.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 435 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Conteneurisation avec Docker » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre la différence entre une image et un conteneur, et construire un Dockerfile correct ; maîtriser les layers, le cache de build et les multi-stage builds pour des images légères. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre la différence entre une image et un conteneur, et construire un Dockerfile correct
- [ ] Maîtriser les layers, le cache de build et les multi-stage builds pour des images légères
- [ ] Publier des images sur un registry et orchestrer un environnement multi-services avec Docker Compose v2
- [ ] Expliquer ce qu'est réellement un conteneur (namespaces, cgroups, OCI) et exploiter BuildKit

## Chapitre 5 — Orchestration avec Kubernetes

- **Source** : `content/courses/devops/05-orchestration-kubernetes.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 434 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Orchestration avec Kubernetes » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre pourquoi l'orchestration devient nécessaire au-delà de docker-compose ; connaître l'architecture Kubernetes et ses objets fondamentaux (Pod, Deployment, Service, Namespace). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre pourquoi l'orchestration devient nécessaire au-delà de docker-compose
- [ ] Connaître l'architecture Kubernetes et ses objets fondamentaux (Pod, Deployment, Service, Namespace)
- [ ] Manipuler un cluster avec kubectl et écrire un manifeste de Deployment
- [ ] Distinguer ConfigMaps et Secrets, et comprendre le scaling horizontal avec les probes et le HorizontalPodAutoscaler
- [ ] Exposer une application (Service, Ingress, Gateway API) et diagnostiquer les pannes courantes d'un Pod

## Chapitre 6 — Infrastructure as Code — Terraform et Ansible

- **Source** : `content/courses/devops/06-infrastructure-as-code.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 455 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Infrastructure as Code — Terraform et Ansible » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre les bénéfices de l'Infrastructure as Code (reproductibilité, revue de code, disaster recovery) ; distinguer l'approche déclarative (Terraform) de l'approche impérative (Ansible). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre les bénéfices de l'Infrastructure as Code (reproductibilité, revue de code, disaster recovery)
- [ ] Distinguer l'approche déclarative (Terraform) de l'approche impérative (Ansible)
- [ ] Maîtriser le workflow Terraform (init/plan/apply/destroy) et le rôle du fichier state
- [ ] Écrire un playbook Ansible idempotent et savoir quand combiner les deux outils
- [ ] Structurer un projet Terraform (variables, outputs, modules, backend distant) et détecter la dérive de configuration

## Chapitre 7 — Observabilité — logs, métriques et alerting

- **Source** : `content/courses/devops/07-observabilite-monitoring.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 478 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Observabilité — logs, métriques et alerting » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : distinguer les trois piliers de l'observabilité (logs, métriques, traces) et comprendre en quoi elle diffère du monitoring traditionnel ; comprendre le modèle pull de Prometheus et écrire une requête PromQL simple. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Distinguer les trois piliers de l'observabilité (logs, métriques, traces) et comprendre en quoi elle diffère du monitoring traditionnel
- [ ] Comprendre le modèle pull de Prometheus et écrire une requête PromQL simple
- [ ] Construire un dashboard Grafana et centraliser des logs avec la stack ELK/EFK
- [ ] Définir un SLO chiffré avec son error budget et calibrer un alerting qui évite l'alert fatigue
- [ ] Instrumenter une application avec OpenTelemetry et choisir les bons types de métriques (compteur, jauge, histogramme)
- [ ] Écrire des règles d'alerte Prometheus basées sur le taux de consommation de l'error budget

## Chapitre 8 — Déploiement continu (CD) et stratégies cloud

- **Source** : `content/courses/devops/08-deploiement-continu-cloud.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 492 caractères
- **Où la publier** : page du chapitre 8 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Déploiement continu (CD) et stratégies cloud » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : distinguer continuous delivery et continuous deployment ; choisir une stratégie de déploiement adaptée (rolling update, blue-green, canary) ; situer les modèles cloud IaaS/PaaS/SaaS et les grands fournisseurs (AWS, Azure, GCP). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Distinguer continuous delivery et continuous deployment
- [ ] Choisir une stratégie de déploiement adaptée (rolling update, blue-green, canary)
- [ ] Situer les modèles cloud IaaS/PaaS/SaaS et les grands fournisseurs (AWS, Azure, GCP)
- [ ] Concevoir une stratégie de rollback fiable, y compris pour les migrations de base de données (expand/contract)
- [ ] Expliquer le modèle GitOps (Argo CD, Flux) et la livraison progressive automatisée
