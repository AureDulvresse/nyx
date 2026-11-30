---
title: La fonction d'audit interne — normes IIA et modèle des trois lignes
chapter: 1
course: audit-conformite
difficulty: intermediate
duration: 50
tags: [audit-interne, iia, gias, trois-lignes, gouvernance, independance, plan-audit]
objectives:
  - Définir l'audit interne et le distinguer du contrôle interne, de l'audit externe et du contrôle réglementaire
  - Connaître la structure des Global Internal Audit Standards de l'IIA (2024), en vigueur depuis le 9 janvier 2025
  - Expliquer le modèle des trois lignes et le rôle de chaque acteur dans la maîtrise des risques cyber
  - Comprendre les garanties d'indépendance et d'objectivité d'une fonction d'audit interne
  - Construire un plan d'audit annuel fondé sur les risques, incluant des missions de cybersécurité
---

## Introduction

Dans une organisation, beaucoup de gens « contrôlent » la sécurité : l'administrateur qui revoit les droits d'accès, le RSSI qui suit les indicateurs, le prestataire qui fait un test d'intrusion, l'autorité de contrôle qui inspecte, le commissaire aux comptes qui regarde les applications financières. L'**audit interne** occupe une place particulière dans ce paysage : c'est une fonction **indépendante**, rattachée au plus haut niveau, dont le rôle est de donner au conseil d'administration et à la direction une **assurance objective** sur la maîtrise des risques, et de les **conseiller** pour l'améliorer.

Ce cours te forme à ce métier, appliqué à la cybersécurité et à la conformité. Il s'appuie sur des bases que tu as déjà vues ailleurs : la gouvernance, l'analyse de risques et le SMSI sont détaillés dans le cours **Gestion de la cybersécurité** ; le fond juridique (RGPD, NIS2, DORA, contrats) est dans le cours **Droit et réglementation de la cybersécurité**. Ici, on se place du côté de celui qui **vérifie** : comment on planifie un audit, comment on collecte des preuves, comment on formule un constat qui tient, comment on suit les actions et comment on pilote la conformité dans la durée.

À la fin de ce premier chapitre, tu sauras ce qu'est une fonction d'audit interne, quelles normes professionnelles l'encadrent, comment elle s'articule avec les autres acteurs grâce au modèle des trois lignes, et comment elle choisit les sujets qu'elle audite.

## Théorie

### Qu'est-ce que l'audit interne ?

L'**Institute of Internal Auditors** (IIA), l'association professionnelle mondiale des auditeurs internes, définit la raison d'être de l'audit interne ainsi : renforcer la capacité de l'organisation à créer, protéger et préserver de la valeur, en fournissant au conseil et à la direction une **assurance**, des **conseils**, des **analyses** et une **vision prospective** indépendants, objectifs et fondés sur les risques.

Deux types de missions en découlent :

- Les **missions d'assurance** (*assurance services*) : l'auditeur évalue de manière objective un processus, un système ou un dispositif de contrôle, et formule une conclusion. Exemple : « le processus de gestion des habilitations sur l'ERP est-il conçu et appliqué de manière à empêcher les accès non autorisés ? »
- Les **missions de conseil** (*advisory services*) : l'auditeur accompagne la direction à sa demande, par exemple en relisant la conception d'un futur processus de gestion des vulnérabilités, sans assumer de responsabilité de gestion.

Il faut bien distinguer l'audit interne de notions voisines, souvent confondues dans les offres d'emploi :

<CompareTable
  titleA="Notion"
  titleB="Ce que c'est vraiment"
  rows={[
    { a: "Contrôle interne", b: "L'ensemble des dispositifs mis en place par la direction pour maîtriser ses activités : procédures, validations, séparation des tâches, revues. Il appartient aux opérationnels et à la direction, pas à l'audit." },
    { a: "Audit interne", b: "Une fonction indépendante qui évalue l'efficacité de la gouvernance, du management des risques et du contrôle interne, et recommande des améliorations." },
    { a: "Audit externe (légal)", b: "Le commissaire aux comptes certifie les comptes ; il s'intéresse aux contrôles informatiques dans la mesure où ils affectent la fiabilité de l'information financière." },
    { a: "Audit de certification", b: "Un organisme accrédité vérifie qu'un système de management est conforme à une norme (par exemple ISO/IEC 27001) et délivre un certificat." },
    { a: "Contrôle réglementaire", b: "Une autorité (ANSSI, CNIL, autorité bancaire...) vérifie le respect d'une obligation légale et peut sanctionner." },
  ]}
/>

### Les Global Internal Audit Standards de l'IIA

Depuis le **9 janvier 2025**, la profession applique les **Global Internal Audit Standards** (GIAS), publiés par l'IIA le 9 janvier 2024. Ils remplacent l'ancien cadre (IPPF 2017, avec son code de déontologie et ses normes séparés) et constituent désormais l'essentiel du **Cadre de référence international des pratiques professionnelles**. En France, l'**IFACI** (l'affilié français de l'IIA) en diffuse la traduction ; de nombreux pays d'Afrique francophone disposent aussi d'un institut affilié à l'IIA.

Les GIAS sont organisés en **cinq domaines**, **quinze principes** et **cinquante-deux normes** :

<Steps steps={[
  { title: "Domaine I — Raison d'être de l'audit interne", description: "Définit la mission de l'audit interne ; il ne contient ni principe ni norme, mais éclaire tout le reste." },
  { title: "Domaine II — Éthique et professionnalisme", description: "Principes 1 à 5 : intégrité, objectivité, compétence, conscience professionnelle (due professional care) et confidentialité. L'ancien code de déontologie y est intégré." },
  { title: "Domaine III — Gouvernance de la fonction d'audit interne", description: "Principes 6 à 8 : la fonction est mandatée par le conseil, positionnée de manière indépendante et supervisée par le conseil (souvent via le comité d'audit)." },
  { title: "Domaine IV — Gestion de la fonction d'audit interne", description: "Principes 9 à 12 : planification stratégique, gestion des ressources, communication efficace et amélioration de la qualité (évaluations internes et externes)." },
  { title: "Domaine V — Réalisation des missions", description: "Principes 13 à 15 : planifier efficacement les missions, conduire les travaux, communiquer les conclusions et suivre les plans d'action." },
]} />

Les GIAS introduisent aussi la notion d'**exigences thématiques** (*Topical Requirements*). La première concerne justement la **cybersécurité** : publiée le 5 février 2025, elle s'applique depuis le **5 février 2026**. Elle n'oblige pas une fonction d'audit interne à auditer la cybersécurité, mais lorsqu'elle le fait, l'auditeur doit couvrir un socle minimal d'aspects : gouvernance de la cybersécurité, gestion des risques cyber, et contrôles (par exemple gestion des accès, gestion des vulnérabilités, détection et réponse aux incidents). C'est un bon pense-bête pour construire un programme de travail.

<AuditCallout>
Un point souvent oublié des GIAS : la fonction d'audit interne doit faire l'objet d'une évaluation externe de qualité au moins tous les cinq ans, par un évaluateur qualifié et indépendant. Un auditeur qui exige des preuves des autres doit lui-même pouvoir démontrer la qualité de ses travaux.
</AuditCallout>

### Le modèle des trois lignes

Pour savoir qui fait quoi dans la maîtrise des risques, la profession utilise le **modèle des trois lignes** (*Three Lines Model*) de l'IIA. Le cours **Gestion de la cybersécurité** (chapitre 1) le présente du point de vue de la gouvernance ; on le regarde ici depuis la troisième ligne. Publié en 2020 pour remplacer l'ancien modèle des « trois lignes de défense », il a été actualisé par une prise de position (*Statement of Position*) publiée en juillet 2026, qui conserve la structure du modèle et insiste davantage sur la coordination entre fournisseurs d'assurance et sur le rôle complémentaire de l'assurance et du conseil.

```mermaid
flowchart TB
  CA["Organe de gouvernance<br/>(conseil, comité d'audit)<br/>Responsabilité devant les parties prenantes"]
  subgraph DIR["Direction"]
    L1["Rôles de première ligne<br/>Opérationnels, DSI, métiers<br/>Possèdent et gèrent les risques"]
    L2["Rôles de deuxième ligne<br/>RSSI, risques, conformité, DPO<br/>Expertise, cadre, surveillance"]
  end
  L3["Troisième ligne : audit interne<br/>Assurance et conseil indépendants"]
  EXT["Prestataires d'assurance externes<br/>CAC, certificateurs, PASSI, régulateurs"]
  CA -->|"délègue, oriente, dote de ressources"| DIR
  CA -->|"supervise, mandate"| L3
  L3 -->|"rend compte"| CA
  DIR -->|"rend compte"| CA
  L3 -. "coordination, alignement" .- DIR
  EXT -. "assurance complémentaire" .- CA
```

Appliqué à la cybersécurité, cela donne typiquement :

- **Première ligne** : les équipes qui exploitent et protègent les systèmes au quotidien. Les administrateurs appliquent les correctifs, les chefs de projet intègrent la sécurité, le SOC (souvent rattaché à la DSI) détecte et répond. Ils **possèdent** les risques et les contrôles.
- **Deuxième ligne** : le RSSI, le risk manager, le responsable conformité, le DPO. Ils définissent le cadre (politique de sécurité, méthode d'analyse de risques, référentiel de contrôles), apportent leur expertise, surveillent et challengent la première ligne. Leur indépendance est réelle mais **partielle** : ils font partie de la direction.
- **Troisième ligne** : l'audit interne, qui rend compte au comité d'audit et donne une assurance **indépendante** sur l'ensemble, y compris sur l'efficacité de la deuxième ligne.
- **Prestataires externes** : commissaire aux comptes, organisme de certification ISO, prestataire d'audit qualifié, autorité de contrôle. Ils apportent une assurance supplémentaire, que l'audit interne peut prendre en compte (*reliance*) pour éviter les doublons.

<WarningCallout>
Le modèle décrit des rôles, pas des organigrammes. Un même service peut porter des rôles de première et de deuxième ligne (un RSSI qui pilote aussi l'exploitation du SOC, par exemple). Le danger apparaît quand la deuxième ligne contrôle ce qu'elle a elle-même conçu et opéré, ou quand l'audit interne se retrouve à gérer un processus qu'il devra ensuite auditer. Dans ce cas, les GIAS exigent des mesures de sauvegarde et la transparence envers le conseil.
</WarningCallout>

### Indépendance et objectivité

On confond souvent ces deux notions :

- L'**indépendance** est une caractéristique **organisationnelle** de la fonction : le responsable de l'audit interne (*Chief Audit Executive*, CAE) rend compte fonctionnellement au conseil ou au comité d'audit, qui approuve la charte, le plan d'audit, le budget, et intervient dans sa nomination et sa révocation. Administrativement, il peut être rattaché à la direction générale.
- L'**objectivité** est une attitude **individuelle** de l'auditeur : ne pas subordonner son jugement à celui d'autrui, éviter les conflits d'intérêts. Un auditeur qui a travaillé l'an dernier dans l'équipe réseau ne devrait pas auditer cette année les règles de pare-feu qu'il a lui-même écrites ; la pratique courante est un délai de carence d'au moins un an.

La **charte d'audit interne** formalise tout cela : mission, périmètre, pouvoirs (accès illimité aux documents, aux personnes et aux systèmes nécessaires), positionnement, responsabilités, et engagement de respecter les GIAS. Elle est approuvée par le conseil. Sans charte, l'auditeur n'a aucun droit opposable pour obtenir une extraction de journaux ou une liste de comptes à privilèges.

### Le plan d'audit fondé sur les risques

L'audit interne ne peut pas tout auditer chaque année. Il construit donc un **plan d'audit fondé sur les risques** (*risk-based audit plan*), généralement annuel ou pluriannuel, approuvé par le conseil. La démarche :

1. Constituer l'**univers d'audit** : la liste de tout ce qui peut être audité (processus, entités, systèmes, projets, prestataires). En cybersécurité : gestion des identités, sauvegardes, gestion des vulnérabilités, sécurité du cloud, sous-traitants critiques, continuité, réponse à incident, développement, etc.
2. **Évaluer** chaque élément selon des critères de risque : criticité pour les métiers, exposition à la menace, maturité connue, changements récents, exigences réglementaires, résultats d'audits précédents, incidents survenus.
3. **Prioriser** et sélectionner les missions en fonction des ressources disponibles, en coordonnant avec les autres fournisseurs d'assurance.
4. **Revoir le plan** en cours d'année si le contexte change : un incident majeur, une acquisition, une nouvelle réglementation.

Ce travail s'appuie sur la cartographie des risques de l'organisation, quand elle existe et qu'elle est fiable. La construction de cette cartographie (méthodes EBIOS Risk Manager, ISO/IEC 27005) relève de la deuxième ligne et est traitée dans le cours **Gestion de la cybersécurité** ; l'auditeur, lui, doit en évaluer la qualité avant de s'y fier.

<TipCallout>
Ne confonds pas le plan d'audit de la fonction d'audit interne (quelles missions cette année ?) avec le programme d'audit interne exigé par ISO/IEC 27001 (clause 9.2) pour le SMSI, ni avec le plan d'une mission (quand et comment auditer tel site). On retrouvera ces trois niveaux au chapitre 2.
</TipCallout>

### Le cycle d'une mission d'audit interne

Quelle que soit la norme suivie, une mission d'assurance suit un cycle stable, que les chapitres suivants détaillent :

```mermaid
flowchart LR
  A["Lettre de mission<br/>et cadrage"] --> B["Prise de connaissance<br/>et analyse des risques"]
  B --> C["Programme de travail<br/>(tests à réaliser)"]
  C --> D["Travaux de terrain<br/>entretiens, tests, preuves"]
  D --> E["Constats validés<br/>avec les audités"]
  E --> F["Rapport, conclusion<br/>et plans d'action"]
  F --> G["Suivi des actions"]
  G -.-> A
```

### Les métiers et certifications

L'audit de la cybersécurité recrute des profils variés : auditeurs internes généralistes formés à l'informatique, auditeurs IT spécialisés, consultants en cabinet, auditeurs de certification. Les certifications les plus reconnues sont :

- **CIA** (*Certified Internal Auditor*) de l'IIA : la référence de l'audit interne en général.
- **CISA** (*Certified Information Systems Auditor*) de l'ISACA : la référence de l'audit des systèmes d'information.
- **Auditeur ou auditeur principal ISO/IEC 27001** (*Lead Auditor*) : certifications de personnes délivrées par divers organismes, indispensables pour l'audit de certification de SMSI.

En France, les auditeurs de prestataires qualifiés **PASSI** doivent aussi justifier de compétences évaluées par l'ANSSI selon les activités d'audit (voir le chapitre 5).

## Pratique

### Une charte d'audit interne commentée

Voici les éléments clés d'une charte, sous forme d'extraits commentés. La rédaction exacte dépend de la forme juridique et de la taille de l'organisation.

```text
CHARTE D'AUDIT INTERNE — extraits

1. Mission
   L'audit interne fournit au conseil d'administration et à la direction générale
   une assurance et des conseils indépendants et objectifs sur l'efficacité
   de la gouvernance, du management des risques — y compris des risques
   de cybersécurité — et du contrôle interne.
   # Le mot « cybersécurité » évite tout débat ultérieur sur le périmètre.

2. Normes
   L'audit interne se conforme aux Global Internal Audit Standards de l'IIA.

3. Positionnement et indépendance
   Le responsable de l'audit interne rend compte fonctionnellement au comité
   d'audit et administrativement au directeur général. Le comité d'audit
   approuve sa nomination, sa révocation et sa rémunération.
   # Le rattachement fonctionnel au comité garantit l'indépendance.

4. Pouvoirs
   Les auditeurs disposent d'un accès complet, libre et sans restriction
   aux documents, données, systèmes, locaux et personnels nécessaires.
   # Indispensable pour obtenir des extractions techniques (comptes, logs).

5. Périmètre et types de missions
   Missions d'assurance et de conseil sur l'ensemble des entités et
   activités, y compris les activités sous-traitées.
   # Les prestataires critiques (cloud, infogérance) sont souvent oubliés.

6. Responsabilités de la direction
   La direction est responsable de la mise en œuvre des plans d'action.
   L'audit interne en assure le suivi et rend compte au comité.

7. Qualité
   Programme d'assurance et d'amélioration de la qualité, incluant une
   évaluation externe au moins tous les cinq ans.
```

### Extrait d'univers d'audit cyber et notation des risques

Un tableur suffit pour démarrer. Chaque ligne est une entité auditable, notée de 1 à 4 sur quelques critères ; le score détermine la fréquence.

| Entité auditable | Impact métier | Exposition | Maturité connue (inversée) | Réglementaire | Dernier audit | Score | Décision |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gestion des accès privilégiés | 4 | 4 | 3 | 3 | 2023 | 14 | Audit N |
| Sauvegardes et restauration | 4 | 3 | 3 | 2 | 2024 | 12 | Audit N |
| Sécurité du cloud public | 3 | 4 | 3 | 2 | jamais | 12 | Audit N |
| Gestion des prestataires TIC | 3 | 3 | 2 | 4 | 2025 | 12 | Audit N+1 (DORA) |
| Sensibilisation | 2 | 3 | 2 | 2 | 2025 | 9 | Audit N+2 |
| Poste de travail | 3 | 3 | 1 | 1 | 2025 | 8 | S'appuyer sur la 2e ligne |

La dernière ligne illustre la **coordination** : si le RSSI réalise déjà un contrôle permanent solide sur le poste de travail, l'audit interne peut s'y appuyer après avoir évalué la qualité de ce contrôle, plutôt que de le refaire.

### Répartir les rôles : un exemple concret

Prenons le contrôle « les comptes des salariés partis sont désactivés sous 24 heures ».

<CompareTable
  titleA="Ligne"
  titleB="Ce qu'elle fait sur ce contrôle"
  rows={[
    { a: "Première ligne (RH + équipe IAM)", b: "Les RH déclarent le départ ; l'équipe IAM désactive le compte ; un rapprochement automatique quotidien signale les écarts." },
    { a: "Deuxième ligne (RSSI)", b: "Définit l'exigence dans la politique, suit un indicateur mensuel « comptes actifs de personnes parties », relance en cas d'écart." },
    { a: "Troisième ligne (audit interne)", b: "Teste sur échantillon que les départs de l'année ont bien été traités dans le délai, et vérifie que l'indicateur du RSSI est fiable." },
    { a: "Assurance externe", b: "Le commissaire aux comptes peut tester le même contrôle sur les applications financières ; l'auditeur de certification ISO le regarde en lien avec la mesure 5.18 (droits d'accès)." },
  ]}
/>

## Lab — Mise en pratique

Tu es nommé auditeur interne IT dans une mutuelle de santé de 800 salariés, présente en France et au Sénégal. Il n'existe pas encore de plan d'audit cyber.

<Steps steps={[
  { title: "Rédiger les articles clés de la charte", description: "Rédige en une page les articles « mission », « positionnement », « pouvoirs » et « périmètre », en précisant que les prestataires d'hébergement des données de santé sont inclus." },
  { title: "Construire l'univers d'audit", description: "Liste au moins douze entités auditables cyber : processus (IAM, sauvegardes, vulnérabilités, incidents...), systèmes (portail adhérents, cloud) et tiers (hébergeur, infogérant)." },
  { title: "Noter et prioriser", description: "Définis quatre critères de risque avec une échelle de 1 à 4, note chaque entité, puis sélectionne trois missions pour l'année en justifiant chaque choix en une phrase." },
  { title: "Cartographier les trois lignes", description: "Pour le processus « gestion des vulnérabilités », indique qui joue chaque rôle (première, deuxième, troisième ligne, assurance externe) dans cette mutuelle, et repère un risque de confusion des rôles." },
  { title: "Vérifier ton indépendance", description: "Tu as été administrateur Active Directory dans cette mutuelle jusqu'à il y a six mois. Indique quelles missions tu ne devrais pas conduire et quelle mesure proposer au responsable de l'audit." },
]} />

## Questions de révision

1. Quelle différence fais-tu entre contrôle interne et audit interne ? Donne un exemple de chacun en cybersécurité.
2. Quelle est la structure des Global Internal Audit Standards et depuis quand s'appliquent-ils ?
3. Que demande l'exigence thématique de l'IIA sur la cybersécurité, et dans quels cas s'applique-t-elle ?
4. Dans le modèle des trois lignes, où places-tu le RSSI et pourquoi son indépendance n'est-elle que partielle ?
5. Quelle est la différence entre indépendance et objectivité ? Qui garantit chacune ?
6. Pourquoi une charte d'audit interne est-elle indispensable pour auditer des systèmes informatiques ?
7. Décris les quatre étapes de construction d'un plan d'audit fondé sur les risques.
8. Dans quelles conditions l'audit interne peut-il s'appuyer sur les travaux de la deuxième ligne ou d'un prestataire externe ?
