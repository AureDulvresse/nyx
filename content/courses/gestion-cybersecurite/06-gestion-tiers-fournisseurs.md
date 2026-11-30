---
title: Gérer les tiers et les fournisseurs
chapter: 6
course: gestion-cybersecurite
difficulty: intermediate
duration: 55
tags: [tiers, fournisseurs, chaine-approvisionnement, supply-chain, due-diligence, clauses-securite, plan-assurance-securite, iso27036, gv-sc, cloud]
objectives:
  - Expliquer pourquoi les tiers sont devenus un vecteur majeur de risque cyber
  - Inventorier et classer les fournisseurs selon leur criticité
  - Conduire une évaluation de sécurité proportionnée avant contractualisation
  - Identifier les clauses de sécurité indispensables dans un contrat et un plan d'assurance sécurité
  - Suivre les fournisseurs pendant la relation et organiser une sortie maîtrisée
---

## Introduction

Aucune organisation ne fonctionne seule. La messagerie est chez un fournisseur cloud, la paie chez un éditeur SaaS, le réseau est administré par un infogérant, le logiciel métier est maintenu à distance par son éditeur, et le standard téléphonique dépend d'un opérateur. Chacun de ces **tiers** a, à des degrés divers, accès aux données ou aux systèmes de l'organisation. Chacun est donc une porte d'entrée potentielle.

Les grandes attaques de ces dernières années l'ont montré. En 2020, la compromission de la chaîne de compilation du logiciel Orion de SolarWinds a permis de diffuser une porte dérobée à des milliers de clients via une mise à jour légitime. En 2021, des attaquants ont exploité l'outil de supervision à distance de Kaseya, utilisé par des prestataires informatiques, pour chiffrer en cascade les systèmes de leurs clients. En 2023, l'exploitation d'une vulnérabilité du logiciel de transfert de fichiers MOVEit a entraîné des vols de données chez un très grand nombre d'organisations qui n'avaient elles-mêmes commis aucune erreur.

Le constat est simple : **on peut externaliser une activité, pas la responsabilité de sa sécurité**. Ce chapitre décrit comment gérer les risques liés aux tiers tout au long de la relation : avant, pendant et après le contrat. L'aspect juridique des contrats (responsabilité, NDA, clauses limitatives) est traité dans le cours Droit et réglementation de la cybersécurité, chapitre 4 ; ici, on se concentre sur la démarche de management.

## Ce que demandent les référentiels

Tous les grands référentiels traitent désormais du sujet :

| Référentiel | Exigences sur les tiers |
| --- | --- |
| ISO/IEC 27001:2022, Annexe A | A.5.19 sécurité dans les relations avec les fournisseurs ; A.5.20 sécurité dans les accords avec les fournisseurs ; A.5.21 gestion de la sécurité dans la chaîne d'approvisionnement des TIC ; A.5.22 surveillance, revue et gestion des changements des services fournisseurs ; A.5.23 sécurité de l'utilisation des services cloud |
| ISO/IEC 27036 | Série consacrée à la sécurité des relations avec les fournisseurs : vue d'ensemble, exigences, chaîne d'approvisionnement des TIC, services cloud |
| NIST CSF 2.0 | Catégorie GV.SC, gestion des risques de la chaîne d'approvisionnement, intégrée à la fonction Govern (chapitre 1) |
| NIS2 | La sécurité de la chaîne d'approvisionnement fait partie des mesures minimales de gestion des risques (article 21) |
| DORA (secteur financier européen) | Gestion du risque lié aux prestataires TIC tiers, registre d'information des contrats, clauses contractuelles obligatoires |
| EBIOS Risk Manager | Atelier 3 : cartographie de la menace de l'écosystème et parties prenantes critiques (chapitre 4) |

<LegalCallout>
NIS2 et DORA transforment la gestion des tiers en obligation légale pour les entités concernées, avec des exigences précises de contenu contractuel pour DORA. Le détail de ces textes, leur champ d'application et leurs sanctions sont présentés dans le cours Droit et réglementation de la cybersécurité, chapitre 6. Même hors Union européenne, les entreprises africaines qui servent des clients européens soumis à ces textes en reçoivent les exigences par contrat.
</LegalCallout>

## Le cycle de vie de la relation fournisseur

```mermaid
flowchart LR
  I["1 Inventaire<br/>et classement"] --> E["2 Évaluation<br/>avant contrat"]
  E --> C["3 Contractualisation<br/>clauses, PAS"]
  C --> S["4 Suivi<br/>revues, incidents,<br/>changements"]
  S --> F["5 Fin de relation<br/>réversibilité,<br/>suppression, accès"]
  S -- "réévaluation périodique" --> E
```

### 1. Inventaire et classement

On ne peut pas gérer ce qu'on ne connaît pas. La première étape est un **inventaire des tiers** : qui fournit quoi, quelles données il traite, quels accès il possède, à quels processus il contribue. Cet inventaire est rarement tenu par la sécurité seule : il se construit avec les achats, la comptabilité (qui paie qui ?) et la DSI (qui a un compte, un VPN, une connexion d'API ?).

Les fournisseurs sont ensuite **classés par criticité**, pour proportionner l'effort. Une classification simple en trois niveaux suffit souvent :

| Niveau | Critères typiques | Exigences |
| --- | --- | --- |
| Critique | Accès privilégié au SI, ou traitement de données sensibles en volume, ou indispensable à un service essentiel | Évaluation approfondie, clauses complètes, plan d'assurance sécurité, revue annuelle, droit d'audit exercé |
| Important | Accès limité, données internes, service remplaçable à moyen terme | Questionnaire standard, preuves de certification, clauses standard, revue tous les deux ans |
| Standard | Ni accès ni données sensibles | Clauses de base, pas d'évaluation spécifique |

Le calcul de niveau de menace d'EBIOS RM (dépendance, pénétration, maturité, confiance) vu au chapitre 4 est une excellente façon d'objectiver ce classement.

### 2. Évaluation avant contrat

L'évaluation (*due diligence*) vérifie que le fournisseur est capable de protéger ce qu'on va lui confier. Elle combine plusieurs sources :

- un **questionnaire de sécurité** proportionné à la criticité. Des modèles existent, comme le questionnaire CAIQ de la Cloud Security Alliance pour les services cloud ou le questionnaire SIG de Shared Assessments ;
- des **attestations indépendantes** : certificat ISO/IEC 27001, rapport SOC 2 de type II, qualification SecNumCloud de l'ANSSI pour certains services cloud en France ;
- des **preuves** ciblées : rapport de test d'intrusion récent et plan de correction, politique de sauvegarde, plan de continuité ;
- le cas échéant, un **audit sur place** ou à distance ;
- des sources externes : historique d'incidents publics, notation de sécurité externe, santé financière.

<AuditCallout>
Un certificat ISO/IEC 27001 ne dit rien si on ne lit pas son **périmètre**. Un éditeur peut être certifié pour son centre de données principal, mais pas pour l'équipe de support qui se connecte chez toi, ni pour le produit que tu achètes. Demande le certificat et son périmètre, vérifie que l'organisme de certification est accrédité et que le certificat est en cours de validité, et, pour un fournisseur critique, demande un extrait de la déclaration d'applicabilité. Pour un rapport SOC 2, lis les exceptions relevées par l'auditeur et les mesures que le client doit mettre en œuvre de son côté.
</AuditCallout>

L'évaluation débouche sur une **décision** : accepter le fournisseur, l'accepter sous conditions (mesures à mettre en place avant ou pendant le contrat, inscrites au contrat), ou le refuser. Les risques résiduels sont acceptés par le propriétaire métier selon les critères du chapitre 3.

### 3. Contractualisation

Le contrat est l'outil qui rend les exigences opposables. Pour un fournisseur critique, il devrait couvrir au moins :

| Clause | Contenu |
| --- | --- |
| Exigences de sécurité | Référence à la politique du client ou à un référentiel, mesures minimales (MFA, chiffrement, journalisation, correctifs) |
| Plan d'assurance sécurité (PAS) | Document annexé dans lequel le prestataire décrit comment il répond aux exigences pour cette prestation |
| Notification des incidents | Délai de notification (par exemple 24 h), contenu attendu, coopération à l'enquête ; indispensable pour tenir ses propres délais légaux |
| Droit d'audit | Possibilité d'auditer ou de faire auditer, ou d'obtenir des rapports d'audit indépendants |
| Sous-traitance ultérieure | Information ou autorisation préalable, répercussion des mêmes exigences aux sous-traitants |
| Localisation et protection des données | Pays d'hébergement, transferts, accords de traitement des données personnelles |
| Gestion des accès | Comptes nominatifs, accès via des moyens contrôlés par le client, revue et retrait |
| Continuité | Engagements de disponibilité, plans de continuité testés |
| Réversibilité et fin de contrat | Restitution des données dans un format exploitable, suppression certifiée, assistance à la transition |

<TipCallout>
Le **plan d'assurance sécurité** est une pratique très répandue en France, notamment dans les marchés publics et l'infogérance. Le client exprime ses exigences dans le cahier des charges ; le prestataire y répond dans un PAS qui devient une annexe contractuelle. C'est un moyen concret de transformer des exigences générales en engagements vérifiables, propres à la prestation.
</TipCallout>

### 4. Suivi pendant la relation

Un fournisseur évalué une seule fois, à la signature, peut avoir profondément changé trois ans plus tard. Le suivi comprend :

- des **revues périodiques** selon la criticité : mise à jour des preuves, revue des indicateurs du contrat, comités de pilotage de la prestation ;
- la **surveillance des accès** du fournisseur : comptes, connexions, journalisation, revue des droits ;
- la **gestion des incidents** du fournisseur : notification reçue, analyse de l'impact, retour d'expérience ;
- la **gestion des changements** : nouveau sous-traitant, déménagement de l'hébergement, rachat, nouvelle version majeure ;
- la **veille** : vulnérabilités critiques sur les produits du fournisseur, incidents publics.

### 5. Fin de relation

La fin d'un contrat est un moment à risque souvent négligé : comptes laissés actifs, données restées chez l'ancien prestataire, connexions VPN oubliées. Une procédure de sortie prévoit la restitution des données, l'obtention d'une attestation de suppression, la révocation de tous les accès (comptes, certificats, clés d'API, règles de pare-feu) et la mise à jour de l'inventaire.

## Le cas particulier du cloud

Dans un service cloud, la sécurité est **partagée** entre le fournisseur et le client, et la répartition dépend du modèle :

<CompareTable
  titleA="Modèle de service"
  titleB="Ce qui reste sous la responsabilité du client"
  rows={[
    { a: "IaaS (machines virtuelles, stockage)", b: "Systèmes d'exploitation, correctifs, configuration réseau, applications, identités, données" },
    { a: "PaaS (plateformes, bases managées)", b: "Applications, configuration de la plateforme, identités, données" },
    { a: "SaaS (messagerie, CRM, paie)", b: "Gestion des identités et des accès, configuration du service, usage, données, sauvegardes éventuelles" },
  ]}
/>

Dans tous les cas, **les identités, les configurations et les données restent sous la responsabilité du client**. Beaucoup de fuites dans le cloud viennent d'un stockage mal configuré par le client, pas d'une faille du fournisseur. La mesure A.5.23 d'ISO/IEC 27001:2022 demande d'établir des processus d'acquisition, d'utilisation, de gestion et de sortie des services cloud.

## Pratique

### Un questionnaire proportionné

Un questionnaire de 300 questions envoyé à tous les fournisseurs ne sera pas rempli sérieusement, et personne n'aura le temps de lire les réponses. Mieux vaut une vingtaine de questions bien choisies pour les fournisseurs importants, et un questionnaire approfondi réservé aux critiques. Exemple de questions à fort pouvoir discriminant :

```text
QUESTIONNAIRE FOURNISSEUR — niveau « important » (extrait)

Gouvernance
 1. Disposez-vous d'un responsable de la sécurité nommé ? (nom, fonction)
 2. Êtes-vous certifié ISO/IEC 27001 ? Joindre le certificat et le périmètre.

Accès et identités
 3. Les accès de vos équipes à nos systèmes et à nos données sont-ils
    nominatifs et protégés par une authentification multifacteur ?
 4. Sous quel délai retirez-vous les accès d'un employé qui quitte l'entreprise ?

Vulnérabilités
 5. Sous quel délai appliquez-vous les correctifs critiques sur les systèmes exposés ?
 6. Date et périmètre du dernier test d'intrusion ; état de correction des constats.

Incidents et continuité
 7. Sous quel délai nous notifierez-vous un incident affectant nos données ?
 8. Vos sauvegardes sont-elles isolées et leur restauration testée ? Date du dernier test.

Sous-traitance et données
 9. Quels sous-traitants accèdent à nos données ? Dans quels pays sont-elles hébergées ?
10. Comment nos données sont-elles restituées et supprimées en fin de contrat ?

# Chaque réponse « non » ou vague sur une question critique devient
# soit une condition contractuelle, soit un risque à faire accepter.
```

### Calculer la criticité d'un portefeuille

```python
# Classement simple d'un portefeuille de fournisseurs (notes de 1 à 4)
fournisseurs = {
    "Infogérant réseau":       {"acces": 4, "donnees": 3, "dependance": 4},
    "Éditeur paie SaaS":       {"acces": 2, "donnees": 4, "dependance": 3},
    "Opérateur télécom":       {"acces": 1, "donnees": 2, "dependance": 4},
    "Agence de communication": {"acces": 1, "donnees": 1, "dependance": 1},
    "Cabinet d'expertise comptable": {"acces": 2, "donnees": 3, "dependance": 2},
}

def niveau(n):
    score = max(n.values())  # un seul critère maximal suffit à rendre critique
    return "Critique" if score == 4 else "Important" if score >= 3 else "Standard"

for nom, notes in fournisseurs.items():
    print(f"{nom:32} {niveau(notes)}")
```

La règle du maximum, plutôt que de la moyenne, est un choix délibéré : un fournisseur qui détient un accès d'administration à tout le système est critique, même s'il ne traite aucune donnée personnelle.

## Erreurs fréquentes

La première erreur est de **n'avoir aucun inventaire** des tiers ayant un accès, ce qui empêche de répondre à la question « qui peut se connecter chez nous ? » au moment d'un incident. La deuxième est de **traiter tous les fournisseurs de la même façon**, avec le même questionnaire long : l'effort est dilué et les fournisseurs critiques ne sont pas mieux suivis que les autres.

On voit aussi des organisations qui **se contentent d'un certificat** sans en lire le périmètre, qui **oublient la notification d'incident** dans les contrats, qui **laissent les accès actifs** après la fin du contrat, et qui pensent que **le cloud rend le fournisseur responsable** de leurs propres configurations.

## Lab — Mise en pratique

**Environnement** : terminal Nyx avec Python 3, ou tableur. Cas : Kanga Finance.

<Steps steps={[
  { title: "Inventorier les tiers", description: "Liste au moins huit tiers de Kanga Finance (infogérant, éditeur du cœur bancaire, opérateur télécom pour le paiement mobile, hébergeur, cabinet comptable, prestataire de sécurité, agence de communication, transporteur de fonds…), avec le service rendu, les données traitées et les accès détenus." },
  { title: "Classer par criticité", description: "Note chaque tiers de 1 à 4 sur l'accès, les données et la dépendance, puis exécute le script du chapitre après l'avoir adapté. Discute un cas où la règle du maximum te semble trop sévère ou pas assez.", code: "mkdir -p ~/lab-tiers && cd ~/lab-tiers\nnano criticite.py\npython3 criticite.py" },
  { title: "Rédiger un questionnaire", description: "Rédige un questionnaire de quinze questions pour un fournisseur critique, couvrant gouvernance, accès, vulnérabilités, incidents, continuité, sous-traitance et fin de contrat. Pour chaque question, précise la réponse attendue et ce que tu ferais d'une réponse négative." },
  { title: "Lire un certificat", description: "L'éditeur du cœur bancaire fournit un certificat ISO/IEC 27001:2022 dont le périmètre est « hébergement et exploitation de l'infrastructure du centre de données de Paris ». Quelles questions poses-tu ensuite, et quels risques restent non couverts par ce certificat ?" },
  { title: "Lister les clauses", description: "Pour le contrat avec l'infogérant, liste les clauses de sécurité indispensables et rédige précisément la clause de notification des incidents et la clause de fin de contrat." },
  { title: "Préparer la sortie", description: "Rédige la check-list de fin de contrat avec l'infogérant : données, accès, comptes, certificats, règles de pare-feu, documentation, attestation de suppression, mise à jour de l'inventaire." },
]} />

## À retenir

- On externalise une activité, jamais la responsabilité de sa sécurité ; les attaques par la chaîne d'approvisionnement (SolarWinds, Kaseya, MOVEit) l'ont démontré.
- ISO/IEC 27001:2022 (A.5.19 à A.5.23), ISO/IEC 27036, la catégorie GV.SC du NIST CSF 2.0, NIS2 et DORA encadrent la gestion des tiers.
- Le cycle de vie comprend inventaire et classement, évaluation avant contrat, contractualisation, suivi et fin de relation.
- L'effort est proportionné à la criticité ; un certificat ne vaut que par son périmètre.
- Le contrat et le plan d'assurance sécurité rendent les exigences opposables : notification d'incident, droit d'audit, sous-traitance, accès, réversibilité.
- Dans le cloud, identités, configurations et données restent toujours sous la responsabilité du client.

## Questions de révision

1. Pourquoi les tiers sont-ils devenus un vecteur majeur d'attaque ? Cite un exemple réel et son mécanisme.
2. Quelles mesures de l'Annexe A d'ISO/IEC 27001:2022 traitent des fournisseurs ?
3. Sur quels critères classes-tu un fournisseur comme critique ?
4. Quelles sources combines-tu pour évaluer un fournisseur avant de signer ?
5. Pourquoi faut-il lire le périmètre d'un certificat ISO/IEC 27001 d'un fournisseur ?
6. Cite six clauses de sécurité indispensables dans le contrat d'un fournisseur critique.
7. Qu'est-ce qu'un plan d'assurance sécurité ?
8. Dans un service SaaS, qu'est-ce qui reste sous la responsabilité du client ?
