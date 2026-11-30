---
title: Gouvernance du SI — alignement stratégique, COBIT, ITIL et schéma directeur
chapter: 2
course: management-dsi-rssi
difficulty: intermediate
duration: 60
tags: [gouvernance-si, alignement-strategique, cobit, itil, iso38500, schema-directeur, portefeuille-projets]
objectives:
  - Expliquer ce qu'est la gouvernance du système d'information et en quoi elle diffère de la gouvernance de la sécurité
  - Décrire la structure de COBIT 2019 et situer COBIT 7, publié par l'ISACA fin 2026
  - Présenter ITIL 4 en survol (système de valeur, chaîne de valeur, pratiques) et l'arrivée d'ITIL Version 5
  - Construire les grandes lignes d'un schéma directeur du SI et y intégrer la sécurité
  - Prioriser un portefeuille de projets en fonction de la valeur, du risque et de la capacité
---

## Introduction

Un RSSI qui ne comprend pas comment son organisation décide de ses investissements numériques arrive toujours trop tard : le projet est déjà choisi, le prestataire signé, le budget voté. Pour peser, il faut connaître la **mécanique de la gouvernance du système d'information** : qui fixe les priorités, avec quels outils, selon quel calendrier.

Ce chapitre présente cette mécanique du point de vue du DSI. Tu y verras la notion d'**alignement stratégique**, les deux grands référentiels du domaine, **COBIT** pour la gouvernance et **ITIL** pour la gestion des services, puis l'outil de planification par excellence : le **schéma directeur**. La gouvernance propre à la sécurité, le NIST CSF 2.0 et sa fonction Govern, ainsi que le SMSI ISO/IEC 27001 sont traités dans le cours Gestion de la cybersécurité (chapitres 1 et 2) ; on s'appuie ici sur ces acquis sans les répéter.

## Théorie

### Gouvernance du SI et gouvernance de la sécurité

La **gouvernance du SI** est la manière dont l'organe de direction s'assure que le numérique crée de la valeur, que ses risques sont maîtrisés et que ses ressources sont bien employées. La norme **ISO/IEC 38500**, dont la troisième édition date de 2024, s'adresse précisément à l'organe de direction et en décrit les principes et le modèle : la direction **évalue** la situation et les propositions, **oriente** par des stratégies et des politiques, et **surveille** la performance et la conformité.

La **gouvernance de la sécurité de l'information**, objet de la norme ISO/IEC 27014 et de la fonction Govern du NIST CSF 2.0, en est une composante. Les deux doivent être cohérentes : un comité qui valide la stratégie numérique sans regarder ses risques de sécurité, et un comité de sécurité qui ignore la stratégie numérique, produisent deux plans contradictoires.

```mermaid
flowchart LR
  S["Stratégie de l'organisation"] --> GSI["Gouvernance du SI<br/>(ISO/IEC 38500, COBIT)"]
  GSI --> SD["Schéma directeur<br/>et portefeuille de projets"]
  GSI --> GSEC["Gouvernance de la sécurité<br/>(ISO/IEC 27014, NIST CSF 2.0)"]
  GSEC --> FR["Feuille de route sécurité"]
  SD <--> FR
  SD --> RUN["Gestion des services<br/>(ITIL)"]
  FR --> RUN
```

### L'alignement stratégique

L'**alignement stratégique** désigne la cohérence entre la stratégie de l'organisation et celle de son système d'information. Le modèle de référence, proposé par Henderson et Venkatraman au début des années 1990 (*Strategic Alignment Model*), croise deux axes : l'intégration stratégique, entre la stratégie et l'infrastructure, et l'intégration fonctionnelle, entre le métier et les technologies de l'information. Sans entrer dans le détail académique, retiens la question pratique qu'il pose : **chaque investissement numérique contribue-t-il à un objectif de l'organisation, et chaque objectif dispose-t-il des capacités numériques nécessaires ?**

Concrètement, l'alignement se travaille à trois niveaux :

- **stratégique** : la direction du numérique participe à l'élaboration du plan stratégique, au lieu d'en recevoir une copie ;
- **tactique** : un comité d'arbitrage du portefeuille de projets réunit les directions métiers et la DSI ;
- **opérationnel** : des niveaux de service sont négociés avec les métiers et suivis.

Pour le RSSI, l'alignement a une conséquence directe : une mesure de sécurité est d'autant plus facile à financer qu'elle protège un objectif stratégique explicite. « Sécuriser la plateforme de paiement mobile, qui doit porter 30 % du chiffre d'affaires dans trois ans » se défend mieux que « déployer un pare-feu applicatif ».

### COBIT : le référentiel de gouvernance de l'ISACA

**COBIT** est le référentiel de gouvernance et de gestion de l'information et des technologies publié par l'**ISACA**. La version la plus répandue en 2026 est **COBIT 2019**. Sa structure est la suivante.

**Une distinction fondatrice entre gouvernance et management.** La gouvernance évalue, oriente et surveille ; le management planifie, construit, exécute et contrôle. COBIT range donc ses **40 objectifs de gouvernance et de management** dans cinq domaines.

<CompareTable
  titleA="Domaine COBIT 2019"
  titleB="Contenu et exemples d'objectifs"
  rows={[
    { a: "EDM — Évaluer, diriger et surveiller (gouvernance, 5 objectifs)", b: "Assurer l'établissement du cadre de gouvernance, la création de valeur, l'optimisation des risques et des ressources, l'engagement des parties prenantes" },
    { a: "APO — Aligner, planifier et organiser (14 objectifs)", b: "Stratégie, architecture d'entreprise, portefeuille, budget et coûts, ressources humaines, fournisseurs, risques, sécurité (APO13 Sécurité gérée), données" },
    { a: "BAI — Bâtir, acquérir et implémenter (11 objectifs)", b: "Programmes et projets, définition des besoins, solutions, changements organisationnels et techniques, configuration, connaissance" },
    { a: "DSS — Délivrer, servir et soutenir (6 objectifs)", b: "Opérations, demandes et incidents, problèmes, continuité (DSS04), services de sécurité (DSS05), contrôles des processus métiers" },
    { a: "MEA — Surveiller, évaluer et apprécier (4 objectifs)", b: "Performance et conformité, système de contrôle interne, conformité aux exigences externes, assurance" },
  ]}
/>

**Des composants.** Chaque objectif est atteint grâce à sept types de composants : processus ; structures organisationnelles ; principes, politiques et procédures ; information ; culture, éthique et comportement ; personnes, aptitudes et compétences ; services, infrastructures et applications. C'est un rappel utile : un processus documenté ne suffit pas sans compétences et sans culture.

**Des facteurs de conception.** COBIT 2019 ne s'applique pas tel quel : on l'adapte à l'organisation à l'aide de **facteurs de conception** (*design factors*), comme la stratégie de l'entreprise, ses objectifs, son profil de risque, les problèmes liés aux technologies qu'elle rencontre, le paysage des menaces, les exigences de conformité, le rôle de l'informatique, le modèle d'approvisionnement, les méthodes de mise en œuvre, la stratégie d'adoption des technologies et la taille de l'entreprise. Ces facteurs indiquent quels objectifs prioriser.

**Une cascade d'objectifs.** Les besoins des parties prenantes se déclinent en objectifs d'entreprise, puis en objectifs d'alignement de l'informatique, puis en objectifs de gouvernance et de management. C'est l'outil qui rend l'alignement stratégique traçable.

**Des niveaux de capacité.** Les processus sont évalués sur une échelle de capacité de 0 à 5, inspirée du CMMI, qui permet de fixer un niveau cible et de mesurer l'écart.

<TipCallout>
Pour un RSSI, les objectifs COBIT les plus directement utiles sont **EDM03** (Assurer l'optimisation des risques), **APO12** (Risque géré), **APO13** (Sécurité gérée), **DSS04** (Continuité gérée) et **DSS05** (Services de sécurité gérés). Les citer dans une discussion avec un DSI ou un auditeur formé à COBIT, c'est parler sa langue.
</TipCallout>

**Et COBIT 7 ?** L'ISACA a lancé le **27 octobre 2026** une version rafraîchie, **COBIT 7**, diffusée sur une plateforme numérique dont l'accès de base est gratuit. Selon l'ISACA, cette version conserve les objectifs de gouvernance et de management en enrichissant leurs activités, simplifie la démarche de conception en trois étapes au lieu de quatre, ajoute deux facteurs de conception (le contexte de santé organisationnelle et les stratégies de gestion de l'information et des données), intègre des scénarios de risque liés à l'intelligence artificielle et propose trois niveaux d'évaluation, du niveau du conseil d'administration à l'évaluation détaillée. COBIT 2019 reste disponible jusqu'à fin 2027. Comme la nouvelle version vient de paraître, les organisations que tu rencontreras utiliseront encore majoritairement COBIT 2019 : les notions présentées ici restent valables, mais vérifie la version citée dans un appel d'offres ou un programme de certification.

### ITIL : la gestion des services numériques

Là où COBIT dit **quoi** gouverner et gérer, **ITIL** décrit **comment** produire et soutenir des services numériques de qualité. Publié par **PeopleCert** (propriétaire d'AXELOS depuis 2021), ITIL est le référentiel de gestion des services le plus répandu dans les DSI.

**ITIL 4**, publié à partir de 2019, s'organise autour de quelques idées simples :

- le **système de valeur des services** (*Service Value System*) décrit comment les composants et activités de l'organisation travaillent ensemble pour créer de la valeur ;
- la **chaîne de valeur des services** comprend six activités : planifier, améliorer, engager, concevoir et effectuer la transition, obtenir ou construire, livrer et soutenir ;
- **34 pratiques** de gestion, réparties en pratiques générales, de gestion des services et de gestion technique, parmi lesquelles la gestion des incidents, des problèmes, des changements (*change enablement*), des niveaux de service, de la continuité et de la sécurité de l'information ;
- **sept principes directeurs** : se concentrer sur la valeur, commencer là où l'on est, progresser par itérations avec des retours, collaborer et promouvoir la visibilité, penser et travailler de façon holistique, rester simple et pratique, optimiser et automatiser ;
- **quatre dimensions** : organisations et personnes, information et technologie, partenaires et fournisseurs, flux de valeur et processus.

PeopleCert a publié début 2026 **ITIL (Version 5)**, avec un nouveau schéma de certification et une place accrue donnée à l'intelligence artificielle et à la gestion des produits numériques. ITIL 4 reste largement déployé et les deux versions coexistent ; là encore, les notions de base (incident, problème, changement, niveau de service) ne changent pas.

<CompareTable
  titleA="Concept ITIL"
  titleB="Pourquoi le RSSI s'y intéresse"
  rows={[
    { a: "Gestion des incidents", b: "Un incident de sécurité commence souvent comme un ticket ordinaire au support ; les critères d'escalade vers le SOC doivent y figurer" },
    { a: "Gestion des problèmes", b: "La recherche de cause racine après un incident de sécurité suit la même logique ; les problèmes récurrents révèlent des failles structurelles" },
    { a: "Habilitation des changements", b: "C'est le point de contrôle où l'on vérifie qu'une mise en production respecte les exigences de sécurité ; un changement non maîtrisé est une porte d'entrée" },
    { a: "Gestion des configurations", b: "La base de configuration (CMDB) est l'inventaire sans lequel aucune gestion des vulnérabilités n'est fiable" },
    { a: "Gestion des niveaux de service", b: "Les engagements de disponibilité et de délai de restauration fixent les objectifs de continuité" },
  ]}
/>

### Le schéma directeur du SI

Le **schéma directeur** (SDSI) est le plan pluriannuel, en général sur trois à cinq ans, qui traduit la stratégie de l'organisation en programme de transformation du système d'information. C'est le document de référence du DSI et le meilleur levier du RSSI pour inscrire la sécurité dans la durée.

Un schéma directeur classique suit quatre étapes :

1. **Diagnostic de l'existant** : cartographie applicative et technique, état de l'obsolescence, satisfaction des utilisateurs, coûts, compétences, maturité de sécurité, contrats.
2. **Expression des besoins** : entretiens avec chaque direction métier sur ses objectifs à trois ou cinq ans et ses irritants actuels.
3. **Scénarios et cible** : architecture cible, choix structurants (cloud, progiciel, développement), scénarios de trajectoire comparés en coûts, risques et délais.
4. **Plan de transformation** : portefeuille de projets ordonnancés, budget pluriannuel, organisation, indicateurs de suivi.

<WarningCallout>
Le défaut le plus courant est un schéma directeur dans lequel la sécurité apparaît comme un projet isolé, en fin de liste, du type « projet 27 : renforcement de la sécurité ». La sécurité doit être présente à trois endroits : dans le **diagnostic** (maturité, risques majeurs), dans les **principes d'architecture** de la cible (gestion des identités centralisée, segmentation, sauvegardes hors ligne, journalisation) et dans **chaque projet** sous forme d'exigences et de budget dédié, en plus de quelques projets propres comme le SOC ou le bastion d'administration.
</WarningCallout>

### Gérer un portefeuille de projets

Une DSI reçoit toujours plus de demandes qu'elle ne peut en réaliser. La **gestion de portefeuille** consiste à choisir, ordonnancer et suivre les projets selon des critères explicites, au lieu de servir celui qui crie le plus fort. Les critères les plus utilisés sont :

- la **valeur** pour l'organisation : contribution à un objectif stratégique, gain financier, satisfaction client ;
- le **risque réduit ou créé** : un projet peut réduire un risque majeur (remplacement d'un système obsolète) ou en créer un (ouverture d'une API à des partenaires) ;
- l'**obligation** : réglementaire, contractuelle ou liée à la fin de support d'un composant ;
- le **coût** et la **capacité** disponible, humaine surtout ;
- les **dépendances** entre projets.

Les projets obligatoires et ceux qui traitent un risque hors de l'appétence de l'organisation passent en premier ; les autres sont classés selon un score pondéré. Le RSSI a intérêt à ce que la réduction du risque soit un critère explicite de la grille : c'est ce qui permet à un projet de sécurité de concourir à armes égales avec un projet commercial.

## Pratique

### Une grille de priorisation de portefeuille

Voici une grille simple, utilisée lors d'un comité d'arbitrage trimestriel. Chaque critère est noté de 1 à 5, puis pondéré.

```text
GRILLE DE PRIORISATION — Comité d'arbitrage du portefeuille — T1 2027
Pondération : valeur 35 % | risque réduit 30 % | urgence 20 % | faisabilité 15 %
Règle : tout projet « obligatoire » ou traitant un risque hors appétence est prioritaire d'office.

Projet                                 Valeur  Risque  Urgence  Faisab.  Score  Décision
Application mobile de suivi colis        5       2       3        3      3,40   Retenu
Bastion d'administration                 2       5       4        4      3,60   Retenu
Remplacement du serveur de paie (fin     3       4       5        3      3,70   Prioritaire
  de support éditeur en 2027)                                                  (obligation)
Refonte de l'intranet                    2       1       1        4      1,80   Reporté
Migration messagerie vers le cloud       3       3       2        2      2,65   À revoir
                                                                               (capacité)
# Calcul : score = 0,35 × valeur + 0,30 × risque + 0,20 × urgence + 0,15 × faisabilité
# Exemple bastion : 0,35×2 + 0,30×5 + 0,20×4 + 0,15×4 = 0,70 + 1,50 + 0,80 + 0,60 = 3,60
```

Une telle grille ne remplace pas la discussion, mais elle la structure : on débat des notes et des pondérations, pas des préférences personnelles. Elle montre aussi qu'un projet de sécurité, le bastion d'administration, peut surpasser un projet commercial lorsque le risque réduit est explicitement valorisé.

### Intégrer la sécurité dans un schéma directeur

Extrait d'un schéma directeur 2027-2029, rubrique « Principes d'architecture », rédigé avec le RSSI :

```text
PRINCIPES D'ARCHITECTURE CIBLE (opposables à tout projet)

P1  Identité unique : toute application s'authentifie via l'annuaire central,
    MFA obligatoire pour les accès externes et les comptes à privilèges.
P2  Cloisonnement : séparation des zones utilisateurs, serveurs, administration
    et systèmes industriels ; aucun flux direct d'Internet vers les serveurs internes.
P3  Données : classification obligatoire ; données de santé et de paie hébergées
    dans des environnements répondant aux exigences légales du pays.
P4  Résilience : sauvegardes 3-2-1 dont une copie hors ligne ; restauration testée
    chaque trimestre pour les applications critiques.
P5  Traçabilité : journaux de sécurité centralisés et conservés 12 mois.
P6  Sécurité dès la conception : avis du RSSI à chaque jalon ; 5 à 10 % du budget
    de chaque projet réservés aux exigences de sécurité.     # repère interne, à adapter
```

Ces principes deviennent des critères de recevabilité : un projet qui ne les respecte pas doit obtenir une dérogation formelle, selon le processus décrit dans le cours Gestion de la cybersécurité, chapitre 5.

## Lab — Mise en pratique

<Steps steps={[
  { title: "Relier objectifs et mesures", description: "Prends trois objectifs stratégiques fictifs d'une banque de microfinance (ouvrir le crédit mobile, ouvrir deux agences, réduire la fraude). Pour chacun, identifie un objectif COBIT 2019 pertinent et une mesure de sécurité qui le soutient." },
  { title: "Situer la sécurité dans ITIL", description: "Pour un incident de rançongiciel détecté par un utilisateur qui appelle le support, décris le parcours du ticket à travers les pratiques ITIL de gestion des incidents, des problèmes et des changements. Où se fait l'escalade vers le SOC ?" },
  { title: "Calculer des scores de portefeuille", description: "Reprends la grille du chapitre et change la pondération du risque de 30 % à 15 % (en reportant 15 points sur la valeur). Recalcule les scores : quels projets changent de rang ? Que t'apprend cet exercice sur l'importance du choix des pondérations ?" },
  { title: "Rédiger des principes d'architecture", description: "Pour une collectivité territoriale qui migre vers le cloud, rédige cinq principes d'architecture opposables aux projets, en t'inspirant du modèle P1 à P6." },
  { title: "Vérifier l'état des référentiels", description: "Consulte les pages officielles de l'ISACA et de PeopleCert et note la version actuelle de COBIT et d'ITIL, ainsi que les dates de fin de validité des anciennes certifications." }
]} />

## À retenir

- La gouvernance du SI, décrite par ISO/IEC 38500 (édition 2024), consiste pour la direction à évaluer, orienter et surveiller l'usage du numérique ; la gouvernance de la sécurité en est une composante.
- L'alignement stratégique relie chaque investissement numérique à un objectif de l'organisation : c'est aussi le meilleur argument pour financer la sécurité.
- COBIT 2019 organise 40 objectifs en cinq domaines (EDM, APO, BAI, DSS, MEA), adaptés grâce aux facteurs de conception ; APO13 et DSS05 concernent directement la sécurité. COBIT 7 est paru en octobre 2026.
- ITIL décrit la gestion des services : chaîne de valeur, 34 pratiques dans ITIL 4, sept principes directeurs ; ITIL Version 5 est paru en 2026.
- Le schéma directeur traduit la stratégie en plan pluriannuel ; la sécurité doit y figurer dans le diagnostic, les principes d'architecture et chaque projet.
- Une grille de priorisation explicite, qui valorise la réduction du risque, permet aux projets de sécurité de concourir à armes égales.

## Questions de révision

1. Quelle est la différence entre gouvernance du SI et gouvernance de la sécurité de l'information ? Cite une norme pour chacune.
2. Quels sont les cinq domaines de COBIT 2019, et lequel relève de la gouvernance plutôt que du management ?
3. À quoi servent les facteurs de conception dans COBIT ?
4. Cite trois pratiques ITIL et explique en quoi chacune intéresse le RSSI.
5. Quelles sont les quatre étapes d'un schéma directeur ?
6. Pourquoi un « projet sécurité » isolé en fin de schéma directeur est-il un mauvais signe ?
7. Comment un RSSI peut-il faire en sorte que ses projets soient correctement classés dans un portefeuille ?
