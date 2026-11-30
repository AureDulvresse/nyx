---
title: EBIOS Risk Manager — la méthode de l'ANSSI en pratique
chapter: 4
course: gestion-cybersecurite
difficulty: advanced
duration: 65
tags: [ebios-rm, anssi, risques, sources-de-risque, scenarios-strategiques, scenarios-operationnels, ecosysteme, socle-securite, pacs]
objectives:
  - Expliquer la logique d'EBIOS Risk Manager et sa place par rapport à ISO/IEC 27005:2022
  - Conduire les cinq ateliers et identifier les livrables de chacun
  - Évaluer des couples source de risque et objectif visé, et cartographier la menace de l'écosystème
  - Construire des scénarios stratégiques puis opérationnels et en estimer la gravité et la vraisemblance
  - Formaliser une stratégie de traitement et un plan d'amélioration continue de la sécurité (PACS)
---

## Introduction

Le chapitre 3 a décrit le processus générique de gestion des risques selon ISO/IEC 27005:2022. Ce chapitre présente une **méthode** complète pour le mettre en œuvre : **EBIOS Risk Manager** (EBIOS RM), publiée par l'Agence nationale de la sécurité des systèmes d'information (ANSSI) avec le soutien du Club EBIOS. Le nom vient de l'ancienne méthode EBIOS, « Expression des besoins et identification des objectifs de sécurité », dont la version 2010 a été remplacée en 2018 par EBIOS RM.

EBIOS RM est très utilisée en France et dans l'espace francophone, dans le secteur public comme dans le privé ; elle est souvent demandée dans les appels d'offres et dans les démarches d'homologation de sécurité. En 2024, l'ANSSI a publié la **version 1.5** du guide, qui aligne la méthode sur ISO/IEC 27005:2022 et en précise le vocabulaire. Une étude EBIOS RM permet donc de satisfaire les exigences d'appréciation et de traitement des risques d'ISO/IEC 27001.

La philosophie d'EBIOS RM tient en une phrase : partir des **missions** de l'organisation et d'**attaquants réalistes** pour construire des **scénarios d'attaque crédibles**, plutôt que d'énumérer toutes les vulnérabilités possibles. Elle s'appuie d'abord sur un **socle de sécurité** (les règles de base qu'on doit appliquer de toute façon), puis concentre l'analyse sur les menaces ciblées.

## La logique générale : cinq ateliers, deux cycles

```mermaid
flowchart LR
  A1["Atelier 1<br/>Cadrage et<br/>socle de sécurité"] --> A2["Atelier 2<br/>Sources de risque"]
  A2 --> A3["Atelier 3<br/>Scénarios<br/>stratégiques"]
  A3 --> A4["Atelier 4<br/>Scénarios<br/>opérationnels"]
  A4 --> A5["Atelier 5<br/>Traitement<br/>du risque"]
  A5 -. "cycle opérationnel" .-> A4
  A5 -. "cycle stratégique" .-> A1
```

Les ateliers 1 à 3 travaillent au niveau **stratégique** : missions, attaquants, écosystème. Ils mobilisent la direction, les métiers et le RSSI. L'atelier 4 descend au niveau **opérationnel** : biens supports, modes opératoires techniques. Il mobilise la DSI et des experts. L'atelier 5 fait la synthèse et décide.

La méthode prévoit deux **cycles** d'itération, dont la durée est fixée dès l'atelier 1 : un **cycle stratégique**, qui revisite toute l'étude (en général sur plusieurs années, ou lors d'un changement majeur), et un **cycle opérationnel**, plus court, qui met à jour les scénarios opérationnels au rythme de l'évolution technique et de la menace. On retrouve la distinction stratégique et opérationnel d'ISO/IEC 27005:2022.

## Atelier 1 — Cadrage et socle de sécurité

L'atelier 1 fixe le cadre de l'étude.

- **Objectifs de l'étude** : homologation d'un système, appui à un SMSI, analyse d'un projet, etc. ; participants, calendrier, durée des cycles.
- **Périmètre métier et technique** : les **missions** de l'organisation, ses **valeurs métier** (informations et processus essentiels, l'équivalent des actifs primaires) et les **biens supports** sur lesquels elles reposent (systèmes, réseaux, personnes, locaux, prestataires).
- **Événements redoutés** : pour chaque valeur métier, ce qu'on craint (divulgation, altération, indisponibilité…) et sa **gravité**, sur une échelle telle que G1 mineure, G2 significative, G3 grave, G4 critique, avec des impacts décrits concrètement.
- **Socle de sécurité** : la liste des référentiels qui s'appliquent (guide d'hygiène informatique de l'ANSSI, ISO/IEC 27001, réglementation sectorielle, politique interne…), l'état d'application de chacun et les **écarts** justifiés.

<TipCallout>
Le socle de sécurité est une idée forte d'EBIOS RM : on ne passe pas des jours à démontrer qu'il faut des sauvegardes ou des correctifs ; ces mesures relèvent de l'hygiène de base et sont exigées par les référentiels applicables. L'analyse de risque se concentre ensuite sur ce que le socle ne suffit pas à couvrir : les attaques ciblées, les menaces venant de l'écosystème.
</TipCallout>

| Valeur métier | Événement redouté | Impacts | Gravité |
| --- | --- | --- | --- |
| Service de paiement mobile | Indisponibilité de plus de 24 h | Clients privés d'argent, perte de revenus, sanction du régulateur | G4 |
| Base clients et transactions | Divulgation publique | Atteinte à la vie privée, notification, perte de confiance | G3 |
| Processus de virement interne | Altération (virement frauduleux) | Perte financière directe | G3 |
| Intranet RH | Indisponibilité de 48 h | Gêne interne | G1 |

## Atelier 2 — Sources de risque

L'atelier 2 identifie **qui** pourrait attaquer et **pourquoi**. On raisonne en couples **source de risque / objectif visé** (SR/OV) : par exemple « groupe cybercriminel / extorsion financière », « concurrent / vol de savoir-faire », « hacktiviste / atteinte à l'image », « salarié mécontent / vengeance », « État / espionnage ».

Chaque couple est évalué selon des critères comme la **motivation** de la source pour cet objectif, ses **ressources** (financières, techniques, humaines) et son **activité** constatée dans le secteur. On retient les couples les plus pertinents, en général quelques-uns, pour la suite.

| Source de risque | Objectif visé | Motivation | Ressources | Activité | Retenu |
| --- | --- | --- | --- | --- | --- |
| Groupe cybercriminel | Extorsion par rançongiciel | Forte | Importantes | Forte dans le secteur financier | Oui |
| Fraudeurs organisés | Détournement de fonds via le paiement mobile | Forte | Moyennes | Forte | Oui |
| Salarié ou prestataire malveillant | Fraude interne | Moyenne | Faibles, mais accès légitimes | Moyenne | Oui |
| Hacktiviste | Défiguration du site | Faible | Faibles | Faible | Non (couvert par le socle) |
| Service de renseignement étatique | Espionnage | Faible pour cette cible | Très importantes | Faible | Non |

## Atelier 3 — Scénarios stratégiques

L'atelier 3 regarde l'**écosystème** : les parties prenantes (fournisseurs, prestataires, partenaires, clients) par lesquelles un attaquant pourrait passer. Beaucoup d'attaques majeures ne visent pas directement leur cible, mais un prestataire informatique, un éditeur de logiciel ou un partenaire moins protégé.

### Cartographier la menace numérique de l'écosystème

Pour chaque partie prenante, le guide propose d'évaluer son niveau de menace à partir de quatre critères : la **dépendance** de l'organisation envers elle et la **pénétration** de la partie prenante dans le système (accès, privilèges) augmentent l'exposition ; sa **maturité cyber** et la **confiance** qu'on lui accorde la réduisent. Le guide formalise cela par un rapport, niveau de menace égal à (dépendance × pénétration) divisé par (maturité × confiance), chaque critère noté sur une échelle de 1 à 4. On place ensuite chaque partie prenante sur une cartographie en zones : **danger**, **contrôle** et **veille**. Les parties prenantes en zone de danger sont dites **critiques**.

| Partie prenante | Dépendance | Pénétration | Maturité | Confiance | Niveau de menace |
| --- | --- | --- | --- | --- | --- |
| Infogérant (administration à distance) | 4 | 4 | 2 | 2 | 16 / 4 = 4,0 (danger) |
| Opérateur télécom (passerelle USSD) | 4 | 2 | 3 | 3 | 8 / 9 ≈ 0,9 |
| Éditeur du cœur bancaire (SaaS) | 4 | 3 | 3 | 2 | 12 / 6 = 2,0 |
| Agence de communication | 1 | 1 | 2 | 3 | 1 / 6 ≈ 0,2 (veille) |

Les seuils des zones sont fixés par l'équipe d'analyse ; l'important est la comparaison relative et la discussion qu'elle provoque. Le chapitre 6 de ce cours approfondit la gestion des fournisseurs critiques ainsi identifiés.

### Construire les scénarios stratégiques

Un **scénario stratégique** décrit, à haut niveau, comment une source de risque atteint son objectif : par quels **chemins d'attaque** (directement, ou via une partie prenante), et quels **événements redoutés** elle provoque. Sa gravité est celle de l'événement redouté le plus grave atteint.

Exemple : « Un groupe cybercriminel compromet l'infogérant, utilise ses accès d'administration à distance pour se propager dans le système d'information, chiffre les serveurs et exfiltre la base clients pour faire pression. Événements redoutés : indisponibilité du paiement mobile (G4), divulgation de la base clients (G3). »

L'atelier 3 se termine par des **mesures de sécurité sur l'écosystème** : exigences contractuelles, réduction des accès de l'infogérant, audit de ses pratiques, solution d'accès à distance maîtrisée par l'organisation. Leur effet est réévalué sur la cartographie.

## Atelier 4 — Scénarios opérationnels

Chaque chemin d'attaque d'un scénario stratégique est décliné en **scénario opérationnel** : la suite technique des actions élémentaires sur les **biens supports**. Le guide propose de les structurer selon les grandes phases d'une attaque, par exemple **connaître** (reconnaissance), **rentrer** (accès initial), **trouver** (découverte et propagation) et **exploiter** (action sur l'objectif). Les équipes rapprochent souvent ces étapes des techniques de MITRE ATT&CK, vues notamment dans le cours Cybersécurité défensive (chapitre 8).

```mermaid
flowchart LR
  C["Connaître<br/>recherche des employés<br/>de l'infogérant"] --> R["Rentrer<br/>hameçonnage d'un technicien,<br/>vol de ses identifiants"]
  R --> T["Trouver<br/>connexion via l'outil d'accès<br/>distant, élévation de privilèges"]
  T --> E["Exploiter<br/>exfiltration de la base,<br/>chiffrement des serveurs"]
```

On estime la **vraisemblance** de chaque scénario opérationnel, par exemple V1 peu vraisemblable, V2 vraisemblable, V3 très vraisemblable, V4 quasi certain, en tenant compte des mesures existantes, de la difficulté de chaque étape et de la probabilité de succès. Le niveau de risque d'un **scénario de risque** combine la gravité du scénario stratégique et la vraisemblance du scénario opérationnel associé.

## Atelier 5 — Traitement du risque

L'atelier 5 fait la synthèse : on place les scénarios de risque sur une cartographie gravité-vraisemblance, on définit la **stratégie de traitement** (quels niveaux sont acceptables, lesquels doivent être réduits) en cohérence avec les critères validés par la direction, puis on construit le **plan d'amélioration continue de la sécurité** (PACS) : mesures, responsables, échéances, coûts, sur la durée du cycle. On réévalue enfin les **risques résiduels** après mesures, on les fait **accepter** par l'autorité compétente, et on définit le **cadre de suivi** (indicateurs, revues, déclencheurs de mise à jour).

| Scénario de risque | Gravité | Vraisemblance initiale | Mesures du PACS | Vraisemblance résiduelle |
| --- | --- | --- | --- | --- |
| SR1 — Rançongiciel via l'infogérant | G4 | V3 | Bastion d'administration sous contrôle interne, MFA, comptes nominatifs, journalisation, sauvegardes hors ligne testées | V1 |
| SR2 — Fraude au paiement mobile par prise de compte client | G3 | V3 | Détection de fraude, limitation des montants, protection contre l'échange de carte SIM | V2 |
| SR3 — Fraude interne par un agent | G3 | V2 | Séparation des tâches, double validation, revue des droits trimestrielle | V1 |

<AuditCallout>
Pour un SMSI, une étude EBIOS RM bien documentée fournit l'appréciation des risques (clause 6.1.2), le plan de traitement (6.1.3) et une bonne partie des justifications de la déclaration d'applicabilité. Veille à garder la traçabilité : chaque mesure du PACS doit pointer vers le scénario qu'elle traite, et chaque ligne de la déclaration d'applicabilité vers une mesure ou une exigence du socle.
</AuditCallout>

## Pratique

### EBIOS RM ou ISO/IEC 27005 ?

<CompareTable
  titleA="EBIOS Risk Manager"
  titleB="ISO/IEC 27005:2022"
  rows={[
    { a: "Méthode complète, avec ateliers, livrables, échelles et fiches méthodes", b: "Lignes directrices : décrit le processus, laisse le choix de la méthode" },
    { a: "Publiée par l'ANSSI, gratuite, en français et en anglais", b: "Norme internationale payante, publiée par l'ISO et l'IEC" },
    { a: "Centrée sur les scénarios d'attaque et l'écosystème", b: "Admet l'approche par les événements et l'approche par les actifs" },
    { a: "Outils labellisés par l'ANSSI, communauté du Club EBIOS", b: "Nombreux outils GRC du marché" },
    { a: "Très demandée en France et dans le secteur public francophone", b: "Référence reconnue partout, notamment par les auditeurs ISO/IEC 27001" },
  ]}
/>

Les deux ne s'opposent pas : depuis la version 1.5, EBIOS RM est présentée comme conforme à ISO/IEC 27005:2022. Choisis la méthode qui sera comprise et maintenue dans ton organisation.

### Conseils pour animer les ateliers

- Prévoir des ateliers courts (deux à trois heures) avec les bonnes personnes : la direction et les métiers pour les ateliers 1 à 3, les techniciens pour l'atelier 4.
- Préparer les supports en amont : liste des missions, inventaire des fournisseurs, retours d'incidents, état du socle.
- Commencer petit : une étude sur un périmètre précis (un service critique) produit des résultats utiles en quelques semaines, là où une étude « sur toute l'entreprise » s'enlise.
- Garder une trace des hypothèses : la crédibilité d'une étude EBIOS RM repose sur la justification des choix.

## Erreurs fréquentes

La première erreur est de **sauter l'atelier 1** et de partir directement sur des scénarios techniques : sans valeurs métier ni gravité, on ne sait pas ce qui compte. La deuxième est de **retenir trop de sources de risque**, ce qui multiplie les scénarios et épuise les participants ; quelques couples SR/OV bien choisis suffisent.

On voit aussi des études qui **ignorent l'écosystème**, alors que les attaques par la chaîne d'approvisionnement et par les prestataires sont parmi les plus dévastatrices ; des scénarios opérationnels **copiés d'un catalogue** sans lien avec les biens supports réels ; et des études **jamais remises à jour**, alors que la méthode prévoit explicitement des cycles d'itération.

## Lab — Mise en pratique

**Environnement** : réflexion guidée, tableur ou papier. Cas : la société de microfinance Kanga Finance du chapitre 1, avec son service de paiement mobile, son infogérant et son éditeur de cœur bancaire en SaaS.

<Steps steps={[
  { title: "Atelier 1 — Valeurs métier et événements redoutés", description: "Identifie quatre valeurs métier de Kanga Finance, leurs biens supports principaux et, pour chacune, un événement redouté noté de G1 à G4 avec ses impacts. Liste trois référentiels de son socle de sécurité." },
  { title: "Atelier 2 — Couples SR/OV", description: "Propose cinq couples source de risque / objectif visé, évalue motivation, ressources et activité, et retiens-en trois en justifiant tes choix." },
  { title: "Atelier 3 — Cartographie de l'écosystème", description: "Note cinq parties prenantes sur dépendance, pénétration, maturité et confiance (1 à 4), calcule leur niveau de menace et identifie les parties prenantes critiques.", code: "python3 -c \"pp={'Infogerant':(4,4,2,2),'Operateur telecom':(4,2,3,3),'Editeur coeur bancaire':(4,3,3,2),'Agence com':(1,1,2,3),'Cabinet comptable':(2,2,2,3)}\nfor n,(d,p,m,c) in sorted(pp.items(),key=lambda x:-(x[1][0]*x[1][1])/(x[1][2]*x[1][3])): print(f'{n:24} menace={d*p/(m*c):.2f}')\"" },
  { title: "Atelier 3 — Scénario stratégique", description: "Rédige deux scénarios stratégiques, dont un passant par une partie prenante critique : source, objectif, chemin d'attaque, événements redoutés, gravité. Propose deux mesures sur l'écosystème." },
  { title: "Atelier 4 — Scénario opérationnel", description: "Décline l'un des scénarios stratégiques en scénario opérationnel structuré en quatre phases (connaître, rentrer, trouver, exploiter), avec les biens supports visés, et estime sa vraisemblance de V1 à V4." },
  { title: "Atelier 5 — PACS", description: "Construis un mini-PACS de cinq mesures (responsable, échéance, coût estimé), évalue le risque résiduel de tes scénarios et rédige la phrase d'acceptation que signerait la direction." },
]} />

## À retenir

- EBIOS Risk Manager, méthode de l'ANSSI (2018, version 1.5 du guide en 2024), est alignée sur ISO/IEC 27005:2022 et permet de satisfaire les exigences de risque d'ISO/IEC 27001.
- Cinq ateliers : cadrage et socle de sécurité, sources de risque, scénarios stratégiques, scénarios opérationnels, traitement du risque ; deux cycles d'itération, stratégique et opérationnel.
- Le socle de sécurité couvre l'hygiène de base ; l'analyse se concentre sur les attaques ciblées.
- Les couples source de risque / objectif visé décrivent des attaquants réalistes ; l'écosystème est cartographié selon dépendance, pénétration, maturité et confiance.
- La gravité vient de l'événement redouté (scénario stratégique), la vraisemblance du mode opératoire (scénario opérationnel).
- Le PACS planifie les mesures ; les risques résiduels sont acceptés formellement et suivis.

## Questions de révision

1. Quelle est la philosophie d'EBIOS RM par rapport à une analyse qui recense toutes les vulnérabilités ?
2. Cite les cinq ateliers et un livrable de chacun.
3. Qu'est-ce que le socle de sécurité, et pourquoi permet-il d'alléger l'analyse ?
4. Qu'est-ce qu'un couple SR/OV ? Donne deux exemples pour une banque.
5. Quels critères servent à évaluer le niveau de menace d'une partie prenante, et dans quel sens joue chacun ?
6. Quelle est la différence entre un scénario stratégique et un scénario opérationnel ?
7. D'où viennent respectivement la gravité et la vraisemblance d'un scénario de risque ?
8. Qu'est-ce que le PACS, et que doit-il contenir ?
