---
title: Sur le terrain — entretiens, échantillonnage, preuves, constats et suivi
chapter: 3
course: audit-conformite
difficulty: intermediate
duration: 60
tags: [entretien, echantillonnage, preuves-audit, constats, non-conformite, rapport-audit, plan-action, suivi]
objectives:
  - Conduire un entretien d'audit structuré et non conflictuel
  - Choisir une méthode d'échantillonnage et une taille d'échantillon défendables
  - Évaluer la qualité d'une preuve d'audit (pertinence, fiabilité, suffisance)
  - Rédiger un constat complet (critère, condition, cause, conséquence, recommandation) et classer une non-conformité
  - Produire un rapport d'audit et suivre les plans d'action jusqu'à leur clôture vérifiée
---

## Introduction

Le plan est prêt, les audités sont prévenus : place au terrain. C'est la partie la plus visible du métier, et celle où l'on se trompe le plus souvent. Un auditeur débutant pose des questions fermées, se contente de déclarations, teste trois cas au hasard et écrit « la gestion des accès n'est pas maîtrisée ». Un auditeur expérimenté observe, recoupe, choisit son échantillon de manière défendable, et écrit un constat que personne ne peut contester parce que chaque mot repose sur une preuve.

Ce chapitre suit l'article 6.4 à 6.7 d'ISO 19011 et le domaine V des Global Internal Audit Standards : réunion d'ouverture, collecte et vérification des informations, constats, conclusions, réunion de clôture, rapport, puis suivi. La rédaction des rapports de **test d'intrusion** (fiches de vulnérabilité, CVSS, preuves de concept) est traitée dans le cours **Rédaction de rapports**, chapitres 2 et 3 ; ici, il s'agit du rapport d'**audit**, qui conclut sur la conformité et l'efficacité d'un dispositif.

## Théorie

### De l'information à la conclusion

ISO 19011 décrit une chaîne logique qu'il faut avoir en tête en permanence :

```mermaid
flowchart LR
  S["Sources d'information<br/>personnes, documents,<br/>systèmes, observations"] --> C["Collecte par<br/>échantillonnage"]
  C --> V["Vérification"]
  V --> P["Preuves d'audit"]
  P --> E["Évaluation par rapport<br/>aux critères"]
  E --> F["Constats d'audit<br/>conformité, non-conformité,<br/>bonne pratique, piste d'amélioration"]
  F --> R["Revue par l'équipe"]
  R --> CO["Conclusions d'audit"]
```

Seule une information **vérifiée** devient une preuve. Une affirmation en entretien (« on revoit les droits tous les trimestres ») n'est qu'une source ; elle devient preuve quand tu as vu les comptes rendus des revues, ou recoupé avec une autre source.

### La réunion d'ouverture

Brève (souvent 15 à 30 minutes), elle confirme les objectifs, le champ, les critères et le plan, présente l'équipe, rappelle les règles de confidentialité et de communication, explique comment les constats seront partagés et classés, et précise les conditions d'arrêt éventuel de l'audit. C'est aussi le moment de désigner un **guide** ou interlocuteur côté audité et de vérifier les accès promis.

### Les méthodes de collecte

<CompareTable
  titleA="Méthode"
  titleB="Usage et limites"
  rows={[
    { a: "Entretien", b: "Comprendre un processus, la répartition des rôles, les difficultés réelles. Preuve faible si elle n'est pas corroborée." },
    { a: "Revue documentaire", b: "Politiques, procédures, comptes rendus, contrats. Montre l'intention, pas l'application." },
    { a: "Observation", b: "Voir un processus se dérouler : accueil d'un visiteur, traitement d'une alerte. Ne vaut que pour l'instant observé." },
    { a: "Inspection d'enregistrements", b: "Tickets, journaux, exports de configuration. Preuve forte si l'extraction est fiable." },
    { a: "Réexécution (reperformance)", b: "L'auditeur refait lui-même le contrôle : recalculer un délai, rapprocher deux listes. Preuve la plus forte." },
    { a: "Analyse de données", b: "Traiter une population entière (100 % des comptes, toutes les vulnérabilités) avec un tableur ou un script. Évite l'échantillonnage." },
  ]}
/>

### Conduire un entretien d'audit

Un entretien réussi ressemble à une conversation professionnelle, pas à un interrogatoire. Quelques règles éprouvées :

- **Préparer** : connaître le rôle de la personne, ce que la documentation dit de son activité, et les trois ou quatre points à éclaircir.
- **Mettre à l'aise** : se présenter, rappeler l'objet de l'audit, préciser qu'on audite un processus, pas une personne.
- **Questions ouvertes** d'abord : « Comment se passe l'arrivée d'un nouvel administrateur ? », puis **questions de précision** : « Qui valide ? Où est-ce enregistré ? Montrez-moi le dernier cas. »
- **Demander à voir** : la formule « pouvez-vous me montrer ? » transforme une déclaration en preuve.
- **Écouter et reformuler** : « Si je comprends bien, la revue des droits se fait sur l'ERP mais pas sur le cloud ? »
- **Éviter** les questions orientées (« vous faites bien la revue tous les trimestres ? »), les jugements, les promesses, et les discussions sur les solutions avant d'avoir compris le problème.
- **Conclure** : résumer ce qu'on a compris, annoncer les pièces qu'on attend et le délai.

<TipCallout>
Prends des notes factuelles et datées, en distinguant ce qui est déclaré (« selon X, ... ») de ce qui est observé (« vu le ticket INC-4412 du 12/03 »). Ces notes sont des documents de travail qui fondent tes constats : elles doivent permettre à un autre auditeur d'arriver à la même conclusion.
</TipCallout>

### L'échantillonnage

Quand on ne peut pas examiner toute la **population** (tous les comptes, tous les changements, toutes les vulnérabilités), on examine un **échantillon**. ISO 19011 distingue :

- l'**échantillonnage fondé sur le jugement** : l'auditeur choisit les éléments selon son expérience et les risques (comptes à privilèges, changements urgents, serveurs exposés). Rapide et ciblé, mais on ne peut pas extrapoler statistiquement le résultat à toute la population ;
- l'**échantillonnage statistique** : sélection aléatoire ou systématique, avec un niveau de confiance et une taille calculés. Il permet d'estimer un taux d'erreur dans la population, mais demande une population homogène et plus de travail.

En audit de contrôles, la pratique courante (issue de l'audit financier et non imposée par une norme) fixe la taille de l'échantillon selon la **fréquence du contrôle** testé :

| Fréquence du contrôle | Taille d'échantillon couramment retenue |
| --- | --- |
| Annuel | 1 |
| Trimestriel | 2 |
| Mensuel | 2 à 5 |
| Hebdomadaire | 5 à 15 |
| Quotidien | 20 à 40 |
| Plusieurs fois par jour | 25 à 60 |

Règles de bon sens : la population doit être **complète** (vérifie que l'export n'a pas été filtré : rapprochement avec un total connu, requête exécutée devant toi) ; l'échantillon doit couvrir toute la **période** ; documente la méthode de sélection pour qu'elle soit reproductible ; et quand c'est possible, préfère l'**analyse de 100 %** de la population par script à un échantillon.

### Qualité des preuves

Une preuve est d'autant plus convaincante qu'elle est :

- **pertinente** : elle se rapporte au critère testé et à la période ;
- **fiable** : produite par un système plutôt que déclarée, obtenue directement par l'auditeur plutôt que transmise, externe plutôt qu'interne, écrite plutôt qu'orale, originale plutôt que copie ;
- **suffisante** : en quantité assez grande pour fonder la conclusion.

<AuditCallout>
En audit informatique, la fiabilité d'une extraction est le point faible classique. Un fichier Excel « liste des comptes administrateurs » envoyé par courriel peut avoir été retouché. Préfère une requête exécutée devant toi (ou que tu exécutes toi-même avec un compte de lecture), conserve la requête, la date, le nombre de lignes et, si possible, une empreinte SHA-256 du fichier obtenu.
</AuditCallout>

### Rédiger un constat

Un constat bien construit répond à cinq questions. On l'appelle parfois la méthode des « 5 C » :

<Steps steps={[
  { title: "Critère — ce qui est attendu", description: "La référence précise : « La politique de gestion des accès v3 §4.2 exige une revue semestrielle des comptes à privilèges. »" },
  { title: "Condition — ce qui a été constaté", description: "Les faits, chiffrés et sourcés : « Sur la période, aucune revue n'a été réalisée pour les 48 comptes à privilèges du tenant cloud ; la revue a été faite pour l'annuaire interne (comptes rendus du 15/01 et du 10/07). »" },
  { title: "Cause — pourquoi", description: "La cause racine, pas le symptôme : « La procédure de revue n'a pas été mise à jour lors de la migration ; le tenant cloud n'a pas de propriétaire désigné. »" },
  { title: "Conséquence — le risque", description: "L'impact possible, en termes compréhensibles par la direction : « Des droits d'administration inutiles peuvent subsister ; trois comptes de prestataires dont le contrat a pris fin sont encore actifs. »" },
  { title: "Recommandation — ce qu'il faudrait faire", description: "Une action qui traite la cause : « Désigner un propriétaire du tenant, intégrer ses comptes à privilèges à la revue semestrielle et désactiver sans délai les trois comptes identifiés. »" },
]} />

### Classer les constats

ISO 19011 parle de **conformité** et de **non-conformité**, et laisse chaque programme définir sa classification. Dans les audits de systèmes de management, la convention la plus répandue, alignée sur la pratique des organismes de certification, est la suivante :

<CompareTable
  titleA="Classement"
  titleB="Définition usuelle"
  rows={[
    { a: "Non-conformité majeure", b: "Une exigence n'est pas satisfaite d'une manière qui remet en cause la capacité du système à atteindre ses résultats : absence totale d'un processus exigé (aucun audit interne, aucune revue de direction), défaillance systémique, ou accumulation de non-conformités mineures sur un même sujet." },
    { a: "Non-conformité mineure", b: "Un manquement ponctuel ou partiel qui ne remet pas en cause l'efficacité d'ensemble : une revue d'accès réalisée en retard, un document non mis à jour." },
    { a: "Observation (point sensible)", b: "Pas d'écart avéré, mais une situation qui pourrait en produire un si rien n'est fait." },
    { a: "Piste d'amélioration", b: "Une suggestion pour faire mieux, sans écart. L'audité est libre de la retenir." },
    { a: "Point fort (bonne pratique)", b: "Ce qui fonctionne bien et mérite d'être partagé. Le mentionner renforce la crédibilité du rapport." },
  ]}
/>

En audit interne de type IIA, on note plutôt les constats selon leur **niveau de risque** (critique, élevé, moyen, faible), et l'on formule une **conclusion globale** sur le sujet audité (par exemple : maîtrise satisfaisante, à améliorer, insuffisante).

### Réunion de clôture, rapport et suivi

À la **réunion de clôture**, l'équipe présente les constats et conclusions, s'assure qu'ils sont compris, signale les limites de l'audit (échantillonnage, accès refusé) et explique la suite : délai du rapport, attentes en matière de plans d'action. Les divergences d'opinion non résolues sont consignées.

Le **rapport d'audit** contient au minimum les objectifs, le champ, les critères, l'équipe, les dates et lieux, les constats et leurs preuves, les conclusions et le degré d'atteinte des objectifs. Les constats doivent avoir été **validés contradictoirement** avec les audités avant diffusion : un rapport ne doit jamais contenir de surprise.

Le **plan d'action** appartient aux audités : pour chaque constat, une action, un responsable, une échéance. Le traitement des non-conformités côté management (analyse des causes, registre, revue de direction) est détaillé dans le cours **Gestion de la cybersécurité**, chapitre 7 ; retiens ici la distinction que l'auditeur vérifie :

- la **correction** : action immédiate pour éliminer l'écart constaté (désactiver les trois comptes) ;
- l'**action corrective** : action sur la cause pour éviter la récurrence (désigner un propriétaire, mettre à jour la procédure) ;
- la **vérification d'efficacité** : preuve, quelques mois plus tard, que le problème ne se reproduit pas.

L'auditeur **suit** ensuite les actions (article 6.7 d'ISO 19011, principe 15 des GIAS). Une action n'est clôturée qu'après **vérification d'une preuve**, jamais sur simple déclaration. Les actions en retard sont signalées à la direction puis, si nécessaire, au comité d'audit ; si la direction décide d'accepter un risque que l'audit juge excessif, le responsable de l'audit en discute avec elle et, faute d'accord, porte la question devant le conseil.

## Pratique

### Analyser 100 % d'une population plutôt qu'un échantillon

Un rapprochement simple entre la liste des départs fournie par les RH et l'export des comptes actifs suffit souvent à produire une preuve forte. Exemple avec deux fichiers CSV et quelques commandes :

```bash
# rh_departs.csv : matricule;nom;date_depart   (export RH, 2026)
# comptes.csv    : login;matricule;statut;derniere_connexion  (export annuaire)

# 1) Empreintes des fichiers reçus, pour prouver leur intégrité dans le dossier d'audit
sha256sum rh_departs.csv comptes.csv | tee empreintes.txt

# 2) Matricules des personnes parties
cut -d';' -f1 rh_departs.csv | tail -n +2 | sort -u > partis.txt

# 3) Matricules des comptes encore actifs
awk -F';' 'NR>1 && $3=="actif" {print $2}' comptes.csv | sort -u > actifs.txt

# 4) Intersection : comptes actifs de personnes parties = exceptions à investiguer
comm -12 partis.txt actifs.txt | tee exceptions.txt | wc -l
```

Le résultat n'est pas encore un constat : chaque exception doit être investiguée (compte de service rattaché par erreur ? départ annulé ?) avant d'être retenue.

### Une fiche de constat prête pour le rapport

```text
CONSTAT C-04 — Comptes à privilèges du tenant cloud non revus
Classement  : Non-conformité mineure (risque : élevé)
Critère     : Politique de gestion des accès v3 §4.2 ; ISO/IEC 27002:2022 mesure 5.18
Condition   : 0 revue sur 48 comptes à privilèges du tenant (période 01/01-30/09/2026).
              3 comptes de prestataires sortis (contrats échus 02/2026) encore actifs.
Preuves     : export IAM du 14/10/2026 (requête Q-07, SHA-256 consigné, 312 lignes) ;
              comptes rendus des revues annuaire interne ; entretien RSSI du 13/10.
Cause       : procédure non mise à jour lors de la migration ; pas de propriétaire du tenant.
Conséquence : droits d'administration inutiles, risque d'accès non autorisé à la production.
Recommandation : désigner un propriétaire ; intégrer le tenant à la revue semestrielle ;
              désactiver immédiatement les 3 comptes.
Réponse de l'audité : accord. Correction faite le 16/10 (preuve : journal IAM).
Plan d'action : propriétaire désigné (DSI adjoint) au 31/10 ; procédure v4 au 15/12 ;
              première revue du tenant au 31/01/2027.
```

### Un tableau de suivi des actions

| Constat | Action | Responsable | Échéance | Statut | Preuve de clôture |
| --- | --- | --- | --- | --- | --- |
| C-04 | Désactiver les 3 comptes | Équipe IAM | 16/10/2026 | Clôturée | Journal IAM vérifié le 20/10 |
| C-04 | Procédure de revue v4 | RSSI | 15/12/2026 | En cours | — |
| C-04 | Première revue du tenant | Propriétaire du tenant | 31/01/2027 | À venir | Compte rendu signé attendu |
| C-02 | Couverture du scanner sur le cloud | Équipe Cloud | 30/11/2026 | En retard | Escalade au DSI le 02/12 |

## Lab — Mise en pratique

Tu audites la gestion des changements d'une banque de microfinance. La population compte 1 240 changements sur l'année, dont 85 urgents.

<Steps steps={[
  { title: "Préparer l'entretien", description: "Rédige six questions ouvertes et trois demandes « montrez-moi » pour l'entretien avec le responsable du processus de changement." },
  { title: "Définir l'échantillon", description: "Le contrôle « chaque changement est approuvé avant sa mise en production » s'exerce plusieurs fois par jour. Propose une taille d'échantillon, une méthode de sélection, et explique comment tu traites séparément les 85 changements urgents." },
  { title: "Juger les preuves", description: "Classe de la plus fiable à la moins fiable : déclaration du responsable, capture d'écran envoyée par courriel, export de l'outil de tickets réalisé devant toi, réexécution de la requête par toi-même." },
  { title: "Rédiger un constat", description: "Sur 40 changements testés, 6 ont été déployés avant approbation, tous par la même équipe pendant un week-end de migration. Rédige le constat complet selon les cinq rubriques et propose un classement justifié." },
  { title: "Suivre le plan d'action", description: "Propose une correction, une action corrective et un moyen de vérifier leur efficacité dans six mois. Indique quelle preuve tu exigeras pour clôturer chaque action." },
]} />

## Questions de révision

1. Quelle est la différence entre une source d'information, une preuve d'audit et un constat ?
2. Cite quatre méthodes de collecte et classe-les par force probante croissante.
3. Pourquoi les questions ouvertes et la demande « montrez-moi » sont-elles au cœur de l'entretien d'audit ?
4. Quand préférer l'échantillonnage statistique à l'échantillonnage par jugement ? Et l'analyse de 100 % de la population ?
5. Comment t'assures-tu de la complétude d'une population extraite par l'audité ?
6. Quelles sont les cinq rubriques d'un constat complet ? Laquelle est la plus souvent négligée ?
7. Distingue non-conformité majeure, mineure, observation et piste d'amélioration.
8. Quelle différence fais-tu entre correction, action corrective et vérification d'efficacité ? Qui est responsable de chacune ?
