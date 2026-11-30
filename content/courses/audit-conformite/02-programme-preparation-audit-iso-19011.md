---
title: Programme et préparation d'un audit selon ISO 19011
chapter: 2
course: audit-conformite
difficulty: intermediate
duration: 55
tags: [iso-19011, programme-audit, plan-audit, criteres-audit, audit-a-distance, preparation]
objectives:
  - Situer ISO 19011:2026 et ses principes d'audit, et les distinguer des normes d'exigences
  - Distinguer audits de première, deuxième et tierce partie, et audit combiné ou conjoint
  - Établir un programme d'audit fondé sur les risques et en piloter la mise en œuvre
  - Formuler les objectifs, le champ et les critères d'une mission sans ambiguïté
  - Préparer une mission — revue documentaire, plan d'audit, liste de contrôle — y compris à distance
---

## Introduction

Le chapitre 1 a présenté la fonction d'audit interne et ses normes professionnelles. Il existe un second référentiel incontournable, plus « mécanique » et partagé par tous les auditeurs de systèmes de management, qu'ils soient internes, fournisseurs ou certificateurs : la norme **ISO 19011**, *Lignes directrices pour l'audit des systèmes de management*.

ISO 19011 ne contient pas d'exigences : c'est un **guide**. On ne se certifie pas ISO 19011. Mais toutes les normes de système de management (ISO 9001, ISO 14001, ISO/IEC 27001, ISO 22301, ISO 37301...) demandent des audits internes, et c'est vers ISO 19011 que tout le monde se tourne pour savoir comment les conduire. Les normes spécialisées s'y ajoutent : **ISO/IEC 27007** pour le SMSI (chapitre 4).

La quatrième édition, **ISO 19011:2026**, a été publiée en mai 2026 et remplace l'édition de 2018. Elle conserve l'architecture de la norme mais développe nettement l'**audit à distance et hybride** (en cohérence avec la spécification technique ISO/IEC TS 17012:2024 sur les méthodes d'audit à distance), la notion de **lieux virtuels**, la sécurité des preuves numériques et les compétences de l'auditeur face aux nouvelles technologies.

Ce chapitre couvre l'amont de l'audit : les principes, le programme d'audit, et la préparation d'une mission. Le chapitre 3 traitera du terrain et du rapport.

## Théorie

### L'architecture de la norme

ISO 19011 s'organise en quatre articles de fond, qu'on retrouve dans les éditions 2018 et 2026 :

| Article | Contenu | Pour qui |
| --- | --- | --- |
| 4 — Principes de l'audit | Les règles de conduite qui rendent un audit fiable | Tout auditeur |
| 5 — Management d'un programme d'audit | Établir, mettre en œuvre, surveiller, revoir et améliorer un ensemble d'audits | Le pilote du programme |
| 6 — Réalisation d'un audit | Les étapes d'une mission, du déclenchement au suivi | L'équipe d'audit |
| 7 — Compétences et évaluation des auditeurs | Connaissances, aptitudes, comportements attendus et méthodes d'évaluation | Ceux qui sélectionnent les auditeurs |

Les annexes donnent des recommandations par sujet : méthodes d'audit, audit des processus, échantillonnage, audit de la conformité aux exigences légales, audit à distance, etc.

### Les principes de l'audit

L'article 4 énumère les principes qui font qu'une conclusion d'audit est digne de confiance. Dans leur formulation issue de l'édition 2018, que l'édition 2026 reprend en mettant encore davantage l'accent sur l'approche par les risques :

<Steps steps={[
  { title: "Intégrité", description: "Le fondement du professionnalisme : honnêteté, diligence, impartialité, compétence, refus de toute pression." },
  { title: "Restitution impartiale", description: "L'obligation de rendre compte de manière véridique et exacte : les constats, conclusions et rapports reflètent fidèlement les activités d'audit, y compris les divergences d'opinion non résolues." },
  { title: "Conscience professionnelle", description: "Appliquer la diligence et le jugement appropriés, à la mesure de l'importance de la tâche et de la confiance accordée par le commanditaire." },
  { title: "Confidentialité", description: "Protéger les informations obtenues pendant l'audit ; ne pas les utiliser à des fins personnelles ou au détriment de l'audité." },
  { title: "Indépendance", description: "Être libre de tout biais et conflit d'intérêts ; dans les petites structures, au minimum ne pas auditer son propre travail." },
  { title: "Approche fondée sur la preuve", description: "Une conclusion doit reposer sur des preuves vérifiables, obtenues le plus souvent par échantillonnage, et rester reproductible." },
  { title: "Approche fondée sur le risque", description: "Concentrer l'audit sur ce qui compte pour le commanditaire et pour l'atteinte des objectifs du programme, du choix des sujets jusqu'aux tests." },
]} />

### Les trois parties et les combinaisons

<CompareTable
  titleA="Type d'audit"
  titleB="Qui audite qui ?"
  rows={[
    { a: "Première partie (audit interne)", b: "L'organisation s'audite elle-même, par ses propres auditeurs ou un prestataire mandaté. C'est l'audit interne exigé par la clause 9.2 d'ISO/IEC 27001." },
    { a: "Seconde partie (audit fournisseur)", b: "Un client audite son fournisseur, sur la base d'une clause d'audit du contrat. Exemple : une banque audite son infogérant au titre de DORA." },
    { a: "Tierce partie (certification, réglementaire)", b: "Un organisme indépendant de l'audité et du client : organisme de certification accrédité, autorité de contrôle." },
  ]}
/>

On parle d'**audit combiné** quand plusieurs systèmes de management sont audités ensemble chez un même audité (par exemple ISO 9001 et ISO/IEC 27001 en une seule mission), et d'**audit conjoint** quand plusieurs organismes auditeurs coopèrent pour auditer un même audité.

### Le vocabulaire qui structure tout

Un audit bien cadré repose sur quatre notions qu'il faut distinguer, car elles sont souvent mélangées dans les lettres de mission :

- **Objectifs** de l'audit : ce que l'audit doit accomplir. Exemple : « déterminer si le processus de gestion des correctifs permet de corriger les vulnérabilités critiques dans les délais fixés par la politique ».
- **Champ** (*scope*) : l'étendue et les limites. Sites, entités, processus, systèmes, période couverte. Exemple : « serveurs Windows et Linux de production du datacenter de Dakar et du cloud, période du 1er janvier au 30 septembre ».
- **Critères** : l'ensemble des exigences utilisées comme **référence** et contre lesquelles les preuves sont comparées. Exemple : la politique de gestion des vulnérabilités v2.1, la mesure 8.8 d'ISO/IEC 27002, l'exigence 6.3.3 de PCI DSS v4.0.1.
- **Preuves** d'audit : enregistrements, énoncés de faits ou autres informations **pertinents** pour les critères et **vérifiables** (chapitre 3).

<AuditCallout>
Sans critère, pas de non-conformité. Un auditeur peut penser qu'un délai de correction de 60 jours est trop long ; si la politique de l'organisation dit 60 jours et qu'elle est respectée, il n'y a pas d'écart par rapport aux critères. Il peut en revanche formuler une piste d'amélioration ou un constat sur la conception de la politique elle-même, en le justifiant par le risque ou par un autre critère accepté (une norme, une réglementation).
</AuditCallout>

### Le programme d'audit

Le **programme d'audit** est l'ensemble des dispositions relatives à un ou plusieurs audits planifiés pour une durée déterminée et dirigés dans un but spécifique. Pour un SMSI, c'est typiquement un programme triennal couvrant toutes les clauses et toutes les mesures applicables, avec un focus annuel sur les zones à risque.

L'article 5 décrit un cycle d'amélioration appliqué au programme lui-même :

```mermaid
flowchart LR
  O["5.2 Objectifs<br/>du programme"] --> R["5.3 Risques et<br/>opportunités du programme"]
  R --> E["5.4 Établir le programme<br/>rôles, étendue, ressources"]
  E --> M["5.5 Mettre en œuvre<br/>désigner les équipes, lancer les audits"]
  M --> S["5.6 Surveiller<br/>respect du calendrier, retours"]
  S --> A["5.7 Revoir et améliorer"]
  A --> O
```

Les **risques du programme** (article 5.3) sont ceux qui menacent l'atteinte de ses objectifs : planification irréaliste, auditeurs pas assez compétents en cloud, indisponibilité des audités pendant une migration, accès refusé à des locaux d'un hébergeur, perte de confidentialité des preuves, audit à distance mal outillé. Le pilote du programme les traite comme n'importe quel risque.

L'étendue du programme dépend notamment de la taille et de la complexité de l'audité, des exigences légales et contractuelles, des résultats des audits précédents, des changements importants (nouvelle application critique, fusion, externalisation) et des incidents.

### La préparation d'une mission

L'article 6 décrit le déroulement d'un audit. Les étapes amont sont :

<Steps steps={[
  { title: "6.2 Déclencher l'audit", description: "Établir le contact avec l'audité, confirmer l'autorité de mener l'audit, convenir des modalités (dates, accès, confidentialité, lieux virtuels), et déterminer la faisabilité : informations suffisantes, coopération de l'audité, temps et ressources adéquats. Si l'audit n'est pas faisable, le dire au commanditaire et proposer une alternative." },
  { title: "6.3.1 Revue des informations documentées", description: "Lire la documentation de l'audité (politiques, procédures, cartographie des risques, résultats d'audits précédents) pour comprendre le contexte, repérer d'éventuels manques et préparer les tests. Cette revue n'est pas l'audit : elle prépare le terrain." },
  { title: "6.3.2 Planifier l'audit", description: "Établir un plan d'audit fondé sur les risques : objectifs, critères, champ, dates et lieux, méthodes (sur site, à distance), rôles de l'équipe, ressources, échantillonnage envisagé, réunions d'ouverture et de clôture." },
  { title: "6.3.3 Attribuer le travail à l'équipe", description: "Répartir les processus et sujets selon les compétences : un auditeur technique pour la configuration du cloud, un auditeur organisationnel pour la gouvernance, un expert technique en appui si besoin." },
  { title: "6.3.4 Préparer les documents de travail", description: "Listes de contrôle, guides d'entretien, plans d'échantillonnage, formulaires d'enregistrement des constats. Ils doivent être protégés comme les preuves qu'ils recevront." },
]} />

### Audit à distance et lieux virtuels

L'audit à distance n'est plus une exception née de la pandémie : l'édition 2026 en fait un mode normal, à condition de le **justifier** par les risques. Le choix entre sur site, à distance ou hybride tient compte de la complexité de l'audité, de la fiabilité des moyens de communication, de la possibilité d'accéder aux informations et de la nature des preuves. Un **lieu virtuel** est un endroit où l'organisation exerce une activité dans un environnement en ligne : une plateforme SaaS, un tenant cloud, un dépôt de code. Pour une entreprise entièrement en ligne, l'essentiel de l'audit se déroule dans ces lieux virtuels.

<CompareTable
  titleA="Bien adapté à distance"
  titleB="Préférer le sur site ou l'hybride"
  rows={[
    { a: "Revue documentaire, politiques, procédures, comptes rendus de comité", b: "Sécurité physique des locaux et des salles serveurs" },
    { a: "Démonstration partagée d'une console cloud ou d'un outil IAM", b: "Observation d'un comportement réel : badge, bureau propre, accueil des visiteurs" },
    { a: "Entretiens avec des équipes déjà distribuées", b: "Sujets sensibles où la confiance et le non-verbal comptent (fraude, conflit)" },
    { a: "Extraction et analyse de données (journaux, listes de comptes)", b: "Contexte où la connexion est peu fiable ou où l'audité ne maîtrise pas l'outil de partage" },
  ]}
/>

<WarningCallout>
L'audit à distance crée ses propres risques de sécurité. Un partage d'écran enregistré peut capturer un secret ; un fichier de preuves envoyé par messagerie grand public peut fuiter. Convient avec l'audité du canal d'échange (espace de partage chiffré, durée de conservation), interdis les captures non nécessaires, et ne demande jamais un mot de passe ou un accès administrateur permanent : préfère la démonstration par l'audité ou un compte de lecture temporaire, tracé et révoqué à la fin.
</WarningCallout>

### Compétences de l'auditeur

L'article 7 décrit les compétences génériques (principes, méthodes d'audit, connaissance du système de management et des documents de référence, du contexte de l'organisation, des exigences légales) et les compétences spécifiques à une discipline. Pour l'audit de la cybersécurité, cela veut dire savoir lire une configuration, comprendre une architecture, interpréter un journal ; à défaut, s'adjoindre un **expert technique**, qui apporte une connaissance spécialisée sans être membre auditeur de l'équipe. L'édition 2026 insiste sur les compétences numériques : analyser des données électroniques, conduire un entretien à distance, sécuriser les preuves.

## Pratique

### Une lettre de mission commentée

```text
LETTRE DE MISSION — Audit de la gestion des vulnérabilités techniques
Réf. AI-2027-03

Commanditaire : Comité d'audit, sur proposition du responsable de l'audit interne
Audités       : DSI (équipes Systèmes et Cloud), RSSI

Objectifs
  Évaluer si le processus de gestion des vulnérabilités permet d'identifier,
  de prioriser et de corriger les vulnérabilités dans les délais de la politique,
  et si les exceptions sont formellement acceptées.
  # Un objectif = une question à laquelle le rapport répondra.

Champ
  Serveurs de production (sur site et IaaS), postes de travail, applications
  exposées sur Internet. Période : 1er janvier au 30 septembre 2026.
  Exclusions : environnements de développement (audités en 2027).
  # Les exclusions sont écrites, pour éviter les malentendus au rapport.

Critères
  - Politique de gestion des vulnérabilités v2.1 (délais : critique 15 j,
    haute 30 j, moyenne 90 j)
  - ISO/IEC 27002:2022, mesure 8.8
  - Procédure d'acceptation des risques PRO-007
  # Seuls ces documents fondent une non-conformité.

Calendrier : préparation S1-S2, terrain S3-S5, rapport provisoire S7
Équipe     : 1 auditeur principal, 1 auditeur IT, 1 expert technique (scanner)
Modalités  : hybride — entretiens sur site, extractions et démonstrations à distance
Confidentialité : preuves stockées sur l'espace d'audit chiffré, conservées 5 ans
```

### Un plan d'audit sur une semaine

| Jour | Créneau | Activité | Audité | Mode | Auditeur |
| --- | --- | --- | --- | --- | --- |
| Lundi | 09:00 | Réunion d'ouverture | RSSI, DSI, responsables d'équipe | Sur site | Principal |
| Lundi | 10:30 | Gouvernance du processus, politique, indicateurs | RSSI | Sur site | Principal |
| Lundi | 14:00 | Démonstration de l'outil de scan et de sa couverture | Équipe Systèmes | À distance | IT + expert |
| Mardi | 09:00 | Extraction des vulnérabilités ouvertes et corrigées sur la période | Équipe Systèmes | À distance | IT |
| Mardi | 14:00 | Correctifs cloud IaaS, gestion des images | Équipe Cloud | À distance | IT |
| Mercredi | journée | Analyse des données, sélection des échantillons | — | Bureau | IT + principal |
| Jeudi | 09:00 | Tests sur échantillon, exceptions et acceptations de risque | RSSI, propriétaires d'applications | Hybride | Principal |
| Vendredi | 11:00 | Point de validation des constats | RSSI, DSI | Sur site | Équipe |
| Vendredi | 15:00 | Réunion de clôture | Comité de direction DSI | Sur site | Principal |

### Une liste de contrôle qui aide au lieu d'enfermer

Une bonne liste de contrôle formule des **questions ouvertes** reliées à un critère et indique la **preuve attendue** et la **méthode** :

| Critère | Question | Preuve attendue | Méthode |
| --- | --- | --- | --- |
| Politique §3.1 | Comment savez-vous que tous les serveurs de production sont scannés ? | Inventaire CMDB, périmètre de l'outil de scan, rapprochement des deux | Rapprochement de données |
| Politique §4.2 | Comment les vulnérabilités sont-elles priorisées ? | Règles de priorisation (CVSS, exposition, KEV) | Entretien, revue de la configuration |
| Politique §5 | Les délais de correction sont-ils respectés ? | Export des vulnérabilités avec dates de détection et de correction | Échantillonnage, calcul des délais |
| PRO-007 | Qui accepte les vulnérabilités non corrigées et pour combien de temps ? | Registre des exceptions signé, date d'échéance | Inspection |

<TipCallout>
Une liste de contrôle n'est pas un questionnaire à faire remplir par l'audité. Elle sert à l'auditeur à ne rien oublier, mais il doit rester libre de suivre une piste inattendue. Une réponse surprenante (« le scanner ne voit pas le cloud ») vaut plus que dix cases cochées.
</TipCallout>

## Lab — Mise en pratique

Une PME camerounaise de paiement mobile, certifiée ISO/IEC 27001 depuis l'an dernier, te confie son audit interne annuel du SMSI. Elle a migré la moitié de ses serveurs vers un cloud public il y a quatre mois.

<Steps steps={[
  { title: "Rédiger les objectifs, le champ et les critères", description: "Pour une mission sur la sécurité de la migration cloud, écris un objectif, un champ (avec période et exclusions) et au moins trois critères précis, dont un tiré de l'Annexe A d'ISO/IEC 27001." },
  { title: "Identifier les risques du programme", description: "Liste cinq risques qui menacent la réussite de ton programme d'audit annuel (compétences cloud, disponibilité des équipes, accès au fournisseur...) et une parade pour chacun." },
  { title: "Choisir les modalités", description: "Pour six activités d'audit, décide sur site, à distance ou hybride, et justifie chaque choix en une phrase en citant un critère de l'article sur l'audit à distance." },
  { title: "Construire le plan d'audit", description: "Établis un plan sur trois jours sous forme de tableau : créneaux, activités, audités, mode, auditeur. N'oublie pas les réunions d'ouverture et de clôture et un temps d'analyse." },
  { title: "Préparer la liste de contrôle", description: "Rédige six lignes de liste de contrôle (critère, question ouverte, preuve attendue, méthode) sur la gestion des accès à la console cloud." },
]} />

## Questions de révision

1. Pourquoi ISO 19011 ne peut-elle pas faire l'objet d'une certification ? Quel est son rôle par rapport à ISO/IEC 27001 ?
2. Qu'apporte l'édition 2026 d'ISO 19011 par rapport à celle de 2018 ?
3. Cite les sept principes de l'audit et explique en une phrase l'approche fondée sur la preuve.
4. Quelle différence fais-tu entre objectifs, champ et critères d'audit ? Donne un exemple de chacun.
5. Distingue audit de première, seconde et tierce partie, puis audit combiné et audit conjoint.
6. Donne trois exemples de risques liés à un programme d'audit et la manière de les traiter.
7. Quels critères orientent le choix entre audit sur site, à distance ou hybride ? Qu'est-ce qu'un lieu virtuel ?
8. Quel est le rôle d'un expert technique dans une équipe d'audit, et en quoi diffère-t-il d'un auditeur ?
