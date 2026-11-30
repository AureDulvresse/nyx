---
title: Auditer un SMSI ISO/IEC 27001 et préparer la certification
chapter: 4
course: audit-conformite
difficulty: advanced
duration: 60
tags: [iso27001, iso27007, iso27006, smsi, certification, audit-interne-smsi, declaration-applicabilite]
objectives:
  - Situer ISO/IEC 27007, ISO/IEC 27006-1 et ISO/IEC 17021-1 par rapport à ISO/IEC 27001 et ISO 19011
  - Construire le programme d'audit interne exigé par la clause 9.2 d'ISO/IEC 27001
  - Auditer les clauses 4 à 10 et les mesures de l'Annexe A en remontant des risques aux preuves
  - Décrire le cycle de certification — étape 1, étape 2, surveillance, renouvellement — et le traitement des non-conformités
  - Préparer une organisation à son audit de certification sans transformer le SMSI en dossier de façade
---

## Introduction

Le cours **Gestion de la cybersécurité** (chapitre 2) explique comment **construire** un système de management de la sécurité de l'information (SMSI) selon ISO/IEC 27001:2022 : les clauses 4 à 10, l'Annexe A et ses 93 mesures, la déclaration d'applicabilité, les informations documentées. Le cours **Droit et réglementation de la cybersécurité** (chapitre 3) situe la norme parmi les autres référentiels. On ne revient pas sur ces bases ici.

Ce chapitre adopte le point de vue de l'**auditeur** : comment vérifier qu'un SMSI existe vraiment, qu'il fonctionne et qu'il s'améliore. Tu y apprendras à mener l'audit interne exigé par la norme, à comprendre ce que fera l'organisme de certification, et à préparer une organisation à cette échéance. Ces compétences sont celles d'un auditeur interne de SMSI, d'un consultant qui accompagne une certification, ou d'un futur auditeur de certification (*Lead Auditor*).

## Théorie

### La famille de normes de l'auditeur de SMSI

<CompareTable
  titleA="Norme"
  titleB="Rôle pour l'audit"
  rows={[
    { a: "ISO/IEC 27001:2022 (et Amd 1:2024)", b: "Les exigences du SMSI : ce sont les critères d'audit." },
    { a: "ISO 19011:2026", b: "Les lignes directrices générales pour auditer tout système de management (chapitres 2 et 3)." },
    { a: "ISO/IEC 27007:2020", b: "Les lignes directrices spécifiques à l'audit d'un SMSI, qui complètent ISO 19011 clause par clause. Une quatrième édition, alignée sur ISO/IEC 27001:2022 et ISO 19011:2026, est en cours d'élaboration." },
    { a: "ISO/IEC 17021-1:2015", b: "Les exigences applicables à tout organisme qui audite et certifie des systèmes de management." },
    { a: "ISO/IEC 27006-1:2024", b: "Les exigences complémentaires pour les organismes qui certifient des SMSI : compétences des auditeurs, calcul du temps d'audit, règles d'échantillonnage multisite." },
    { a: "ISO/IEC TS 27008", b: "Les lignes directrices pour évaluer techniquement les mesures de sécurité (chapitre 5)." },
  ]}
/>

<TipCallout>
Une phrase à retenir : ISO/IEC 27001 dit ce que le SMSI doit faire, ISO 19011 et ISO/IEC 27007 disent comment l'auditer, ISO/IEC 17021-1 et ISO/IEC 27006-1 disent ce que doit respecter celui qui le certifie.
</TipCallout>

### L'audit interne exigé par la clause 9.2

La clause 9.2 d'ISO/IEC 27001:2022 impose de réaliser des audits internes **à intervalles planifiés** pour vérifier que le SMSI est conforme aux exigences de l'organisation et de la norme, et qu'il est **mis en œuvre et tenu à jour efficacement**. Elle exige un **programme d'audit** tenant compte de l'importance des processus et des résultats des audits précédents, la définition des critères et du champ de chaque audit, des auditeurs **objectifs et impartiaux**, la communication des résultats à la direction concernée, et la conservation d'informations documentées comme preuves.

En pratique, le programme couvre l'ensemble des clauses et des mesures applicables sur le **cycle de certification de trois ans**, avec un audit chaque année. La norme ne fixe pas de fréquence, mais un organisme de certification attend au moins un audit interne complet avant l'audit initial, puis une couverture régulière.

<WarningCallout>
Dans une PME, l'audit interne du SMSI est souvent confié au responsable du SMSI lui-même. C'est le cas typique d'absence d'impartialité : il audite son propre travail. Solutions possibles : faire auditer par un collègue d'un autre service formé à l'audit, échanger des audits avec une entreprise partenaire, ou recourir à un prestataire externe. L'important est que l'auditeur n'audite pas ce qu'il a conçu ou opère.
</WarningCallout>

### Auditer les clauses : des questions qui vont au fond

ISO/IEC 27007 donne, pour chaque clause, ce que l'auditeur doit chercher. L'idée centrale est de **suivre le fil** du SMSI : contexte, risques, mesures, preuves, mesure de la performance, amélioration. Un SMSI vivant laisse des traces cohérentes d'un bout à l'autre ; un SMSI de façade a de beaux documents qui ne se parlent pas.

| Clause | Ce que l'auditeur vérifie concrètement |
| --- | --- |
| 4 — Contexte | Le périmètre est-il cohérent avec la réalité (interfaces, sites, cloud, sous-traitants) ? Les enjeux et parties intéressées, y compris climatiques depuis l'amendement 2024, se retrouvent-ils dans les risques ? |
| 5 — Leadership | La direction connaît-elle les objectifs et les risques majeurs ? A-t-elle alloué des ressources ? Entretien avec un membre de la direction, pas seulement avec le RSSI. |
| 6 — Planification | Les critères de risque sont-ils définis et appliqués ? Les risques ont-ils un propriétaire qui a accepté le risque résiduel ? Le plan de traitement est-il suivi ? |
| 7 — Support | Les compétences sont-elles prouvées ? La sensibilisation touche-t-elle tout le personnel ? Les documents sont-ils maîtrisés (versions, approbations) ? |
| 8 — Fonctionnement | Les processus sont-ils appliqués ? Les risques sont-ils réévalués lors des changements importants ? Les processus externalisés sont-ils maîtrisés ? |
| 9 — Évaluation | Les indicateurs sont-ils mesurés et analysés ? L'audit interne a-t-il eu lieu ? La revue de direction a-t-elle traité toutes les entrées imposées ? |
| 10 — Amélioration | Les non-conformités sont-elles analysées jusqu'à la cause ? L'efficacité des actions est-elle vérifiée ? |

### Auditer les mesures de l'Annexe A : la piste d'audit

On n'audite pas les 93 mesures de l'Annexe A comme une liste de cases. La méthode recommandée suit une **piste d'audit** qui part des risques :

```mermaid
flowchart LR
  R["Risque du registre<br/>R-02 rançongiciel via VPN"] --> T["Plan de traitement<br/>action : MFA + correctifs VPN"]
  T --> D["Déclaration d'applicabilité<br/>A.8.8, A.8.5 retenues, mises en œuvre"]
  D --> P["Procédure<br/>PRO-021 gestion des vulnérabilités"]
  P --> E["Preuves<br/>rapports de scan, tickets, configuration MFA"]
  E --> M["Mesure<br/>indicateur délai de correction"]
  M --> RV["Revue de direction<br/>décision sur l'écart"]
```

On peut aussi la parcourir dans l'autre sens : partir d'une preuve sur le terrain (un serveur exposé non corrigé) et vérifier si le SMSI l'avait vue. Les deux sens se complètent. Les points d'attention classiques sur la déclaration d'applicabilité (exclusions non justifiées, mesures déclarées en place sans preuve) sont rappelés dans le cours Gestion de la cybersécurité, chapitre 2.

### Le cycle de certification

La certification est délivrée par un **organisme de certification accrédité** par un organisme d'accréditation national (en France, le COFRAC), signataire des accords de reconnaissance mutuelle de l'IAF. Dans de nombreux pays d'Afrique francophone, les organisations font appel à des organismes de certification accrédités à l'étranger ; dans tous les cas, vérifie que le certificat porte une marque d'accréditation reconnue.

<Steps steps={[
  { title: "Étape 1 (stage 1)", description: "Revue de la documentation et de l'état de préparation : périmètre, politique, appréciation et traitement des risques, déclaration d'applicabilité, preuves d'audit interne et de revue de direction. Elle se termine par un rapport qui signale les points susceptibles de devenir des non-conformités à l'étape 2." },
  { title: "Étape 2 (stage 2)", description: "Évaluation de la mise en œuvre et de l'efficacité du SMSI sur le terrain : entretiens, échantillons, observations, sur l'ensemble du périmètre. Elle conclut par une recommandation de certification, ou non." },
  { title: "Décision et certificat", description: "Une personne de l'organisme qui n'a pas participé à l'audit prend la décision. Le certificat est valable trois ans et mentionne le périmètre et la version de la déclaration d'applicabilité." },
  { title: "Audits de surveillance", description: "Au moins une fois par année civile pendant le cycle, sur un échantillon de processus ; certains points sont vus à chaque surveillance (audit interne, revue de direction, actions correctives, changements)." },
  { title: "Renouvellement", description: "Un audit de recertification avant l'échéance des trois ans, qui revoit l'ensemble du SMSI et sa performance sur le cycle." },
]} />

Une **non-conformité majeure** relevée à l'étape 2 empêche la certification tant que l'organisme n'a pas vérifié la correction et l'action corrective, dans un délai qu'il fixe. Pour une non-conformité **mineure**, l'organisme accepte généralement un plan d'action dont la mise en œuvre sera vérifiée lors de l'audit suivant. La transition vers la version 2022 de la norme s'est achevée le 31 octobre 2025 : les certificats encore valides se réfèrent tous à ISO/IEC 27001:2022.

<AuditCallout>
L'organisme de certification calcule la durée d'audit à partir du nombre de personnes travaillant dans le périmètre et de la complexité du SMSI, selon les règles d'ISO/IEC 27006-1. Un périmètre artificiellement réduit pour diminuer le coût d'audit est repérable : si le service qui héberge les données des clients en est exclu sans justification, l'auditeur le questionnera, et les clients qui lisent le certificat aussi.
</AuditCallout>

### Ce qu'un certificat prouve, et ce qu'il ne prouve pas

Un certificat ISO/IEC 27001 atteste qu'un organisme indépendant a constaté, par échantillonnage, que le SMSI **dans le périmètre indiqué** était conforme à la norme et fonctionnait. Il ne prouve pas l'absence de vulnérabilités, ni que le service qu'achète un client est dans le périmètre. Quand tu audites un fournisseur (audit de seconde partie), demande toujours le **certificat**, son **périmètre**, la **déclaration d'applicabilité** (ou au moins un extrait) et la date du dernier audit de surveillance.

## Pratique

### Programme d'audit interne triennal

| Domaine | Année 1 | Année 2 | Année 3 | Justification |
| --- | --- | --- | --- | --- |
| Clauses 4 à 10 (système) | Complet | Ciblé : 6, 9, 10 | Ciblé : 4, 5, 9 | Le cœur du SMSI est vu chaque année |
| A.5 Organisationnelles | 5.1-5.23 | 5.24-5.37 | Fournisseurs (5.19-5.23) | Tiers critiques revus deux fois |
| A.6 Personnes | Complet | — | Sensibilisation (6.3) | Faible risque, couverture triennale |
| A.7 Physiques | Siège | Datacenter | Agences | Rotation des sites |
| A.8 Technologiques | Accès, vulnérabilités, journalisation | Développement, cloud | Sauvegardes, continuité | Selon le registre des risques |
| Thèmes à risque | Migration cloud (changement important) | Suites de l'incident T2 | Nouveau site | Réévaluation annuelle |

### Une liste de préparation à la certification

```text
PRÉPARATION — à vérifier avant l'étape 1
[ ] Périmètre écrit, cohérent avec l'organigramme, les sites et les services cloud
[ ] Politique de sécurité approuvée par la direction et communiquée
[ ] Méthode d'appréciation des risques documentée et appliquée (registre daté)
[ ] Propriétaires des risques ayant accepté formellement les risques résiduels
[ ] Déclaration d'applicabilité : 93 mesures, justification de chaque inclusion/exclusion
[ ] Objectifs de sécurité mesurables et indicateurs alimentés depuis plusieurs mois
[ ] Au moins un audit interne complet du périmètre, par un auditeur impartial
[ ] Au moins une revue de direction traitant toutes les entrées de la clause 9.3
[ ] Non-conformités internes enregistrées, analysées, actions en cours de suivi
[ ] Preuves de compétence et de sensibilisation (registres de formation)

PRÉPARATION — à vérifier avant l'étape 2
[ ] Points signalés à l'étape 1 traités
[ ] Interlocuteurs disponibles aux dates convenues (y compris direction et prestataires)
[ ] Accès aux preuves organisés (espace de partage, démonstrations prévues)
[ ] Personnels informés : répondre honnêtement, montrer, ne pas improviser de procédures
```

<WarningCallout>
Le piège de la préparation est de produire en trois semaines tous les documents manquants, datés de manière opportune. Un auditeur expérimenté le voit immédiatement : documents tous créés le même jour, indicateurs sans historique, comptes rendus de comité sans décisions. Mieux vaut décaler l'audit de trois mois que présenter un SMSI de façade, et ne jamais antidater un document, ce qui relève de la fraude.
</WarningCallout>

### Exemple d'échange en audit, côté auditeur

```text
Auditeur : D'après votre déclaration d'applicabilité, la mesure 8.13 (sauvegarde)
           est mise en œuvre. Comment savez-vous que vos sauvegardes sont restaurables ?
Audité   : On fait des sauvegardes tous les soirs, l'outil envoie un rapport.
Auditeur : Le rapport dit que la sauvegarde s'est terminée. Avez-vous déjà testé
           une restauration ? Pouvez-vous me montrer le dernier test ?
Audité   : Il y a eu une restauration en mars, quand un fichier a été supprimé.
Auditeur : Pouvez-vous me montrer le ticket ? ... Et pour la base de données
           de production, la politique prévoit un test semestriel : où est-il enregistré ?
Audité   : ... Il n'a pas été fait cette année.
# Constat potentiel : écart à la politique de sauvegarde (critère interne)
# et risque sur la disponibilité. Pas encore une conclusion : recouper avec le
# registre des tests et l'indicateur présenté en revue de direction.
```

## Lab — Mise en pratique

Une entreprise ivoirienne d'hébergement web (120 salariés, deux datacenters) vise la certification ISO/IEC 27001 dans six mois. Tu es chargé de son premier audit interne.

<Steps steps={[
  { title: "Construire le programme", description: "Établis un programme d'audit interne sur trois ans qui couvre toutes les clauses et les quatre thèmes de l'Annexe A, avec une justification fondée sur les risques pour l'ordre de passage." },
  { title: "Choisir les auditeurs", description: "Le responsable du SMSI propose de réaliser lui-même l'audit. Explique pourquoi c'est un problème au regard de la clause 9.2 et propose deux solutions réalistes pour une structure de cette taille." },
  { title: "Tracer une piste d'audit", description: "Choisis un risque (par exemple une panne électrique prolongée d'un datacenter) et décris la piste d'audit complète jusqu'aux preuves et à la revue de direction : documents, personnes, preuves attendues." },
  { title: "Évaluer la préparation", description: "Le registre des risques a été créé le mois dernier, aucune revue de direction n'a eu lieu, l'audit interne n'est pas encore fait. Rédige une note de deux paragraphes à la direction sur la date réaliste d'un audit de certification." },
  { title: "Anticiper l'étape 2", description: "Liste cinq non-conformités qu'un auditeur de certification trouve fréquemment et, pour chacune, la preuve qui permettrait de démontrer que l'exigence est satisfaite." },
]} />

## Questions de révision

1. Quel est le rôle respectif d'ISO/IEC 27007, d'ISO/IEC 17021-1 et d'ISO/IEC 27006-1 ?
2. Que demande exactement la clause 9.2 d'ISO/IEC 27001:2022 ?
3. Pourquoi le responsable du SMSI ne devrait-il pas réaliser l'audit interne de son propre système ?
4. Qu'est-ce qu'une piste d'audit, et pourquoi la parcourir dans les deux sens ?
5. Décris les étapes 1 et 2 de l'audit de certification et ce qui distingue leurs objectifs.
6. Combien de temps dure un cycle de certification, et à quelle fréquence ont lieu les audits de surveillance ?
7. Qu'arrive-t-il si une non-conformité majeure est relevée à l'étape 2 ?
8. Que dois-tu demander à un fournisseur qui se dit « certifié ISO 27001 » avant de t'en contenter ?
