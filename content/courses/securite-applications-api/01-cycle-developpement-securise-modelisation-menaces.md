---
title: Cycle de développement sécurisé (SSDLC) et modélisation des menaces
chapter: 1
course: securite-applications-api
difficulty: intermediate
duration: 60
tags: [ssdlc, threat-modeling, stride, dfd, nist-ssdf, devsecops]
ceh_modules: ["Module 14 - Hacking Web Applications"]
objectives:
  - Comprendre pourquoi la sécurité doit être intégrée dès la conception (SSDLC, shift left)
  - Situer les référentiels de développement sécurisé (NIST SSDF, OWASP SAMM, ISO/IEC 27001:2022)
  - Conduire une modélisation des menaces avec un diagramme de flux de données et le modèle STRIDE
  - Appliquer la modélisation des menaces à une API et prioriser les mesures d'atténuation
---

## Introduction

Le cours Sécurité Web (OWASP) t'a appris à reconnaître et corriger des vulnérabilités déjà présentes dans une application. Ce cours adopte un angle différent et complémentaire : comment concevoir et développer une application, et en particulier ses API, pour qu'un maximum de ces vulnérabilités n'apparaissent jamais. C'est la démarche du développeur et de l'architecte sécurité, pas seulement celle de l'auditeur.

Ce premier chapitre pose deux fondations. La première est le **SSDLC** (Secure Software Development Life Cycle), qui intègre la sécurité à chaque étape du développement. La seconde est la **modélisation des menaces** (threat modeling), l'exercice qui permet d'identifier ce qui pourrait mal tourner avant d'écrire la moindre ligne de code. À la fin, tu sauras dessiner un diagramme de flux de données, y placer les frontières de confiance, appliquer STRIDE à chaque élément et transformer les menaces trouvées en exigences de sécurité concrètes.

## Pourquoi la sécurité en fin de cycle coûte plus cher

Dans un cycle de développement traditionnel, la sécurité intervient à la fin : un audit ou un test d'intrusion juste avant la mise en production. Cette approche a un défaut structurel. Une faille de conception découverte à ce stade oblige à reprendre l'architecture, à réécrire du code déjà testé et à repousser la livraison. Découverte en production, elle coûte encore davantage : correction en urgence, éventuel incident, notification réglementaire, atteinte à la réputation.

<CehCallout>
Corriger une faille découverte en production coûte généralement bien plus cher, en temps, en réputation et en urgence, que la même faille détectée à la conception. C'est le principe qui justifie le SSDLC : intégrer la sécurité à chaque étape du développement plutôt qu'en test final. On parle aussi de « shift left », déplacer la sécurité vers la gauche de la frise du projet.
</CehCallout>

```mermaid
flowchart LR
    A["Exigences"] --> B["Conception"]
    B --> C["Développement"]
    C --> D["Test"]
    D --> E["Déploiement"]
    E --> F["Maintenance"]
    A -.-> A1["Exigences de sécurité"]
    B -.-> B1["Modélisation des menaces"]
    C -.-> C1["Revue de code, SAST, SCA"]
    D -.-> D1["DAST, tests de sécurité"]
    E -.-> E1["Configuration durcie"]
    F -.-> F1["Veille et correctifs"]
```

Chaque étape reçoit une activité de sécurité adaptée. Aux **exigences**, on formule des besoins de sécurité (authentification forte, journalisation, chiffrement des données sensibles). À la **conception**, on modélise les menaces. Au **développement**, on applique des règles de codage sécurisé et on outille la revue (chapitre 7). Au **test**, on vérifie dynamiquement. Au **déploiement**, on durcit la configuration. En **maintenance**, on surveille les nouvelles vulnérabilités des dépendances (chapitre 6).

## Les référentiels du développement sécurisé

Plusieurs référentiels publics structurent le SSDLC. Il n'est pas nécessaire de les appliquer tous ; il faut savoir à quoi chacun sert.

<CompareTable
  titleA="Référentiel"
  titleB="Usage"
  rows={[
    { a: "NIST SP 800-218 (SSDF)", b: "Secure Software Development Framework : pratiques de développement sécurisé regroupées en quatre familles (PO préparer l'organisation, PS protéger le logiciel, PW produire un logiciel bien sécurisé, RV répondre aux vulnérabilités). Version finale en vigueur : 1.1 (2022) ; la version 1.2 (SP 800-218 Rev. 1) est en projet depuis décembre 2025" },
    { a: "OWASP SAMM", b: "Modèle de maturité permettant d'évaluer et d'améliorer progressivement le programme de sécurité logicielle d'une organisation (gouvernance, conception, implémentation, vérification, opérations)" },
    { a: "OWASP ASVS", b: "Liste d'exigences de vérification de sécurité applicative (version 5.0 publiée en 2025), organisée en trois niveaux, utilisable comme cahier des charges et comme grille de test" },
    { a: "ISO/IEC 27001:2022", b: "L'annexe A contient un contrôle dédié au cycle de développement sécurisé et des contrôles sur le codage sécurisé et les tests de sécurité (thème technologique A.8)" },
  ]}
/>

<AuditCallout>
L'ISO/IEC 27001:2022 a regroupé ses contrôles en quatre thèmes (A.5 organisationnels, A.6 liés aux personnes, A.7 physiques, A.8 technologiques). Le développement sécurisé relève du thème A.8, qui inclut le cycle de développement sécurisé, les principes d'ingénierie et d'architecture sécurisées, le codage sécurisé et les tests de sécurité. N'utilise plus l'ancienne numérotation de 2013 dans un rapport d'audit. Du côté réglementaire, le Cyber Resilience Act européen (règlement UE 2024/2847) impose aux fabricants de produits comportant des éléments numériques une conception sécurisée et une gestion des vulnérabilités tout au long du cycle de vie : l'obligation de signaler les vulnérabilités activement exploitées et les incidents graves s'applique depuis le 11 septembre 2026, via la plateforme unique de signalement de l'ENISA, et l'ensemble des exigences essentielles s'appliquera à partir du 11 décembre 2027.
</AuditCallout>

### Des exigences de sécurité vérifiables

Une exigence de sécurité utile est **vérifiable** : on doit pouvoir écrire le test qui prouve qu'elle est respectée. « L'application doit être sécurisée » n'est pas une exigence. « Toute requête vers `/api/commandes/{id}` dont l'appelant n'est pas propriétaire de la commande renvoie 404 » en est une : elle se transforme directement en test automatisé. L'OWASP ASVS sert de catalogue pour formuler ces exigences sans repartir de zéro : on choisit un niveau (1 pour une application peu exposée, 2 pour la plupart des applications métier, 3 pour les applications les plus critiques) et on en extrait les exigences pertinentes.

Les **cas d'abus** (abuse cases) complètent les récits utilisateurs classiques. À côté de « En tant que client, je consulte mes commandes », on écrit « En tant qu'attaquant authentifié, je tente de consulter les commandes d'un autre client en changeant l'identifiant ». Chaque cas d'abus devient un critère d'acceptation négatif et un test de non-régression : la fonctionnalité n'est terminée que lorsque l'abus est refusé.

```text
Récit utilisateur : en tant que client, je modifie mon adresse de livraison.

Critères d'acceptation de sécurité (issus de cas d'abus) :
- Un client ne peut modifier que ses propres adresses (sinon 404).
- Les champs « role », « solde » ou « clientId » envoyés dans le corps sont ignorés.
- Une adresse de plus de 500 caractères est refusée (400).
- La modification est journalisée avec l'identité, l'horodatage et l'adresse IP.
```

## La modélisation des menaces

La **modélisation des menaces** est un exercice structuré, réalisé dès la conception, qui consiste à identifier systématiquement ce qui pourrait mal tourner dans une application avant même d'écrire le code. C'est un raisonnement proactif, à l'opposé de l'approche réactive du pentest, qui teste une application déjà construite. Les deux sont complémentaires : la modélisation évite les erreurs de conception, le pentest trouve celles qui ont échappé.

Une manière simple de la retenir tient en quatre questions, popularisées par le Threat Modeling Manifesto : sur quoi travaillons-nous, qu'est-ce qui peut mal tourner, que faisons-nous pour y remédier, et avons-nous fait du bon travail ?

<Steps steps={[
  { title: "Modéliser l'architecture", description: "Représenter les composants de l'application et leurs flux de données, le plus souvent via un diagramme de flux de données (DFD)." },
  { title: "Identifier les frontières de confiance", description: "Repérer les points où les données passent d'une zone de confiance à une autre, par exemple d'Internet vers le serveur applicatif." },
  { title: "Énumérer les menaces", description: "Pour chaque élément et chaque frontière, se demander systématiquement ce qui pourrait être attaqué : c'est ici qu'intervient STRIDE." },
  { title: "Prioriser et traiter", description: "Classer les menaces par risque et définir pour chacune une mesure : atténuer, éliminer, transférer ou accepter explicitement." },
  { title: "Valider", description: "Vérifier que chaque mesure décidée a bien été implémentée et testée, et mettre à jour le modèle quand l'architecture évolue." },
]} />

### Le diagramme de flux de données

Le **DFD** (Data Flow Diagram) utilise quelques éléments simples : des **entités externes** (un utilisateur, un service tiers), des **processus** (le serveur applicatif, une fonction), des **stockages de données** (une base, un cache, un fichier) et des **flux** qui les relient. On y superpose les **frontières de confiance**, ces lignes que les données franchissent en changeant de niveau de confiance.

```mermaid
flowchart LR
    U["Utilisateur (Internet)"] -->|"Requête HTTPS"| GW["API Gateway"]
    subgraph Zone_interne["Zone de confiance interne"]
        GW --> APP["Service applicatif"]
        APP --> DB[("Base de données")]
        APP --> PAY["Fournisseur de paiement"]
    end
```

Une **frontière de confiance** est un point où les données traversent une zone dont le niveau de confiance change, par exemple d'Internet vers le serveur. Chaque frontière est un endroit où l'on doit authentifier, valider et autoriser, parce que ce qui arrive de l'autre côté n'est pas fiable.

## Le modèle STRIDE

**STRIDE**, conçu chez Microsoft, structure l'énumération des menaces en six catégories, chacune violant une propriété de sécurité.

<CompareTable
  titleA="Catégorie STRIDE"
  titleB="Menace et propriété violée"
  rows={[
    { a: "Spoofing (usurpation)", b: "Se faire passer pour un autre utilisateur ou système ; viole l'authentification" },
    { a: "Tampering (altération)", b: "Modifier des données ou du code sans autorisation ; viole l'intégrité" },
    { a: "Repudiation (répudiation)", b: "Nier avoir réalisé une action, faute de journalisation suffisante ; viole la non-répudiation" },
    { a: "Information disclosure (divulgation)", b: "Exposer des informations à des personnes non autorisées ; viole la confidentialité" },
    { a: "Denial of Service (déni de service)", b: "Rendre un service indisponible ; viole la disponibilité" },
    { a: "Elevation of privilege (élévation de privilège)", b: "Obtenir des droits supérieurs à ceux accordés ; viole l'autorisation" },
  ]}
/>

<TipCallout>
STRIDE structure la réflexion pour ne rien oublier. Pour chaque composant et chaque flux du DFD, on se demande méthodiquement s'il est exposé à chacune des six catégories, plutôt que de réfléchir aux menaces de façon improvisée. Des outils comme OWASP Threat Dragon ou Microsoft Threat Modeling Tool aident à dessiner le DFD et à générer une première liste de menaces.
</TipCallout>

D'autres méthodes existent et répondent à d'autres besoins : **PASTA**, orientée risque métier, ou **LINDDUN**, centrée sur la vie privée et utile pour l'analyse d'impact relative à la protection des données exigée par le RGPD. STRIDE reste la méthode d'entrée la plus répandue.

## Modélisation des menaces appliquée à une API

Une API expose généralement une frontière de confiance très nette entre un client potentiellement non maîtrisé et le système d'information. Le client peut être une application mobile décompilable, un script, ou un attaquant qui forge ses requêtes à la main. Tout ce qu'il envoie doit être considéré comme non fiable.

<CehCallout>
Le threat modeling d'une API doit porter une attention particulière à trois thèmes. L'authentification, parce qu'une authentification faible expose d'abord au spoofing. La validation des entrées, parce que son absence expose au tampering. Et le contrôle d'accès sur chaque endpoint et chaque objet, parce que son absence expose à l'élévation de privilège. Ces thèmes sont détaillés dans les chapitres 2 à 4.
</CehCallout>

```text
Exemple d'analyse STRIDE pour l'endpoint GET /api/commandes/{id}

S - Spoofing     : un jeton volé ou forgé permet d'agir au nom d'un autre client
                   -> jetons à courte durée de vie, vérification stricte de la signature
T - Tampering    : le client modifie l'identifiant ou le corps de la requête
                   -> validation de schéma côté serveur
R - Repudiation  : un client nie avoir consulté ou modifié une commande
                   -> journalisation horodatée de l'identité et de l'action
I - Disclosure   : la réponse renvoie des champs internes inutiles
                   -> filtrage explicite des champs renvoyés
D - DoS          : appels massifs sur l'endpoint
                   -> limitation de débit par client
E - Elevation    : accès à la commande d'un autre client (BOLA)
                   -> vérification de propriété de l'objet à chaque requête
```

## Prioriser les menaces et décider du traitement

Une séance de modélisation produit facilement plusieurs dizaines de menaces. Toutes ne méritent pas le même effort. La méthode la plus répandue consiste à estimer, pour chacune, une **probabilité** (l'attaque est-elle facile, l'élément est-il exposé sur Internet, existe-t-il des outils publics ?) et un **impact** (données personnelles exposées, perte financière, indisponibilité), puis à les croiser dans une matrice simple à trois niveaux. L'ancienne méthode de notation DREAD, longtemps associée à STRIDE, a été abandonnée par Microsoft lui-même car ses scores étaient trop subjectifs ; une matrice probabilité-impact discutée en équipe suffit dans la plupart des cas.

<CompareTable
  titleA="Décision"
  titleB="Quand l'utiliser"
  rows={[
    { a: "Atténuer", b: "Cas le plus fréquent : ajouter un contrôle qui réduit la probabilité ou l'impact (vérification de propriété, limitation de débit, chiffrement)" },
    { a: "Éliminer", b: "Supprimer la fonctionnalité ou le flux à l'origine de la menace, par exemple ne plus stocker une donnée inutile" },
    { a: "Transférer", b: "Confier le risque à un tiers mieux placé : prestataire de paiement certifié PCI DSS plutôt que stockage local des cartes" },
    { a: "Accepter", b: "Risque faible ou mesure disproportionnée : décision explicite, documentée, signée par un responsable et réexaminée à date fixe" },
  ]}
/>

Le résultat se consigne dans un registre simple, versionné avec le code : identifiant de la menace, élément du DFD concerné, catégorie STRIDE, niveau de risque, décision, exigence ou ticket associé, statut de vérification. Ce registre relie directement la conception au backlog et aux tests.

### Modéliser en continu plutôt qu'une fois

Dans une équipe qui livre chaque semaine, un atelier de modélisation de deux jours par an ne suit pas le rythme. La pratique recommandée est une **modélisation incrémentale** : un atelier initial sur l'architecture, puis une courte revue (quinze à trente minutes) dès qu'une modification touche une frontière de confiance — nouvel endpoint public, nouveau fournisseur tiers, nouveau type de donnée sensible, changement du mécanisme d'authentification. Une question ajoutée au modèle de pull request (« cette modification crée-t-elle ou déplace-t-elle une frontière de confiance ? ») suffit souvent à déclencher la revue au bon moment.

<TipCallout>
Le DFD gagne à être écrit « en code » (par exemple un diagramme Mermaid ou un fichier Threat Dragon dans le dépôt) : il est alors relu en pull request comme le reste du code, et son historique montre l'évolution de l'architecture. Un modèle rangé dans un document à part est presque toujours périmé six mois plus tard.
</TipCallout>

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "Conception", attack: "Exploiter un défaut d'architecture impossible à corriger par un simple patch", defense: "Modélisation des menaces dès la conception, exigences de sécurité explicites" },
  { phase: "Frontière de confiance", attack: "Envoyer des données non fiables à travers une frontière non contrôlée", defense: "Authentifier, valider et autoriser à chaque frontière" },
  { phase: "Traçabilité", attack: "Agir sans laisser de trace exploitable", defense: "Journalisation horodatée couvrant la menace de répudiation" },
]} />

## Erreurs fréquentes

La première erreur est de considérer la modélisation des menaces comme un document ponctuel, rédigé une fois puis oublié : le modèle doit évoluer avec l'architecture. La deuxième est de vouloir tout modéliser d'un coup et d'abandonner face à la complexité ; il vaut mieux commencer par la fonctionnalité la plus exposée. La troisième est d'oublier la colonne « traitement » : une liste de menaces sans mesure décidée n'apporte rien. La quatrième est d'ignorer la répudiation, en négligeant la journalisation qui permet pourtant de reconstituer un incident.

## Lab — Mise en pratique

**Environnement** : réflexion guidée (sans terminal), ou OWASP Threat Dragon si disponible

<Steps steps={[
  { title: "Dessiner le DFD", description: "Pour une application web classique (client, API gateway, service applicatif, base de données, fournisseur de paiement), dessine le diagramme de flux de données." },
  { title: "Placer les frontières de confiance", description: "Identifie les frontières traversées par une requête utilisateur et justifie le changement de niveau de confiance à chacune." },
  { title: "Appliquer STRIDE à un formulaire de connexion", description: "Identifie au moins une menace plausible pour chacune des six catégories de STRIDE." },
  { title: "Appliquer STRIDE à un endpoint d'API", description: "Reprends l'endpoint GET /api/commandes/{id} et propose une mesure d'atténuation par menace." },
  { title: "Prioriser", description: "Classe les menaces trouvées selon leur probabilité et leur impact, et choisis les trois à traiter en premier." },
  { title: "Formuler des exigences", description: "Transforme chaque mesure retenue en exigence de sécurité vérifiable, par exemple sous la forme d'un critère d'acceptation." },
]} />

## À retenir

- Le SSDLC intègre la sécurité à chaque étape du développement, car une faille détectée tard coûte bien plus cher à corriger.
- Le NIST SSDF, l'OWASP SAMM et ASVS, et l'ISO/IEC 27001:2022 (thème A.8) structurent le développement sécurisé ; le Cyber Resilience Act impose déjà le signalement des vulnérabilités exploitées.
- Une exigence de sécurité doit être vérifiable ; les cas d'abus la transforment en critère d'acceptation et en test.
- Chaque menace reçoit une décision explicite : atténuer, éliminer, transférer ou accepter (de façon documentée).
- La modélisation des menaces est proactive et menée dès la conception, à l'opposé du pentest réactif.
- Sa démarche : modéliser l'architecture en DFD, identifier les frontières de confiance, énumérer les menaces, prioriser et traiter, valider.
- STRIDE couvre six catégories : usurpation, altération, répudiation, divulgation, déni de service, élévation de privilège.
- Pour une API, l'attention se porte en priorité sur l'authentification, la validation des entrées et le contrôle d'accès.

## Questions de révision

1. Pourquoi une faille de sécurité détectée en production coûte-t-elle généralement plus cher qu'une faille détectée à la conception ?
2. En quoi la modélisation des menaces se distingue-t-elle fondamentalement d'un test d'intrusion ?
3. Qu'est-ce qu'une frontière de confiance dans un diagramme de flux de données ?
4. Que signifient les six lettres de STRIDE, et quelle propriété de sécurité chaque catégorie viole-t-elle ?
5. Pourquoi la répudiation est-elle liée à la journalisation ?
6. Quels thèmes faut-il examiner en priorité lors de la modélisation des menaces d'une API, et pourquoi ?
7. Pourquoi un modèle de menaces doit-il être mis à jour au fil de l'évolution de l'architecture ?
8. Qu'est-ce qu'un cas d'abus, et comment le transformer en critère d'acceptation testable ?
9. Dans quelles conditions est-il légitime d'« accepter » un risque, et que faut-il documenter ?
