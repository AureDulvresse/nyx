---
title: Budget et arbitrages — coût du risque, ROSI, achats et externalisation
chapter: 4
course: management-dsi-rssi
difficulty: advanced
duration: 65
tags: [budget, cout-du-risque, ale, rosi, fair, assurance-cyber, achats, externalisation, mssp, qualifications-anssi]
objectives:
  - Construire et présenter un budget de sécurité structuré (fonctionnement, investissement, personnel, services)
  - Estimer un coût du risque avec la perte annuelle attendue et en connaître les limites
  - Calculer et interpréter un retour sur investissement de sécurité (ROSI) selon la méthode présentée par l'ENISA
  - Mener un achat de solution de sécurité, de l'expression du besoin au choix argumenté
  - Décider ce qu'il faut externaliser, notamment vers un MSSP, et encadrer la prestation
---

## Introduction

« Combien faut-il dépenser pour la sécurité ? » La question revient chaque année au moment du budget, et elle n'a pas de réponse universelle. Les enquêtes publiées par les cabinets et les associations professionnelles donnent des ordres de grandeur, souvent exprimés en part du budget informatique, mais ces chiffres varient fortement selon le secteur, la taille et la méthode de calcul : ils servent à se situer, pas à décider.

Un RSSI ne gagne pas un arbitrage budgétaire en citant une moyenne. Il le gagne en montrant **ce que chaque somme permet de réduire comme risque**, en comparaison des autres usages possibles de cet argent. Ce chapitre te donne les outils pour cela : structurer un budget, estimer un coût du risque, calculer un ROSI en connaissant ses limites, acheter une solution sans se laisser guider par le fournisseur, et décider de ce qu'il faut confier à un prestataire.

## Théorie

### La structure d'un budget de sécurité

Un budget de sécurité lisible distingue la nature des dépenses et leur finalité.

<CompareTable
  titleA="Poste"
  titleB="Exemples et remarques"
  rows={[
    { a: "Personnel", b: "Salaires et charges de l'équipe sécurité, recrutements, intérim ; souvent le premier poste et le plus difficile à faire évoluer" },
    { a: "Logiciels et abonnements", b: "EDR, passerelle de messagerie, gestion des identités, coffre-fort de mots de passe, scanner de vulnérabilités ; de plus en plus en abonnement annuel" },
    { a: "Services externes récurrents", b: "SOC managé, RSSI à temps partagé, veille, gestion des vulnérabilités en service, réponse à incident en astreinte" },
    { a: "Projets (investissement)", b: "Bastion d'administration, refonte du cloisonnement, mise en place d'un SIEM ; dépense ponctuelle, souvent amortie" },
    { a: "Contrôle et assurance", b: "Audits, tests d'intrusion, certification ISO/IEC 27001, exercices de crise" },
    { a: "Formation et sensibilisation", b: "Plateforme de sensibilisation, formations certifiantes de l'équipe, conférences" },
    { a: "Assurance cyber", b: "Prime annuelle, franchise ; parfois portée par la direction financière plutôt que par le RSSI" },
  ]}
/>

Deux distinctions comptent pour le dialogue avec la direction financière :

- **fonctionnement et investissement** (*opex* et *capex*) : un abonnement est une charge de fonctionnement, un équipement ou un développement peut être immobilisé et amorti. Le passage massif au mode abonnement transforme des investissements ponctuels en charges récurrentes ; il faut l'anticiper dans les budgets futurs ;
- **maintien et transformation** (*run* et *build*) : le coût de fonctionnement de ce qui existe déjà ne doit pas être oublié. Chaque projet livré ajoute une charge récurrente : licences, exploitation, personnel.

Une partie importante de la dépense de sécurité ne figure pas dans le budget du RSSI : temps passé par la DSI à appliquer les correctifs, exigences de sécurité intégrées aux projets, sauvegardes. Le RSSI a intérêt à en faire une **vue consolidée** au moins une fois par an, pour éviter que la direction ne juge l'effort de sécurité sur la seule ligne qu'il gère.

### Estimer le coût du risque

L'approche quantitative classique repose sur trois grandeurs :

- la **perte unitaire attendue** (SLE, *Single Loss Expectancy*) : le coût d'une occurrence d'un scénario ;
- le **taux annuel d'occurrence** (ARO, *Annualized Rate of Occurrence*) : le nombre d'occurrences attendu par an, souvent une fraction (0,1 signifie une fois tous les dix ans) ;
- la **perte annuelle attendue** (ALE, *Annualized Loss Expectancy*) : ALE = SLE × ARO.

Le SLE se construit en additionnant les coûts d'un incident : arrêt d'activité (chiffre d'affaires perdu, pénalités, heures supplémentaires), réponse à incident (prestataires, matériel), remise en état, notification et accompagnement des personnes, frais juridiques, sanctions éventuelles, atteinte à l'image et perte de clients. Ces deux derniers éléments sont les plus difficiles à chiffrer et les plus souvent sous-estimés.

<WarningCallout>
Le calcul de l'ALE donne une **illusion de précision**. Un taux d'occurrence de 0,2 pour un rançongiciel n'est pas une mesure, c'est une estimation, et un écart de facteur deux sur cette estimation change entièrement la conclusion. Présente toujours une **fourchette** (hypothèse basse, centrale, haute) et indique tes sources : historique d'incidents, retour des assureurs, données sectorielles, avis d'experts. Une estimation honnête et argumentée vaut mieux qu'un chiffre précis inventé.
</WarningCallout>

Pour aller plus loin, la méthode **FAIR** (*Factor Analysis of Information Risk*), normalisée par l'Open Group (standards O-RA et O-RT), décompose le risque en fréquence des événements de perte et en ampleur des pertes, et utilise des distributions de probabilité plutôt que des valeurs uniques. Elle demande des données et de la pratique, mais elle permet de répondre à la question que posent les directions financières : « quelle est la probabilité que nos pertes cyber dépassent tel montant l'an prochain ? ». La cotation qualitative des risques (échelles de gravité et de vraisemblance) présentée dans le cours Gestion de la cybersécurité (chapitre 3) reste l'approche la plus courante ; la quantification la complète pour les quelques risques majeurs qui justifient de gros investissements.

### Le ROSI

Le **retour sur investissement de sécurité** (ROSI, *Return On Security Investment*) adapte la notion classique de retour sur investissement. L'ENISA en a présenté la méthode dans son document *Introduction to Return on Security Investment*. La formule usuelle est :

```text
ROSI = (ALE × taux de réduction du risque − coût de la mesure) / coût de la mesure

où  ALE × taux de réduction du risque = perte annuelle évitée grâce à la mesure
    coût de la mesure = coût annualisé (licences, exploitation, personnel, amortissement)
```

Un ROSI positif signifie que la perte évitée dépasse le coût ; un ROSI négatif signifie que la mesure coûte plus cher que ce qu'elle évite, ce qui peut tout de même se justifier par une obligation légale ou par un impact jugé inacceptable quelle que soit sa probabilité.

Le ROSI a des limites qu'il faut connaître et assumer :

- il hérite de toutes les incertitudes de l'ALE, auxquelles s'ajoute l'estimation du taux de réduction ;
- il raisonne mesure par mesure, alors que la sécurité fonctionne en couches : une sauvegarde hors ligne et un EDR ne réduisent pas le risque de façon additive ;
- il ignore les bénéfices indirects : conformité, confiance des clients, accès à des marchés exigeant une certification, baisse de la prime d'assurance.

Utilise-le comme un **outil de comparaison** entre options, pas comme une preuve.

### L'assurance cyber

L'assurance cyber est un mode de **transfert** d'une partie du risque financier. Elle couvre en général les frais de réponse à incident, la perte d'exploitation, les frais de notification et la responsabilité civile envers les tiers, avec des exclusions, des plafonds et une franchise. Les assureurs conditionnent de plus en plus la couverture à des mesures minimales (MFA, sauvegardes hors ligne, EDR, correctifs), vérifiées par un questionnaire dont les réponses engagent l'assuré : une réponse inexacte peut compromettre l'indemnisation.

<LegalCallout>
En France, depuis la loi d'orientation et de programmation du ministère de l'Intérieur (LOPMI) de janvier 2023, l'article L. 12-10-1 du Code des assurances subordonne l'indemnisation des pertes liées à une atteinte à un système de traitement automatisé de données au **dépôt d'une plainte dans les 72 heures** suivant la connaissance de l'atteinte. Les règles diffèrent dans les autres pays, et le paiement d'une rançon reste fortement déconseillé par les autorités. Le volet juridique est développé dans le cours Droit et réglementation de la cybersécurité.
</LegalCallout>

L'assurance ne remplace pas la sécurité : elle ne restaure pas les données, ne rassure pas les clients et ne couvre pas les sanctions administratives dans la plupart des cas. Elle est un complément au traitement du risque, décidé avec la direction financière.

### Acheter une solution de sécurité

Un achat de sécurité mal mené produit un outil coûteux, mal déployé et sous-utilisé. La démarche suit des étapes simples :

1. **Exprimer le besoin** à partir d'un risque ou d'une exigence, pas d'un produit : « détecter et contenir une compromission de poste en moins d'une heure, 24 heures sur 24 », et non « acheter l'EDR X ».
2. **Évaluer les ressources d'exploitation** : qui regardera les alertes, qui maintiendra l'outil ? Un outil sans exploitant est une dépense perdue.
3. **Rédiger un cahier des charges** avec des exigences fonctionnelles, techniques, de sécurité du fournisseur lui-même (hébergement, localisation des données, accès du support), de réversibilité et de support.
4. **Consulter** plusieurs fournisseurs, selon les règles de la commande publique s'il s'agit d'une entité publique.
5. **Tester** les deux ou trois meilleures offres en conditions réelles (preuve de concept, POC) avec des critères mesurables définis à l'avance.
6. **Choisir** sur le **coût total de possession** (TCO) sur trois à cinq ans : licences, intégration, exploitation, formation, montée en charge, sortie.

Les **visas de sécurité** de l'ANSSI sont des repères utiles : la **certification** (CSPN, Critères communs) atteste qu'un produit a résisté à une évaluation par un laboratoire agréé ; la **qualification** ajoute une recommandation de l'État pour les produits et les prestataires (par exemple PASSI pour l'audit, PDIS pour la détection, PRIS pour la réponse aux incidents, PACS pour l'accompagnement et le conseil, SecNumCloud pour le cloud). Elles sont parfois exigées par la réglementation pour certaines entités ; elles restent un bon critère de choix pour les autres.

### Externaliser : faire, faire faire ou mutualiser

La sécurité exige des compétences rares et une présence continue. Peu d'organisations peuvent tout faire en interne. La décision de **faire ou faire faire** (*make or buy*) se raisonne activité par activité.

<CompareTable
  titleA="Plutôt en interne"
  titleB="Plutôt externalisé"
  rows={[
    { a: "Stratégie, gouvernance, gestion des risques : elles exigent la connaissance intime de l'organisation et engagent sa responsabilité", b: "Surveillance 24 heures sur 24 (SOC managé) : la permanence coûte très cher à assurer en interne pour une structure moyenne" },
    { a: "Arbitrages avec les métiers et participation aux projets", b: "Tests d'intrusion et audits, qui gagnent à un regard extérieur et indépendant" },
    { a: "Connaissance des systèmes critiques et des processus métiers", b: "Réponse à incident majeur, qui demande des experts mobilisables en quelques heures" },
    { a: "Pilotage des prestataires eux-mêmes : on peut externaliser une activité, jamais sa responsabilité", b: "Expertises pointues et ponctuelles : forensique, rétro-ingénierie, sécurité industrielle" },
  ]}
/>

Un **MSSP** (*Managed Security Service Provider*) fournit des services de sécurité gérés : SOC, gestion des équipements de sécurité, gestion des vulnérabilités, parfois détection et réponse managées (MDR). La qualité d'une telle prestation dépend autant du contrat que du prestataire :

- **périmètre** précis : quelles sources de journaux, quels équipements, quels cas d'usage de détection ;
- **niveaux de service** mesurables : délai de prise en compte d'une alerte critique, délai de notification, disponibilité ;
- **répartition des rôles** : qui décide d'isoler un poste à trois heures du matin, le prestataire ou l'astreinte interne ?
- **reporting** et revue mensuelle ;
- **réversibilité** : récupération des règles, des journaux et de la documentation en fin de contrat ;
- **sécurité du prestataire** lui-même, qui dispose d'accès privilégiés à ton système d'information.

Le guide de l'ANSSI *Externalisation et sécurité des systèmes d'information : un guide pour maîtriser les risques* propose une démarche et des clauses types, dont le **plan d'assurance sécurité** (PAS), document contractuel dans lequel le prestataire décrit les mesures qu'il applique. La gestion des tiers dans son ensemble, de l'évaluation au suivi, est traitée dans le cours Gestion de la cybersécurité, chapitre 6.

## Pratique

### Calculer un ROSI comparatif

Une entreprise de distribution hésite entre deux mesures contre le rançongiciel. Les hypothèses ont été construites avec la direction financière et l'assureur.

```text
SCÉNARIO : rançongiciel paralysant les entrepôts et la facturation

SLE (perte par occurrence), hypothèse centrale
  Arrêt d'activité 10 jours (marge perdue)        350 000 EUR
  Réponse à incident et reconstruction             150 000 EUR
  Pénalités clients et gestes commerciaux           60 000 EUR
  Juridique, notification, communication            40 000 EUR
  SLE total                                        600 000 EUR

ARO (hypothèse centrale) : 0,2 — soit une fois tous les cinq ans
ALE = 600 000 × 0,2 = 120 000 EUR par an

MESURE A — Sauvegardes hors ligne et plan de restauration testé
  Coût annualisé : 30 000 EUR | réduction estimée de la perte : 70 %
  Perte évitée = 120 000 × 0,70 = 84 000 EUR
  ROSI = (84 000 − 30 000) / 30 000 = 1,8 soit 180 %

MESURE B — SOC managé 24/7
  Coût annualisé : 90 000 EUR | réduction estimée : 60 %
  Perte évitée = 120 000 × 0,60 = 72 000 EUR
  ROSI = (72 000 − 90 000) / 90 000 = −0,2 soit −20 %

SENSIBILITÉ (ARO 0,1 / 0,2 / 0,4)
  Mesure A : ROSI 40 % / 180 % / 460 %
  Mesure B : ROSI −60 % / −20 % / 60 %
```

Lecture : la mesure A est rentable dans toutes les hypothèses et doit passer en premier. La mesure B n'est rentable sur ce seul scénario que si la fréquence est élevée ; mais elle protège aussi contre d'autres scénarios (vol de données, fraude), qu'il faudrait additionner avant de conclure. C'est exactement le genre de nuance à présenter au comité.

### Une grille de choix de MSSP

```text
GRILLE D'ÉVALUATION — Appel d'offres SOC managé (notes de 1 à 5)

Critère (poids)                                      Offre 1   Offre 2   Offre 3
Couverture des cas d'usage prioritaires (25 %)          4         5         3
Niveaux de service et pénalités (20 %)                  3         4         4
Capacité de réponse (isolement, astreinte) (15 %)       2         4         3
Qualification ou certification du prestataire (10 %)    5         5         2
Réversibilité et propriété des règles (10 %)            3         4         2
Présence locale et langue (10 %)                        5         3         4
Coût total sur 3 ans (10 %)                             4         2         5
Score pondéré                                          3,60      4,05      3,30
# Le moins cher n'est pas retenu : sa réversibilité et sa qualification sont faibles.
```

## Lab — Mise en pratique

<Steps steps={[
  { title: "Construire un budget", description: "Pour une PME de 200 personnes sans équipe sécurité, propose un budget annuel structuré selon les postes du chapitre (personnel, logiciels, services, projets, contrôle, formation, assurance). Distingue fonctionnement et investissement." },
  { title: "Estimer un SLE", description: "Pour le scénario « fraude au virement par usurpation d'un fournisseur », liste les composantes de la perte unitaire, puis propose une fourchette basse, centrale et haute avec la source de chaque hypothèse." },
  { title: "Calculer un ROSI", description: "Reprends l'exemple du chapitre avec un SLE de 900 000 EUR et un ARO de 0,15. Recalcule le ROSI des mesures A et B. La conclusion change-t-elle ?" },
  { title: "Rédiger un besoin d'achat", description: "Rédige l'expression de besoin d'une solution de gestion des accès à privilèges, centrée sur le risque à réduire et les ressources d'exploitation, sans citer aucun produit." },
  { title: "Préparer un contrat de MSSP", description: "Liste dix clauses indispensables d'un contrat de SOC managé, en couvrant périmètre, niveaux de service, rôles en cas d'incident, reporting, réversibilité et sécurité du prestataire." }
]} />

## À retenir

- Un budget de sécurité se structure par postes (personnel, logiciels, services, projets, contrôle, formation, assurance) et distingue fonctionnement et investissement, maintien et transformation.
- La perte annuelle attendue se calcule par ALE = SLE × ARO ; c'est une estimation à présenter en fourchette avec ses sources. FAIR permet une quantification plus rigoureuse.
- Le ROSI, présenté par l'ENISA, vaut (perte évitée − coût) / coût ; c'est un outil de comparaison, pas une preuve, et il ignore la superposition des couches et les bénéfices indirects.
- L'assurance cyber transfère une partie du risque financier sous conditions ; en France, l'indemnisation suppose une plainte dans les 72 heures.
- Un achat de sécurité part du besoin et des ressources d'exploitation, se teste en POC et se choisit sur le coût total de possession ; les visas de l'ANSSI sont des repères de confiance.
- On peut externaliser une activité, jamais sa responsabilité ; un contrat de MSSP fixe périmètre, niveaux de service, rôles en incident, réversibilité et sécurité du prestataire.

## Questions de révision

1. Pourquoi une moyenne sectorielle de dépense de sécurité ne suffit-elle pas à justifier un budget ?
2. Quelles sont les composantes d'une perte unitaire attendue pour un rançongiciel ?
3. Calcule l'ALE d'un scénario dont la perte unitaire est de 400 000 EUR et qui survient une fois tous les huit ans.
4. Donne la formule du ROSI et trois de ses limites.
5. Pourquoi l'assurance cyber ne remplace-t-elle pas les mesures de sécurité ?
6. Quelles étapes suit un achat de solution de sécurité bien mené ?
7. Quelles activités de sécurité gagnent à rester en interne, et lesquelles à être externalisées ?
