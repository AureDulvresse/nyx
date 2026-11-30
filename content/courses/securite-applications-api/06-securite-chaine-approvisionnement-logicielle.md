---
title: Sécurité de la chaîne d'approvisionnement logicielle
chapter: 6
course: securite-applications-api
difficulty: advanced
duration: 60
tags: [supply-chain, sbom, cyclonedx, spdx, slsa, sigstore, dependances]
ceh_modules: ["Module 14 - Hacking Web Applications"]
objectives:
  - Comprendre ce qu'est la chaîne d'approvisionnement logicielle et pourquoi elle est devenue une cible majeure
  - Identifier les risques liés aux dépendances tierces (CVE, abandon, typosquatting, confusion de dépendances, compromission de mainteneur)
  - Générer, conserver et exploiter un SBOM (CycloneDX, SPDX)
  - Renforcer l'intégrité du build et des artefacts (verrouillage des versions, SLSA 1.2, signature sans clé avec Sigstore, publication par OIDC)
  - Tirer les leçons des attaques récentes contre la CI/CD et les registres (tj-actions, Shai-Hulud, Trivy)
---

## Introduction

Le code qu'une équipe écrit elle-même ne représente généralement qu'une petite fraction du code réellement exécuté par une application moderne. L'essentiel provient de dépendances tierces : bibliothèques open source, frameworks, images de conteneurs de base, actions de CI, outils de build. Chacune de ces pièces est une porte d'entrée potentielle, et chacune dépend elle-même d'autres pièces, formant un arbre de dépendances transitives souvent composé de centaines d'éléments.

Les attaquants l'ont bien compris : plutôt que d'attaquer une application bien défendue, ils compromettent un composant qu'elle utilise et atteignent ainsi des milliers de cibles d'un coup. Ce chapitre t'apprend à cartographier cette chaîne, à en comprendre les risques, à produire et exploiter un SBOM, et à protéger l'intégrité de ce que tu construis et déploies. L'édition 2025 de l'OWASP Top 10 en a d'ailleurs fait une catégorie à part entière, **A03:2025 Software Supply Chain Failures**, qui élargit l'ancienne catégorie « composants vulnérables et obsolètes » aux systèmes de build, aux pipelines CI/CD et aux mécanismes de distribution.

## Qu'est-ce que la chaîne d'approvisionnement logicielle

La **chaîne d'approvisionnement logicielle** (software supply chain) désigne l'ensemble des composants, outils et dépendances qui interviennent entre l'écriture du code source et son exécution en production : bibliothèques open source, gestionnaires et registres de paquets, outils de build, plateforme de CI/CD, images de conteneurs de base, registres d'artefacts.

```mermaid
flowchart LR
    A["Code source de l'équipe"] --> B["Dépendances tierces"]
    B --> C["Outils de build et CI"]
    C --> D["Registre de paquets ou d'images"]
    D --> E["Déploiement en production"]
```

<WarningCallout>
Chaque maillon de cette chaîne est une cible potentielle. Une dépendance tierce compromise, malveillante dès sa publication ou compromise après coup, peut introduire du code malveillant dans des milliers d'applications qui la réutilisent, sans jamais toucher directement le code de ces applications.
</WarningCallout>

Quelques incidents publics illustrent ces risques. L'attaque **SolarWinds** (2020) a inséré une porte dérobée dans le processus de build d'un logiciel de supervision distribué à des milliers de clients. La vulnérabilité **Log4Shell** (CVE-2021-44228) dans la bibliothèque Java Log4j a montré combien il était difficile, sans inventaire, de savoir quelles applications l'embarquaient. La porte dérobée découverte en 2024 dans **xz-utils** (CVE-2024-3094) a été introduite par un contributeur qui avait patiemment gagné la confiance du projet pendant des années.

Les incidents récents visent de plus en plus la **CI/CD** et les **registres de paquets** eux-mêmes :

<CompareTable
  titleA="Incident"
  titleB="Ce qu'il enseigne"
  rows={[
    { a: "tj-actions/changed-files (mars 2025, CVE-2025-30066)", b: "Une action GitHub très utilisée est compromise et la plupart de ses étiquettes de version sont redirigées vers un commit malveillant qui affiche les secrets de CI dans les journaux. Une étiquette comme v45 est mobile ; seul un SHA de commit est immuable" },
    { a: "Ver Shai-Hulud sur npm (septembre puis novembre 2025)", b: "Un ver auto-réplicant vole les jetons npm et cloud des développeurs qui installent un paquet piégé, puis republie des versions malveillantes des autres paquets de ses victimes. Des centaines de paquets touchés ; npm a ensuite révoqué les jetons classiques et poussé la publication par OIDC (trusted publishing)" },
    { a: "Trivy et trivy-action (mars 2026, CVE-2026-33634)", b: "Avec des identifiants volés, l'attaquant publie une version piégée du scanner et réécrit 76 des 77 étiquettes de l'action trivy-action. Même un outil de sécurité est un maillon de la chaîne ; seule une version protégée par les releases immuables de GitHub a été épargnée" },
  ]}
/>

<WarningCallout>
Le point commun de ces attaques : elles visent les **secrets** présents sur le poste du développeur ou dans le runner de CI (jetons de publication, clés cloud), pour se propager ensuite. Moins un pipeline détient de secrets à longue durée de vie, moins il a de valeur pour l'attaquant : c'est l'argument principal en faveur de l'authentification par OIDC (jetons éphémères) plutôt que par jetons statiques.
</WarningCallout>

## Les risques classiques des dépendances tierces

<CompareTable
  titleA="Risque"
  titleB="Principe"
  rows={[
    { a: "Vulnérabilité connue non corrigée", b: "Une dépendance contient une CVE publiée, mais l'application ne l'a jamais mise à jour" },
    { a: "Dépendance abandonnée", b: "Un composant critique n'est plus maintenu : aucune correction de sécurité future n'est à attendre" },
    { a: "Typosquatting de paquet", b: "Un attaquant publie un paquet malveillant au nom très proche d'un paquet légitime, espérant une faute de frappe à l'installation" },
    { a: "Confusion de dépendances", b: "Un paquet public porte le même nom qu'un paquet interne et est installé à sa place par un gestionnaire mal configuré" },
    { a: "Compromission d'un mainteneur", b: "Le compte du mainteneur d'un paquet populaire est compromis, permettant de publier une version malveillante" },
    { a: "Compromission du build", b: "L'outil de build ou la CI est compromis et injecte du code dans l'artefact, sans trace dans le code source" },
  ]}
/>

La distinction entre une dépendance **vulnérable** et une dépendance **abandonnée** est importante. Une dépendance vulnérable mais maintenue recevra un correctif : il suffit de mettre à jour. Une dépendance abandonnée ne recevra plus rien : il faut la remplacer, la forker ou accepter un risque croissant. L'OpenSSF Scorecard aide à évaluer la santé d'un projet open source (maintenance, revue de code, protection des branches).

<CehCallout>
De la même façon qu'un audit de code cherche des vulnérabilités dans le code écrit par l'équipe, l'analyse de composition logicielle (SCA, chapitre 7) cherche systématiquement des vulnérabilités connues dans l'ensemble des bibliothèques tierces, souvent bien plus nombreuses que le code propre. Les deux sont complémentaires.
</CehCallout>

## Le SBOM — inventaire des composants logiciels

Un **SBOM** (Software Bill of Materials) est un inventaire structuré et exhaustif de tous les composants logiciels d'une application, avec leurs versions précises, leurs licences et leurs relations. Comme la liste des ingrédients d'un produit alimentaire, il permet de savoir exactement ce qui est utilisé, sans devoir le redécouvrir lorsqu'une nouvelle CVE critique est publiée. Deux formats standards dominent : **CycloneDX** (projet OWASP) et **SPDX** (Linux Foundation, norme ISO/IEC 5962).

<Steps steps={[
  { title: "Générer le SBOM au moment du build", description: "Le SBOM est généré automatiquement à partir des dépendances réellement utilisées lors de la construction de l'application, pas déclaré à la main." },
  { title: "Conserver et versionner le SBOM", description: "Chaque version publiée dispose de son propre SBOM, permettant de savoir exactement quels composants elle contenait à un instant donné." },
  { title: "Croiser le SBOM avec les nouvelles CVE", description: "Quand une CVE critique est publiée, interroger les SBOM des applications en production pour identifier immédiatement celles qui sont concernées." },
  { title: "Prioriser", description: "Croiser avec le catalogue CISA KEV et le score EPSS pour traiter d'abord les vulnérabilités activement exploitées." },
]} />

```bash
# Générer un SBOM CycloneDX à partir du répertoire du projet (Syft)
syft dir:. -o cyclonedx-json > sbom.cdx.json

# Analyser ce SBOM pour y rechercher des vulnérabilités connues (Grype)
grype sbom:./sbom.cdx.json
```

```text
# Extrait de sortie Grype
NAME        INSTALLED  FIXED-IN  TYPE  VULNERABILITY   SEVERITY
log4j-core  2.14.1     2.15.0    java  CVE-2021-44228  Critical
lodash      4.17.15    4.17.21   npm   CVE-2021-23337  High
```

<TipCallout>
Sans SBOM, répondre à la question « sommes-nous affectés par la CVE critique publiée ce matin ? » peut demander des heures d'investigation sur chaque application. Avec des SBOM à jour, la réponse devient quasi immédiate. C'est une capacité de plus en plus exigée réglementairement : le Cyber Resilience Act européen impose aux fabricants de produits comportant des éléments numériques d'identifier et documenter leurs composants, au minimum leurs dépendances de premier niveau sous forme de SBOM dans la documentation technique (exigences applicables à partir du 11 décembre 2027), et NIS2 renforce les exigences de sécurité de la chaîne d'approvisionnement.
</TipCallout>

Un SBOM croisé avec une base de vulnérabilités produit souvent des alertes pour des composants présents mais **non exploitables** dans le contexte de l'application : la fonction vulnérable n'est jamais appelée, ou la configuration la neutralise. Le format **VEX** (Vulnerability Exploitability eXchange, disponible en CycloneDX et en OpenVEX) permet à l'éditeur de publier, à côté du SBOM, une déclaration du type « CVE-XXXX : non affecté, code vulnérable non présent dans le chemin d'exécution ». Les scanners comme Grype ou Trivy savent lire ces déclarations pour filtrer le bruit, à condition que chaque justification soit sérieuse et vérifiable.

## Protéger l'intégrité du build et des artefacts

Connaître ses composants ne suffit pas : il faut aussi garantir que ce qui est construit et déployé est bien ce qui était prévu.

Le **verrouillage des versions** via les fichiers de verrouillage (`package-lock.json`, `poetry.lock`, `go.sum`) fige les versions exactes et leurs empreintes, et l'installation en mode strict (`npm ci` plutôt que `npm install` en CI) refuse toute divergence. Pour prévenir la confusion de dépendances, on configure les gestionnaires de paquets pour que les noms internes ne soient résolus que depuis le registre interne, et on réserve ses espaces de noms (scopes) sur les registres publics.

Les nouvelles versions publiées sont aussi un risque : lors des attaques de 2025 contre npm, les versions piégées ont été retirées en quelques heures. Un **délai de quarantaine** avant d'adopter une version toute neuve (option `minimumReleaseAge` de Renovate ou de pnpm, par exemple trois à sept jours) évite d'installer une version malveillante avant sa détection, sauf pour les correctifs de sécurité urgents qu'on traite à part. Enfin, désactiver les scripts d'installation quand ils ne sont pas nécessaires (`npm ci --ignore-scripts`) retire au paquet piégé son moyen d'exécution le plus courant.

### SLSA — des niveaux d'exigence pour le build

Le cadre **SLSA** (Supply-chain Levels for Software Artifacts, prononcé « salsa »), porté par l'OpenSSF, définit des niveaux progressifs d'exigences. La version actuelle, **SLSA 1.2** (novembre 2025), comporte deux pistes : la piste **Build**, historique, et une nouvelle piste **Source** qui couvre la création, la revue et la gestion du code source (protection des branches, revue obligatoire, historique infalsifiable).

<CompareTable
  titleA="Niveau de la piste Build"
  titleB="Exigence principale"
  rows={[
    { a: "Build L0", b: "Aucune garantie : build sur un poste de développeur, sans trace" },
    { a: "Build L1", b: "Une provenance existe : un document décrit comment, où et à partir de quel code source l'artefact a été construit" },
    { a: "Build L2", b: "Build sur une plateforme hébergée qui signe elle-même la provenance : l'artefact ne peut plus être modifié après coup sans que cela se voie" },
    { a: "Build L3", b: "Plateforme de build durcie : builds isolés les uns des autres, secrets de signature inaccessibles aux étapes définies par l'utilisateur, provenance infalsifiable" },
  ]}
/>

La **provenance** est le cœur de SLSA : un document signé (au format in-toto) qui relie un artefact à son dépôt source, son commit, son workflow de build et ses paramètres. Lors du déploiement, on vérifie non seulement que l'artefact est signé, mais qu'il a été construit **à partir du bon dépôt, sur la bonne branche, par le bon workflow**.

### Sigstore — signer sans gérer de clés

La **signature des artefacts** avec l'écosystème **Sigstore** permet au déploiement de vérifier qu'une image provient bien de la CI de l'organisation et n'a pas été modifiée. Sa particularité est la signature **sans clé** (keyless) : au lieu de conserver une clé privée de longue durée, le signataire s'authentifie par OIDC (par exemple l'identité du workflow GitHub Actions), l'autorité **Fulcio** lui délivre un certificat valable quelques minutes, et la signature est inscrite dans le journal de transparence public **Rekor**. Il n'y a plus de clé à voler.

```bash
# En CI : signer l'image par son empreinte (jamais par une étiquette mobile)
cosign sign registre.exemple.fr/boutique/api@sha256:3f1c...

# Au déploiement : vérifier QUI a signé (le workflow attendu) et via quel émetteur OIDC
cosign verify registre.exemple.fr/boutique/api@sha256:3f1c... \
  --certificate-identity "https://github.com/exemple/boutique/.github/workflows/release.yml@refs/heads/main" \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com"
```

Une politique d'admission dans le cluster (Sigstore policy-controller, Kyverno) peut alors refuser toute image non signée ou signée par une autre identité. Les registres de paquets adoptent le même modèle : npm et PyPI proposent la publication par OIDC (trusted publishing) avec des attestations de provenance, ce qui supprime les jetons de publication statiques que des vers comme Shai-Hulud cherchaient à voler.

<AuditCallout>
L'ISO/IEC 27001:2022 contient des contrôles dédiés à la sécurité de l'information dans les relations avec les fournisseurs et dans la chaîne d'approvisionnement des technologies de l'information (thème A.5), ainsi qu'à la gestion des vulnérabilités techniques (thème A.8). Le NIST SSDF (SP 800-218) consacre des pratiques à la protection du logiciel et à la vérification de l'intégrité des composants tiers.
</AuditCallout>

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "Dépendance vulnérable", attack: "Exploiter une CVE connue dans une bibliothèque obsolète", defense: "SBOM, SCA en CI, priorisation KEV/EPSS, mises à jour régulières" },
  { phase: "Paquet malveillant", attack: "Typosquatting ou confusion de dépendances", defense: "Registre interne, scopes réservés, revue des nouvelles dépendances, verrouillage" },
  { phase: "Mainteneur compromis", attack: "Publier une version malveillante d'un paquet populaire", defense: "Versions épinglées, délai avant adoption des nouvelles versions, surveillance" },
  { phase: "Build compromis", attack: "Injecter du code pendant la construction", defense: "SLSA, build isolé, provenance et signature des artefacts (Sigstore)" },
]} />

## Erreurs fréquentes

Les erreurs courantes sont : ne regarder que les dépendances directes en ignorant les dépendances transitives ; générer un SBOM une fois et ne jamais le mettre à jour ; installer en CI sans fichier de verrouillage ; ajouter une dépendance pour une fonction triviale sans évaluer son mainteneur ; laisser la CI télécharger des actions tierces non épinglées par empreinte ; et considérer qu'un paquet populaire est forcément sûr.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell), sur un projet de lab

<Steps steps={[
  { title: "Inventorier les dépendances", description: "Ouvre le fichier de dépendances et le fichier de verrouillage du projet de lab ; compare le nombre de dépendances directes et transitives." },
  { title: "Générer un SBOM", description: "Génère un SBOM CycloneDX du projet et parcours sa structure (composants, versions, licences).", code: "syft dir:. -o cyclonedx-json > sbom.cdx.json" },
  { title: "Analyser le SBOM", description: "Recherche les vulnérabilités connues des composants inventoriés et note les plus sévères.", code: "grype sbom:./sbom.cdx.json" },
  { title: "Prioriser", description: "Pour les deux vulnérabilités les plus sévères, vérifie leur présence au catalogue CISA KEV et leur score EPSS." },
  { title: "Corriger", description: "Mets à jour les composants concernés vers une version corrigée, régénère le fichier de verrouillage et relance les tests." },
  { title: "Vérifier", description: "Régénère le SBOM et relance l'analyse pour confirmer la disparition des vulnérabilités corrigées, puis archive ce SBOM avec la version." },
  { title: "Vérifier une signature", description: "Sur l'image signée fournie par le lab, vérifie la signature en imposant l'identité du workflow et l'émetteur OIDC attendus, puis observe l'échec avec une identité différente.", code: "cosign verify <image@sha256:empreinte> --certificate-identity <identite_du_workflow> --certificate-oidc-issuer https://token.actions.githubusercontent.com" },
]} />

## À retenir

- La chaîne d'approvisionnement regroupe tous les composants, outils et dépendances entre le code source et la production.
- Une dépendance vulnérable, abandonnée, typosquattée, confondue ou compromise peut infecter une application sans toucher son code.
- Une dépendance abandonnée diffère d'une dépendance vulnérable : aucun correctif futur n'est à attendre.
- Le SBOM (CycloneDX, SPDX), généré au build et versionné, permet de répondre immédiatement à une nouvelle CVE critique.
- Verrouillage des versions, délai de quarantaine des nouvelles versions, SLSA (1.2 : pistes Build et Source) et signature sans clé avec Sigstore protègent l'intégrité du build.
- Les attaques récentes (tj-actions 2025, Shai-Hulud 2025, Trivy 2026) visent la CI et les registres pour voler des secrets : SHA épinglés et OIDC plutôt que jetons statiques.
- VEX complète le SBOM en déclarant les vulnérabilités non exploitables dans le contexte.
- Le Cyber Resilience Act (signalement depuis septembre 2026, exigences complètes en décembre 2027) et NIS2 rendent ces pratiques obligatoires.

## Questions de révision

1. Qu'est-ce que la chaîne d'approvisionnement logicielle, et pourquoi représente-t-elle un risque distinct du code propre ?
2. Pourquoi une dépendance compromise peut-elle affecter des milliers d'applications sans toucher leur code ?
3. Quelle différence fais-tu entre une dépendance vulnérable et une dépendance abandonnée ?
4. Explique le typosquatting et la confusion de dépendances, et comment s'en prémunir.
5. Qu'est-ce qu'un SBOM, quand est-il généré, et pourquoi faut-il le versionner ?
6. À quoi servent le cadre SLSA et la signature des artefacts ?
7. Quelles obligations réglementaires européennes poussent à la maîtrise de la chaîne d'approvisionnement ?
8. Pourquoi l'incident tj-actions/changed-files montre-t-il qu'une étiquette de version n'est pas une garantie ?
9. Que vérifie précisément `cosign verify` avec les options d'identité et d'émetteur, et pourquoi la signature sans clé réduit-elle le risque ?
