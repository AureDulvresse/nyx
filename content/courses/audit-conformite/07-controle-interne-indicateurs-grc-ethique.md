---
title: Contrôle interne, indicateurs, outillage GRC et éthique de l'auditeur
chapter: 7
course: audit-conformite
difficulty: advanced
duration: 60
tags: [controle-interne, coso, itgc, test-conception, test-efficacite, kri, grc, oscal, ethique-audit]
objectives:
  - Situer le référentiel COSO de contrôle interne et les contrôles généraux informatiques (ITGC)
  - Tester un contrôle en deux temps — conception, puis efficacité opérationnelle — et en tirer une conclusion
  - Concevoir des indicateurs de conformité et de risque utiles à la direction et vérifier leur fiabilité
  - Choisir et utiliser un outillage GRC sans confondre l'outil et le dispositif
  - Adopter la posture et les règles éthiques de l'auditeur face aux pressions, aux conflits d'intérêts et aux données sensibles
---

## Introduction

Les chapitres précédents ont décrit la fonction d'audit, la conduite d'une mission, l'audit d'un SMSI, l'articulation technique et organisationnelle, et le pilotage de la conformité. Il reste à fermer la boucle avec trois sujets qui font la différence entre un dispositif qui fonctionne et un empilement de documents : le **contrôle interne**, c'est-à-dire la manière dont l'organisation se contrôle elle-même au quotidien ; les **indicateurs**, qui permettent de voir sans attendre le prochain audit ; et l'**outillage GRC** (gouvernance, risques, conformité), qui organise tout cela.

On terminera par ce qui conditionne tout le reste : la **posture** et l'**éthique** de l'auditeur. Un auditeur techniquement brillant mais qui cède à la pression, divulgue ce qu'il a vu ou audite ses anciens collègues sans le dire perd toute valeur, et la fonction d'audit avec lui.

Le cours **Gestion de la cybersécurité** (chapitre 7) traite la construction des tableaux de bord de sécurité et la mesure selon ISO/IEC 27004 du point de vue du RSSI ; ici, on regarde les indicateurs avec les yeux de celui qui doit s'y fier ou les contester.

## Théorie

### Le contrôle interne selon COSO

Le référentiel le plus utilisé au monde pour décrire le contrôle interne est l'***Internal Control — Integrated Framework*** du **COSO** (*Committee of Sponsoring Organizations of the Treadway Commission*), dans sa version de **2013**. Il définit le contrôle interne comme un processus mis en œuvre par le conseil, la direction et le personnel, destiné à fournir une **assurance raisonnable** quant à l'atteinte d'objectifs opérationnels, de reporting et de conformité. Il comporte **cinq composantes** et **dix-sept principes** :

<Steps steps={[
  { title: "Environnement de contrôle", description: "Intégrité et valeurs éthiques, supervision par le conseil, structure et responsabilités, compétences, obligation de rendre compte. En cyber : un RSSI écouté, des rôles clairs, une direction qui applique elle-même les règles." },
  { title: "Évaluation des risques", description: "Objectifs clairs, identification et analyse des risques, prise en compte du risque de fraude, analyse des changements significatifs." },
  { title: "Activités de contrôle", description: "Contrôles qui réduisent les risques, contrôles généraux sur les technologies, déploiement par des politiques et des procédures." },
  { title: "Information et communication", description: "Information pertinente et de qualité, communication interne et externe." },
  { title: "Activités de pilotage", description: "Évaluations continues ou ponctuelles, communication des déficiences à ceux qui doivent agir." },
]} />

Dans les pays d'Afrique de l'Ouest et d'Afrique centrale, les autorités bancaires régionales imposent aussi aux établissements un dispositif de contrôle interne et de gestion des risques ; leurs textes s'inspirent largement de ces principes. Vérifie les règles de ta zone avant de concevoir un dispositif.

### Les contrôles généraux informatiques (ITGC)

Les applications métier ne sont fiables que si l'environnement informatique qui les porte l'est. Les **contrôles généraux informatiques** (*IT General Controls*, ITGC), testés par les auditeurs internes comme par les commissaires aux comptes, se regroupent traditionnellement en quatre domaines : la **gestion des accès** (création, modification, revue et suppression des droits, comptes à privilèges), la **gestion des changements** (demande, test, approbation, séparation entre développement et production), l'**exploitation** (sauvegardes, traitements planifiés, gestion des incidents) et l'**acquisition et le développement** des systèmes. On les distingue des **contrôles applicatifs** (contrôle de saisie, calcul automatique, rapprochement) qui sont intégrés à une application.

### Typologie des contrôles

<CompareTable
  titleA="Axe"
  titleB="Distinction"
  rows={[
    { a: "Finalité", b: "Préventif (empêcher : MFA, séparation des tâches) ; détectif (repérer : revue de journaux, rapprochement) ; correctif (réparer : restauration)." },
    { a: "Mode", b: "Manuel (une personne revoit et signe) ; automatisé (le système applique la règle) ; semi-automatisé (le système produit un rapport, une personne l'analyse)." },
    { a: "Rôle dans le dispositif", b: "Contrôle clé (dont la défaillance laisserait le risque sans couverture) ; contrôle secondaire ou compensatoire (qui réduit le risque quand le contrôle clé est défaillant)." },
  ]}
/>

### Tester un contrôle : conception puis efficacité

Un contrôle se teste en deux temps, et l'ordre compte :

1. Le **test de conception** (*test of design*) : si le contrôle fonctionnait exactement comme décrit, réduirait-il le risque ? On l'évalue par entretien, revue de la procédure et souvent par un **cheminement** (*walkthrough*) : suivre un cas réel de bout en bout. Un contrôle mal conçu (une revue des accès faite par l'administrateur lui-même, sans liste de référence) n'a pas besoin d'être testé plus loin : on conclut à une déficience de conception.
2. Le **test d'efficacité opérationnelle** (*test of operating effectiveness*) : le contrôle a-t-il fonctionné comme prévu, de manière constante, **sur toute la période** ? On l'évalue par échantillonnage (chapitre 3), inspection et réexécution.

Pour un contrôle automatisé, la logique change : si la configuration est correcte et que les contrôles généraux (gestion des changements notamment) garantissent qu'elle n'a pas été modifiée, un test sur un seul cas peut suffire. C'est l'un des arguments en faveur de l'automatisation.

<AuditCallout>
La conclusion d'un test se formule par rapport au risque : « contrôle efficace », « déficience » ou « déficience significative ». Une exception sur vingt cas testés n'est pas forcément une déficience si elle est expliquée et isolée ; trois exceptions sur vingt, ou une seule exception de nature grave (un administrateur ajouté sans aucune approbation), en sont une. Documente toujours le raisonnement, pas seulement le résultat.
</AuditCallout>

### Les indicateurs vus par l'auditeur

On distingue généralement trois familles d'indicateurs :

- les **indicateurs de performance** (*KPI*) : le processus atteint-il ses objectifs ? Exemple : délai moyen de correction des vulnérabilités critiques ;
- les **indicateurs de risque** (*KRI*) : le niveau de risque évolue-t-il vers la zone d'inconfort ? Exemple : nombre de systèmes exposés sur Internet non couverts par le scanner ;
- les **indicateurs de contrôle** (*KCI*) : les contrôles fonctionnent-ils ? Exemple : pourcentage de revues d'accès réalisées dans les délais.

Un bon indicateur a une **définition écrite** (formule, source, périmètre, fréquence), un **propriétaire**, une **cible** et des **seuils** d'alerte, et il déclenche une **décision** quand il dépasse un seuil. L'auditeur, lui, ne se contente pas de lire les indicateurs : il teste leur **fiabilité**. D'où vient la donnée ? Le périmètre est-il complet ? La formule est-elle appliquée correctement ? Un indicateur au vert parce que la moitié des serveurs ne remonte plus de données est pire que pas d'indicateur du tout.

<WarningCallout>
Méfie-toi de la loi de Goodhart : quand une mesure devient un objectif, elle cesse d'être une bonne mesure. Si les équipes sont jugées sur le nombre de vulnérabilités ouvertes, elles risquent d'accepter massivement des exceptions ou de réduire le périmètre du scanner. Un auditeur doit toujours regarder les indicateurs par paires : le délai de correction avec le nombre d'exceptions accordées, le taux de conformité avec la couverture du périmètre.
</WarningCallout>

### L'outillage GRC

Un outil **GRC** centralise le registre des exigences, la matrice de contrôles, les risques, les campagnes d'évaluation, les preuves, les constats d'audit et les plans d'action. Le marché va des suites d'entreprise (ServiceNow IRM, Archer, MetricStream...) aux plateformes de « conformité continue » orientées cloud et SaaS (Vanta, Drata...), en passant par des outils **open source** comme **CISO Assistant** (projet d'origine française qui embarque de nombreux référentiels, dont ISO/IEC 27001, NIS2, DORA ou PCI DSS, avec leurs correspondances) ou **Eramba** dans sa version communautaire. Pour une petite structure, un tableur bien tenu reste une solution honnête au départ.

Deux tendances structurent le domaine :

- la **conformité continue** : des connecteurs interrogent directement les systèmes (fournisseur d'identité, cloud, outil de tickets) pour collecter des preuves automatiquement et détecter les écarts au fil de l'eau ;
- la **conformité sous forme de code** (*compliance as code*) : décrire les contrôles et les preuves dans des formats lisibles par machine. Le NIST a publié pour cela **OSCAL** (*Open Security Controls Assessment Language*), un ensemble de formats XML, JSON et YAML pour exprimer catalogues de contrôles, profils, plans de sécurité, résultats d'évaluation et plans d'action.

```mermaid
flowchart LR
  REG["Registre des exigences"] --> MAT["Matrice de contrôles"]
  MAT --> COL["Collecte de preuves<br/>manuelle ou automatisée"]
  COL --> EVAL["Évaluation<br/>auto-évaluation, 2e ligne, audit"]
  EVAL --> CST["Constats et plans d'action"]
  CST --> REP["Reporting<br/>direction, comité d'audit"]
  REP --> REG
```

L'outil ne remplace ni le jugement ni la responsabilité. Un tableau de bord à 95 % de conformité alimenté par des auto-évaluations jamais vérifiées reflète ce que les équipes **déclarent**. L'auditeur vérifie la qualité des preuves stockées dans l'outil, la sécurité de l'outil lui-même (qui contient la cartographie de toutes les faiblesses de l'organisation : c'est une cible de choix) et la fiabilité des connecteurs.

### Posture et éthique de l'auditeur

Les GIAS de l'IIA (domaine II) et ISO 19011 (article 4) convergent vers les mêmes exigences : **intégrité**, **objectivité**, **compétence**, **conscience professionnelle** et **confidentialité**. Les principales situations délicates :

<CompareTable
  titleA="Situation"
  titleB="Conduite attendue"
  rows={[
    { a: "Un directeur demande d'adoucir un constat avant le comité d'audit", b: "Vérifier à nouveau les faits ; corriger s'il y a une erreur, ajuster la formulation si elle est maladroite, mais ne jamais supprimer un constat fondé. Mentionner la réponse de la direction dans le rapport. En cas de pression persistante, en référer au responsable de l'audit, puis au comité." },
    { a: "Tu as conçu ou opéré le processus audité dans l'année écoulée", b: "Le déclarer avant la mission et ne pas l'auditer, ou le faire avec des mesures de sauvegarde validées par le responsable de l'audit et signalées dans le rapport." },
    { a: "Un audité propose un cadeau, une invitation, une promesse d'embauche", b: "Refuser tout avantage pouvant influencer, ou sembler influencer, le jugement ; appliquer la politique de l'organisation et le signaler." },
    { a: "Tu découvres des indices de fraude ou d'acte malveillant", b: "Ne pas enquêter seul ni alerter la personne concernée ; préserver les preuves et informer immédiatement la hiérarchie de l'audit selon la procédure prévue." },
    { a: "Tu as accès à des données personnelles ou à des secrets pendant l'audit", b: "N'accéder qu'au strict nécessaire, ne pas les copier sans besoin, masquer dans le rapport, stocker chiffré, détruire selon la règle convenue." },
    { a: "Tu veux utiliser un outil d'IA générative pour analyser des preuves ou rédiger", b: "Vérifier que l'outil est autorisé par l'organisation, ne jamais y verser de données confidentielles sans garantie contractuelle, et relire chaque affirmation : la responsabilité du constat reste celle de l'auditeur." },
  ]}
/>

La posture se joue aussi dans la relation : l'auditeur n'est ni un policier ni un consultant complaisant. Il est **factuel**, **courtois**, **transparent** sur sa démarche, il reconnaît ce qui fonctionne, et il formule ses constats sur les processus, jamais contre les personnes. Il accepte d'avoir tort quand une preuve le contredit. C'est cette combinaison de rigueur et de respect qui fait que les audités ouvrent leurs portes la fois suivante.

## Pratique

### Fiche de test d'un contrôle

```text
FICHE DE TEST — CTL-CHG-01 « Tout changement en production est approuvé avant déploiement »
Risque couvert   : modification non autorisée ou non testée de la production
Type             : préventif, semi-automatisé (workflow outil de tickets), contrôle clé
Période testée   : 01/01/2026 - 30/09/2026

1. Test de conception (cheminement du changement CHG-20412)
   - Demande créée par le développeur, approbation du responsable applicatif,
     déploiement par l'équipe exploitation : séparation des tâches OK
   - L'outil bloque-t-il le déploiement sans approbation ? NON : le déploiement
     est fait manuellement, l'approbation n'est pas un prérequis technique.
   # Conception acceptable mais faible : le contrôle repose sur la discipline.

2. Test d'efficacité
   Population : 1 240 changements (export outil, requête Q-12, total rapproché
                avec le rapport mensuel de la DSI)
   Échantillon : 40, sélection aléatoire (graine consignée) + 10 changements urgents
   Attribut testé : date d'approbation antérieure à la date de déploiement
   Résultat : 2 exceptions sur 40 (approbation a posteriori, J+1),
              4 sur 10 urgents sans approbation formelle
3. Conclusion : déficience sur les changements urgents (procédure d'urgence
   non appliquée) ; contrôle efficace sur les changements standard.
```

### Fiche d'indicateur

| Rubrique | Contenu |
| --- | --- |
| Nom | Comptes actifs de personnes parties |
| Type | KCI (efficacité du contrôle de sortie) |
| Formule | Nombre de comptes actifs dont le matricule figure dans les départs des 90 derniers jours, plus de 24 h après la date de départ |
| Sources | Export RH quotidien ; export annuaire et fournisseur d'identité cloud |
| Périmètre | Annuaire interne + tenant cloud + 3 applications critiques |
| Fréquence | Hebdomadaire |
| Cible et seuils | Cible 0 ; alerte à partir de 1 ; escalade au DSI à partir de 5 |
| Propriétaire | Responsable IAM |
| Décision attendue | Désactivation immédiate et analyse de la cause pour chaque cas |
| Test de fiabilité par l'audit | Rapprochement indépendant par l'auditeur une fois par an (chapitre 3) |

### Un extrait OSCAL pour comprendre l'idée

```yaml
# Extrait simplifié d'un résultat d'évaluation au format OSCAL (YAML)
assessment-results:
  metadata:
    title: Audit interne 2026 — gestion des accès
    oscal-version: 1.1.2
  results:
    - title: Campagne T3 2026
      findings:
        - title: Comptes à privilèges du tenant cloud non revus
          target:
            type: objective-id
            target-id: ac-2_obj.j   # objectif d'évaluation du contrôle AC-2 (NIST SP 800-53)
            status:
              state: not-satisfied
          # Un format commun permet d'échanger constats et preuves entre outils
          # GRC, scanners et auditeurs sans ressaisie.
```

## Lab — Mise en pratique

Tu rejoins l'équipe d'audit interne d'un opérateur télécom d'Afrique centrale qui veut moderniser son dispositif de contrôle interne cyber.

<Steps steps={[
  { title: "Classer les contrôles", description: "Pour huit contrôles fournis par le RSSI (MFA, revue des accès, sauvegardes, rapprochement RH, alerte SIEM, approbation des changements, chiffrement des disques, test de restauration), indique la finalité, le mode et si c'est un contrôle clé." },
  { title: "Tester un contrôle", description: "Rédige la fiche de test complète du contrôle « revue trimestrielle des comptes à privilèges » : risque, test de conception par cheminement, population, échantillon, attribut testé, critères de conclusion." },
  { title: "Concevoir trois indicateurs", description: "Propose un KPI, un KRI et un KCI pour la gestion des vulnérabilités, avec leur fiche complète, puis l'indicateur à mettre en paire avec chacun pour éviter l'effet Goodhart." },
  { title: "Choisir un outillage", description: "Compare trois options (tableur structuré, outil GRC open source, plateforme commerciale) selon le coût, les référentiels embarqués, l'automatisation de la collecte de preuves, la sécurité et l'hébergement des données." },
  { title: "Gérer une situation éthique", description: "Le directeur technique te demande de retirer un constat critique du rapport parce qu'il « fragiliserait le renouvellement d'une licence ». Rédige ta réponse écrite, factuelle et courtoise, et indique les étapes d'escalade prévues par les normes." },
]} />

## Questions de révision

1. Quelles sont les cinq composantes du référentiel COSO de contrôle interne de 2013 ?
2. Quels sont les quatre domaines habituels des contrôles généraux informatiques ?
3. Pourquoi teste-t-on la conception d'un contrôle avant son efficacité opérationnelle ?
4. Pourquoi un contrôle automatisé peut-il être testé sur un échantillon très réduit, et à quelle condition ?
5. Distingue KPI, KRI et KCI et donne un exemple de chacun en cybersécurité.
6. Comment un auditeur vérifie-t-il la fiabilité d'un indicateur ?
7. Qu'apportent la conformité continue et OSCAL, et quelles sont leurs limites ?
8. Que dois-tu faire si un dirigeant te demande de supprimer un constat fondé ?
