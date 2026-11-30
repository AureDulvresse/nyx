---
title: Indicateurs, tableaux de bord et amélioration continue
chapter: 7
course: gestion-cybersecurite
difficulty: intermediate
duration: 60
tags: [indicateurs, kpi, kri, tableau-de-bord, iso27004, nist-sp-800-55, revue-de-direction, non-conformite, actions-correctives, amelioration-continue]
objectives:
  - Distinguer indicateurs de mise en œuvre, d'efficacité et de risque, et choisir des indicateurs utiles
  - Rédiger une fiche indicateur complète avec formule, source, cible et seuils
  - Construire des tableaux de bord adaptés à chaque public, de l'équipe technique à la direction
  - Conduire une revue de direction qui débouche sur des décisions
  - Gérer les non-conformités et les actions correctives pour faire progresser le SMSI
---

## Introduction

Le dernier chapitre referme le cycle PDCA. Tout ce qui précède, gouvernance, SMSI, risques, politiques, fournisseurs, ne vaut que si l'on sait **si cela fonctionne** et si l'on **corrige ce qui ne fonctionne pas**. C'est le rôle de la mesure, du reporting et de l'amélioration continue, clauses 9 et 10 d'ISO/IEC 27001:2022.

Le cours Cybersécurité défensive (chapitre 10) a présenté les indicateurs opérationnels de la défense, comme les temps de détection et de réponse, les post-mortems sans blâme et les niveaux de maturité. Ce chapitre prend le point de vue du **pilotage** : quels indicateurs choisir pour décider, comment les présenter à une direction, comment faire de la revue de direction un vrai moment de décision, et comment transformer les écarts en améliorations durables. L'audit interne et l'audit de certification, autres sources majeures d'amélioration, font l'objet du cours dédié à l'audit et à la conformité.

## Pourquoi mesurer

La clause 9.1 d'ISO/IEC 27001:2022 demande de déterminer **ce qui doit être surveillé et mesuré**, les **méthodes** qui garantissent des résultats comparables et reproductibles, **quand** mesurer, **qui** mesure, **quand** analyser et évaluer les résultats, et **qui** les analyse. Elle demande d'évaluer à la fois la **performance** de la sécurité et l'**efficacité** du SMSI.

Mesurer sert à :

- **savoir si les objectifs de sécurité sont atteints** (clause 6.2) ;
- **détecter une dérive** avant qu'elle ne devienne un incident ;
- **décider** : où investir, quoi prioriser, quels risques accepter ;
- **rendre compte** à la direction et aux parties intéressées ;
- **prouver** à un auditeur, un client ou un régulateur que le système fonctionne.

Deux références aident à construire un programme de mesure : **ISO/IEC 27004:2016**, consacrée à la surveillance, la mesure, l'analyse et l'évaluation du SMSI (une nouvelle édition est en préparation), et la publication **NIST SP 800-55**, révisée en décembre 2024 en deux volumes : le volume 1 porte sur l'identification et la sélection des mesures, le volume 2 sur la construction d'un programme de mesure.

## Les familles d'indicateurs

<CompareTable
  titleA="Famille"
  titleB="Question et exemples"
  rows={[
    { a: "Indicateurs de mise en œuvre (conformité)", b: "La mesure est-elle en place ? Pourcentage de comptes d'administration avec MFA, de postes avec EDR, de salariés formés, de fournisseurs critiques évalués" },
    { a: "Indicateurs d'efficacité", b: "La mesure produit-elle l'effet attendu ? Taux de restaurations de test réussies, taux de signalement des simulations d'hameçonnage, part des incidents détectés en interne plutôt que par un tiers" },
    { a: "Indicateurs d'efficience", b: "À quel coût et en combien de temps ? Délai médian d'application des correctifs critiques, délai de traitement d'une demande d'accès" },
    { a: "Indicateurs de risque (KRI)", b: "Le risque augmente-t-il ? Nombre de systèmes exposés avec une vulnérabilité du catalogue KEV, nombre de dérogations expirées, comptes à privilèges non revus" },
    { a: "Indicateurs d'impact", b: "Quel effet sur l'activité ? Durée d'indisponibilité due à des incidents de sécurité, coût des incidents, pénalités" },
  ]}
/>

On distingue souvent les **indicateurs clés de performance** (KPI, *Key Performance Indicators*), qui mesurent l'atteinte d'un objectif, et les **indicateurs clés de risque** (KRI, *Key Risk Indicators*), qui signalent l'évolution d'une exposition et déclenchent une alerte quand ils franchissent un seuil. Un bon tableau de bord combine les deux.

<WarningCallout>
Les indicateurs de mise en œuvre sont les plus faciles à produire et les plus trompeurs. « 98 % des postes ont un antivirus » ne dit rien si l'antivirus n'est pas à jour, ou si les 2 % restants sont les serveurs critiques. Associe toujours un indicateur de mise en œuvre à un indicateur d'efficacité, et méfie-toi de l'effet pervers décrit par la loi de Goodhart, présentée dans le cours Cybersécurité défensive : un indicateur devenu objectif cesse d'être une bonne mesure.
</WarningCallout>

### Choisir peu d'indicateurs, mais les bons

Un bon indicateur est :

- **relié** à un objectif de sécurité ou à un risque du registre ;
- **actionnable** : si sa valeur se dégrade, on sait quoi faire ;
- **mesurable de façon reproductible**, idéalement automatiquement à partir d'une source fiable ;
- **compréhensible** par le public auquel il est destiné ;
- **stable** dans sa définition, pour permettre la comparaison dans le temps.

Une organisation de taille moyenne pilote correctement son SMSI avec une **quinzaine d'indicateurs**, dont cinq à sept présentés à la direction. Au-delà, personne ne les lit.

## La fiche indicateur

Chaque indicateur est décrit par une fiche, qui garantit que tout le monde mesure la même chose de la même façon. C'est ce qu'ISO/IEC 27004 appelle une construction de mesure.

```text
FICHE INDICATEUR — IND-07
Nom           : Délai de correction des vulnérabilités critiques exposées
Objectif lié  : OBJ-2027-03 « Réduire l'exposition aux rançongiciels » ; risque R-02
Famille       : Efficience / risque
Définition    : Pour les vulnérabilités de sévérité critique, ou présentes au catalogue
                KEV de la CISA, détectées sur des systèmes exposés à Internet :
                part corrigée dans le délai cible de 7 jours.
Formule       : (nb corrigées en 7 jours ou moins / nb détectées sur la période) × 100
Source        : Export mensuel du scanner de vulnérabilités + outil de tickets
Fréquence     : Mensuelle ; présentée trimestriellement au comité
Cible         : 95 % ou plus
Seuils        : Vert 95 % ou plus | Orange 80 à 95 % | Rouge moins de 80 %
Responsable   : Mesure : SOC ; analyse : RSSI ; action : DSI
Limites       : Dépend de la couverture du scanner ; à lire avec IND-08 (couverture)
```

## Les tableaux de bord

Un tableau de bord n'est pas une collection de graphiques : c'est un **outil de décision** adapté à son lecteur.

| Public | Fréquence | Contenu | Question à laquelle il répond |
| --- | --- | --- | --- |
| Équipes opérationnelles (SOC, DSI) | Quotidienne à hebdomadaire | Alertes, vulnérabilités ouvertes, correctifs en attente, état des sauvegardes | Que dois-je traiter aujourd'hui ? |
| Pilotage (RSSI, comité de sécurité) | Mensuelle à trimestrielle | Indicateurs du SMSI, avancement du plan de traitement, dérogations, fournisseurs, incidents | Le plan avance-t-il, quels risques dérivent ? |
| Direction et conseil | Trimestrielle à annuelle | Cinq à sept indicateurs, tendance, positionnement face à l'appétence au risque, décisions demandées | Sommes-nous dans notre appétence au risque, et que dois-je décider ? |

Pour la direction, quelques règles de présentation :

- **une page**, lisible en trois minutes ;
- des **tendances** plutôt que des valeurs isolées (une flèche vaut mieux qu'un chiffre) ;
- un **lien explicite avec l'appétence au risque** et les risques majeurs du registre, et pas seulement des statistiques techniques ;
- un langage métier : « le paiement mobile pourrait être arrêté plusieurs jours » parle mieux que « 14 vulnérabilités CVSS 9,8 » ;
- une rubrique **décisions demandées** : budget, acceptation de risque, arbitrage ;
- une structure stable, par exemple alignée sur les six fonctions du **NIST CSF 2.0** et sur le profil cible défini au chapitre 1.

```text
TABLEAU DE BORD DIRECTION — Kanga Finance — T3 2027

Appétence au risque : 1 risque hors appétence (R-02, rançongiciel via l'infogérant)

Indicateur                                      T2     T3    Cible  Tendance
Comptes d'administration sous MFA               78 %   96 %  100 %  en hausse
Correctifs critiques exposés corrigés en 7 j    71 %   88 %  95 %   en hausse
Restaurations de test réussies                  2/3    3/3   100 %  stable
Fournisseurs critiques évalués dans l'année     40 %   60 %  100 %  en hausse
Taux de signalement des simulations             22 %   31 %  40 %   en hausse
Incidents majeurs                               0      1     0      à analyser

Fait marquant : tentative de fraude au virement bloquée grâce au rappel téléphonique.
Décision demandée : financer le bastion d'administration (45 000 €) qui ramène R-02
dans l'appétence au risque d'ici T1 2028, ou accepter formellement le risque d'ici là.
```

## La revue de direction

La clause 9.3 d'ISO/IEC 27001:2022 impose une **revue de direction** à intervalles planifiés, au moins annuelle en pratique. Ses éléments d'entrée sont fixés par la norme (voir chapitre 2) ; ses **éléments de sortie** doivent comprendre les décisions relatives aux opportunités d'amélioration et aux besoins de changement du SMSI.

Une revue de direction utile se prépare comme un conseil d'administration : un dossier envoyé à l'avance, une synthèse d'une page, et une séance consacrée aux **décisions** plutôt qu'à la lecture des chiffres. Le compte rendu trace chaque décision avec un responsable et une échéance ; c'est une information documentée exigée.

<AuditCallout>
Un auditeur reconnaît vite une revue de direction de façade : un compte rendu identique d'une année sur l'autre, aucune décision, aucun changement de ressources, aucune référence aux résultats de l'audit interne. À l'inverse, une revue qui décide d'un budget, d'une réorganisation ou de l'acceptation formelle d'un risque, et dont on retrouve les suites l'année suivante, démontre un leadership réel (clause 5.1).
</AuditCallout>

## Non-conformités et actions correctives

Une **non-conformité** est le non-respect d'une exigence : de la norme, d'une politique interne, d'un contrat ou d'une loi. Elle peut être détectée par un audit, un indicateur au rouge, un incident, une plainte, un contrôle de deuxième ligne. La clause 10.2 demande de :

1. **réagir** : maîtriser et corriger la non-conformité, et en gérer les conséquences ;
2. **évaluer la nécessité d'agir sur les causes** : analyser la non-conformité, en rechercher les causes et vérifier s'il existe des cas similaires ailleurs ;
3. **mettre en œuvre** les actions nécessaires ;
4. **vérifier l'efficacité** des actions entreprises ;
5. **modifier le SMSI** si nécessaire ;
6. **conserver des informations documentées** sur la nature des non-conformités, les actions et leurs résultats.

La distinction essentielle est celle entre **correction** et **action corrective** :

<CompareTable
  titleA="Correction"
  titleB="Action corrective"
  rows={[
    { a: "Traite le symptôme constaté", b: "Traite la cause pour éviter la récurrence" },
    { a: "Retirer les droits d'un ancien salarié encore actif", b: "Connecter le processus de départ RH à la désactivation automatique des comptes" },
    { a: "Appliquer le correctif oublié sur le serveur", b: "Inclure ce type de serveur dans le périmètre du scanner et dans le processus de correctifs" },
    { a: "Relancer le fournisseur qui n'a pas renvoyé son questionnaire", b: "Conditionner le renouvellement des contrats critiques à l'évaluation annuelle" },
  ]}
/>

La méthode des cinq pourquoi, décrite dans le cours Cybersécurité défensive (chapitre 10), suffit souvent ; pour des causes multiples, le diagramme d'Ishikawa classe les causes par familles (méthodes, outils, personnes, environnement…). Toutes les actions, quelle que soit leur origine (audit, incident, revue, indicateur), sont suivies dans un **registre unique des actions**, revu en comité de sécurité.

```mermaid
flowchart LR
  SRC["Sources<br/>audits, incidents, indicateurs,<br/>revues, contrôles, plaintes"] --> NC["Non-conformité<br/>ou opportunité"]
  NC --> CO["Correction<br/>immédiate"]
  NC --> CA["Analyse des causes"]
  CA --> AC["Action corrective<br/>responsable, échéance"]
  AC --> VE["Vérification<br/>de l'efficacité"]
  VE -- "efficace" --> CL["Clôture et<br/>mise à jour du SMSI"]
  VE -- "inefficace" --> CA
```

## L'amélioration continue

La clause 10.1 demande d'améliorer en continu la **pertinence, l'adéquation et l'efficacité** du SMSI. L'amélioration ne vient pas seulement des problèmes : elle vient aussi des **opportunités** (un nouvel outil qui automatise un contrôle, un retour d'expérience d'un pair du secteur, une évolution de la menace, une nouvelle exigence d'un client).

Une organisation qui progresse se reconnaît à quelques signes : des indicateurs qui s'améliorent puis sont remplacés par des indicateurs plus exigeants ; un profil actuel du NIST CSF qui se rapproche du profil cible ; des non-conformités qui ne réapparaissent pas ; un registre des risques qui évolue ; et une direction qui pose de meilleures questions d'année en année.

## Pratique

### Calculer un indicateur à partir d'un export

```python
import csv
from datetime import date

# Export du scanner + tickets : une ligne par vulnérabilité critique exposée
# id;systeme;detectee;corrigee  (corrigee vide si non corrigée)
CIBLE_JOURS = 7
total = dans_delai = ouvertes_hors_delai = 0
aujourdhui = date(2026, 11, 27)

with open("vulns.csv", encoding="utf-8") as f:
    for v in csv.DictReader(f, delimiter=";"):
        total += 1
        detectee = date.fromisoformat(v["detectee"])
        if v["corrigee"]:
            if (date.fromisoformat(v["corrigee"]) - detectee).days <= CIBLE_JOURS:
                dans_delai += 1
        elif (aujourdhui - detectee).days > CIBLE_JOURS:
            ouvertes_hors_delai += 1

taux = 100 * dans_delai / total
couleur = "VERT" if taux >= 95 else "ORANGE" if taux >= 80 else "ROUGE"
print(f"IND-07 : {taux:.0f} % corrigées en {CIBLE_JOURS} j ({dans_delai}/{total}) -> {couleur}")
print(f"Vulnérabilités encore ouvertes hors délai : {ouvertes_hors_delai}")
```

La deuxième ligne de sortie est aussi importante que la première : un taux correct peut masquer quelques vulnérabilités anciennes et dangereuses, qui méritent d'être citées nommément au comité.

## Erreurs fréquentes

La première erreur est de **mesurer ce qui est facile plutôt que ce qui est utile** : des dizaines d'indicateurs de mise en œuvre, aucun indicateur d'efficacité. La deuxième est de **présenter à la direction un tableau de bord technique**, sans lien avec l'appétence au risque ni décision demandée.

On voit aussi des **indicateurs sans fiche**, dont la définition change d'un trimestre à l'autre ; des **revues de direction sans décision** ; des **corrections confondues avec des actions correctives**, si bien que les mêmes non-conformités reviennent à chaque audit ; et des actions **clôturées sans vérification de leur efficacité**.

## Lab — Mise en pratique

**Environnement** : terminal Nyx avec Python 3, ou tableur. Cas : Kanga Finance, à la fin de sa première année de SMSI.

<Steps steps={[
  { title: "Choisir les indicateurs", description: "À partir des objectifs et des risques construits dans les chapitres précédents, choisis dix indicateurs : au moins trois de mise en œuvre, trois d'efficacité et deux indicateurs de risque. Pour chacun, indique l'objectif ou le risque auquel il est relié." },
  { title: "Rédiger deux fiches indicateurs", description: "Rédige la fiche complète de deux indicateurs sur le modèle du chapitre : définition, formule, source, fréquence, cible, seuils, responsables, limites." },
  { title: "Calculer un indicateur", description: "Crée un fichier vulns.csv d'une dizaine de lignes (id;systeme;detectee;corrigee), dont certaines non corrigées, puis exécute le script du chapitre enregistré sous le nom ind07.py. Modifie les données pour faire passer l'indicateur du rouge au vert.", code: "mkdir -p ~/lab-indicateurs && cd ~/lab-indicateurs\nnano vulns.csv\nnano ind07.py\npython3 ind07.py" },
  { title: "Construire le tableau de bord de la direction", description: "Rédige le tableau de bord trimestriel d'une page pour la direction de Kanga Finance : risques hors appétence, six indicateurs avec tendance, un fait marquant, et une décision demandée formulée en termes métier." },
  { title: "Traiter une non-conformité", description: "L'audit interne constate que trois comptes d'anciens prestataires sont encore actifs. Rédige la correction, l'analyse des causes par la méthode des cinq pourquoi, l'action corrective, son responsable, son échéance et le critère de vérification de son efficacité." },
  { title: "Préparer la revue de direction", description: "Prépare le compte rendu type de la revue de direction annuelle : éléments d'entrée de la clause 9.3, synthèse, et au moins quatre décisions avec responsable et échéance." },
]} />

## À retenir

- La clause 9.1 d'ISO/IEC 27001:2022 exige de définir quoi mesurer, comment, quand, par qui, et quand analyser ; ISO/IEC 27004:2016 et NIST SP 800-55 (volumes 1 et 2, décembre 2024) guident le programme de mesure.
- Indicateurs de mise en œuvre, d'efficacité, d'efficience, de risque (KRI) et d'impact se complètent ; un indicateur utile est relié à un objectif ou à un risque, actionnable, reproductible et stable.
- Chaque indicateur a une fiche : définition, formule, source, fréquence, cible, seuils, responsables, limites.
- Les tableaux de bord sont adaptés à leur public ; celui de la direction tient sur une page, montre des tendances, se rattache à l'appétence au risque et demande des décisions.
- La revue de direction (9.3) doit produire des décisions tracées.
- Une correction traite le symptôme, une action corrective traite la cause ; l'efficacité de chaque action est vérifiée (10.2), et le SMSI s'améliore en continu (10.1).

## Questions de révision

1. Que doit déterminer une organisation pour satisfaire la clause 9.1 d'ISO/IEC 27001:2022 ?
2. Quelle est la différence entre un indicateur de mise en œuvre et un indicateur d'efficacité ? Donne un exemple de chaque sur la sauvegarde.
3. Qu'est-ce qu'un KRI, et en quoi diffère-t-il d'un KPI ?
4. Quels champs doit contenir une fiche indicateur ?
5. Quelles sont les règles d'un bon tableau de bord pour la direction ?
6. Qu'est-ce qui distingue une revue de direction utile d'une revue de façade ?
7. Quelle est la différence entre une correction et une action corrective ? Illustre avec un compte non désactivé.
8. Comment reconnaît-on qu'un SMSI s'améliore réellement d'une année sur l'autre ?
