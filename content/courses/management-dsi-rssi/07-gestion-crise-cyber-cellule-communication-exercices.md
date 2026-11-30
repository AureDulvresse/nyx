---
title: Gérer une crise cyber — cellule, décisions, communication et exercices
chapter: 7
course: management-dsi-rssi
difficulty: advanced
duration: 65
tags: [crise-cyber, cellule-de-crise, decisions-crise, communication-crise, exercice-crise, retex, anssi, mode-degrade]
objectives:
  - Distinguer un incident d'une crise cyber et savoir quand déclencher le dispositif de crise
  - Organiser une cellule de crise stratégique et ses liens avec la cellule opérationnelle
  - Préparer les décisions majeures d'une crise (isolement, mode dégradé, rançon, plainte, notifications)
  - Définir une stratégie de communication de crise selon les recommandations de l'ANSSI
  - Concevoir, animer et exploiter un exercice de crise cyber
---

## Introduction

Un vendredi soir, les écrans des agences affichent une demande de rançon. Le lundi, la facturation est arrêtée, les salaires de fin de mois sont menacés, un journaliste appelle pour vérifier une revendication publiée par les attaquants, et le conseil d'administration demande ce qui se passe. Ce n'est plus un incident technique : c'est une **crise**, qui engage toute l'organisation et dont l'issue dépend autant des décisions de la direction que du travail des équipes techniques.

Le cours Cybersécurité défensive (chapitre 6) détaille la méthodologie de **réponse à incident** : confinement, investigation, éradication, remédiation, préservation des preuves et obligations de notification. Son chapitre 7 traite des sauvegardes et de la continuité d'activité. Ce chapitre se place au niveau de la **direction et du RSSI** : organiser la cellule de crise stratégique, préparer les décisions difficiles, communiquer, et s'entraîner. Il s'appuie sur la collection de guides de gestion de crise de l'ANSSI : *Crise d'origine cyber, les clés d'une gestion opérationnelle et stratégique* (avec le CDSE), *Anticiper et gérer sa communication de crise cyber* et *Organiser un exercice de gestion de crise cyber* (avec le Club de la continuité d'activité).

## Théorie

### Incident ou crise ?

Un **incident** se traite avec les moyens et les procédures habituels. Une **crise** survient quand l'événement dépasse ces capacités et menace les activités essentielles, la sécurité des personnes, la situation financière ou la réputation de l'organisation, au point d'exiger une organisation et une prise de décision exceptionnelles.

Les critères de déclenchement doivent être fixés **à l'avance** et validés par la direction, par exemple :

- arrêt ou menace d'arrêt d'une activité essentielle au-delà d'une durée définie ;
- compromission de l'annuaire ou des sauvegardes ;
- fuite avérée ou revendiquée de données sensibles ;
- impact visible à l'extérieur : clients, partenaires, médias, réseaux sociaux ;
- obligation de notification à une autorité dans un délai court.

Une crise cyber a des traits particuliers : elle est souvent **longue**, de plusieurs semaines à plusieurs mois avant un retour à la normale ; elle se déroule avec des **outils dégradés**, puisque la messagerie, l'annuaire ou la téléphonie peuvent être compromis ; elle comporte une **forte incertitude** au début sur l'étendue réelle de l'attaque ; et elle implique un **adversaire actif**, qui peut réagir, revenir ou faire pression en contactant directement journalistes, clients ou salariés.

### Les quatre temps de la crise selon l'ANSSI

Le guide *Crise d'origine cyber, les clés d'une gestion opérationnelle et stratégique* organise la gestion d'une crise en phases successives, précédées d'une préparation.

```mermaid
flowchart LR
  P["Préparer<br/>organisation, annuaire de crise,<br/>outils dégradés, exercices"] --> A["Alerter, mobiliser,<br/>endiguer"]
  A --> B["Maintenir la confiance<br/>et comprendre l'attaque"]
  B --> C["Relancer les activités<br/>métiers"]
  C --> D["Tirer les leçons<br/>et capitaliser"]
  D --> P
```

- **Alerter, mobiliser, endiguer** : déclencher le dispositif, réunir la cellule, prendre les premières mesures pour limiter la propagation, activer les soutiens externes.
- **Maintenir la confiance et comprendre l'attaque** : communiquer avec les parties prenantes pendant que l'investigation établit le périmètre et le mode opératoire.
- **Relancer les activités métiers** : fonctionner en mode dégradé, puis reconstruire et redémarrer de façon sécurisée, par priorités.
- **Tirer les leçons et capitaliser** : retour d'expérience et plan d'amélioration.

### L'organisation de la cellule de crise

Une crise cyber mobilise deux niveaux qui travaillent ensemble, mais ne doivent pas se confondre.

<CompareTable
  titleA="Cellule stratégique (décisionnelle)"
  titleB="Cellule opérationnelle (technique)"
  rows={[
    { a: "Présidée par le directeur général ou son représentant désigné", b: "Pilotée par le RSSI, le DSI ou un coordinateur technique" },
    { a: "Membres : direction générale, directions métiers concernées, finances, juridique, communication, ressources humaines, DPO, RSSI", b: "Membres : équipes systèmes et réseaux, SOC, prestataire de réponse à incident, experts métiers des applications" },
    { a: "Décide : priorités de redémarrage, mode dégradé, communication, notifications, plainte, relations avec les autorités et l'assureur", b: "Exécute : confinement, investigation, reconstruction, restauration ; éclaire la cellule stratégique sur l'état technique" },
    { a: "Rythme : points de situation à heures fixes, deux ou trois par jour au début", b: "Rythme : travail continu, avec des relèves organisées" },
  ]}
/>

Le **RSSI** fait souvent le lien entre les deux niveaux : il traduit la situation technique en impacts et en options pour la direction, et les décisions de la direction en priorités pour les équipes. Dans les grandes crises, une **cellule communication** et une **cellule métiers et continuité** s'ajoutent. La cellule stratégique tient une **main courante** des décisions, horodatée, qui sert à la coordination, au retour d'expérience et, le cas échéant, à démontrer la diligence de la direction.

<TipCallout>
Prépare un **annuaire de crise** imprimé et hors ligne : membres de la cellule et leurs suppléants, numéros personnels, prestataire de réponse à incident, assureur, avocat, autorités, principaux clients et fournisseurs. Prévois un **moyen de communication indépendant** du système d'information compromis : téléphones et messagerie de secours, salle de crise physique. Une cellule de crise qui organise sa réunion par la messagerie que lit l'attaquant lui livre sa stratégie.
</TipCallout>

### Les décisions difficiles

La valeur ajoutée de la cellule stratégique se joue sur quelques décisions à fort enjeu, presque toujours prises dans l'incertitude. Les préparer en amont, sous forme de **fiches réflexes**, fait gagner des heures précieuses.

**Isoler ou maintenir.** Couper les connexions Internet, les liaisons entre sites ou l'accès des partenaires limite la propagation, mais arrête aussi des activités. La cellule opérationnelle propose, la cellule stratégique arbitre, en connaissant l'impact métier de chaque coupure.

**Passer en mode dégradé.** Quelles activités poursuivre sans informatique, comment, et pendant combien de temps ? Les procédures dégradées (bons papier, encaissement manuel, paie sur la base du mois précédent) se préparent dans le plan de continuité d'activité, pas pendant la crise.

**Prioriser le redémarrage.** Toutes les applications ne peuvent pas redémarrer en même temps. L'ordre suit les activités essentielles identifiées dans le bilan d'impact sur l'activité (BIA), et la reconstruction se fait sur des bases saines pour ne pas réinfecter le système. Les guides de l'ANSSI sur la remédiation (*Cyberattaques et remédiation*) détaillent ce pilotage.

**Payer ou non une rançon.** Les autorités françaises et européennes recommandent de ne pas payer : le paiement ne garantit ni la remise d'un outil de déchiffrement fonctionnel ni la non-publication des données, il finance de nouvelles attaques et peut exposer à des risques juridiques, notamment si le bénéficiaire fait l'objet de sanctions. La décision appartient à la direction, éclairée par le juridique ; le RSSI apporte l'évaluation technique, par exemple l'état réel des sauvegardes.

**Porter plainte et notifier.** Le dépôt de plainte, les notifications à l'autorité de protection des données, au CSIRT ou à l'autorité compétente au titre de NIS2, au régulateur sectoriel et à l'assureur ont chacun leurs délais. Le cours Droit et réglementation de la cybersécurité (chapitres 2 et 6) et le cours Cybersécurité défensive (chapitre 6) détaillent ces obligations ; la cellule stratégique doit simplement disposer d'une **fiche des échéances** préparée à l'avance et d'une personne chargée de les suivre.

<WarningCallout>
Une crise longue épuise les équipes. Organise dès le premier jour des **relèves**, une durée maximale de travail, des repas et du repos. Des décisions prises à la quarantième heure sans sommeil sont de mauvaises décisions. Le guide de l'ANSSI insiste aussi sur l'attention portée aux collaborateurs, y compris après la crise, et le retour d'expérience doit inclure la charge humaine.
</WarningCallout>

### Les soutiens externes

Aucune organisation ne gère seule une crise majeure. Les contacts doivent être identifiés et, pour les prestataires, contractualisés avant la crise :

- un **prestataire de réponse aux incidents**, idéalement qualifié (PRIS en France), sous contrat d'astreinte ;
- l'**assureur cyber**, à prévenir rapidement selon les conditions du contrat ;
- un **avocat** spécialisé ;
- les **autorités** : en France, l'ANSSI et le CERT-FR pour les entités qu'ils accompagnent, le dispositif **17Cyber** et Cybermalveillance.gouv.fr pour l'orientation des victimes, les forces de l'ordre pour la plainte ; ailleurs, le **CSIRT national** et les unités spécialisées de police ou de gendarmerie ;
- les **pairs** et les réseaux sectoriels, qui partagent parfois des indicateurs de compromission.

### Communiquer pendant la crise

Le guide de l'ANSSI *Anticiper et gérer sa communication de crise cyber* insiste sur un point : le communicant doit être **intégré à la cellule de crise** dès le début, et non informé après coup. Il recommande de commencer par un **état des lieux** : les faits constatés et leur visibilité à l'extérieur, les canaux de communication encore disponibles, la perception en interne, dans les médias et sur les réseaux sociaux, les obligations légales d'information (par exemple au titre du RGPD), les communications déjà faites par d'autres parties prenantes, et le comportement des attaquants, dont certains revendiquent publiquement leurs attaques ou contactent directement journalistes et salariés pour accroître la pression.

Vient ensuite le choix d'une **posture** :

- **proactive** lorsque l'attaque ou ses effets sont visibles, comme avec un rançongiciel qui paralyse un service : l'information circule déjà, l'organisation doit prendre la parole vite pour expliquer, rassurer et préserver sa réputation ;
- **proactive ou réactive** lorsqu'une attaque est détectée mais reste invisible de l'extérieur, comme un espionnage : on peut préparer les messages sans prendre la parole immédiatement, tout en sachant qu'une attaque est parfois médiatisée des mois plus tard.

Le guide rappelle que le communicant **propose** une posture, mais que le **choix revient aux dirigeants**, dans une analyse globale des coûts et bénéfices humains, financiers, juridiques et réputationnels, à réévaluer tout au long de la crise.

Quelques règles complètent cette démarche :

- **l'interne d'abord** : les salariés doivent apprendre la situation par leur employeur, pas par la presse ; ce sont aussi les premiers ambassadeurs ;
- des **messages clés** courts, validés par la cellule stratégique et le juridique, qui disent ce que l'on sait, ce que l'on ne sait pas encore, ce que l'on fait et quand on donnera des nouvelles ;
- **aucune affirmation non vérifiée**, en particulier « aucune donnée n'a été volée » tant que l'investigation ne l'a pas établi ;
- un **porte-parole** unique ou un petit nombre de porte-paroles désignés et préparés ;
- des **canaux de secours** préparés, puisque le site web ou la messagerie peuvent être indisponibles.

### Sortir de la crise et capitaliser

La sortie de crise se décide explicitement : les activités essentielles ont redémarré, la menace est éradiquée, la surveillance est renforcée, et le pilotage peut revenir aux instances habituelles. Le retour d'expérience suit, en deux temps : **à chaud**, dans les jours qui suivent, pour recueillir les ressentis et les faits avant qu'ils ne s'effacent ; **à froid**, quelques semaines plus tard, pour analyser les causes et construire un plan d'action suivi par la direction. La méthode du post-mortem sans blâme est présentée dans le cours Cybersécurité défensive, chapitre 10.

### S'entraîner : les exercices de crise

Une organisation qui découvre sa cellule de crise le jour de l'attaque perd un temps considérable. Le guide de l'ANSSI *Organiser un exercice de gestion de crise cyber* décrit la démarche complète, de la conception au retour d'expérience.

<CompareTable
  titleA="Format"
  titleB="Description et usage"
  rows={[
    { a: "Exercice sur table", b: "Les participants, réunis autour d'une table, réagissent à un scénario présenté par étapes par un animateur. Simple à organiser, idéal pour une première fois ou pour une direction générale" },
    { a: "Exercice de simulation", b: "La cellule de crise fonctionne en conditions proches du réel ; une cellule d'animation joue les acteurs extérieurs (journalistes, clients, autorités, attaquants) et envoie des stimuli selon un chronogramme. Plus exigeant, plus réaliste" },
    { a: "Exercice technique", b: "Les équipes techniques s'entraînent à la détection, à l'investigation ou à la restauration sur un environnement dédié ; souvent couplé à un exercice décisionnel" },
  ]}
/>

Les étapes clés d'un exercice :

1. **Fixer le cadre** : objectifs précis (tester la mobilisation, la prise de décision, la communication, le mode dégradé), périmètre, participants, format, date, et sponsor à la direction.
2. **Concevoir le scénario** : réaliste et adapté à l'organisation, construit à partir de l'appréciation des risques, avec une trame et des événements qui obligent à décider.
3. **Préparer l'animation** : un **chronogramme** qui liste les stimuli heure par heure, des documents fictifs (articles de presse, messages d'attaquants, appels de clients), une équipe d'animation et des observateurs.
4. **Jouer l'exercice** : en conditions sûres, sans toucher à la production, avec un mot convenu pour interrompre l'exercice si un incident réel survient.
5. **Tirer les enseignements** : retour d'expérience à chaud en fin d'exercice, retour à froid avec les observations, rapport écrit, restitution à la direction et plan d'action.

## Pratique

### Une fiche réflexe pour la première heure de la cellule stratégique

```text
FICHE RÉFLEXE — Première réunion de la cellule de crise stratégique

Avant la réunion (coordinateur)
  [ ] Convocation par le canal de secours (pas la messagerie de l'entreprise)
  [ ] Ouverture de la main courante (heure UTC et heure locale, auteur, décision)

Ordre du jour (45 minutes maximum)
  1. Point de situation technique (RSSI, 5 min) : ce que l'on sait, ce que l'on
     ne sait pas, hypothèses, prochaines étapes de l'investigation
  2. Impacts métiers (directions, 10 min) : activités arrêtées ou menacées,
     clients et partenaires touchés, échéances critiques (paie, livraisons)
  3. Décisions immédiates (DG, 15 min)
     [ ] Isolement : quels sites, quelles connexions, quel impact
     [ ] Mode dégradé : quelles activités, quelles procédures
     [ ] Soutiens : prestataire de réponse, assureur, avocat
     [ ] Échéances légales : notifications, plainte — responsable désigné
  4. Communication (10 min) : état des lieux, posture, message interne,
     porte-parole, réponse type aux sollicitations extérieures
  5. Organisation (5 min) : prochaine réunion, relèves, suppléants

Après la réunion
  [ ] Décisions consignées dans la main courante
  [ ] Message interne diffusé
```

### Un message interne de première heure

```text
Objet : Incident informatique en cours — consignes

Depuis ce matin, une partie de nos systèmes informatiques est indisponible
à la suite d'une cyberattaque. Une cellule de crise est mobilisée et travaille
avec des spécialistes.

Ce que nous vous demandons :
  - ne rallumez pas et ne reconnectez pas un ordinateur éteint ;
  - n'utilisez pas la messagerie de l'entreprise jusqu'à nouvel ordre ;
  - ne communiquez pas sur cet incident à l'extérieur, y compris sur les réseaux
    sociaux ; orientez toute question de journaliste vers [contact communication].

Vos managers vous indiqueront l'organisation de votre activité pour aujourd'hui.
Prochain point d'information : demain à 9 heures.

La Direction générale
```

Remarque ce que le message ne dit pas : ni hypothèse sur l'attaquant, ni affirmation sur l'absence de vol de données, ni promesse de délai de retour à la normale.

### Un extrait de chronogramme d'exercice

```text
EXERCICE « NUIT NOIRE » — Simulation — Cellule stratégique — 3 heures

H+0:00  Stimulus 1 — Appel du DSI : serveurs de fichiers chiffrés sur deux sites
H+0:15  Stimulus 2 — Note de rançon transmise (document fictif) : 48 heures
H+0:30  Attendu : déclenchement de la cellule, première réunion, main courante
H+0:45  Stimulus 3 — Le directeur commercial signale qu'un client majeur
        ne peut plus passer commande
H+1:00  Stimulus 4 — Appel d'un « journaliste » (animateur) : revendication sur
        un site des attaquants avec un échantillon de données clients
H+1:15  Attendu : décision de posture de communication, message interne,
        évaluation des notifications
H+1:45  Stimulus 5 — L'assureur demande si une plainte a été déposée
H+2:15  Stimulus 6 — Le prestataire confirme que les sauvegardes hors ligne
        sont intactes ; restauration estimée à 5 jours
H+2:30  Attendu : priorités de redémarrage et décision sur la rançon
H+2:45  Fin de jeu — retour d'expérience à chaud (15 min)
```

## Lab — Mise en pratique

<Steps steps={[
  { title: "Définir des critères de déclenchement", description: "Pour un hôpital privé de 300 lits, rédige cinq critères qui font basculer un incident en crise cyber, et indique qui a l'autorité pour déclencher la cellule." },
  { title: "Composer une cellule", description: "Pour la même organisation, liste les membres de la cellule stratégique et de la cellule opérationnelle avec leurs suppléants, et décris le canal de communication de secours." },
  { title: "Préparer une fiche décision", description: "Rédige une fiche réflexe pour la décision « payer ou non la rançon » : éléments à réunir, personnes à consulter, position des autorités, risques juridiques, et format de la décision dans la main courante." },
  { title: "Choisir une posture de communication", description: "Pour deux cas, un rançongiciel qui paralyse les guichets et un espionnage découvert sans impact visible, applique la démarche de l'ANSSI : état des lieux, posture proposée, trois messages clés." },
  { title: "Concevoir un exercice sur table", description: "Conçois un exercice sur table de deux heures pour un comité de direction : objectifs, scénario, chronogramme de six stimuli, observateurs, et grille de retour d'expérience." }
]} />

## À retenir

- Une crise cyber dépasse les capacités habituelles et menace les activités essentielles ; les critères de déclenchement se fixent à l'avance.
- Le guide de l'ANSSI découpe la gestion en temps successifs : alerter, mobiliser et endiguer ; maintenir la confiance et comprendre l'attaque ; relancer les activités ; tirer les leçons.
- La cellule stratégique, présidée par la direction, décide ; la cellule opérationnelle exécute ; le RSSI fait le lien ; une main courante trace les décisions.
- Les décisions difficiles (isolement, mode dégradé, priorités de redémarrage, rançon, plainte, notifications) se préparent en fiches réflexes ; les autorités déconseillent de payer.
- La communication de crise commence par un état des lieux, puis une posture proactive ou réactive proposée par le communicant et choisie par les dirigeants ; l'interne d'abord, aucune affirmation non vérifiée.
- Les exercices sur table ou de simulation, préparés avec un chronogramme et suivis d'un retour d'expérience à chaud et à froid, sont le meilleur investissement de préparation.

## Questions de révision

1. Qu'est-ce qui distingue une crise cyber d'un incident de sécurité ?
2. Quelles caractéristiques rendent une crise cyber différente d'autres crises (incendie, inondation) ?
3. Quel est le rôle de la cellule stratégique, et en quoi diffère-t-il de celui de la cellule opérationnelle ?
4. Pourquoi faut-il un canal de communication indépendant du système d'information ?
5. Quels arguments s'opposent au paiement d'une rançon ?
6. Selon l'ANSSI, quand privilégier une posture de communication proactive, et à qui revient le choix de la posture ?
7. Quelles sont les étapes d'un exercice de crise cyber, de la conception au retour d'expérience ?
