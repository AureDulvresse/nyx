---
title: Politiques, procédures et sensibilisation
chapter: 5
course: gestion-cybersecurite
difficulty: intermediate
duration: 55
tags: [politiques, pssi, procedures, charte, derogations, sensibilisation, formation, nist-sp-800-50, culture-securite]
objectives:
  - Organiser une pyramide documentaire cohérente, de la politique générale aux procédures et consignes
  - Rédiger une politique de sécurité courte, applicable et vérifiable
  - Gérer le cycle de vie des documents et les demandes de dérogation
  - Concevoir un programme annuel de sensibilisation et de formation adapté aux rôles
  - Mesurer l'efficacité d'un programme de sensibilisation et l'améliorer
---

## Introduction

Une organisation peut avoir les meilleurs outils de sécurité du marché : si personne ne sait qui a le droit d'ouvrir un accès administrateur, si chacun stocke les données clients où il veut, et si la comptable paie la fausse facture d'un faux fournisseur, les outils ne serviront à rien. Les **règles** et les **personnes** sont la moitié de la sécurité.

Ce chapitre traite de ces deux sujets sous l'angle du management. D'abord les **politiques et procédures** : comment structurer les règles, les rédiger pour qu'elles soient appliquées, les faire vivre et gérer les exceptions. Ensuite la **sensibilisation et la formation** : comment construire un programme qui change réellement les comportements. La psychologie de la manipulation, les biais cognitifs et la conception détaillée de formations et de simulations d'hameçonnage sont traités dans le cours Psychologie et ingénierie sociale (chapitre 5) ; on se concentre ici sur le **pilotage** du programme.

## La pyramide documentaire

Les règles de sécurité s'organisent du général au particulier. Chaque niveau a un public, une fréquence de mise à jour et un niveau d'approbation différents.

```mermaid
flowchart TB
  P["Politique de sécurité de l'information<br/>quelques pages — approuvée par la direction"]
  T["Politiques thématiques<br/>contrôle d'accès, cryptographie, sauvegarde,<br/>fournisseurs, télétravail, usage acceptable…"]
  S["Standards et exigences techniques<br/>configurations de référence, longueurs de clés,<br/>durées de conservation"]
  PR["Procédures<br/>qui fait quoi, dans quel ordre"]
  G["Guides, consignes, modes opératoires<br/>pas à pas, fiches réflexes"]
  P --> T --> S --> PR --> G
```

| Niveau | Répond à | Public | Approbation | Revue type |
| --- | --- | --- | --- | --- |
| Politique générale | Pourquoi, quels principes, qui est responsable | Toute l'organisation, parties intéressées | Direction générale | Annuelle ou lors d'un changement majeur |
| Politiques thématiques | Quelles règles sur un sujet | Personnes concernées | Direction ou comité de sécurité | Annuelle |
| Standards | Quelles valeurs précises | Équipes techniques | RSSI | Selon l'évolution technique |
| Procédures | Comment, qui, dans quel ordre | Opérateurs du processus | Responsable du processus | À chaque changement de processus |
| Guides et consignes | Comment faire concrètement | Utilisateurs | RSSI ou responsable métier | Au besoin |

ISO/IEC 27001:2022 exige une **politique de sécurité de l'information** approuvée par la direction (clause 5.2). La mesure A.5.1 de l'Annexe A demande en plus des **politiques spécifiques à une thématique**, approuvées, publiées, communiquées, reconnues par les personnes concernées et revues à intervalles planifiés. ISO/IEC 27002:2022 cite des exemples de thématiques : contrôle d'accès, sécurité physique, gestion des actifs, transfert d'informations, configuration des terminaux, journalisation, sauvegarde, cryptographie, classification, gestion des vulnérabilités, développement sécurisé. Dans le NIST CSF 2.0, ces sujets relèvent de la catégorie **GV.PO** (chapitre 1).

En France, on parle souvent de **PSSI** (politique de sécurité des systèmes d'information) pour désigner l'ensemble politique générale et politiques thématiques. L'État dispose de sa propre PSSI, la PSSIE. La **charte informatique**, ou charte d'usage des ressources numériques, est le document destiné aux utilisateurs : ce qu'ils peuvent faire, ce qu'ils ne doivent pas faire, ce que l'organisation contrôle. Son opposabilité aux salariés dépend du droit du travail local (annexion au règlement intérieur, consultation des représentants du personnel en France) : ces questions sont traitées dans le cours Droit et réglementation de la cybersécurité.

## Rédiger une politique applicable

Une politique que personne ne lit ne protège rien. Quelques principes de rédaction :

- **Courte** : la politique générale tient en deux à cinq pages. Le détail descend dans les politiques thématiques et les procédures.
- **Normative** : « doit » pour une obligation, « devrait » pour une recommandation, « peut » pour une possibilité. Pas de formulations floues du type « il convient de veiller à ».
- **Vérifiable** : chaque règle doit pouvoir être contrôlée. « Les mots de passe doivent être robustes » ne se vérifie pas ; « les comptes d'administration doivent utiliser une authentification multifacteur » se vérifie.
- **Attribuée** : chaque règle a un responsable de sa mise en œuvre.
- **Réaliste** : une règle que personne ne peut respecter (changer de mot de passe toutes les semaines, interdire toute clé USB sans fournir d'alternative) produit des contournements et discrédite toutes les autres.
- **Alignée sur les risques** : une règle doit pouvoir être reliée à un risque du registre ou à une exigence légale ou contractuelle.

<CompareTable
  titleA="Règle mal rédigée"
  titleB="Règle applicable"
  rows={[
    { a: "Les données sensibles doivent être protégées de manière appropriée.", b: "Les données classées « Confidentiel » doivent être chiffrées sur les postes portables et ne doivent être partagées hors de l'organisation que par l'espace d'échange sécurisé." },
    { a: "Il convient de mettre à jour régulièrement les systèmes.", b: "Les correctifs de sécurité critiques doivent être appliqués sous 7 jours sur les systèmes exposés à Internet, et sous 30 jours ailleurs ; tout écart fait l'objet d'une dérogation." },
    { a: "Les accès sont revus périodiquement.", b: "Chaque responsable de service doit revalider les droits d'accès de son équipe aux applications critiques tous les six mois ; la DSI retire les droits non revalidés." },
    { a: "L'usage d'Internet doit rester raisonnable.", b: "L'installation de logiciels non référencés est interdite sur les postes de travail ; les demandes passent par le catalogue de la DSI." },
  ]}
/>

## Le cycle de vie des documents

Chaque document du SMSI suit un cycle : rédaction, relecture par les personnes concernées, approbation au bon niveau, publication, **communication** (un document publié sur l'intranet sans annonce n'est pas communiqué), application, **revue** et mise à jour. La clause 7.5 d'ISO/IEC 27001 demande de maîtriser ces informations documentées : identification, format, revue et approbation, versions, disponibilité, protection, conservation.

Un en-tête de document type :

```text
Référence  : POL-ACC-002            # identifiant stable, cité dans la SoA
Titre      : Politique de contrôle d'accès
Version    : 3.1 — 2026-03-15
Propriétaire : RSSI
Approuvé par : Comité de sécurité du 2026-03-12 (décision n° 2026-07)
Diffusion  : Interne — tout le personnel
Prochaine revue : 2027-03
Historique : 3.0 (2025-03) MFA étendue aux accès distants ; 3.1 ajout des comptes de service
```

## Les dérogations

Aucune politique ne s'applique partout, tout le temps. Un logiciel métier ne supporte pas la MFA, un automate industriel ne peut pas être corrigé, un partenaire impose un mode de transfert non conforme. Sans processus de **dérogation**, deux choses arrivent : soit la règle est contournée en silence, soit elle bloque l'activité et finit abandonnée.

Une dérogation bien gérée comprend :

- la **règle** concernée et le **périmètre** exact de l'écart ;
- la **justification** métier ;
- l'**analyse du risque** induit, avec l'avis du RSSI ;
- les **mesures compensatoires** (isolement réseau, surveillance renforcée, accès restreint) ;
- une **durée limitée** et une date de revue ;
- l'**acceptation** par le propriétaire du risque au niveau prévu par les critères d'acceptation (chapitre 3) ;
- l'inscription dans un **registre des dérogations** suivi en comité.

<WarningCallout>
Une dérogation sans date de fin devient une règle parallèle. Le registre des dérogations est un indicateur de santé du SMSI : s'il grossit sans cesse, soit les règles sont irréalistes et doivent être revues, soit l'organisation ne se donne pas les moyens de les appliquer. Dans les deux cas, c'est un sujet pour la direction.
</WarningCallout>

## Sensibilisation, formation, éducation

La clause 7.2 d'ISO/IEC 27001 demande de s'assurer de la **compétence** des personnes dont le travail affecte la sécurité ; la clause 7.3 exige que tout le personnel soit **sensibilisé** à la politique, à sa propre contribution et aux conséquences d'un manquement ; la mesure A.6.3 de l'Annexe A porte sur la sensibilisation, l'enseignement et la formation. NIS2 impose en outre une formation aux membres des organes de direction et encourage une formation régulière du personnel.

Le NIST a publié en septembre 2024 la révision 1 de la publication spéciale **SP 800-50**, *Building a Cybersecurity and Privacy Learning Program*, qui remplace la version de 2003 et intègre désormais la protection de la vie privée. Elle décrit un programme d'apprentissage (*Cybersecurity and Privacy Learning Program*, CPLP) géré selon un cycle de vie, et distingue plusieurs niveaux :

<CompareTable
  titleA="Niveau"
  titleB="Objectif et exemple"
  rows={[
    { a: "Sensibilisation (awareness)", b: "Attirer l'attention et faire reconnaître les situations à risque. Tous les salariés : courte vidéo sur la fraude au président, affiche sur le signalement d'un courriel suspect." },
    { a: "Formation (training) selon le rôle", b: "Donner des compétences pour un poste. Comptables : procédure de vérification des changements de coordonnées bancaires. Développeurs : codage sécurisé. Administrateurs : gestion des comptes à privilèges." },
    { a: "Éducation et développement professionnel", b: "Construire une expertise durable. Équipe sécurité : certifications, cursus, participation à des exercices de crise." },
  ]}
/>

### Construire un programme annuel

Un programme de sensibilisation se pilote comme un projet récurrent, avec un cycle de vie :

1. **Analyser les besoins** : à partir des risques du registre (fraude au virement, hameçonnage, fuite de données), des incidents passés, des rôles et des exigences réglementaires.
2. **Concevoir** : choisir les publics (tous, nouveaux arrivants, rôles à risque, direction), les messages clés (peu nombreux, concrets), les formats (micro-modules, ateliers, exercices, simulations, campagnes d'affichage) et le calendrier.
3. **Déployer** : intégrer la sensibilisation à l'accueil des nouveaux arrivants, planifier des campagnes réparties sur l'année plutôt qu'une session annuelle unique, et donner aux managers un rôle de relais.
4. **Mesurer** : participation, mais surtout comportements (chapitre 7).
5. **Améliorer** : ajuster contenus et cibles à partir des mesures et des nouveaux incidents.

```text
PROGRAMME DE SENSIBILISATION 2027 — extrait
Risque prioritaire : R-05 Fraude au virement (niveau élevé)

Public           | Action                                  | Période | Indicateur
-----------------|-----------------------------------------|---------|-------------------------------
Comptabilité     | Atelier de 1 h sur cas réels + procédure| T1      | 100 % de l'équipe formée
                 | de rappel sur numéro connu              |         | Taux d'application de la procédure (contrôle trimestriel)
Tout le personnel| Micro-module de 8 min « fraude au       | T1      | Taux de complétion
                 | président et faux fournisseur »         |         |
Assistants de    | Exercice de mise en situation (appel    | T2      | Taux de signalement au RSSI
direction        | simulé d'un faux dirigeant)             |         |
Direction        | Session de 45 min : rôle de la direction| T1      | Présence des membres du comex
                 | en cas de crise et obligations NIS2     |         |
Nouveaux arrivants| Module d'accueil + signature de la     | Continu | 100 % sous 30 jours
                 | charte                                  |         |
```

<TipCallout>
Pour des contenus en français gratuits et de qualité, l'ANSSI propose le MOOC SecNumacadémie, et le dispositif Cybermalveillance.gouv.fr met à disposition un kit de sensibilisation (fiches, vidéos, mémos) réutilisable en entreprise. Adapte toujours les exemples au contexte local : un salarié de Brazzaville ou de Dakar sera plus sensible à un exemple de fraude au paiement mobile qu'à une arnaque à un colis postal européen.
</TipCallout>

### La culture de sécurité

La sensibilisation vise un objectif plus large : une **culture de sécurité**, où signaler une erreur est normal et valorisé, où les managers montrent l'exemple, et où la sécurité est perçue comme une aide au métier plutôt que comme un frein. Quelques leviers de management :

- un **canal de signalement** simple (un bouton dans la messagerie, une adresse unique) et une réponse rapide et bienveillante à chaque signalement ;
- **aucune sanction pour une erreur signalée** de bonne foi ; la sanction est réservée aux violations délibérées, selon un processus disciplinaire connu (mesure A.6.4 d'ISO/IEC 27002:2022) ;
- l'**exemplarité** de la direction, qui suit les mêmes règles et les mêmes formations ;
- des **retours** réguliers : partager les incidents évités grâce à un signalement.

## Pratique

### Une politique générale en une page

```text
POLITIQUE DE SÉCURITÉ DE L'INFORMATION — Kanga Finance — v1.0

1. Finalité
   Protéger la confiance de nos clients en assurant la confidentialité,
   l'intégrité et la disponibilité de leurs données et de nos services de paiement.

2. Engagements de la direction
   - Fixer des objectifs de sécurité annuels et y consacrer les moyens nécessaires.
   - Respecter les exigences légales, réglementaires et contractuelles applicables.
   - Améliorer en continu notre système de management de la sécurité.

3. Principes
   - Toute information a un propriétaire et une classification.
   - Les accès sont accordés selon le besoin d'en connaître et revus régulièrement.
   - Les risques sont appréciés au moins annuellement ; les risques résiduels
     sont acceptés par la direction.
   - Tout incident ou comportement suspect doit être signalé sans délai.

4. Responsabilités
   Direction générale : approuve, arbitre, accepte les risques résiduels élevés.
   RSSI : pilote le SMSI, conseille, contrôle, alerte.
   Managers : font appliquer les règles dans leur équipe.
   Chaque collaborateur : applique les règles et signale les incidents.

5. Documents d'application
   Politiques thématiques POL-xxx, charte d'usage, procédures PRO-xxx.

6. Non-respect
   Les manquements délibérés peuvent entraîner des sanctions disciplinaires.

Approuvée par le Directeur général le JJ/MM/AAAA — revue annuelle.
```

## Erreurs fréquentes

La première erreur est de **copier une politique trouvée sur Internet** : elle cite des outils, des rôles et des processus qui n'existent pas dans l'organisation, et personne ne l'applique. La deuxième est d'**écrire des règles invérifiables** ou irréalistes, qui produisent des contournements.

On voit aussi des **politiques jamais communiquées**, des **dérogations sans échéance**, et des programmes de sensibilisation réduits à une **présentation annuelle obligatoire** mesurée uniquement par le taux de participation. Enfin, sanctionner un salarié qui a cliqué sur un lien puis l'a signalé est le meilleur moyen de faire disparaître les signalements.

## Lab — Mise en pratique

**Environnement** : réflexion guidée, éditeur de texte. Cas : Kanga Finance.

<Steps steps={[
  { title: "Construire la pyramide documentaire", description: "Liste les documents dont Kanga Finance a besoin : la politique générale, six politiques thématiques, trois standards, quatre procédures, deux guides. Pour chacun, indique le propriétaire, l'approbateur et la fréquence de revue." },
  { title: "Réécrire des règles", description: "Réécris ces trois règles pour les rendre applicables et vérifiables : « Les sauvegardes doivent être faites régulièrement. » ; « Les prestataires doivent respecter la sécurité. » ; « Il convient de ne pas cliquer sur les liens suspects. »" },
  { title: "Traiter une demande de dérogation", description: "Le logiciel de crédit ne supporte pas la MFA et ne sera remplacé que dans 18 mois. Rédige la fiche de dérogation complète : règle, périmètre, justification, risque, mesures compensatoires, durée, signataire." },
  { title: "Concevoir le programme de sensibilisation", description: "À partir de trois risques prioritaires de ton registre du chapitre 3, construis un programme annuel : publics, messages clés, formats, calendrier et un indicateur de comportement par action." },
  { title: "Préparer le message de lancement", description: "Rédige le message de 150 mots que le directeur général enverra pour lancer le programme : pourquoi, ce qu'on attend de chacun, comment signaler un incident, et l'engagement qu'aucune erreur signalée de bonne foi ne sera sanctionnée." },
]} />

## À retenir

- Les règles s'organisent en pyramide : politique générale (direction), politiques thématiques, standards, procédures, guides et consignes ; ISO/IEC 27001 exige la politique (5.2) et l'Annexe A des politiques thématiques (A.5.1).
- Une règle utile est courte, normative, vérifiable, attribuée, réaliste et reliée à un risque.
- Les documents ont un cycle de vie maîtrisé (clause 7.5) : version, approbation, communication, revue.
- Les dérogations sont justifiées, compensées, limitées dans le temps, acceptées au bon niveau et suivies dans un registre.
- Sensibilisation, formation par rôle et éducation sont trois niveaux distincts ; NIST SP 800-50 Rev. 1 (2024) décrit un programme d'apprentissage piloté selon un cycle de vie.
- Un programme efficace part des risques, cible les rôles, s'étale sur l'année, mesure les comportements et protège ceux qui signalent.

## Questions de révision

1. Décris les niveaux de la pyramide documentaire et qui approuve chacun.
2. Que demandent la clause 5.2 et la mesure A.5.1 d'ISO/IEC 27001:2022 ?
3. Pourquoi une règle doit-elle être vérifiable ? Réécris « les mots de passe doivent être robustes » en règle vérifiable.
4. Quels éléments une demande de dérogation doit-elle contenir ?
5. Quelle est la différence entre sensibilisation, formation et éducation selon NIST SP 800-50 Rev. 1 ?
6. Quelles sont les étapes d'un programme annuel de sensibilisation ?
7. Pourquoi ne faut-il pas sanctionner une erreur signalée de bonne foi ?
8. Pourquoi le taux de participation ne suffit-il pas à mesurer l'efficacité d'un programme de sensibilisation ?
