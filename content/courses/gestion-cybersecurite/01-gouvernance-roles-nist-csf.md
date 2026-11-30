---
title: Gouvernance de la cybersécurité — rôles, responsabilités et NIST CSF 2.0
chapter: 1
course: gestion-cybersecurite
difficulty: intermediate
duration: 55
tags: [gouvernance, management, roles, raci, trois-lignes, iso27014, nist-csf-2, govern, appetence-risque]
objectives:
  - Distinguer gouvernance et management de la sécurité, et situer la place de la direction
  - Décrire les rôles d'une organisation de sécurité et les répartir avec une matrice RACI
  - Expliquer le modèle des trois lignes et ce qu'il apporte à la séparation des responsabilités
  - Connaître les six catégories de la fonction Govern du NIST CSF 2.0, ainsi que les profils et les niveaux
  - Formuler une appétence au risque et une instance de pilotage adaptées à une organisation réelle
---

## Introduction

Pendant longtemps, la sécurité informatique a été vue comme un sujet technique : un pare-feu, un antivirus, quelques mots de passe, et un administrateur réseau chargé de « s'en occuper ». Cette vision ne tient plus. Les rançongiciels qui paralysent des hôpitaux, les fuites de données qui coûtent des millions, les fournisseurs compromis qui contaminent leurs clients ont montré que la cybersécurité est un **risque d'entreprise**, au même titre que le risque financier ou le risque juridique. Elle se décide donc là où se décident les risques d'entreprise : à la direction.

Ce cours aborde la sécurité comme une **démarche de management** : fixer des objectifs, attribuer des responsabilités, apprécier les risques, choisir des mesures, contrôler qu'elles fonctionnent et s'améliorer. Tu as déjà croisé les notions de base dans le cours Introduction à la cybersécurité (chapitre 4, gestion des risques) et dans le cours Droit et réglementation de la cybersécurité (chapitre 3, normes et référentiels). Ici, on passe de la connaissance des référentiels à leur **mise en œuvre** dans une organisation.

Ce premier chapitre pose les fondations : ce qu'est la gouvernance, qui fait quoi, comment éviter qu'une même personne soit juge et partie, et comment le NIST Cybersecurity Framework 2.0, avec sa fonction **Govern**, donne un vocabulaire commun pour parler de tout cela à un comité de direction.

## Gouvernance et management : deux niveaux différents

On confond souvent les deux mots. Ils désignent pourtant deux niveaux de décision distincts.

La **gouvernance** répond à la question « est-ce qu'on fait les bonnes choses ? ». Elle relève de l'organe de direction (conseil d'administration, direction générale, comité exécutif). Elle fixe la direction, les priorités, le niveau de risque acceptable et les moyens ; elle demande des comptes et vérifie que les résultats sont atteints.

Le **management** répond à la question « est-ce qu'on fait bien les choses ? ». Il relève des responsables opérationnels : le responsable de la sécurité des systèmes d'information (RSSI), la direction des systèmes d'information (DSI), les métiers. Il planifie, met en œuvre, surveille et rend compte.

La norme **ISO/IEC 27014:2020** (*Governance of information security*) formalise cette distinction. Elle décrit la gouvernance de la sécurité de l'information comme un ensemble de processus confiés à l'organe de direction : **évaluer** (la situation, les risques, les propositions), **orienter** (fixer les objectifs et la stratégie, attribuer les ressources), **surveiller** (vérifier l'atteinte des objectifs) et **communiquer** (rendre compte aux parties prenantes internes et externes). Le cadre COBIT 2019 de l'ISACA retient une logique voisine avec son domaine EDM (*Evaluate, Direct and Monitor*).

```mermaid
flowchart TB
  subgraph G["Gouvernance — organe de direction"]
    E["Évaluer"] --> O["Orienter"]
    O --> S["Surveiller"]
    S --> E
    C["Communiquer aux parties prenantes"]
  end
  subgraph M["Management — RSSI, DSI, métiers"]
    P["Planifier"] --> D["Mettre en œuvre"]
    D --> V["Contrôler"]
    V --> A["Améliorer"]
    A --> P
  end
  O -- "objectifs, appétence au risque, moyens" --> P
  V -- "indicateurs, rapports, alertes" --> S
```

Le schéma montre l'essentiel : la direction donne des **orientations** et reçoit des **comptes rendus**. Elle ne choisit pas l'antivirus ; elle décide quel niveau de risque elle accepte et quels moyens elle y consacre. Le RSSI ne décide pas seul du niveau de risque ; il propose, met en œuvre et alerte.

<WarningCallout>
Une erreur fréquente consiste à « confier la sécurité » au RSSI et à considérer que la direction en est déchargée. C'est faux en droit comme en pratique : la directive européenne NIS2 (article 20) impose aux organes de direction des entités concernées d'approuver les mesures de gestion des risques, d'en superviser la mise en œuvre et de suivre une formation, et prévoit qu'ils puissent être tenus pour responsables. Le détail juridique est traité dans le cours Droit et réglementation de la cybersécurité, chapitre 6.
</WarningCallout>

## Les acteurs d'une organisation de sécurité

Chaque organisation adapte son organigramme à sa taille, mais on retrouve presque toujours les mêmes rôles. Ce cours décrit ces rôles du point de vue de la démarche de management ; le métier de RSSI ou de DSI lui-même, son positionnement et sa carrière, fait l'objet du cours dédié au management DSI et RSSI.

| Acteur | Rôle dans la démarche de sécurité |
| --- | --- |
| Organe de direction | Fixe l'appétence au risque, approuve la politique de sécurité, alloue le budget, accepte formellement les risques résiduels, reçoit le reporting |
| Comité de sécurité (ou comité des risques numériques) | Instance de pilotage où direction, RSSI, DSI et métiers arbitrent les priorités, suivent les indicateurs et les plans d'action |
| RSSI | Pilote la démarche : politique, appréciation des risques, plan de sécurité, sensibilisation, contrôle, conseil ; alerte la direction |
| DSI et équipes techniques | Mettent en œuvre et exploitent les mesures techniques dans les systèmes qu'ils gèrent |
| Propriétaires de risques et d'actifs (métiers) | Responsables d'un processus ou d'une information ; décident du traitement des risques qui les concernent et en assument les conséquences |
| Correspondants sécurité | Relais du RSSI dans les directions ou les sites, souvent à temps partiel |
| Délégué à la protection des données (DPO) | Veille au respect du RGPD ; travaille étroitement avec le RSSI sans se confondre avec lui |
| Gestion des risques, conformité, contrôle interne | Intègrent le risque cyber dans la cartographie globale des risques de l'organisation |
| Audit interne | Donne une assurance indépendante à la direction sur l'efficacité du dispositif |
| Utilisateurs | Appliquent les règles, signalent les incidents ; première source d'alerte et parfois première porte d'entrée |

La notion de **propriétaire de risque** (*risk owner*) est centrale et souvent mal comprise. ISO/IEC 27001 demande d'identifier, pour chaque risque, une personne ou une entité qui a la responsabilité et l'autorité pour le gérer. Ce n'est presque jamais le RSSI : c'est le directeur commercial pour le risque de fuite du fichier clients, le directeur financier pour le risque de fraude au virement, le directeur de production pour l'arrêt d'une chaîne industrielle. Le RSSI éclaire la décision ; le propriétaire décide et assume.

<TipCallout>
Dans une petite structure de vingt personnes, une seule personne cumule souvent les rôles de RSSI, d'administrateur et parfois de DPO. Ce n'est pas un problème en soi, à condition que la direction reste celle qui accepte les risques et que les contrôles soient au moins revus par quelqu'un d'autre, par exemple un prestataire externe une fois par an.
</TipCallout>

### Le modèle des trois lignes

Pour éviter qu'une même équipe conçoive, opère et contrôle ses propres mesures, beaucoup d'organisations s'appuient sur le **modèle des trois lignes** de l'Institute of Internal Auditors (IIA), publié en 2020 sous le nom *Three Lines Model*, qui actualise l'ancien modèle des « trois lignes de défense ».

<CompareTable
  titleA="Ligne"
  titleB="Rôle en cybersécurité"
  rows={[
    { a: "Première ligne — le management opérationnel", b: "Les métiers et la DSI possèdent et gèrent les risques au quotidien : ils appliquent les mesures, corrigent les vulnérabilités, gèrent les accès" },
    { a: "Deuxième ligne — expertise, soutien et surveillance", b: "Le RSSI, la gestion des risques et la conformité définissent le cadre, conseillent, surveillent et challengent la première ligne" },
    { a: "Troisième ligne — l'audit interne", b: "Fournit à l'organe de direction une assurance indépendante et objective sur l'efficacité de la gouvernance, des risques et des contrôles" },
    { a: "Prestataires d'assurance externes", b: "Auditeurs de certification, commissaires aux comptes, régulateurs : ils complètent l'assurance donnée par l'audit interne" },
  ]}
/>

Le modèle de 2020 insiste moins sur les « barrières » que sur la **collaboration** : les lignes ne sont pas des silos, mais elles doivent rester distinctes pour garantir l'indépendance de la troisième. Une question utile à poser dans toute organisation : le RSSI est-il rattaché à la DSI qu'il est censé contrôler ? Si oui, comment son indépendance est-elle garantie ? Il n'existe pas de réponse unique, mais la question doit être tranchée en connaissance de cause.

### La matrice RACI

Pour chaque activité de sécurité, une **matrice RACI** précise qui est **R**esponsable de la réalisation, qui est **A**pprobateur (celui qui rend des comptes, une seule personne par activité), qui est **C**onsulté et qui est **I**nformé.

| Activité | Direction | RSSI | DSI | Métier propriétaire | DPO |
| --- | --- | --- | --- | --- | --- |
| Approuver la politique de sécurité | A | R | C | C | C |
| Apprécier les risques d'un processus métier | I | R | C | A | C |
| Accepter un risque résiduel élevé | A | C | C | R | I |
| Appliquer les correctifs de sécurité | I | C | A/R | I | – |
| Notifier une violation de données à l'autorité | I | C | C | C | A/R |
| Piloter la sensibilisation annuelle | I | A/R | C | C | C |

La règle d'or : **un seul A par ligne**. Deux approbateurs, c'est aucun approbateur. Une activité sans R ne sera jamais faite. Une matrice RACI simple, revue une fois par an, évite la plupart des « je pensais que c'était toi » qui suivent un incident.

## Appétence et tolérance au risque

Une direction ne peut pas piloter la sécurité si elle n'a pas dit quel niveau de risque elle accepte. L'**appétence au risque** (*risk appetite*) est le niveau et le type de risque qu'une organisation est prête à prendre pour atteindre ses objectifs. La **tolérance** fixe les écarts acceptables autour de cette appétence, souvent sous forme de seuils mesurables.

Une déclaration d'appétence utile est concrète et vérifiable. Comparer :

- Mauvais : « Nous avons une tolérance zéro pour les risques cyber. » Personne ne peut l'appliquer, et tout le monde la viole en permanence.
- Meilleur : « Nous n'acceptons aucun risque de niveau critique sur les données de santé de nos patients. Nous acceptons des risques de niveau moyen sur les outils internes non critiques si leur traitement coûterait plus que l'impact attendu. Une indisponibilité de la plateforme de paiement au-delà de 4 heures est inacceptable. »

Cette déclaration alimente directement les **critères d'acceptation des risques** exigés par ISO/IEC 27001 et ISO/IEC 27005, que tu verras au chapitre 3. Elle donne aussi au RSSI une base pour dire non, ou pour dire « oui, mais la direction doit signer ».

## NIST CSF 2.0 : la fonction Govern

Le **NIST Cybersecurity Framework 2.0** (document NIST CSWP 29, février 2024) structure la gestion des risques cyber en six fonctions : **Govern, Identify, Protect, Detect, Respond, Recover**. La présentation générale des fonctions est faite dans le cours Introduction à la cybersécurité, chapitre 4 ; on se concentre ici sur la fonction ajoutée en 2024, **Govern** (GV), placée au centre des cinq autres parce qu'elle conditionne toutes les autres.

Govern établit, communique et surveille la stratégie, les attentes et la politique de gestion des risques cyber. Elle compte six catégories :

<CompareTable
  titleA="Catégorie Govern"
  titleB="Ce qu'on y attend, en pratique"
  rows={[
    { a: "GV.OC — Organizational Context (contexte de l'organisation)", b: "La mission, les parties prenantes, les obligations légales et contractuelles et les dépendances critiques sont comprises et guident les décisions cyber" },
    { a: "GV.RM — Risk Management Strategy (stratégie de gestion des risques)", b: "Priorités, contraintes, appétence et tolérance au risque sont fixées, communiquées et intégrées à la gestion globale des risques de l'entreprise" },
    { a: "GV.RR — Roles, Responsibilities, and Authorities (rôles et responsabilités)", b: "Les rôles sont définis, la direction est responsable, des ressources adaptées sont allouées, la cybersécurité est intégrée aux pratiques RH" },
    { a: "GV.PO — Policy (politique)", b: "La politique de gestion des risques cyber est établie à partir du contexte et de la stratégie, communiquée, appliquée, revue et mise à jour" },
    { a: "GV.OV — Oversight (supervision)", b: "Les résultats des activités de gestion des risques servent à évaluer et ajuster la stratégie" },
    { a: "GV.SC — Cybersecurity Supply Chain Risk Management (risques de la chaîne d'approvisionnement)", b: "Les risques liés aux fournisseurs et à la chaîne d'approvisionnement sont identifiés, évalués et gérés tout au long de la relation (voir chapitre 6)" },
  ]}
/>

Chaque catégorie se décline en **sous-catégories** numérotées, par exemple GV.RR-01 sur la responsabilité de la direction. Le CSF 2.0 ne dit pas comment faire : il décrit des **résultats attendus** (*outcomes*). Le NIST publie à côté des exemples de mise en œuvre, des guides de démarrage rapide (*Quick Start Guides*) et des correspondances (*Informative References*) vers d'autres référentiels, dont ISO/IEC 27001.

### Profils et niveaux

Deux outils du CSF sont particulièrement utiles pour le management :

- Les **profils organisationnels**. Le profil actuel (*Current Profile*) décrit les résultats que l'organisation atteint aujourd'hui ; le profil cible (*Target Profile*) ceux qu'elle vise. L'écart entre les deux devient un plan d'action priorisé. Des **profils communautaires** (*Community Profiles*) proposent des cibles partagées par un secteur.
- Les **niveaux** (*Tiers*), de 1 à 4 : partiel (*Partial*), informé des risques (*Risk Informed*), reproductible (*Repeatable*) et adaptatif (*Adaptive*). Ils qualifient la rigueur de la gouvernance et de la gestion des risques. Ce ne sont pas des notes de maturité à atteindre partout : un niveau 2 peut être parfaitement adapté à une petite entreprise.

<AuditCallout>
Le CSF 2.0 n'est pas certifiable. Personne ne sera « certifié NIST CSF ». En revanche, c'est un excellent outil de communication avec une direction : six fonctions, un profil actuel, un profil cible, et un écart chiffré. Beaucoup de RSSI l'utilisent pour leur reporting annuel, même dans des organisations certifiées ISO/IEC 27001, en s'appuyant sur les correspondances publiées par le NIST.
</AuditCallout>

## Le comité de sécurité : faire vivre la gouvernance

La gouvernance se matérialise dans une **instance de pilotage**. Sans elle, les décisions se prennent au fil des incidents, par courriel, et personne ne s'en souvient six mois plus tard.

Un comité de sécurité efficace a :

- une **composition** qui inclut au moins un membre de la direction ayant autorité budgétaire, le RSSI, le DSI et les principaux métiers ;
- une **fréquence** régulière (trimestrielle est courante), et une procédure d'urgence en cas d'incident majeur ;
- un **ordre du jour type** : évolution de la menace, indicateurs, avancement du plan d'action, risques nouveaux ou en hausse, demandes d'acceptation de risques et de dérogations, décisions attendues ;
- un **compte rendu** qui trace chaque décision, son responsable et son échéance. Ce compte rendu est une preuve de gouvernance que demanderont un auditeur ISO/IEC 27001 et, le cas échéant, une autorité de contrôle.

Pour une organisation africaine ou européenne de taille moyenne, une bonne pratique consiste à rattacher ce comité au comité des risques existant plutôt que d'en créer un de plus : le risque cyber rejoint ainsi la cartographie globale des risques, et la direction le compare aux autres risques avec les mêmes échelles.

## Pratique

### Une note de cadrage de gouvernance

Voici un exemple commenté de note de cadrage qu'un RSSI nouvellement nommé pourrait faire valider par sa direction générale. Elle tient sur une page et fixe les règles du jeu.

```text
NOTE DE CADRAGE — GOUVERNANCE DE LA SÉCURITÉ DU NUMÉRIQUE
Organisation : Clinique Horizon (180 salariés, deux sites)
Validée par : Directeur général — date : JJ/MM/AAAA

1. Objectif
   Protéger la continuité des soins et la confidentialité des données de santé.
   # Lien direct avec la mission : la sécurité sert le métier.

2. Appétence au risque
   - Aucun risque critique accepté sur le dossier patient informatisé.
   - Indisponibilité maximale tolérée du dossier patient : 4 h.
   - Risques moyens acceptables sur les outils bureautiques si justifiés.
   # Des seuils vérifiables, pas des slogans.

3. Rôles
   - DG : approuve la politique, accepte les risques résiduels élevés.
   - RSSI (rattaché au DG, 0,5 ETP) : pilote la démarche, alerte.
   - DSI : met en œuvre et exploite les mesures techniques.
   - Directeur des soins : propriétaire des risques du dossier patient.
   - DPO : conformité RGPD, notifications de violations.
   # Le rattachement au DG garantit l'accès direct en cas de désaccord avec la DSI.

4. Instance
   Comité sécurité trimestriel (DG, RSSI, DSI, directeur des soins, DPO).
   Ordre du jour : menace, indicateurs, plan d'action, risques, dérogations.

5. Référentiels
   ISO/IEC 27001:2022 comme cadre du SMSI (objectif de certification à 24 mois),
   EBIOS Risk Manager pour l'analyse de risque, NIST CSF 2.0 pour le reporting.
```

### Comparer deux organisations

<AttackDefenseTable rows={[
  { phase: "Décision de risque", attack: "Le RSSI décide seul de reporter un correctif critique ; personne ne le sait", defense: "Le propriétaire métier accepte formellement le risque, avec une date de revue, après avis du RSSI" },
  { phase: "Budget", attack: "La sécurité est financée « quand il reste quelque chose » sur le budget informatique", defense: "Un budget voté par la direction, rattaché au plan de traitement des risques" },
  { phase: "Incident majeur", attack: "Personne ne sait qui peut décider de couper Internet un vendredi soir", defense: "Une cellule de crise et une délégation de décision prévues à l'avance" },
  { phase: "Contrôle", attack: "La DSI contrôle elle-même ses propres mesures", defense: "Contrôles de deuxième ligne par le RSSI et audit interne ou externe périodique" },
  { phase: "Reporting", attack: "Rapport technique de 40 pages que la direction ne lit pas", defense: "Tableau de bord d'une page aligné sur les fonctions du NIST CSF 2.0 et l'appétence au risque" },
]} />

## Erreurs fréquentes

La première erreur est de **réduire la gouvernance à un organigramme** : nommer un RSSI ne suffit pas si personne ne lui donne d'objectifs, de moyens ni d'accès à la direction. La deuxième est de **confondre propriétaire de risque et expert sécurité** : quand le RSSI accepte des risques à la place des métiers, il porte une responsabilité qu'il n'a pas l'autorité d'assumer.

On voit aussi des **matrices RACI avec plusieurs approbateurs**, des **déclarations d'appétence impossibles à appliquer** (« risque zéro »), et des comités de sécurité qui se réunissent sans compte rendu ni décision. Enfin, présenter le NIST CSF 2.0 comme une certification ou comme un modèle à cinq fonctions est une erreur qui décrédibilise immédiatement un exposé.

## Lab — Mise en pratique

**Environnement** : réflexion guidée, éditeur de texte ou tableur. Tu travailles sur le cas fictif d'une société de microfinance, « Kanga Finance », 250 salariés, siège à Brazzaville et douze agences, qui propose un service de paiement mobile.

<Steps steps={[
  { title: "Identifier les acteurs", description: "Liste les acteurs de la sécurité chez Kanga Finance : organe de direction, RSSI, DSI, propriétaires de risques métier, DPO ou équivalent, audit interne, prestataires. Pour chacun, écris une phrase sur ce qu'il décide et ce qu'il fait." },
  { title: "Construire une matrice RACI", description: "Construis une matrice RACI pour six activités : approuver la politique de sécurité, apprécier les risques du paiement mobile, appliquer les correctifs, accepter un risque résiduel élevé, piloter la sensibilisation, gérer un incident majeur. Vérifie qu'il y a exactement un A par ligne et au moins un R." },
  { title: "Rédiger une appétence au risque", description: "Rédige trois phrases d'appétence au risque vérifiables, avec des seuils chiffrés : par exemple une durée maximale d'indisponibilité du paiement mobile, un niveau de risque jamais accepté sur les données clients, et un niveau acceptable sur les outils internes." },
  { title: "Positionner les trois lignes", description: "Place chaque acteur dans le modèle des trois lignes de l'IIA. Identifie un risque de conflit d'intérêts dans l'organisation actuelle, par exemple un RSSI rattaché à la DSI, et propose une mesure pour garantir l'indépendance du contrôle." },
  { title: "Esquisser un profil Govern", description: "Pour chacune des six catégories Govern du NIST CSF 2.0, note la situation actuelle supposée de Kanga Finance (rien, partiel, en place) et la cible à 18 mois. Classe les trois écarts les plus importants." },
  { title: "Préparer le premier comité", description: "Rédige l'ordre du jour du premier comité de sécurité de Kanga Finance : participants, durée, sujets, et les trois décisions que tu demanderas à la direction de prendre." },
]} />

## À retenir

- La gouvernance (direction : évaluer, orienter, surveiller, communiquer selon ISO/IEC 27014:2020) se distingue du management (RSSI, DSI, métiers : planifier, mettre en œuvre, contrôler, améliorer).
- La direction fixe l'appétence au risque, approuve la politique, alloue les moyens et accepte les risques résiduels ; NIS2 renforce sa responsabilité.
- Le propriétaire d'un risque est en général un responsable métier, pas le RSSI, qui conseille et alerte.
- Le modèle des trois lignes de l'IIA (2020) sépare gestion opérationnelle, expertise et surveillance, et assurance indépendante.
- Une matrice RACI n'a qu'un seul approbateur par activité.
- La fonction Govern du NIST CSF 2.0 compte six catégories : GV.OC, GV.RM, GV.RR, GV.PO, GV.OV et GV.SC ; profils et niveaux 1 à 4 aident à mesurer l'écart et à communiquer.

## Questions de révision

1. Quelle est la différence entre gouvernance et management de la sécurité ? Donne une décision qui relève de chacun.
2. Quels sont les quatre processus de gouvernance décrits par ISO/IEC 27014:2020 ?
3. Pourquoi le RSSI n'est-il en général pas le propriétaire des risques ? Qui l'est, dans l'exemple d'une fuite du fichier clients ?
4. Décris les trois lignes du modèle de l'IIA et place-y le RSSI, la DSI et l'audit interne.
5. Pourquoi une matrice RACI ne doit-elle comporter qu'un seul « A » par activité ?
6. Réécris la phrase « nous avons une tolérance zéro au risque cyber » en une appétence au risque utilisable.
7. Cite les six catégories de la fonction Govern du NIST CSF 2.0 et explique l'une d'elles avec un exemple.
8. Quelle est la différence entre un profil et un niveau (*tier*) dans le NIST CSF 2.0 ?
