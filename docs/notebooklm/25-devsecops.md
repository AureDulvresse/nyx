# DevSecOps Avancé — consignes NotebookLM

Cours `devsecops` · 7 chapitres · catégorie Transversal. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/devsecops/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « DevSecOps Avancé » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Fondamentaux du DevSecOps et shift-left

- **Source** : `content/courses/devsecops/01-fondamentaux-shift-left.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 434 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Fondamentaux du DevSecOps et shift-left » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le DevSecOps au-delà du slogan « la sécurité est l'affaire de tous » ; expliquer le principe du shift-left et son impact économique sur le coût des vulnérabilités. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le DevSecOps au-delà du slogan « la sécurité est l'affaire de tous »
- [ ] Expliquer le principe du shift-left et son impact économique sur le coût des vulnérabilités
- [ ] Appliquer le framework STRIDE à la modélisation des menaces d'un pipeline CI/CD
- [ ] Situer ce cours par rapport à DevOps Fondamentaux et à Sécurité des Applications et des API
- [ ] Relier les attaques réelles contre les pipelines (SolarWinds, Codecov, tj-actions) à l'OWASP Top 10 CI/CD Security Risks
- [ ] Connaître les référentiels qui encadrent le DevSecOps : NIST SSDF, OWASP SAMM et DSOMM, Cyber Resilience Act

## Chapitre 2 — Sécurisation de la chaîne CI/CD

- **Source** : `content/courses/devsecops/02-securisation-cicd.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 442 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Sécurisation de la chaîne CI/CD » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : durcir les runners CI (éphémères vs persistants) et appliquer le moindre privilège aux credentials de pipeline ; protéger les branches critiques et signer commits/tags (GPG, SSH ou gitsign). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Durcir les runners CI (éphémères vs persistants) et appliquer le moindre privilège aux credentials de pipeline
- [ ] Comparer les approches de gestion des secrets (variables chiffrées, HashiCorp Vault, sealed-secrets) et choisir la bonne selon le contexte
- [ ] Protéger les branches critiques et signer commits/tags (GPG, SSH ou gitsign)
- [ ] Reconnaître et corriger les failles propres aux workflows (pull_request_target, injection d'expressions, actions non épinglées)
- [ ] Auditer un pipeline pour détecter un secret cloud committé en clair et comprendre pourquoi l'historique Git le rend irrémédiable

## Chapitre 3 — SAST, DAST et SCA en intégration continue

- **Source** : `content/courses/devsecops/03-sast-dast-sca-ci.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 469 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « SAST, DAST et SCA en intégration continue » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : transformer un scan SAST/DAST/SCA en étape bloquante d'un pipeline CI ; concevoir une politique de sévérité et un quality gate réalistes ; gérer les faux positifs et la dette de sécurité existante via une baseline. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Transformer un scan SAST/DAST/SCA en étape bloquante d'un pipeline CI
- [ ] Concevoir une politique de sévérité et un quality gate réalistes
- [ ] Gérer les faux positifs et la dette de sécurité existante via une baseline
- [ ] Choisir entre scan à chaque commit et scan nocturne complet selon le contexte
- [ ] Prioriser les vulnérabilités avec CVSS 4.0, EPSS, le catalogue CISA KEV et l'atteignabilité
- [ ] Centraliser les résultats au format SARIF et écrire une règle Semgrep personnalisée

## Chapitre 4 — Sécurité des conteneurs et des images

- **Source** : `content/courses/devsecops/04-securite-conteneurs-images.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 426 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Sécurité des conteneurs et des images » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : scanner une image Docker et interpréter un rapport de vulnérabilités ; réduire la surface d'attaque d'une image avec une approche distroless et un utilisateur non-root. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Scanner une image Docker et interpréter un rapport de vulnérabilités
- [ ] Réduire la surface d'attaque d'une image avec une approche distroless et un utilisateur non-root
- [ ] Identifier les risques de configuration (ADD distant, --privileged, docker.sock) menant à un container escape
- [ ] Durcir l'exécution (read-only, no-new-privileges, seccomp, rootless) et détecter les comportements anormaux avec Falco
- [ ] Intégrer lint de Dockerfile, scan d'image et détection de secrets dans un pipeline

## Chapitre 5 — Sécurité de Kubernetes — RBAC, network policies et admission controllers

- **Source** : `content/courses/devsecops/05-securite-kubernetes.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 445 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Sécurité de Kubernetes — RBAC, network policies et admission controllers » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : restreindre les permissions d'un compte de service avec RBAC (Role, RoleBinding, ClusterRole) ; isoler le trafic pod-à-pod par défaut avec les NetworkPolicies. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Restreindre les permissions d'un compte de service avec RBAC (Role, RoleBinding, ClusterRole)
- [ ] Isoler le trafic pod-à-pod par défaut avec les NetworkPolicies
- [ ] Identifier les misconfigurations de sécurité les plus dangereuses (Pod Security Standards)
- [ ] Comprendre le rôle des admission controllers (Pod Security Admission, ValidatingAdmissionPolicy, OPA/Gatekeeper, Kyverno) et les limites des Secrets natifs
- [ ] Chiffrer les Secrets au repos, limiter les jetons de ServiceAccount et auditer un cluster avec kube-bench et Kubescape

## Chapitre 6 — Supply Chain Security — SBOM et Signature

- **Source** : `content/courses/devsecops/06-supply-chain-sbom.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 447 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Supply Chain Security — SBOM et Signature » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : générer et exploiter un SBOM (CycloneDX/SPDX) pour réagir en minutes à une vulnérabilité critique ; comprendre les attaques de dependency confusion et de typosquatting à travers des cas réels. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Générer et exploiter un SBOM (CycloneDX/SPDX) pour réagir en minutes à une vulnérabilité critique
- [ ] Comprendre les attaques de dependency confusion et de typosquatting à travers des cas réels
- [ ] Signer des artefacts et des images avec Sigstore/cosign en keyless signing
- [ ] Situer la maturité d'une chaîne de build sur les niveaux SLSA 0 à 3 (Build track de SLSA v1) et générer une provenance vérifiable
- [ ] Évaluer la santé d'une dépendance open source avec OpenSSF Scorecard et imposer la vérification des signatures à l'admission

## Chapitre 7 — Conformité, policy as code et synthèse DevSecOps

- **Source** : `content/courses/devsecops/07-conformite-policy-as-code.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 470 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Conformité, policy as code et synthèse DevSecOps » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : écrire une règle Rego avec Open Policy Agent pour bloquer un déploiement Kubernetes non conforme ; traduire une exigence de conformité (ISO 27001, PCI-DSS) en contrôle automatisé exécuté à chaque déploiement. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Écrire une règle Rego avec Open Policy Agent pour bloquer un déploiement Kubernetes non conforme
- [ ] Traduire une exigence de conformité (ISO 27001, PCI-DSS) en contrôle automatisé exécuté à chaque déploiement
- [ ] Distinguer l'audit annuel manuel de l'automatisation continue de la conformité
- [ ] Situer la maturité DevSecOps d'une organisation sur une échelle de progression
- [ ] Écrire des règles dans la syntaxe Rego v1 (OPA 1.0) et les appliquer à trois moments : CI avec conftest, admission avec Gatekeeper, audit continu
- [ ] Relier les contrôles techniques aux exigences ISO 27001:2022, PCI DSS 4.0.1, NIS2 et DORA
