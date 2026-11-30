---
title: Piloter la sécurité — feuille de route, priorisation et reporting à la direction
chapter: 3
course: management-dsi-rssi
difficulty: intermediate
duration: 60
tags: [strategie-securite, feuille-de-route, priorisation, kpi, kri, reporting, comite-direction, conseil-administration]
objectives:
  - Construire une stratégie de sécurité et la traduire en feuille de route pluriannuelle
  - Prioriser les chantiers à partir des risques, des obligations et de la capacité réelle
  - Choisir les indicateurs qui conviennent à chaque public, du comité de sécurité au conseil
  - Préparer et présenter un point sécurité au comité de direction ou au conseil d'administration
  - Suivre l'exécution d'une feuille de route et gérer les dérives
---

## Introduction

Un RSSI qui vient d'arriver dans une organisation reçoit en général deux injonctions contradictoires : « fais-nous un état des lieux complet » et « dis-nous vite ce qu'il faut faire ». Le **pilotage** de la sécurité consiste à concilier les deux : établir assez vite un diagnostic fiable, en déduire une **feuille de route** réaliste, puis rendre compte régulièrement de son avancement et des risques à ceux qui décident.

Le cours Gestion de la cybersécurité a fourni les briques méthodologiques : l'appréciation des risques avec ISO/IEC 27005 et EBIOS Risk Manager (chapitres 3 et 4), les familles d'indicateurs, la fiche indicateur et les tableaux de bord par public (chapitre 7). Ce chapitre se place au niveau du métier : comment un RSSI assemble ces briques en une stratégie qui tient sur plusieurs années et qu'il sait défendre devant un comité de direction ou un conseil d'administration.

## Théorie

### De la stratégie à la feuille de route

La **stratégie de sécurité** répond à trois questions : où en sommes-nous, où voulons-nous être, et comment y aller. Elle tient en quelques pages et se décline en une **feuille de route**, plan d'action daté sur deux à trois ans.

```mermaid
flowchart LR
  A["Contexte<br/>stratégie, menace, obligations"] --> B["Diagnostic<br/>maturité et risques majeurs"]
  B --> C["Ambition<br/>profil cible, appétence au risque"]
  C --> D["Programmes<br/>4 à 6 axes"]
  D --> E["Feuille de route<br/>projets datés, budget, responsables"]
  E --> F["Pilotage<br/>indicateurs, comités, revue annuelle"]
  F --> B
```

**Le contexte.** La stratégie de sécurité découle de celle de l'organisation : un projet d'ouverture de filiales, de passage au cloud ou de lancement d'un service en ligne change les priorités. Elle tient compte de la **menace** propre au secteur, documentée par les rapports annuels de l'ANSSI, de l'ENISA ou des CERT nationaux, et des **obligations** : NIS2 et sa transposition nationale pour les entités concernées, DORA pour la finance, lois nationales de protection des données, exigences contractuelles des clients.

**Le diagnostic.** Il combine deux regards :

- un regard **par la maturité**, qui compare les pratiques à un référentiel. Le profil actuel du **NIST CSF 2.0**, présenté dans le cours Gestion de la cybersécurité (chapitre 1), ou une évaluation selon le **Guide d'hygiène informatique** de l'ANSSI et ses 42 mesures conviennent bien. Pour les entités soumises à NIS2 en France, le **ReCyF** (Référentiel cyber France) publié par l'ANSSI en version de travail en 2026 décline les objectifs de sécurité attendus ;
- un regard **par les risques**, qui identifie les scénarios capables de mettre l'organisation à genoux : rançongiciel, fraude au virement, fuite de données sensibles, compromission d'un prestataire. Une appréciation des risques complète prend du temps ; une première version « à gros grain », menée en ateliers avec les directions métiers, suffit à orienter la feuille de route.

**L'ambition.** Elle se traduit par un profil cible et par une appétence au risque validée par la direction. On ne vise pas le niveau maximal partout : on vise le niveau qui ramène les risques majeurs dans l'appétence.

**Les programmes.** Une feuille de route lisible regroupe les projets en quatre à six **axes** compréhensibles par la direction, par exemple : protéger les identités, résister aux rançongiciels, sécuriser les projets numériques, maîtriser les tiers, détecter et réagir, développer la culture de sécurité.

### Prioriser : risques, obligations, capacité

Tout ne peut pas être fait la première année. La priorisation combine trois critères.

<CompareTable
  titleA="Critère"
  titleB="Question posée"
  rows={[
    { a: "Réduction du risque", b: "Ce chantier fait-il baisser un risque majeur, hors de l'appétence ? De combien, selon le registre des risques ?" },
    { a: "Obligation et échéance", b: "Est-il exigé par une loi, un régulateur, un contrat, un audit, ou par la fin de support d'un composant ?" },
    { a: "Rapport effort sur effet", b: "Combien coûte-t-il en budget et surtout en jours de travail des équipes, qui sont la ressource la plus rare ?" },
    { a: "Dépendances", b: "Faut-il d'abord un inventaire, un annuaire propre ou un outil de journalisation pour que ce chantier soit utile ?" },
  ]}
/>

On en tire classiquement trois horizons :

- les **gains rapides** (*quick wins*), à mener dans les trois à six premiers mois : MFA sur les accès distants et les messageries, sauvegardes hors ligne testées, suppression des comptes inutiles, correctifs des systèmes exposés. Ils réduisent vite le risque et donnent de la crédibilité. L'ANSSI a publié une liste de **mesures cyber préventives prioritaires** qui constitue une bonne base ;
- les **chantiers structurants**, sur un à deux ans : gestion des identités, cloisonnement, supervision, gestion des tiers ;
- les **chantiers de fond**, au-delà : refonte d'architecture, certification ISO/IEC 27001, maturité de la culture de sécurité.

<TipCallout>
La capacité des équipes est le premier facteur d'échec des feuilles de route. Un RSSI qui inscrit vingt projets dans l'année pour une DSI déjà saturée obtiendra cinq projets à moitié faits. Mieux vaut six projets terminés et visibles. Pose toujours la question « qui, concrètement, va faire ce travail, et qu'arrête-t-il de faire pour cela ? ».
</TipCallout>

### Mesurer : KPI et KRI au service du pilotage

Le cours Gestion de la cybersécurité (chapitre 7) détaille les familles d'indicateurs, la fiche indicateur et les règles de construction d'un tableau de bord. Retiens ici la distinction essentielle pour le pilotage :

- un **KPI** (*Key Performance Indicator*) mesure l'avancement ou l'efficacité de ce que l'on fait : part des comptes à privilèges sous MFA, délai de correction des vulnérabilités critiques, taux de restauration réussie ;
- un **KRI** (*Key Risk Indicator*) mesure l'évolution d'une exposition et déclenche une alerte au-delà d'un seuil : nombre de systèmes exposés vulnérables à une faille activement exploitée, nombre de dérogations expirées, part des fournisseurs critiques non évalués.

Le **NIST SP 800-55**, révisé en deux volumes publiés fin 2024 (*Measurement Guide for Information Security*), propose une démarche complète de construction d'un programme de mesure. L'ANSSI a aussi publié un guide d'élaboration de tableaux de bord de sécurité (**TDBSSI**), ancien mais toujours pertinent sur la structuration par public.

Pour le RSSI, l'enjeu est moins de produire des indicateurs que d'en choisir **peu** pour chaque public et de les relier à la feuille de route : chaque axe a un ou deux indicateurs de résultat, chaque risque majeur a un KRI.

### Rendre compte au comité de direction et au conseil

Le comité de direction (ou comité exécutif) et le conseil d'administration ne posent pas les mêmes questions que le comité de sécurité.

| Instance | Fréquence typique | Ses vraies questions |
| --- | --- | --- |
| Comité de sécurité | Mensuelle à trimestrielle | Le plan avance-t-il ? Quels risques dérivent ? Quelles dérogations accorder ? |
| Comité de direction | Trimestrielle à semestrielle | Sommes-nous dans notre appétence au risque ? Quelles décisions dois-je prendre ? Combien cela coûte-t-il ? |
| Conseil d'administration ou comité d'audit | Annuelle à semestrielle | La direction maîtrise-t-elle le risque cyber ? Sommes-nous conformes ? Que se passerait-il en cas d'attaque majeure ? Sommes-nous comparables aux pairs ? |

Le conseil n'a pas besoin du détail des projets : il exerce une **surveillance**. Ses membres veulent savoir si le risque est identifié, si quelqu'un en est responsable, si les moyens sont proportionnés et si l'organisation saurait réagir. La directive NIS2 renforce cette attente : son article 20 impose aux organes de direction des entités concernées d'approuver les mesures de gestion des risques de cybersécurité, d'en superviser la mise en œuvre et de suivre une formation ; le chapitre 8 revient sur cette responsabilité.

<WarningCallout>
Évite les trois pièges classiques du reporting aux dirigeants. Le **tableau de chiffres techniques** (« 1 245 alertes bloquées ce mois-ci ») ne dit rien du risque et suggère que tout va bien. La **carte de chaleur** couverte de rouge sans proposition de décision inquiète sans aider. Le **discours de la peur**, qui enchaîne les incidents médiatisés chez les autres, fonctionne une fois puis lasse. Un bon reporting relie des faits à des risques, des risques à des décisions.
</WarningCallout>

### La structure d'un point sécurité pour les dirigeants

Un point de quinze minutes au comité de direction se prépare comme une note de décision. Une structure qui fonctionne :

1. **Le message clé** en une phrase : « Notre exposition au rançongiciel a nettement baissé ce semestre ; un risque reste hors appétence, sur l'infogérant, et je vous demande une décision. »
2. **La situation par rapport à l'appétence** : risques majeurs, tendance, position face au profil cible.
3. **Les faits marquants** : incidents significatifs, résultats d'audit, évolution de la menace dans le secteur, évolution réglementaire.
4. **L'avancement de la feuille de route** : axes au vert, à l'orange, au rouge, avec la raison.
5. **Les décisions demandées** : financement, acceptation formelle d'un risque, arbitrage entre deux projets, validation d'une politique.

Pour le conseil, on ajoute souvent une **comparaison** (référentiel, pairs, recommandations du régulateur) et un **scénario** : « si un rançongiciel touchait demain notre système de facturation, voici ce qui se passerait et en combien de temps nous redémarrerions ».

### Suivre l'exécution

Une feuille de route vit. Elle est suivie au comité de sécurité, révisée chaque année lors de la revue de direction du SMSI (clause 9.3 d'ISO/IEC 27001:2022), et ajustée après chaque incident majeur ou changement stratégique. Les dérives les plus fréquentes sont connues : projets qui glissent faute de ressources, périmètres qui s'élargissent, nouveaux sujets urgents qui chassent les chantiers de fond. La parade : un **suivi mensuel simple** (avancement, prochaine étape, blocage, décision attendue) et une règle explicite : tout nouveau projet ajouté en cours d'année doit indiquer celui qu'il repousse.

## Pratique

### Une feuille de route sur trois ans

Voici l'extrait d'une feuille de route pour une société de transport et logistique de 800 salariés, présentée au comité de direction.

```mermaid
gantt
  title Feuille de route sécurité 2027-2029 (extrait)
  dateFormat YYYY-MM
  axisFormat %Y-%m
  section Identités
  MFA accès distants et messagerie      :done, a1, 2027-01, 3M
  Bastion d'administration              :a2, 2027-04, 6M
  Revue annuelle des habilitations       :a3, 2027-10, 3M
  section Rançongiciel
  Sauvegardes hors ligne testées         :done, b1, 2027-01, 4M
  Cloisonnement réseau des sites         :b2, 2027-06, 12M
  section Détection
  SOC externalisé (appel d'offres)       :c1, 2027-03, 5M
  SOC opérationnel 24/7                  :c2, after c1, 6M
  section Tiers
  Évaluation des fournisseurs critiques  :d1, 2027-09, 9M
  section Culture
  Programme annuel de sensibilisation    :e1, 2027-02, 34M
```

Chaque barre correspond à une fiche projet : objectif, risque réduit, responsable, budget, indicateur de résultat. La direction ne lit pas les fiches ; elle lit les axes et les décisions demandées.

### Un point d'étape au comité de direction

Une page, envoyée deux jours avant la réunion.

```text
POINT SÉCURITÉ — Comité de direction du 14 mars 2027 — Kanga Logistique

MESSAGE CLÉ
Nos défenses contre le rançongiciel ont progressé (sauvegardes hors ligne testées,
MFA généralisé). Un risque majeur reste hors de notre appétence : l'accès permanent
de l'infogérant à nos serveurs. Je vous demande une décision aujourd'hui.

SITUATION FACE À L'APPÉTENCE AU RISQUE
  R-01 Rançongiciel paralysant l'exploitation   : élevé -> moyen     [dans l'appétence]
  R-02 Compromission via l'infogérant           : élevé (stable)     [HORS appétence]
  R-03 Fraude au virement par usurpation         : moyen (stable)     [dans l'appétence]

FAITS MARQUANTS DU TRIMESTRE
  - Tentative de fraude au président bloquée grâce à la procédure de contre-appel.
  - Le régulateur sectoriel a publié de nouvelles exigences : analyse en cours.

AVANCEMENT DE LA FEUILLE DE ROUTE
  Identités : vert | Rançongiciel : vert | Détection : orange (appel d'offres
  SOC prolongé d'un mois) | Tiers : non démarré (prévu T3) | Culture : vert

DÉCISION DEMANDÉE
  Option A : financer le bastion d'administration dès avril (45 000 EUR, 6 mois).
             R-02 revient dans l'appétence fin 2027.
  Option B : reporter à 2028 et accepter formellement R-02 jusque-là
             (acceptation signée par le directeur des opérations, propriétaire du risque).
  Recommandation du RSSI : option A.
```

Remarque la construction : un message clé, des risques exprimés en langage métier, des couleurs justifiées, et une décision avec deux options chiffrées. La direction peut choisir B ; ce qui compte, c'est qu'elle choisisse **en connaissance de cause** et que la décision soit tracée.

## Erreurs fréquentes

- **Commencer par l'outil** : acheter un SIEM ou un SOC avant d'avoir identifié les risques majeurs et les sources de journaux utiles. L'outil devient le projet, et le risque reste entier.
- **Viser la conformité au lieu du risque** : une feuille de route construite pour cocher les cases d'un référentiel peut laisser ouvert le scénario qui mettrait l'organisation à l'arrêt. Le référentiel sert à vérifier qu'on n'oublie rien, pas à fixer l'ordre des priorités.
- **Promettre trop** : une première année surchargée produit des retards, puis une perte de crédibilité qui rend la deuxième année plus difficile encore.
- **Changer d'indicateurs à chaque comité** : la direction ne peut pas lire une tendance si la définition change. Fixe la fiche indicateur et garde-la au moins un an.
- **Ne revenir vers la direction qu'en cas d'incident** : un RSSI qu'on ne voit qu'avec de mauvaises nouvelles devient le messager qu'on évite. Le point régulier, même quand tout va bien, construit la confiance qui servira le jour de la crise.
- **Laisser des décisions implicites** : un risque que personne n'a accepté par écrit est un risque que tout le monde croit traité. Chaque option non financée doit donner lieu à une acceptation formelle par son propriétaire.

## Lab — Mise en pratique

<Steps steps={[
  { title: "Établir un diagnostic rapide", description: "Pour une organisation que tu connais ou un cas fictif, note en une page : trois éléments de contexte stratégique, trois menaces principales du secteur, deux obligations applicables, et les trois risques majeurs que tu retiendrais." },
  { title: "Choisir des gains rapides", description: "Consulte la liste des mesures cyber préventives prioritaires de l'ANSSI et sélectionnes-en cinq réalisables en moins de six mois dans ton cas. Pour chacune, indique le risque réduit et la personne qui fera le travail." },
  { title: "Construire une feuille de route", description: "Organise une feuille de route sur trois ans en cinq axes au plus. Pour chaque axe, donne deux projets, un indicateur de résultat et un responsable. Vérifie que la charge de la première année est réaliste." },
  { title: "Rédiger un point d'étape", description: "En reprenant le modèle Kanga Logistique, rédige un point sécurité d'une page pour un comité de direction, avec un message clé, la situation face à l'appétence, et une décision demandée à deux options chiffrées." },
  { title: "Adapter pour le conseil", description: "Transforme ce point en une présentation de cinq minutes pour le comité d'audit du conseil : retire le détail des projets, ajoute un scénario d'attaque majeure et une comparaison avec un référentiel." }
]} />

## À retenir

- La stratégie de sécurité part du contexte de l'organisation, d'un diagnostic par la maturité et par les risques, et d'une ambition validée par la direction.
- La feuille de route regroupe les projets en quatre à six axes compréhensibles et en trois horizons : gains rapides, chantiers structurants, chantiers de fond.
- Prioriser, c'est combiner réduction du risque, obligations, rapport effort sur effet et dépendances ; la capacité des équipes est la contrainte la plus forte.
- Les KPI mesurent ce que l'on fait, les KRI l'évolution de l'exposition ; peu d'indicateurs par public, reliés à la feuille de route (voir le cours Gestion de la cybersécurité, chapitre 7).
- Le comité de direction veut savoir s'il est dans son appétence au risque et quelles décisions prendre ; le conseil exerce une surveillance et veut être sûr que le risque est maîtrisé.
- Un bon point de reporting tient en une page : message clé, risques, faits marquants, avancement, décisions demandées avec options chiffrées.

## Questions de révision

1. Quelles sont les trois questions auxquelles répond une stratégie de sécurité ?
2. Pourquoi combiner un diagnostic par la maturité et un diagnostic par les risques ?
3. Qu'est-ce qu'un gain rapide, et pourquoi est-il important au début d'une prise de poste ?
4. Quelle différence fais-tu entre un KPI et un KRI ? Donne un exemple de chaque.
5. En quoi les attentes du conseil d'administration diffèrent-elles de celles du comité de direction ?
6. Quels sont les trois pièges du reporting aux dirigeants décrits dans ce chapitre ?
7. Pourquoi présenter une décision avec deux options chiffrées plutôt qu'une seule recommandation ?
