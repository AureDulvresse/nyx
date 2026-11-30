---
title: Audit technique et audit organisationnel — le cadre PASSI
chapter: 5
course: audit-conformite
difficulty: advanced
duration: 55
tags: [passi, anssi, audit-technique, audit-organisationnel, iso27008, convention-audit, cause-racine]
objectives:
  - Distinguer audit organisationnel, audit technique et test d'intrusion, et savoir les combiner
  - Connaître les cinq activités d'audit du référentiel PASSI de l'ANSSI (version 2.2) et les cas où la qualification est attendue
  - Utiliser ISO/IEC TS 27008 pour évaluer l'efficacité technique d'une mesure de sécurité
  - Cadrer une mission d'audit technique — convention, périmètre, précautions, gestion des données
  - Relier un constat technique à sa cause organisationnelle pour formuler des recommandations durables
---

## Introduction

« Audit de sécurité » recouvre des réalités très différentes. Pour un auditeur interne, c'est une revue de processus avec entretiens et échantillons. Pour un pentester, c'est une campagne d'exploitation. Pour un client, c'est parfois simplement « quelqu'un qui vient vérifier qu'on est sécurisé ». Ces malentendus coûtent cher : un test d'intrusion ne dit rien de la gouvernance, et un audit organisationnel parfait peut passer à côté d'un serveur exposé et vulnérable.

Ce chapitre clarifie les familles d'audits, présente le référentiel français qui les encadre, la qualification **PASSI** (*Prestataires d'audit de la sécurité des systèmes d'information*) de l'ANSSI, et montre comment combiner technique et organisation dans une même mission. Les techniques de test elles-mêmes sont enseignées dans les cours **Cybersécurité offensive** et **Sécurité web (OWASP)**, le cadre juridique de l'autorisation de test dans le cours **Droit et réglementation de la cybersécurité** (chapitres 1 et 4), et la rédaction des fiches de vulnérabilité dans le cours **Rédaction de rapports**.

## Théorie

### Trois grandes familles

<CompareTable
  titleA="Famille"
  titleB="Question posée et méthode"
  rows={[
    { a: "Audit organisationnel", b: "Les règles, rôles et processus de sécurité sont-ils définis, appliqués et efficaces ? Entretiens, revue documentaire, échantillonnage d'enregistrements, par rapport à un référentiel (politique interne, ISO/IEC 27001, ReCyF, PCI DSS...)." },
    { a: "Audit technique de conformité", b: "Les systèmes sont-ils configurés et construits conformément aux règles ? Revue d'architecture, de configuration, de code source, par comparaison avec un référentiel technique (guides de l'ANSSI, benchmarks CIS, politique de durcissement)." },
    { a: "Test d'intrusion", b: "Un attaquant peut-il atteindre tel objectif depuis telle position ? Recherche et exploitation de vulnérabilités, en boîte noire, grise ou blanche. Démontre une exposition réelle, mais seulement sur ce qui a été testé pendant la durée du test." },
  ]}
/>

Ces approches se complètent. L'audit organisationnel dit si l'organisation est **capable** de maintenir la sécurité dans le temps ; l'audit technique dit si l'**état actuel** est conforme ; le test d'intrusion dit ce qu'un attaquant peut **réellement** faire. Une mission bien conçue en combine souvent plusieurs : par exemple une revue d'architecture et de configuration de l'Active Directory, un test d'intrusion interne, et un audit organisationnel de la gestion des comptes à privilèges.

### Le référentiel PASSI de l'ANSSI

La qualification **PASSI** atteste qu'un prestataire d'audit respecte un référentiel d'exigences publié par l'ANSSI : compétences et évaluation des auditeurs, éthique, organisation, protection des informations de l'audité, déroulement de la mission, contenu du rapport. La version en vigueur est la **version 2.2** du référentiel, publiée par l'ANSSI fin 2024 ; les qualifications selon l'ancienne version 2.0 ne sont plus délivrées pour les nouveaux contrats depuis 2025.

Le référentiel définit **cinq activités d'audit**, pour lesquelles un prestataire peut être qualifié séparément :

<Steps steps={[
  { title: "Audit d'architecture", description: "Vérifier que les choix d'architecture (segmentation, flux, cloisonnement, administration, exposition) respectent l'état de l'art et les exigences de sécurité, à partir des schémas, des entretiens et de vérifications sur les équipements." },
  { title: "Audit de configuration", description: "Vérifier la configuration de composants (systèmes, équipements réseau, annuaires, bases de données, services cloud) par rapport aux bonnes pratiques et aux politiques de durcissement." },
  { title: "Audit de code source", description: "Analyser tout ou partie du code d'une application pour y détecter des vulnérabilités liées au développement, manuellement et avec des outils." },
  { title: "Tests d'intrusion", description: "Simuler les actions d'un attaquant depuis une position donnée, pour découvrir et exploiter des vulnérabilités et mesurer leur impact." },
  { title: "Audit organisationnel et physique", description: "Évaluer l'organisation de la sécurité (gouvernance, politiques, procédures, gestion des risques, conformité) et la sécurité physique des locaux, par rapport à un référentiel." },
]} />

<LegalCallout>
La qualification PASSI n'est pas une obligation générale : une entreprise privée peut faire appel à n'importe quel prestataire. Elle est en revanche attendue ou exigée dans certains cadres réglementaires français, notamment pour les audits des systèmes d'information d'importance vitale des opérateurs d'importance vitale, et elle est recommandée par l'ANSSI pour les administrations, en particulier dans le cadre de l'homologation de sécurité. La liste des prestataires qualifiés, avec les activités couvertes, est publiée sur le site de l'ANSSI. Vérifie toujours la portée exacte de la qualification : un prestataire qualifié pour les tests d'intrusion ne l'est pas forcément pour l'audit organisationnel.
</LegalCallout>

Même hors de France, le référentiel PASSI est une excellente grille de lecture pour **choisir un prestataire** ou **structurer sa propre pratique** : il impose une convention d'audit, une gestion rigoureuse des données de l'audité, des auditeurs dont la compétence est évaluée, et un rapport qui comporte une synthèse lisible par la direction. Si tu travailles dans un autre pays, renseigne-toi sur l'existence d'un dispositif national équivalent auprès de l'autorité de cybersécurité.

### La convention d'audit

Toute mission technique repose sur une **convention d'audit** (ou lettre d'autorisation) signée par une personne habilitée de l'audité. Elle précise au minimum : le périmètre exact (adresses IP, noms de domaine, applications, sites), les activités autorisées et interdites, les dates et plages horaires, les comptes fournis, les contacts d'urgence des deux côtés, les règles en cas de découverte critique ou de compromission antérieure, la gestion des données collectées (stockage, chiffrement, destruction), et l'accord des **tiers** concernés (hébergeur, fournisseur cloud, infogérant) quand leurs systèmes sont touchés. Le fond juridique de l'autorisation et de la responsabilité est traité dans le cours Droit et réglementation de la cybersécurité.

### Évaluer une mesure techniquement : ISO/IEC TS 27008

La spécification technique **ISO/IEC TS 27008** donne des lignes directrices pour l'**évaluation technique** des mesures de sécurité de l'information. Elle complète ISO/IEC 27007 : l'audit de SMSI vérifie que le système de management fonctionne, l'évaluation technique vérifie que les mesures font réellement ce qu'on attend d'elles. Elle distingue trois méthodes, dont la force probante croît :

- l'**examen** (*review*) : lire les spécifications, configurations, journaux ;
- l'**entretien** (*interview*) : interroger les personnes qui conçoivent et exploitent la mesure ;
- le **test** : faire fonctionner la mesure et comparer le résultat attendu au résultat réel, en profondeur variable (tests fonctionnels, tests de pénétration, analyse de couverture).

Côté américain, le **NIST SP 800-53A** révision 5 propose une approche similaire (examiner, interroger, tester) pour évaluer les mesures du catalogue NIST SP 800-53, et le **NIST SP 800-115** reste un guide de référence sur les techniques de test de sécurité.

### Auditer un fournisseur : l'audit de seconde partie

Le cycle de gestion des tiers (classement par criticité, évaluation avant contrat, clauses, suivi, sortie) est décrit dans le cours **Gestion de la cybersécurité**, chapitre 6. L'auditeur intervient à deux moments : quand il audite ce **processus** chez son organisation (les fournisseurs critiques sont-ils identifiés, évalués, suivis ?), et quand il exerce la **clause d'audit** d'un contrat chez le fournisseur lui-même.

Dans ce second cas, l'audit est presque toujours mixte. Le volet organisationnel vérifie les engagements contractuels : gouvernance de la sécurité, gestion des accès des équipes du fournisseur aux systèmes du client, notification des incidents, sous-traitance en cascade, réversibilité. Le volet technique, plus délicat, porte sur ce que le contrat autorise : revue de configuration du service dédié, test d'intrusion du périmètre du client, rarement l'infrastructure mutualisée. Les grands fournisseurs de cloud refusent en général les audits individuels et proposent à la place des rapports d'assurance de tiers (certificats ISO/IEC 27001, rapports SOC 2 de type II, qualification SecNumCloud en France). L'auditeur doit alors **exploiter** ces rapports intelligemment : vérifier le périmètre et la période couverts, lire les exceptions relevées, et surtout identifier les **contrôles complémentaires** que le rapport laisse à la charge du client (gestion de ses propres comptes, configuration de ses ressources), qu'il faut tester chez le client.

<TipCallout>
Prépare un audit de fournisseur comme un audit interne : objectifs, champ et critères écrits (le contrat et ses annexes de sécurité sont les critères), plan communiqué à l'avance, réunion d'ouverture, constats validés contradictoirement. La seule différence est l'autorité : tu n'as que les droits que le contrat te donne, d'où l'importance d'une clause d'audit précise dès la signature.
</TipCallout>

### Du constat technique à la cause organisationnelle

La valeur d'un auditeur se mesure souvent à sa capacité à remonter d'un symptôme technique à une cause organisationnelle. Une vulnérabilité corrigée sans traiter sa cause réapparaîtra ailleurs.

```mermaid
flowchart TB
  T["Constat technique<br/>Serveur web exposé, version de 2023,<br/>vulnérabilité critique connue"] --> Q1{"Le serveur était-il<br/>dans l'inventaire ?"}
  Q1 -->|Non| C1["Cause : inventaire incomplet<br/>pas de découverte des actifs exposés"]
  Q1 -->|Oui| Q2{"Était-il couvert<br/>par le scanner ?"}
  Q2 -->|Non| C2["Cause : périmètre du scan<br/>non rapproché de l'inventaire"]
  Q2 -->|Oui| Q3{"La vulnérabilité était-elle<br/>assignée et suivie ?"}
  Q3 -->|Non| C3["Cause : pas de propriétaire<br/>pour les applications héritées"]
  Q3 -->|Oui| C4["Cause : délais non tenus<br/>ressources, priorisation, exceptions non formalisées"]
```

## Pratique

### Choisir le bon type d'audit selon la question

| Question du commanditaire | Audit adapté | Pourquoi |
| --- | --- | --- |
| « Sommes-nous prêts pour la certification ISO/IEC 27001 ? » | Audit organisationnel (chapitre 4) | La certification porte sur le système de management |
| « Notre nouvelle application de paiement est-elle sûre avant sa mise en ligne ? » | Audit de code + test d'intrusion applicatif | Vulnérabilités de développement et exposition réelle |
| « Notre réseau est-il bien cloisonné après la fusion ? » | Audit d'architecture + configuration | Question de conception et d'état des équipements |
| « Un attaquant interne peut-il devenir administrateur du domaine ? » | Test d'intrusion interne + audit de configuration AD | Démontrer un chemin d'attaque, puis l'expliquer |
| « Notre prestataire d'infogérance respecte-t-il le contrat ? » | Audit de seconde partie, organisationnel et technique | Clause d'audit du contrat, critères contractuels |

### Extrait de convention d'audit

```text
CONVENTION D'AUDIT — extrait
Activités       : audit de configuration (pare-feu FW-01/02, annuaire AD corp.local)
                  test d'intrusion interne (VLAN utilisateurs → serveurs)
Périmètre       : 10.20.0.0/16 ; exclus : 10.20.50.0/24 (automates industriels)
                  # Les systèmes fragiles sont exclus par écrit, pas oralement.
Fenêtre         : 3 au 14 mars 2027, 08:00-19:00 (heure de Paris)
Interdits       : déni de service, ingénierie sociale, modification de données,
                  persistance au-delà de la mission
Comptes fournis : 1 compte utilisateur standard, 1 compte de lecture AD
Découverte critique : appel immédiat au RSSI (+33 ...), puis courriel chiffré
Trace de compromission antérieure : arrêt du test sur la zone, alerte du RSSI
Données         : stockées chiffrées sur poste dédié, détruites 3 mois après le rapport
                  avec procès-verbal de destruction
Tiers           : accord écrit de l'hébergeur joint en annexe 2
Signataire      : Directeur général (pouvoir de représentation vérifié)
```

### Un constat combiné, technique et organisationnel

```text
CONSTAT T-07 / O-03
Observation technique : 14 comptes de service membres du groupe « Admins du domaine »,
  dont 9 avec un mot de passe inchangé depuis plus de 3 ans et un SPN Kerberos
  (vulnérables au Kerberoasting) ; démonstration réalisée : mot de passe d'un compte
  cassé hors ligne en 40 minutes, sans exploitation au-delà de la preuve.
Critère : politique de gestion des comptes à privilèges §2 (moindre privilège, rotation
  annuelle) ; guide de l'ANSSI sur l'administration sécurisée des SI reposant sur AD.
Cause organisationnelle : aucun inventaire des comptes de service ni propriétaire ;
  la revue semestrielle des privilèges ne couvre que les comptes nominatifs.
Recommandations :
  1. Court terme : changer les mots de passe des 9 comptes (aléatoires, longs).
  2. Moyen terme : retirer les droits d'administration du domaine aux comptes de service
     qui n'en ont pas besoin ; utiliser des comptes de service gérés (gMSA).
  3. Organisation : créer l'inventaire des comptes de service avec un propriétaire
     et les intégrer à la revue des privilèges.
```

<CehCallout>
Si tu viens du test d'intrusion, retiens que l'audit attend de toi autre chose qu'une liste de failles : un critère pour chaque constat, une cause racine, et des recommandations qui changent l'organisation. Un rapport qui transforme dix vulnérabilités en trois causes structurelles a beaucoup plus de valeur pour la direction.
</CehCallout>

## Lab — Mise en pratique

Un établissement public de santé au Bénin, opérant aussi une plateforme de téléconsultation hébergée en France, veut « un audit de sécurité » avant le renouvellement de ses contrats.

<Steps steps={[
  { title: "Clarifier la demande", description: "Rédige cinq questions à poser au commanditaire pour déterminer quel type d'audit il lui faut réellement (objectif, référentiel, périmètre, contraintes, destinataires du rapport)." },
  { title: "Composer la mission", description: "Propose une combinaison d'activités parmi les cinq activités PASSI, justifiée par les risques d'un établissement de santé, et estime la répartition des jours entre elles." },
  { title: "Rédiger la convention", description: "Écris les rubriques clés de la convention d'audit : périmètre, exclusions (équipements biomédicaux), interdits, fenêtre, contacts, données de santé collectées, accord de l'hébergeur." },
  { title: "Évaluer une mesure selon ISO/IEC TS 27008", description: "Pour la mesure « authentification forte des médecins sur la téléconsultation », décris ce que tu ferais en examen, en entretien et en test." },
  { title: "Remonter à la cause", description: "Le test révèle un compte administrateur partagé sans MFA sur la plateforme. Applique l'arbre de questions du chapitre pour proposer deux causes organisationnelles possibles et une recommandation pour chacune." },
]} />

## Questions de révision

1. Quelle question chacune des trois familles d'audit permet-elle de trancher ?
2. Cite les cinq activités d'audit du référentiel PASSI.
3. Dans quels cas la qualification PASSI est-elle attendue en France, et que dois-tu vérifier dans la portée d'un prestataire qualifié ?
4. Quels éléments minimaux doit contenir une convention d'audit technique ?
5. Que couvre ISO/IEC TS 27008 et quelles sont ses trois méthodes d'évaluation ?
6. Pourquoi un test d'intrusion réussi ne prouve-t-il pas qu'un système est sûr ?
7. Comment remonter d'une vulnérabilité à sa cause organisationnelle ? Illustre avec un exemple.
8. Que faire si, pendant un audit technique, tu découvres des traces d'une compromission antérieure ?
