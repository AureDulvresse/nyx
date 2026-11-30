---
title: DevSecOps — intégrer la sécurité dans un pipeline CI/CD
chapter: 8
course: securite-applications-api
difficulty: advanced
duration: 60
tags: [devsecops, cicd, pipeline, security-gates, synthese]
ceh_modules: ["Module 14 - Hacking Web Applications"]
objectives:
  - Comprendre le principe du DevSecOps et son lien direct avec le SSDLC
  - Placer SAST, SCA, détection de secrets et DAST au bon moment d'un pipeline CI/CD
  - Concevoir une politique de blocage graduée selon la criticité, et gérer les exceptions
  - Mesurer l'efficacité du programme et construire une synthèse complète du cours
---

## Introduction

Ce dernier chapitre referme le cours en assemblant tous les concepts précédents — modélisation des menaces, sécurité des API, authentification, microservices, chaîne d'approvisionnement, tests automatisés — dans un cadre opérationnel concret : le pipeline d'intégration et de déploiement continus (**CI/CD**). C'est là que la sécurité doit s'intégrer sans ralentir excessivement la livraison logicielle, sous peine d'être contournée.

À la fin, tu sauras expliquer ce qu'apporte le DevSecOps, positionner chaque contrôle automatisé à l'étape où il est le plus utile, définir une politique de blocage que les équipes respecteront durablement, et suivre quelques indicateurs pour piloter l'amélioration. Le durcissement de la plateforme CI/CD elle-même, la sécurité des conteneurs et de Kubernetes sont approfondis dans le cours DevSecOps Avancé.

## Le principe du DevSecOps

Le **DevOps** a rapproché le développement et l'exploitation pour livrer plus vite et plus souvent. Le **DevSecOps** prolonge ce mouvement en y intégrant la sécurité comme une **responsabilité partagée** par toute l'équipe, automatisée à chaque étape du pipeline, plutôt que confiée exclusivement à une équipe sécurité séparée qui intervient tardivement.

<CehCallout>
Le DevSecOps prolonge directement le principe du SSDLC vu au chapitre 1. Les deux répondent au même constat : une sécurité ajoutée tardivement, en fin de cycle, coûte plus cher et ralentit davantage la livraison qu'une sécurité intégrée dès le départ. Le DevSecOps y répond en automatisant les vérifications à chaque étape plutôt qu'en un contrôle final unique et bloquant.
</CehCallout>

Trois idées guident la démarche. La **rapidité du retour** : un développeur corrige bien mieux une alerte reçue quelques minutes après son commit qu'un rapport d'audit reçu trois mois plus tard. L'**automatisation** : ce qui est vérifié à la main est vérifié irrégulièrement. Et la **culture** : des référents sécurité (security champions) dans chaque équipe font le lien entre les développeurs et l'équipe sécurité.

## Où intégrer chaque contrôle dans le pipeline

Chaque type de test a un moment naturel d'intégration, déterminé par ce dont il a besoin pour fonctionner : du code source seul, la liste des dépendances, un artefact construit, ou une application en cours d'exécution.

```mermaid
flowchart LR
    A["Poste du developpeur"] --> B["Commit / pull request"]
    B --> C["SAST + SCA + secrets"]
    C --> D["Build et SBOM"]
    D --> E["Scan d'image et signature"]
    E --> F["Déploiement en test"]
    F --> G["DAST"]
    G --> H["Production"]
    H --> I["Surveillance et veille CVE"]
```

<Steps steps={[
  { title: "Sur le poste du développeur", description: "Extensions SAST dans l'éditeur et détection de secrets avant commit (pre-commit hook) : le retour le plus rapide possible." },
  { title: "SAST au commit ou à la pull request", description: "Le code source est disponible dès cette étape, sans besoin d'exécuter l'application ; les résultats s'affichent directement dans la revue de code." },
  { title: "SCA dès la résolution des dépendances", description: "Dès que le fichier de dépendances est connu, le SCA vérifie chaque composant contre les bases de CVE, bien avant qu'une application ne soit déployée." },
  { title: "Build, SBOM et signature", description: "Le build génère le SBOM (chapitre 6), l'image est analysée puis signée pour que le déploiement puisse vérifier sa provenance." },
  { title: "DAST après déploiement en environnement de test", description: "Le DAST a besoin d'une application réellement en cours d'exécution pour l'examiner de l'extérieur." },
  { title: "En production", description: "Surveillance, journalisation, et veille continue : une nouvelle CVE peut toucher un composant déjà déployé, d'où l'intérêt des SBOM archivés." },
]} />

### Exemple de pipeline

```yaml
# Extrait de pipeline GitHub Actions : contrôles de sécurité à la pull request
name: securite
on: [pull_request]          # jamais pull_request_target pour exécuter du code d'une fork

permissions:
  contents: read            # jeton de CI en lecture seule par défaut

jobs:
  sast:
    runs-on: ubuntu-latest
    container: semgrep/semgrep   # en production : épingler l'image par empreinte (@sha256:...)
    steps:
      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
        with:
          persist-credentials: false
      - run: semgrep scan --config auto --error   # échoue si une règle bloquante est violée

  sca:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
        with:
          persist-credentials: false
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          scan-type: fs
          scanners: vuln
          severity: CRITICAL   # seul le niveau critique bloque ; le reste est remonté ailleurs
          exit-code: "1"
```

Trois détails de ce fichier sont des mesures de sécurité à part entière. Les actions sont **épinglées par SHA de commit**, avec la version en commentaire pour la lisibilité : une étiquette comme `v6` peut être réécrite par un attaquant, comme l'ont montré les compromissions de tj-actions/changed-files (2025) et de trivy-action (2026) au chapitre 6 ; Dependabot et Renovate savent mettre à jour ces SHA automatiquement. Le bloc `permissions` réduit le jeton `GITHUB_TOKEN` à la lecture, et `persist-credentials: false` évite que ce jeton reste écrit sur le disque du runner pour les étapes suivantes. Enfin, le déclencheur `pull_request` exécute le code d'une contribution externe **sans** accès aux secrets du dépôt, contrairement à `pull_request_target`, à l'origine de nombreuses compromissions de dépôts open source.

<TipCallout>
Les fichiers de workflow sont du code, et ils se testent comme du code. Un analyseur statique dédié comme zizmor signale les actions non épinglées, les permissions excessives, les déclencheurs dangereux et les injections de modèles (une variable `github.event.pull_request.title` insérée telle quelle dans un `run:` permet à l'auteur d'une pull request d'exécuter ses propres commandes). Ajoute-le au pipeline qui protège… le pipeline.
</TipCallout>

### Signer et attester à la publication

Le workflow de publication, déclenché sur la branche principale, construit l'image, génère son SBOM, puis la signe sans clé avec Sigstore (chapitre 6). Il a besoin d'une seule permission supplémentaire : `id-token: write`, qui lui permet d'obtenir un jeton OIDC éphémère prouvant son identité. Aucun secret de signature n'est stocké dans le dépôt.

```yaml
# Extrait du workflow de publication : signature sans clé de l'image construite
permissions:
  contents: read
  packages: write     # pousser l'image dans le registre
  id-token: write     # obtenir un jeton OIDC pour Sigstore (aucune clé stockée)

steps:
  # ... installation de cosign (action sigstore/cosign-installer, épinglée par SHA),
  # puis build et push de l'image, dont l'empreinte est exposée en sortie de l'étape « build »
  - run: cosign sign --yes "ghcr.io/exemple/boutique@${{ steps.build.outputs.digest }}"
```

À l'autre bout, le cluster n'admet que les images signées par ce workflow précis (vérification de l'identité et de l'émetteur OIDC, comme vu au chapitre 6). Le pipeline produit ainsi une **preuve vérifiable** de ce qu'il a construit, pas seulement un artefact.

## Bloquer ou alerter : la politique de criticité graduée

Un pipeline peut réagir de deux façons à une découverte : **bloquer** la fusion ou le déploiement, ou **alerter** pour un traitement ultérieur. Le choix entre les deux est l'un des points les plus importants de toute la démarche.

<TipCallout>
Un pipeline qui bloque systématiquement au moindre avertissement mineur finit par être contourné par les équipes sous pression de livraison : désactivation de l'étape, exceptions massives, ou contournement du pipeline. Une politique de criticité graduée, où seules les vulnérabilités réellement critiques bloquent le déploiement, est indispensable pour que la sécurité automatisée reste durablement respectée.
</TipCallout>

<CompareTable
  titleA="Niveau"
  titleB="Réaction du pipeline"
  rows={[
    { a: "Critique, ou vulnérabilité au catalogue CISA KEV", b: "Blocage du déploiement ; correction ou exception formelle obligatoire" },
    { a: "Élevée", b: "Blocage des nouvelles occurrences ; délai de correction défini pour l'existant" },
    { a: "Moyenne", b: "Alerte et ticket automatique, traitement planifié" },
    { a: "Faible", b: "Suivi dans le tableau de bord, sans interruption" },
  ]}
/>

Deux pratiques rendent cette politique tenable. La première consiste à ne bloquer que les **nouvelles** vulnérabilités introduites par une modification, en traitant la dette existante selon un plan séparé : sinon, le premier jour, tout est bloqué. La seconde est un processus d'**exception** formel : une vulnérabilité acceptée temporairement est documentée, justifiée, approuvée par un responsable, et assortie d'une date d'expiration.

## Mesurer et améliorer

Un programme DevSecOps se pilote avec quelques indicateurs simples : le **délai moyen de correction** par niveau de criticité, le **nombre de vulnérabilités critiques ouvertes** en production, le **taux de faux positifs** de chaque outil, la **part des dépôts couverts** par les contrôles, et le nombre d'**exceptions** en cours. L'OWASP SAMM (chapitre 1) permet par ailleurs d'évaluer la maturité globale et de fixer des objectifs progressifs.

<AuditCallout>
Ces indicateurs alimentent la fonction Govern introduite par le NIST CSF 2.0, qui demande de piloter la cybersécurité par les risques et de mesurer son efficacité. L'ISO/IEC 27001:2022 exige l'intégration de la sécurité dans le cycle de développement (thème A.8) et l'amélioration continue du système de management. Pour les produits commercialisés dans l'Union européenne, le Cyber Resilience Act impose une gestion des vulnérabilités tout au long du cycle de vie, que ce type de pipeline aide à démontrer.
</AuditCallout>

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "Introduction de faille", attack: "Une vulnérabilité est fusionnée sans contrôle", defense: "SAST, SCA et détection de secrets à chaque pull request" },
  { phase: "Pipeline", attack: "Compromettre une action tierce ou un jeton de CI", defense: "Actions épinglées par empreinte, permissions minimales, secrets de CI protégés" },
  { phase: "Déploiement", attack: "Déployer une image modifiée ou non vérifiée", defense: "Signature et vérification de provenance avant déploiement" },
  { phase: "Contournement", attack: "Les équipes désactivent les contrôles trop bloquants", defense: "Criticité graduée, blocage des nouvelles failles seulement, exceptions formelles" },
]} />

## Synthèse — panorama complet du cours

<CompareTable
  titleA="Chapitre"
  titleB="Contribution au panorama"
  rows={[
    { a: "1. SSDLC et threat modeling", b: "Intégrer la sécurité dès la conception, identifier les menaces avec STRIDE" },
    { a: "2. OWASP API Security Top 10", b: "Les vulnérabilités spécifiques aux API, en particulier BOLA" },
    { a: "3. OAuth 2.0, JWT et clés API", b: "Authentifier et autoriser correctement les échanges avec une API" },
    { a: "4. GraphQL", b: "Les risques d'une API à point d'entrée unique et flexible" },
    { a: "5. Microservices", b: "Sécuriser la communication inter-services avec mTLS et Zero Trust" },
    { a: "6. Chaîne d'approvisionnement", b: "Maîtriser les risques des dépendances tierces avec un SBOM" },
    { a: "7. SAST, DAST, SCA", b: "Automatiser la détection de vulnérabilités à chaque niveau" },
    { a: "8. DevSecOps", b: "Intégrer l'ensemble dans un pipeline CI/CD opérationnel" },
  ]}
/>

## Erreurs fréquentes

Les erreurs courantes sont : empiler les outils sans définir qui traite les alertes ; bloquer sur tout dès le premier jour ; accorder des exceptions sans date d'expiration ; lancer un DAST actif contre la production ; donner au jeton de CI des droits d'écriture étendus ; et mesurer le nombre d'outils déployés plutôt que le délai réel de correction.

## Lab — Mise en pratique

**Environnement** : réflexion guidée et projet de lab

<Steps steps={[
  { title: "Positionner les contrôles", description: "Pour un pipeline simple (commit, build, test, déploiement), indique à quelle étape intégrer SAST, SCA, détection de secrets et DAST, et justifie chaque choix par ce dont l'outil a besoin." },
  { title: "Écrire la politique de blocage", description: "Rédige une politique de criticité graduée en quatre niveaux, en précisant le traitement des vulnérabilités présentes au catalogue CISA KEV." },
  { title: "Rédiger un processus d'exception", description: "Définis les informations obligatoires d'une exception : justification, approbateur, mesure compensatoire, date d'expiration." },
  { title: "Construire le pipeline", description: "Sur le projet de lab, ajoute un contrôle SAST et un contrôle SCA à la pull request, en ne bloquant que le niveau critique." },
  { title: "Vérifier le comportement", description: "Introduis volontairement une dépendance vulnérable de faible sévérité puis une critique, et observe que seule la seconde bloque la fusion." },
  { title: "Durcir le workflow", description: "Épingle chaque action par SHA de commit, ajoute un bloc permissions en lecture seule et persist-credentials: false, puis analyse le dossier des workflows avec zizmor et corrige ses alertes.", code: "zizmor .github/workflows/" },
  { title: "Définir les indicateurs", description: "Choisis trois indicateurs pour suivre l'efficacité du programme et explique comment les mesurer." },
]} />

## À retenir

- Le DevSecOps automatise la sécurité à chaque étape du pipeline et en fait une responsabilité partagée, dans le prolongement du SSDLC.
- SAST et SCA s'intègrent tôt (code et dépendances), tandis que le DAST nécessite une application déployée en environnement de test.
- SBOM, scan et signature sans clé des artefacts (permission id-token: write, aucune clé stockée) relient le pipeline à la sécurité de la chaîne d'approvisionnement.
- Le pipeline se protège lui-même : actions épinglées par SHA, jeton en lecture seule, persist-credentials: false, jamais pull_request_target pour du code externe, workflows analysés (zizmor).
- Une politique de criticité graduée, bloquant seulement le critique et les nouvelles failles, évite le contournement par les équipes.
- Les exceptions doivent être formelles et temporaires, et le programme se pilote par des indicateurs comme le délai de correction.

## Questions de révision

1. En quoi le DevSecOps prolonge-t-il directement le principe du SSDLC vu au chapitre 1 ?
2. Que fait le DevSecOps de la responsabilité de la sécurité par rapport à une approche traditionnelle ?
3. Pourquoi le SCA peut-il s'exécuter plus tôt dans le pipeline que le DAST ?
4. Pourquoi une politique de blocage systématique au moindre avertissement est-elle contre-productive ?
5. Pourquoi est-il judicieux de ne bloquer que les nouvelles vulnérabilités introduites par une modification ?
6. Pourquoi les actions tierces d'un pipeline font-elles partie de la chaîne d'approvisionnement ?
7. Quels indicateurs permettent de mesurer l'efficacité réelle d'un programme DevSecOps ?
8. Pourquoi épingler une action par SHA de commit plutôt que par étiquette de version, et comment garder ces SHA à jour ?
9. À quoi sert la permission id-token: write dans un workflow de publication ?

Félicitations, tu viens de terminer le cours **Sécurité des Applications et des API** ! Tu maîtrises désormais la sécurité applicative au-delà de la correction de vulnérabilités déjà présentes : de la conception (modélisation des menaces) à la mise en production automatisée (DevSecOps), en passant par les risques spécifiques aux API modernes, aux microservices et à la chaîne d'approvisionnement logicielle. Ces compétences complètent directement le cours Sécurité Web (OWASP) et préparent le cours DevSecOps Avancé.
