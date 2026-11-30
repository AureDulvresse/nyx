---
title: Piloter la conformité multi-référentiels — NIS2, DORA, RGPD, PCI DSS
chapter: 6
course: audit-conformite
difficulty: advanced
duration: 65
tags: [conformite, cartographie-exigences, matrice-controles, nis2, recyf, dora, rgpd, pci-dss-4, iso37301]
objectives:
  - Distinguer obligation légale, engagement contractuel et référentiel volontaire, et tenir un registre des exigences
  - Construire une matrice de contrôles commune qui couvre plusieurs référentiels sans multiplier les efforts
  - Identifier ce qu'un auditeur doit vérifier pour NIS2, DORA, le RGPD et PCI DSS v4.0.1
  - Organiser un dispositif de conformité continue (propriétaires, preuves, calendrier, veille)
  - Savoir renvoyer au juriste les questions de fond et rester dans son rôle d'auditeur
---

## Introduction

Une banque de taille moyenne opérant en Europe doit aujourd'hui respecter **DORA**, le **RGPD**, **PCI DSS** si elle émet ou acquiert des cartes, souvent **ISO/IEC 27001** parce que ses clients professionnels l'exigent, sans compter les règles de son autorité de supervision. Un groupe industriel peut relever de **NIS2**, du RGPD, et de référentiels imposés par ses clients de l'automobile ou de la défense. Si chaque texte est traité séparément, par une équipe différente, avec ses propres tableurs, l'organisation s'épuise à prouver dix fois la même chose et passe à côté des vrais trous.

**Piloter la conformité**, c'est organiser cette diversité : savoir quelles exigences s'appliquent, à qui, comment on y répond, avec quelles preuves, et comment on s'assure que cela reste vrai dans le temps. Ce chapitre ne refait pas le cours de droit : le **contenu** de NIS2, DORA, du RGPD et de PCI DSS est expliqué dans le cours **Droit et réglementation de la cybersécurité** (chapitres 2, 3 et 6). On s'intéresse ici à la **mécanique** de la conformité et à ce que l'auditeur doit vérifier.

<LegalCallout>
L'auditeur et le responsable conformité ne sont pas juristes. La question « sommes-nous une entité essentielle au sens de NIS2 ? » ou « ce traitement repose-t-il sur une base légale valable ? » relève d'une analyse juridique, documentée par le service juridique ou un conseil. Le rôle de l'auditeur est de vérifier que cette analyse existe, qu'elle est à jour et qu'elle est appliquée, pas de la refaire.
</LegalCallout>

## Théorie

### Trois sources d'exigences

<CompareTable
  titleA="Source"
  titleB="Exemples et conséquences d'un manquement"
  rows={[
    { a: "Obligations légales et réglementaires", b: "RGPD, lois de transposition de NIS2, DORA, lois nationales sur la protection des données (par exemple au Sénégal, en Côte d'Ivoire, au Cameroun). Sanctions administratives ou pénales, responsabilité des dirigeants." },
    { a: "Engagements contractuels", b: "PCI DSS via les contrats avec les banques et réseaux de cartes, clauses de sécurité et d'audit des clients, accords de niveau de service. Pénalités, résiliation, perte de clients." },
    { a: "Engagements volontaires", b: "Certification ISO/IEC 27001, politique interne, adhésion à un référentiel (NIST CSF, CIS Controls). Perte de certificat, perte de crédibilité." },
  ]}
/>

La norme **ISO 37301:2021** (*Systèmes de management de la conformité*) fournit un cadre générique pour organiser tout cela : identifier les obligations de conformité, évaluer les risques de non-conformité, définir les responsabilités, surveiller, auditer et améliorer. Elle s'articule naturellement avec un SMSI.

### Le registre des exigences

Tout commence par un **registre des exigences** (ou registre des obligations de conformité) : une liste vivante des textes applicables, de leur champ, de leur propriétaire et de leur statut. Pour chaque exigence, on note la source exacte (article, numéro d'exigence), l'entité ou le périmètre concerné, l'analyse d'applicabilité (avec la référence de l'analyse juridique), le propriétaire, les contrôles qui y répondent et la date de dernière revue. Le registre doit être alimenté par une **veille réglementaire** organisée : nouveaux textes, actes délégués, guides des autorités, jurisprudence.

### La matrice de contrôles commune

L'idée clé du pilotage multi-référentiels est de **découpler les exigences des contrôles**. Les référentiels disent souvent la même chose avec des mots différents : « authentification multifacteur pour les accès à distance » apparaît dans PCI DSS, dans les mesures de NIS2, dans ISO/IEC 27002 et dans le ReCyF de l'ANSSI. On définit donc un **référentiel de contrôles interne** (une seule fois), puis on relie chaque contrôle aux exigences qu'il satisfait.

```mermaid
flowchart LR
  subgraph EX["Exigences externes"]
    N["NIS2 art. 21<br/>ReCyF"]
    D["DORA<br/>gestion des risques TIC"]
    P["PCI DSS v4.0.1<br/>exigence 8.4"]
    I["ISO/IEC 27001<br/>Annexe A 8.5"]
  end
  C["Contrôle interne CTL-IAM-03<br/>MFA pour tout accès distant<br/>et tout accès administrateur"]
  PR["Preuves<br/>configuration IdP, rapport mensuel<br/>des connexions sans MFA"]
  N --> C
  D --> C
  P --> C
  I --> C
  C --> PR
```

Avantages : un seul propriétaire par contrôle, une seule collecte de preuves, une seule campagne de test qui sert à plusieurs audits. Attention toutefois aux **différences de détail** : PCI DSS impose des choses très précises (périodicités, longueurs, périmètre des données de carte) qu'une formulation générique ne couvre pas toujours. Chaque correspondance doit être vérifiée, pas présumée.

Des ressources aident à construire ces correspondances : les **références informatives** du NIST CSF 2.0, le **Secure Controls Framework** (SCF), métacadre gratuit qui relie des centaines de lois et référentiels, et la table de correspondance entre le **ReCyF** et ISO/IEC 27001 proposée par l'ANSSI.

### NIS2 : ce que l'auditeur regarde

La directive (UE) 2022/2555 impose aux entités essentielles et importantes des mesures de gestion des risques (article 21), une gouvernance impliquant la direction (article 20) et la notification des incidents importants (article 23 : alerte précoce sous 24 heures, notification sous 72 heures, rapport final sous un mois). Pour les **entités essentielles**, l'article 32 prévoit une supervision proactive par l'autorité, qui peut inclure des **audits de sécurité réguliers et ciblés réalisés par un organisme indépendant**, des inspections sur place et des scans de sécurité ; les entités importantes font l'objet d'une supervision a posteriori (article 33).

En France, la loi de transposition (projet de loi « Résilience », qui transpose aussi la directive sur la résilience des entités critiques et la directive accompagnant DORA) a été adoptée en première lecture par l'Assemblée nationale le 17 novembre 2026, après le Sénat ; une commission mixte paritaire doit encore accorder les deux chambres. Vérifie l'état du texte avant toute affirmation. En parallèle, l'ANSSI a publié en mars 2026 le **ReCyF** (*Référentiel Cyber France*), document de travail qui décline les objectifs de sécurité NIS2 en mesures recommandées ; une entité qui l'applique peut s'en prévaloir lors d'un contrôle.

Points d'audit typiques : l'analyse d'assujettissement (entité essentielle, importante, ou non concernée) est-elle documentée ? L'enregistrement auprès de l'autorité est-il fait ? Les mesures de l'article 21 sont-elles couvertes par la matrice de contrôles ? La direction a-t-elle approuvé les mesures et suivi une formation ? Le processus de notification permet-il réellement de tenir 24 heures, y compris un week-end ? La sécurité de la chaîne d'approvisionnement est-elle traitée dans les contrats ?

### DORA : ce que l'auditeur regarde

Le règlement (UE) 2022/2554, applicable depuis le **17 janvier 2025**, est d'application directe dans le secteur financier. Il exige un cadre de gestion du risque lié aux TIC sous la responsabilité de l'organe de direction, et prévoit explicitement que ce cadre fasse l'objet d'un **audit interne régulier** par des auditeurs disposant de connaissances suffisantes sur ce risque, avec un processus formel de suivi des constats. Il impose aussi la classification et la notification des incidents majeurs selon des délais fixés par les normes techniques (notification initiale dans les heures qui suivent la classification), un programme de tests de résilience avec des **tests de pénétration fondés sur la menace (TLPT)** au moins tous les trois ans pour les entités désignées, et un **registre d'informations** sur tous les accords contractuels avec des prestataires de services TIC.

La gestion des prestataires elle-même (classement, évaluation, clauses, sortie) est traitée dans le cours **Gestion de la cybersécurité**, chapitre 6 ; l'auditeur vérifie que ce processus satisfait les exigences propres à DORA. Points d'audit typiques : le registre d'informations est-il complet et cohérent avec les contrats réels ? Les clauses contractuelles obligatoires (droits d'accès, d'inspection et d'audit, stratégies de sortie) figurent-elles dans les contrats avec les prestataires qui soutiennent des fonctions critiques ? Les incidents sont-ils classés selon les critères harmonisés ? Le programme de tests est-il fondé sur les risques et ses résultats sont-ils suivis ?

### RGPD : ce que l'auditeur regarde

Le RGPD repose sur le **principe de responsabilité** (*accountability*, article 5.2) : le responsable du traitement doit être en mesure de **démontrer** sa conformité. L'article 32.1.d demande explicitement une procédure visant à **tester, analyser et évaluer régulièrement l'efficacité** des mesures de sécurité, ce qui fait de l'audit une obligation de fait. L'article 28.3.h oblige le sous-traitant à permettre la réalisation d'**audits**, y compris des inspections, par le responsable du traitement.

Points d'audit typiques, côté sécurité : le registre des activités de traitement (article 30) existe-t-il et correspond-il aux applications réelles ? Les analyses d'impact (article 35) ont-elles été faites pour les traitements à risque élevé, et leurs mesures sont-elles en place ? Les contrats de sous-traitance contiennent-ils les clauses de l'article 28 ? Les violations de données sont-elles documentées et notifiées dans les 72 heures quand c'est nécessaire ? Le rôle du DPO est-il respecté (indépendance, ressources) ? L'analyse juridique des bases légales et des droits des personnes relève du DPO et du juriste.

### PCI DSS v4.0.1 : ce que l'auditeur regarde

PCI DSS, publié par le **PCI Security Standards Council**, s'applique à toute entité qui stocke, traite ou transmet des données de titulaires de cartes. La version en vigueur est la **v4.0.1** (juin 2024), seule version valide depuis le 31 décembre 2024 ; ses exigences « datées dans le futur » sont devenues obligatoires le **31 mars 2025**. Le Conseil a lancé en 2026 une consultation en vue de la version suivante, sans date de publication annoncée à ce jour.

La conformité est **validée** selon le niveau de l'entité : rapport de conformité (*Report on Compliance*, ROC) établi par un évaluateur qualifié (QSA) ou un auditeur interne certifié (ISA), ou questionnaire d'auto-évaluation (SAQ), dans les deux cas accompagné d'une attestation de conformité (AOC). La v4 permet deux approches : l'approche **définie** (on applique l'exigence telle qu'écrite) et l'approche **personnalisée** (on atteint l'objectif de l'exigence par d'autres moyens, avec une analyse de risques ciblée et des tests spécifiques).

Points d'audit typiques : le **périmètre** (l'environnement des données de carte et tout ce qui y est connecté) est-il confirmé au moins une fois par an (exigence 12.5.2) ? Les **analyses de risques ciblées** exigées pour fixer certaines fréquences (exigence 12.3.1) existent-elles ? Les scans trimestriels externes par un prestataire agréé (ASV) et les tests d'intrusion annuels et après changement significatif (exigence 11.4) sont-ils faits et suivis ?

<AuditCallout>
En PCI DSS, réduire le périmètre est la meilleure stratégie de conformité : tokenisation, externalisation du paiement, segmentation. L'auditeur doit donc vérifier en priorité que la segmentation qui justifie un périmètre réduit est réelle, c'est-à-dire testée. Un périmètre déclaré étroit mais une segmentation jamais testée, c'est l'écart le plus lourd de conséquences.
</AuditCallout>

### La conformité continue

La conformité n'est pas un projet qui s'achève avec un certificat : c'est un **état à maintenir**. Un dispositif mature comprend un calendrier de conformité (échéances de tests, renouvellements, déclarations), des propriétaires de contrôles qui fournissent leurs preuves à date fixe, des contrôles automatisés quand c'est possible (le chapitre 7 y revient), des revues périodiques du registre des exigences, et un reporting vers la direction qui distingue la conformité **déclarée** de la conformité **vérifiée**.

## Pratique

### Extrait de registre des exigences

| ID | Source | Exigence (résumé) | Applicabilité | Propriétaire | Contrôles | Dernière revue |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-012 | RGPD art. 32.1.d | Tester et évaluer régulièrement l'efficacité des mesures | Toutes entités UE | DPO + RSSI | CTL-AUD-01, CTL-VUL-02 | 09/2026 |
| REQ-031 | NIS2 art. 23 (via loi nationale) | Alerte précoce 24 h, notification 72 h, rapport final 1 mois | Filiale France (entité importante selon analyse JUR-2026-04) | RSSI | CTL-INC-04 | 10/2026 |
| REQ-047 | DORA, cadre de risque TIC | Audit interne régulier du cadre de risque TIC | Filiale de paiement | Audit interne | CTL-AUD-03 | 06/2026 |
| REQ-058 | PCI DSS v4.0.1 req. 12.5.2 | Confirmer le périmètre au moins une fois par an | Environnement de paiement | Responsable PCI | CTL-PCI-01 | 03/2026 |
| REQ-063 | Contrat client C-118 | Audit annuel de sécurité par un tiers indépendant | Service SaaS | Direction commerciale + RSSI | CTL-AUD-02 | 01/2026 |

### Extrait de matrice de contrôles commune

| Contrôle | Description | Propriétaire | Fréquence | ISO/IEC 27001 Annexe A | PCI DSS v4.0.1 | NIS2 / ReCyF | DORA | Preuve |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CTL-IAM-03 | MFA sur accès distants et administrateurs | Responsable IAM | Continu, rapport mensuel | 8.5 | 8.4 | Art. 21.2.j | Gestion risque TIC (accès) | Export IdP, rapport mensuel |
| CTL-VUL-02 | Correction des vulnérabilités selon délais de criticité | Resp. systèmes | Continu, indicateur mensuel | 8.8 | 6.3.3, 11.3 | Art. 21.2.e | Gestion risque TIC | Tableau de bord, tickets |
| CTL-BCK-01 | Sauvegardes hors ligne et tests de restauration semestriels | Resp. exploitation | Quotidien / semestriel | 8.13 | — | Art. 21.2.c | Continuité TIC | Rapports de test signés |
| CTL-TPR-02 | Clauses de sécurité et d'audit dans les contrats TIC critiques | Achats + RSSI | À chaque contrat | 5.20 | 12.8 | Art. 21.2.d | Risque prestataires TIC | Contrats, registre d'informations |

<WarningCallout>
Les numéros d'articles et d'exigences d'une matrice doivent toujours être vérifiés sur le texte officiel en vigueur, et la colonne NIS2 doit pointer vers la loi nationale de transposition applicable, pas seulement vers la directive. Une matrice héritée d'un consultant et jamais relue est une source classique d'erreurs.
</WarningCallout>

### Tester une correspondance plutôt que la présumer

Exemple de raisonnement d'auditeur sur CTL-VUL-02 : la politique interne fixe un délai de 30 jours pour les vulnérabilités « hautes ». PCI DSS (exigence 6.3.3) exige l'installation des correctifs critiques dans le mois suivant leur publication et des autres dans un délai fixé par l'entité. La correspondance est valable pour le délai, mais l'auditeur vérifie aussi que la classification interne « critique » couvre bien ce que PCI DSS entend par critique, et que le périmètre du contrôle inclut tout l'environnement des données de carte. Sinon, la matrice affiche une couverture qui n'existe pas.

## Lab — Mise en pratique

Une fintech de paiement mobile basée à Paris, avec une filiale au Sénégal, traite des données de cartes, relève de DORA en tant qu'établissement de paiement, et pense relever de NIS2.

<Steps steps={[
  { title: "Dresser le registre des exigences", description: "Construis un registre d'au moins huit exigences issues de quatre sources différentes (RGPD, DORA, PCI DSS, loi sénégalaise sur les données personnelles, contrat client), en indiquant pour chacune l'applicabilité et le propriétaire." },
  { title: "Identifier ce qui relève du juriste", description: "Parmi tes questions, isole celles qui demandent une analyse juridique (assujettissement à NIS2, articulation NIS2 et DORA pour un établissement financier, transferts de données vers le Sénégal) et rédige la demande d'analyse au service juridique." },
  { title: "Construire la matrice commune", description: "Définis six contrôles internes et relie chacun aux exigences correspondantes d'au moins trois référentiels. Signale une correspondance qui ne serait que partielle et explique pourquoi." },
  { title: "Planifier la conformité continue", description: "Établis un calendrier annuel : confirmation du périmètre PCI, scans ASV, test d'intrusion, revue du registre d'informations DORA, revue du registre des traitements, exercice de notification d'incident." },
  { title: "Préparer l'audit", description: "Choisis le contrôle le plus critique de ta matrice et rédige le programme de test que l'audit interne appliquera : critère, population, échantillon, preuve attendue." },
]} />

## Questions de révision

1. Quelles sont les trois grandes sources d'exigences de conformité, et quelles sont les conséquences d'un manquement pour chacune ?
2. Qu'est-ce qu'un registre des exigences et quelles informations doit-il contenir ?
3. Quel est l'intérêt d'une matrice de contrôles commune, et quel est son principal piège ?
4. Que prévoit NIS2 en matière d'audits pour les entités essentielles ? Qu'est-ce que le ReCyF ?
5. Que dit DORA sur l'audit interne du cadre de gestion du risque lié aux TIC ? Qu'est-ce que le registre d'informations ?
6. Quels articles du RGPD fondent l'obligation de tester les mesures de sécurité et d'auditer les sous-traitants ?
7. Distingue ROC, SAQ et AOC en PCI DSS, puis approche définie et approche personnalisée.
8. Pourquoi l'auditeur ne doit-il pas trancher lui-même une question d'assujettissement à NIS2 ?
