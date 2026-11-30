---
title: Les métiers du pilotage — DSI, RSSI, CISO et DPO
chapter: 1
course: management-dsi-rssi
difficulty: intermediate
duration: 55
tags: [dsi, rssi, ciso, dpo, rattachement, independance, fiches-metiers, organisation]
objectives:
  - Décrire les missions d'un DSI, d'un RSSI, d'un CISO et d'un DPO, et ce qui les distingue
  - Analyser les options de rattachement du RSSI et leurs effets sur son indépendance
  - Expliquer pourquoi le DPO bénéficie d'une indépendance garantie par le RGPD et quels cumuls sont à éviter
  - Adapter l'organisation de la fonction sécurité à la taille d'une structure, de la PME au groupe international
  - Utiliser les fiches métiers de l'ANSSI et du Cigref pour situer un poste
---

## Introduction

Tu as appris, dans les autres cours de Nyx, à attaquer, défendre, analyser et documenter. Ce cours change d'altitude : il parle des personnes qui **pilotent** le système d'information et sa sécurité, qui défendent un budget devant un comité de direction, qui recrutent une équipe et qui prennent la parole quand une crise éclate. Beaucoup de profils techniques finissent par y arriver, souvent sans y avoir été préparés.

Le cours Gestion de la cybersécurité t'a montré la sécurité comme **démarche de management** : gouvernance, SMSI ISO/IEC 27001, appréciation des risques, politiques et indicateurs. Ici, on regarde le même sujet du point de vue du **métier** : qui fait quoi, avec quelle autorité, quels arbitrages et quelles compétences. Quand une notion a déjà été traitée là-bas, ce cours la résume et y renvoie.

Ce premier chapitre pose le décor. Tu vas distinguer le **DSI**, le **RSSI**, le **CISO** et le **DPO**, comprendre pourquoi la question du rattachement du RSSI revient dans toutes les organisations, et apprendre à lire une organisation réelle, d'une PME de Pointe-Noire à un groupe bancaire présent dans dix pays.

## Théorie

### Le DSI : faire tourner et transformer le système d'information

Le **directeur des systèmes d'information** (DSI) est responsable du système d'information de l'organisation : infrastructures, applications, données, postes de travail, réseaux, contrats avec les fournisseurs du numérique et équipes qui les exploitent. Sa mission tient en deux verbes.

- **Faire tourner** (*run*) : garantir que les services numériques fonctionnent, avec un niveau de qualité convenu avec les métiers, à un coût maîtrisé.
- **Transformer** (*build* ou *change*) : conduire les projets qui font évoluer le système d'information au service de la stratégie, comme un nouveau progiciel, une migration vers le cloud ou une application mobile pour les clients.

Le DSI est un **gestionnaire de portefeuille** autant qu'un technicien : il arbitre entre des demandes qui dépassent toujours les moyens disponibles, négocie avec les fournisseurs et répond devant la direction générale du coût et de la valeur du numérique. Selon les organisations, il porte d'autres titres : **CIO** (*Chief Information Officer*) dans les groupes anglophones, parfois **CTO** (*Chief Technology Officer*) quand la technologie est le produit lui-même, comme dans une start-up logicielle, ou **CDO** (*Chief Digital Officer*) quand la transformation numérique est pilotée à part.

### Le RSSI : piloter la sécurité de l'information

Le **responsable de la sécurité des systèmes d'information** (RSSI) définit et pilote la démarche de sécurité. Le cours Gestion de la cybersécurité (chapitre 1) a listé ses responsabilités dans le SMSI ; vue du métier, sa journée se partage entre cinq activités.

<CompareTable
  titleA="Activité"
  titleB="Ce que cela recouvre au quotidien"
  rows={[
    { a: "Stratégie et gouvernance", b: "Proposer la stratégie de sécurité, la politique et la feuille de route ; animer le comité de sécurité ; rendre compte à la direction" },
    { a: "Gestion des risques", b: "Faire apprécier les risques, conseiller les propriétaires de risques, suivre les plans de traitement et les dérogations" },
    { a: "Conseil et accompagnement", b: "Intégrer la sécurité dans les projets dès leur lancement, répondre aux questions des métiers et des clients, préparer les audits" },
    { a: "Contrôle et assurance", b: "Organiser audits, tests d'intrusion et revues de conformité ; vérifier que les mesures décidées sont réellement en place" },
    { a: "Opérations et crise", b: "Superviser la détection et la réponse aux incidents, souvent avec un SOC interne ou externalisé ; tenir un rôle clé en cellule de crise" },
  ]}
/>

La fiche métier de l'ANSSI, issue de son **Panorama des métiers de la cybersécurité**, insiste sur la variabilité du poste : selon la taille de l'organisation, le RSSI peut être un acteur très opérationnel qui met lui-même en œuvre les mesures, ou un manager qui encadre plusieurs équipes et passe l'essentiel de son temps en réunion avec les directions. Dans une PME, le « RSSI » est parfois l'administrateur système le plus expérimenté, à qui l'on a confié la sécurité à temps partiel.

<TipCallout>
Retiens la distinction entre **responsabilité** et **exécution**. Le RSSI est responsable de la cohérence de la démarche, mais il n'applique pas lui-même les correctifs, ne gère pas les comptes et ne décide pas seul des risques acceptables. La DSI exécute, les métiers décident pour leurs risques, la direction arbitre. Un RSSI qui fait tout lui-même devient un goulot d'étranglement, et personne d'autre ne se sent responsable.
</TipCallout>

### RSSI ou CISO : même métier, autre altitude

Le terme **CISO** (*Chief Information Security Officer*) est la traduction anglophone de RSSI, mais dans les grandes organisations les deux titres coexistent avec des sens différents. Le CISO groupe est un **dirigeant** : il siège parfois au comité exécutif, définit la stratégie de sécurité pour l'ensemble des filiales et dispose de son propre budget. Les RSSI de filiales ou de pays mettent en œuvre cette stratégie localement et rapportent, au moins fonctionnellement, au CISO.

On rencontre aussi le **BISO** (*Business Information Security Officer*), un RSSI placé auprès d'une direction métier, par exemple la banque de détail, pour en traduire les besoins, et le **correspondant sécurité**, relais à temps partiel dans un site ou un service. Dans les secteurs régulés, la direction des risques peut employer un **responsable du risque informatique** distinct du RSSI, chargé du contrôle de deuxième niveau.

### Le DPO : la conformité des traitements de données personnelles

Le **délégué à la protection des données** (DPO, *Data Protection Officer*) est une fonction créée par le RGPD. Il n'est pas un « RSSI juridique » : son objet est la **protection des personnes** dont les données sont traitées, alors que le RSSI protège l'**information de l'organisation** sous toutes ses formes. Leurs sujets se recoupent largement (violations de données, sécurité des traitements, sous-traitants), d'où la nécessité de travailler ensemble.

Le RGPD encadre précisément cette fonction :

- **Article 37** : la désignation est obligatoire pour les autorités et organismes publics, pour les organismes dont les activités de base consistent en un suivi régulier et systématique des personnes à grande échelle, et pour ceux qui traitent à grande échelle des données sensibles ou relatives aux condamnations pénales. Elle reste possible, et souvent recommandée, dans les autres cas.
- **Article 38** : le DPO est associé à toutes les questions de protection des données, dispose des ressources nécessaires, **ne reçoit aucune instruction** pour l'exercice de ses missions, ne peut être relevé de ses fonctions ou pénalisé pour les avoir exercées, et **fait directement rapport au niveau le plus élevé de la direction**. Il peut exercer d'autres missions à condition qu'elles n'entraînent pas de **conflit d'intérêts**.
- **Article 39** : ses missions sont d'informer et conseiller, de contrôler le respect du règlement, de conseiller sur les analyses d'impact et de coopérer avec l'autorité de contrôle.

<LegalCallout>
La Cour de justice de l'Union européenne a précisé la notion de conflit d'intérêts dans son arrêt **X-FAB Dresden** (affaire C-453/21, 9 février 2023) : un DPO ne peut pas exercer en parallèle des fonctions qui le conduiraient à déterminer les finalités et les moyens de traitements de données personnelles, ce qui doit être apprécié au cas par cas. Les autorités de protection, dont la CNIL, considèrent de longue date que des fonctions comme directeur général, DSI ou responsable marketing sont en principe incompatibles avec celle de DPO. Le cumul RSSI et DPO n'est pas interdit par principe, mais il doit être analysé : le RSSI décide souvent des moyens de sécurité des traitements. Le cadre juridique du RGPD est détaillé dans le cours Droit et réglementation de la cybersécurité, chapitre 2.
</LegalCallout>

### Le rattachement du RSSI : une question d'indépendance

À qui le RSSI doit-il rendre compte ? Aucune norme n'impose de réponse unique. ISO/IEC 27001 exige que la direction attribue et communique les responsabilités (clause 5.3) et démontre son leadership (clause 5.1), sans fixer d'organigramme. La question reste pourtant décisive, car elle détermine ce que le RSSI peut dire, à qui, et avec quel poids.

```mermaid
flowchart TB
  DG["Direction générale / comité exécutif"]
  DSI["DSI"]
  DR["Direction des risques / conformité"]
  SG["Secrétariat général / direction juridique"]
  R1["RSSI rattaché à la DSI"]
  R2["RSSI rattaché aux risques"]
  R3["RSSI rattaché à la direction générale"]
  DG --> DSI --> R1
  DG --> DR --> R2
  DG --> SG
  DG --> R3
```

<CompareTable
  titleA="Rattachement"
  titleB="Avantages et limites"
  rows={[
    { a: "À la DSI", b: "Proximité avec les équipes techniques, mise en œuvre rapide ; mais risque de conflit d'intérêts, car le RSSI contrôle celui qui l'évalue et dont il dépend budgétairement ; ses alertes peuvent être filtrées avant d'atteindre la direction" },
    { a: "À la direction générale", b: "Accès direct aux décideurs, poids politique, vision transverse ; mais risque d'éloignement des équipes techniques et d'une fonction perçue comme purement de contrôle" },
    { a: "À la direction des risques ou de la conformité", b: "Cohérence avec la gestion globale des risques et le modèle des trois lignes (deuxième ligne) ; mais risque de dérive vers une sécurité de conformité documentaire" },
    { a: "Au secrétariat général, à la direction juridique ou financière", b: "Indépendance vis-à-vis de la DSI et écoute de la direction ; mais parfois faible culture technique de la hiérarchie directe" },
  ]}
/>

Dans la pratique, beaucoup d'organisations combinent un **rattachement hiérarchique** et un **rattachement fonctionnel**. Un RSSI peut dépendre hiérarchiquement du DSI pour son quotidien tout en disposant d'un **droit d'accès direct** à la direction générale ou au comité d'audit, inscrit dans sa lettre de mission. C'est ce droit d'alerte, plus que l'organigramme, qui protège son indépendance.

Le cours Gestion de la cybersécurité (chapitre 1) a présenté le **modèle des trois lignes** de l'IIA : un RSSI rattaché à la DSI se situe plutôt en première ligne renforcée, un RSSI rattaché aux risques en deuxième ligne. Les régulateurs du secteur financier attendent généralement une fonction de contrôle des risques informatiques indépendante des équipes opérationnelles ; le règlement DORA, par exemple, demande aux entités financières d'assurer une séparation et une indépendance appropriées des fonctions de gestion, de contrôle et d'audit interne du risque lié aux TIC.

<WarningCallout>
Un rattachement à la DSI n'est pas une faute en soi, surtout dans une organisation de taille moyenne. Le problème apparaît quand il n'existe **aucun canal** permettant au RSSI d'alerter la direction sans passer par le DSI. Lors d'un entretien d'embauche pour un poste de RSSI, pose toujours trois questions : à qui je rapporte, à quelle fréquence je présente au comité de direction, et que se passe-t-il si je suis en désaccord avec mon responsable sur un risque majeur ?
</WarningCallout>

### Les relations entre DSI, RSSI et DPO

La relation DSI–RSSI est souvent décrite comme conflictuelle : l'un veut livrer vite, l'autre veut sécuriser. Cette vision est réductrice. Un DSI sait qu'une attaque par rançongiciel peut arrêter tout son système d'information pendant des semaines ; un RSSI sait que la sécurité qui bloque les projets est contournée. Les deux partagent l'objectif d'un système d'information **fiable**. La tension est saine si elle est organisée : critères de sécurité intégrés au cycle projet, arbitrages tranchés par la direction et non par épuisement.

La relation RSSI–DPO est une **complémentarité**. Le DPO a besoin du RSSI pour évaluer les mesures de sécurité des traitements (article 32 du RGPD), qualifier une violation et répondre aux questions de la CNIL ou de l'autorité nationale compétente. Le RSSI a besoin du DPO pour connaître les traitements sensibles, intégrer les exigences des analyses d'impact et décider de la notification d'une violation.

| Situation | DSI | RSSI | DPO |
| --- | --- | --- | --- |
| Nouveau projet de CRM dans le cloud | Choisit la solution et pilote le projet | Évalue les risques, fixe les exigences de sécurité, valide l'architecture | Vérifie la base légale, l'information des personnes, les transferts hors UE, l'analyse d'impact si nécessaire |
| Fuite de données clients | Contient l'incident techniquement | Coordonne l'investigation, évalue l'ampleur | Évalue le risque pour les personnes, notifie l'autorité, prépare l'information des personnes |
| Contrat d'infogérance | Négocie le périmètre et les niveaux de service | Fait inclure les clauses de sécurité et d'audit | Fait inclure les clauses de sous-traitance de l'article 28 |

### Adapter l'organisation à la taille de la structure

Il n'existe pas d'organisation idéale, seulement des organisations adaptées à un contexte.

- **TPE et petite PME** (moins de 50 personnes) : pas de RSSI à temps plein. Le dirigeant porte la responsabilité, un prestataire informatique ou un salarié polyvalent applique les mesures de base, et un **RSSI à temps partagé** (parfois appelé RSSI externalisé ou « RSSI as a service ») peut intervenir quelques jours par mois.
- **PME et ETI** : un RSSI, souvent seul ou avec un ou deux collaborateurs, rattaché à la DSI ou à la direction générale ; SOC externalisé ; DPO parfois mutualisé ou externe.
- **Grand groupe** : un CISO groupe, des RSSI par filiale, pays ou métier, des équipes spécialisées (gouvernance, architecture, SOC, réponse à incident, gestion des identités), un DPO groupe et un réseau de relais.

En Afrique francophone, de nombreuses organisations combinent ces modèles : une filiale locale d'un groupe international dispose d'un RSSI pays qui applique la politique du siège tout en répondant aux exigences de la banque centrale régionale ou de l'autorité nationale de protection des données. Les compétences rares y sont souvent mutualisées entre filiales d'une même région.

### Les référentiels de métiers

Pour décrire un poste, rédiger une fiche de poste ou construire un parcours, appuie-toi sur des référentiels publics plutôt que sur des intitulés d'annonces, très variables.

- Le **Panorama des métiers de la cybersécurité** de l'ANSSI décrit chaque métier par ses missions, ses activités, la formation et l'expérience attendues, les compétences et les tendances. Il est complété par les enquêtes de l'**Observatoire des métiers** de l'ANSSI.
- La **nomenclature des profils métiers du SI** du **Cigref**, l'association des grandes entreprises et administrations utilisatrices du numérique en France, couvre l'ensemble des métiers de la DSI, du DSI à l'administrateur, et inclut le RSSI.
- Le **cadre européen des compétences en cybersécurité** de l'ENISA (*European Cybersecurity Skills Framework*, ECSF) décrit douze profils de rôles, dont le *Chief Information Security Officer*, avec leurs missions et compétences.

## Pratique

### Lire une lettre de mission de RSSI

Une lettre de mission formalise ce que la direction attend du RSSI et l'autorité qu'elle lui confère. Voici un modèle commenté pour une ETI fictive, Kanga Logistique, 800 salariés au Congo, au Gabon et au Cameroun.

```text
LETTRE DE MISSION — Responsable de la sécurité des systèmes d'information

Émetteur      : Directeur général, Kanga Logistique
Destinataire  : RSSI groupe
Date d'effet  : 1er janvier 2027 — revue annuelle

1. Mission
   Définir, proposer à la direction et piloter la stratégie de sécurité
   de l'information du groupe et de ses trois filiales.

2. Rattachement
   Hiérarchique : Directeur général adjoint en charge des risques.
   Fonctionnel  : travail quotidien avec le DSI groupe.
   Droit d'alerte : accès direct au Directeur général et au comité d'audit
   pour tout risque jugé hors de l'appétence au risque.        # protège l'indépendance

3. Responsabilités
   - Politique de sécurité et feuille de route triennale, validées par le comité de direction
   - Animation du comité de sécurité trimestriel
   - Avis de sécurité obligatoire à chaque jalon projet           # la sécurité dès la conception
   - Pilotage du prestataire SOC et des audits annuels
   - Rôle de coordinateur technique en cellule de crise cyber

4. Ce qui ne relève PAS du RSSI                                    # aussi important que le reste
   - L'acceptation des risques résiduels (propriétaires de risques et direction)
   - L'exploitation quotidienne des équipements de sécurité (DSI)
   - La conformité RGPD et lois nationales de protection des données (DPO)

5. Moyens
   Budget propre voté annuellement ; deux ingénieurs sécurité ;
   enveloppe d'audit externe ; formation continue de 5 jours par an.

6. Reporting
   Tableau de bord trimestriel au comité de direction ; rapport annuel au conseil.
```

Ce document répond d'avance aux questions qui empoisonnent les relations : qui décide, qui exécute, et que faire en cas de désaccord.

### Diagnostiquer une organisation existante

Quand tu arrives dans une organisation, que ce soit comme RSSI, consultant ou auditeur, pose ces questions et note les réponses dans un tableau.

| Question | Signal positif | Signal d'alerte |
| --- | --- | --- |
| Qui a nommé le RSSI et par quel document ? | Lettre de mission signée par la direction générale | Nomination orale, « c'est lui qui s'y connaît » |
| Le RSSI a-t-il présenté au comité de direction cette année ? | Au moins une fois par trimestre ou par semestre | Jamais, ou seulement après un incident |
| Qui accepte les risques résiduels ? | Les propriétaires de risques, avec une trace écrite | Le RSSI, ou personne |
| Le RSSI a-t-il un budget identifié ? | Budget propre ou ligne dédiée dans le budget DSI | Chaque dépense est négociée au cas par cas |
| Le DPO et le RSSI se réunissent-ils ? | Réunion régulière, procédure commune de gestion des violations | Ils ne se connaissent pas |

## Lab — Mise en pratique

<Steps steps={[
  { title: "Comparer trois fiches métiers", description: "Consulte la fiche RSSI du Panorama des métiers de la cybersécurité de l'ANSSI, le profil RSSI de la nomenclature du Cigref et le profil Chief Information Security Officer de l'ECSF de l'ENISA. Relève trois missions communes et une différence notable." },
  { title: "Proposer un rattachement", description: "Pour une banque régionale de 1 200 salariés soumise à un régulateur exigeant, propose un rattachement hiérarchique et un rattachement fonctionnel pour le RSSI. Justifie ton choix en trois arguments et précise le droit d'alerte à inscrire dans sa lettre de mission." },
  { title: "Analyser un cumul de fonctions", description: "Une clinique privée de 150 salariés souhaite nommer son responsable informatique à la fois RSSI et DPO. Rédige un avis d'une demi-page : risques de conflit d'intérêts au regard de l'article 38 du RGPD et de l'arrêt C-453/21, et solutions alternatives (DPO externe, mutualisé)." },
  { title: "Rédiger une lettre de mission", description: "En t'inspirant du modèle du chapitre, rédige la lettre de mission d'un RSSI à temps partagé intervenant quatre jours par mois dans une PME de 60 personnes. N'oublie pas la rubrique « ce qui ne relève pas du RSSI »." },
  { title: "Cartographier les relations", description: "Pour le scénario « lancement d'une application mobile de paiement », remplis un tableau indiquant ce que font le DSI, le RSSI, le DPO et le directeur métier à chaque étape : idée, choix du prestataire, développement, mise en production, incident." }
]} />

## À retenir

- Le DSI fait tourner et transforme le système d'information ; le RSSI définit et pilote la démarche de sécurité ; le DPO veille à la protection des données personnelles des personnes.
- CISO désigne souvent un RSSI de niveau dirigeant, au niveau du groupe, avec des RSSI locaux et des BISO auprès des métiers.
- Le RSSI est responsable de la cohérence de la démarche, pas de l'exécution de toutes les mesures ni de l'acceptation des risques.
- Aucune norme n'impose un rattachement : l'essentiel est un droit d'alerte direct vers la direction, inscrit dans une lettre de mission.
- Le DPO bénéficie d'une indépendance garantie par l'article 38 du RGPD ; les cumuls conduisant à décider des finalités et moyens des traitements sont à proscrire (arrêt X-FAB, C-453/21).
- L'organisation doit être adaptée à la taille : RSSI à temps partagé en PME, CISO et réseau de RSSI en groupe.
- Les référentiels de l'ANSSI, du Cigref et de l'ENISA (ECSF) décrivent les métiers de façon fiable.

## Questions de révision

1. Quelles sont les deux grandes missions d'un DSI, et pourquoi le DSI est-il autant gestionnaire de portefeuille que technicien ?
2. Cite les cinq grandes activités d'un RSSI et donne un exemple concret pour chacune.
3. En quoi un CISO groupe diffère-t-il d'un RSSI de filiale ?
4. Que garantit l'article 38 du RGPD au DPO, et à qui fait-il rapport ?
5. Quels sont les avantages et les risques d'un RSSI rattaché à la DSI ? Comment limiter ces risques ?
6. Pourquoi le RSSI n'est-il généralement pas celui qui accepte les risques résiduels ?
7. Comment organiserais-tu la fonction sécurité d'une PME de 40 personnes qui n'a pas les moyens d'un RSSI à temps plein ?
