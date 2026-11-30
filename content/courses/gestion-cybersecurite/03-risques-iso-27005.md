---
title: Apprécier et traiter les risques avec ISO/IEC 27005
chapter: 3
course: gestion-cybersecurite
difficulty: intermediate
duration: 60
tags: [risques, iso27005, iso31000, appreciation-risques, traitement-risques, registre-risques, risque-residuel, criteres-risque]
objectives:
  - Décrire le processus de gestion des risques d'ISO/IEC 27005:2022 et son lien avec ISO 31000 et ISO/IEC 27001
  - Définir des critères de risque cohérents avec l'appétence au risque de la direction
  - Identifier des risques selon l'approche par les événements et l'approche par les actifs
  - Analyser, évaluer et prioriser des risques, puis construire un plan de traitement
  - Tenir un registre des risques vivant et faire accepter formellement les risques résiduels
---

## Introduction

Le cours Introduction à la cybersécurité (chapitre 4) t'a donné les briques de base : la différence entre vulnérabilité, menace et risque, les quatre options de traitement, la matrice vraisemblance-impact et le calcul de l'ALE. Ce chapitre passe à l'échelle d'une organisation : comment conduire une **appréciation des risques** qui tienne devant une direction et devant un auditeur, qui soit **répétable**, et qui débouche sur des décisions.

La clause 6.1.2 d'ISO/IEC 27001:2022 exige un processus d'appréciation des risques documenté, aux résultats « cohérents, valides et comparables ». Elle ne dit pas comment faire. Deux références majeures répondent à cette question pour un public francophone : **ISO/IEC 27005:2022**, la norme internationale de lignes directrices, objet de ce chapitre, et **EBIOS Risk Manager**, la méthode de l'ANSSI, objet du chapitre 4. Les deux sont compatibles : la version 1.5 d'EBIOS RM, publiée par l'ANSSI en 2024, a justement été alignée sur ISO/IEC 27005:2022.

## Le cadre : ISO 31000 et ISO/IEC 27005

**ISO 31000:2018** est la norme générique de management du risque, valable pour tous les types de risques. **ISO/IEC 27005:2022**, quatrième édition, applique ce cadre à la sécurité de l'information. Elle n'est pas certifiable : c'est un guide pour satisfaire les exigences de risque d'ISO/IEC 27001.

La version 2022 a apporté plusieurs changements notables par rapport à 2018 : un vocabulaire aligné sur ISO 31000 et ISO/IEC 27001:2022, la reconnaissance explicite de deux approches d'identification (par les **événements** et par les **actifs**), la notion de **scénario de risque**, et une distinction entre un **cycle stratégique** et un **cycle opérationnel**, que l'on retrouve dans EBIOS RM.

```mermaid
flowchart TB
  CTX["Établissement du contexte<br/>et des critères de risque"] --> ID
  subgraph APP["Appréciation des risques"]
    ID["Identification"] --> AN["Analyse<br/>conséquences et vraisemblance"]
    AN --> EV["Évaluation<br/>comparaison aux critères, priorisation"]
  end
  EV --> TR["Traitement<br/>options, mesures, plan, SoA"]
  TR --> ACC["Acceptation<br/>des risques résiduels"]
  COM["Communication et consultation"] -.-> CTX
  COM -.-> APP
  COM -.-> TR
  SUR["Surveillance et revue"] -.-> CTX
  SUR -.-> APP
  SUR -.-> TR
  ACC --> SUR
```

Deux activités traversent tout le processus : la **communication et consultation** (les propriétaires de risques, les métiers et la direction participent, ils ne reçoivent pas seulement un rapport) et la **surveillance et revue** (le contexte change, les risques aussi).

## Établir le contexte et les critères

Avant d'identifier le moindre risque, il faut fixer les **critères** qui permettront de juger les résultats. C'est l'étape la plus souvent bâclée, et celle qui rend les appréciations incomparables d'une année sur l'autre.

Les critères comprennent :

- **les échelles de conséquences** : que veut dire « grave » pour cette organisation ? On les définit sur plusieurs dimensions (financière, juridique, image, santé et sécurité des personnes, opérationnelle) avec des seuils concrets ;
- **les échelles de vraisemblance** : fréquence attendue, ou plausibilité qualitative ;
- **la méthode de calcul du niveau de risque** : matrice, produit, ou règle explicite ;
- **les critères d'acceptation** : quel niveau peut être accepté, et **par qui**. C'est la traduction directe de l'appétence au risque définie par la direction (chapitre 1).

Exemple d'échelle de conséquences pour une entreprise de 200 personnes :

| Niveau | Financier | Opérationnel | Juridique et image |
| --- | --- | --- | --- |
| 1 Mineur | Moins de 10 000 € | Gêne interne de quelques heures | Aucun effet externe |
| 2 Significatif | 10 000 à 100 000 € | Service client dégradé moins d'une journée | Réclamations isolées |
| 3 Grave | 100 000 à 1 M€ | Arrêt d'un service critique de 1 à 5 jours | Notification à l'autorité, presse locale |
| 4 Critique | Plus de 1 M€ | Arrêt de plus de 5 jours ou perte de données irréversible | Sanction, presse nationale, perte de clients majeurs |

Et des critères d'acceptation associés :

| Niveau de risque | Décision | Qui peut accepter |
| --- | --- | --- |
| Faible | Acceptable en l'état, revu annuellement | Propriétaire du risque |
| Moyen | Traitement si coût raisonnable, sinon acceptation motivée | Propriétaire du risque, avis du RSSI |
| Élevé | Traitement obligatoire ; acceptation temporaire avec échéance | Direction générale |
| Critique | Inacceptable ; traitement immédiat ou arrêt de l'activité | Direction générale, information du comité |

<TipCallout>
Fais valider les échelles et les critères par la direction **avant** de commencer l'appréciation. Si tu les présentes en même temps que les résultats, la discussion portera sur les échelles (« ce n'est pas si grave ») au lieu de porter sur les risques. Une fois validés, garde-les stables : changer d'échelle chaque année rend toute comparaison impossible.
</TipCallout>

## Identifier les risques : deux approches

ISO/IEC 27005:2022 décrit deux approches complémentaires.

<CompareTable
  titleA="Approche par les événements (event-based)"
  titleB="Approche par les actifs (asset-based)"
  rows={[
    { a: "Part des événements redoutés et des sources de risque : qui pourrait vouloir nuire, avec quel objectif, par quel chemin", b: "Part de l'inventaire des actifs, puis cherche pour chacun les menaces et les vulnérabilités" },
    { a: "Vue de haut niveau, stratégique, rapide à mener avec la direction", b: "Vue détaillée, technique, exhaustive mais longue" },
    { a: "Bien adaptée aux scénarios d'attaque ciblée et à l'écosystème (fournisseurs, partenaires)", b: "Bien adaptée pour repérer des faiblesses concrètes dans des systèmes connus" },
    { a: "Risque : oublier des faiblesses techniques précises", b: "Risque : se noyer dans des milliers de combinaisons actif-menace-vulnérabilité" },
  ]}
/>

En pratique, on combine les deux : une approche par les événements pour le **cycle stratégique** (quels scénarios menacent nos missions essentielles ?) et une approche par les actifs pour le **cycle opérationnel** (sur ce serveur, quelles faiblesses rendent ces scénarios possibles ?). C'est exactement la logique d'EBIOS RM.

### Les actifs : primaires et supports

ISO/IEC 27005 distingue les **actifs primaires** (les informations et les processus métier qui ont de la valeur : le fichier clients, le processus de paie, le service de paiement) et les **actifs supports** (ce sur quoi ils reposent : serveurs, logiciels, réseaux, personnes, locaux, prestataires). On évalue l'impact sur les actifs primaires ; on cherche les vulnérabilités sur les actifs supports. EBIOS RM parle de **valeurs métier** et de **biens supports** pour les mêmes notions.

### Formuler un risque correctement

Un risque bien formulé contient une **source**, un **événement**, une **cause ou un chemin** et une **conséquence**. Comparer :

- Mauvais : « Risque de rançongiciel. » Ce n'est qu'une menace.
- Bon : « Un groupe cybercriminel exploite le VPN non corrigé pour déployer un rançongiciel sur les serveurs de fichiers, entraînant l'arrêt de la facturation pendant plusieurs jours et une perte estimée entre 150 000 et 400 000 €. »

La seconde formulation permet d'identifier le propriétaire (le directeur financier, pour la facturation), d'estimer la vraisemblance (le VPN est-il exposé, connu des attaquants ?) et de choisir des mesures (correctifs, MFA, sauvegardes hors ligne, segmentation).

## Analyser et évaluer

L'**analyse** estime, pour chaque risque, les **conséquences** et la **vraisemblance**, en tenant compte des mesures déjà en place. On peut être qualitatif (échelles de 1 à 4), semi-quantitatif (scores) ou quantitatif (montants et probabilités, par exemple avec la méthode FAIR de l'Open Group ou le calcul d'ALE vu dans le cours Introduction à la cybersécurité).

L'**évaluation** compare le niveau obtenu aux critères d'acceptation et **priorise**. Elle produit une liste ordonnée de risques à traiter. C'est souvent ici qu'on présente une **cartographie des risques** à la direction.

```text
             Conséquences →
           1 Mineur  2 Signif.  3 Grave   4 Critique
V 4 Quasi-certain  Moyen    Élevé      Critique  Critique
r 3 Probable       Faible   Moyen      Élevé     Critique
a 2 Possible       Faible   Moyen      Moyen     Élevé
i 1 Rare           Faible   Faible     Moyen     Élevé
s.
```

<WarningCallout>
Une matrice donne une apparence de précision. Deux risques classés « élevés » peuvent être très différents, et deux analystes peuvent noter le même risque différemment. Pour limiter ce biais, documente toujours la **justification** de chaque note (« vraisemblance 3 car le VPN est exposé et une vulnérabilité de ce produit figure au catalogue KEV de la CISA »), et fais noter les risques en atelier plutôt que seul.
</WarningCallout>

## Traiter les risques

Pour chaque risque à traiter, on choisit une ou plusieurs **options** : **modifier** (réduire) le risque par des mesures, **éviter** le risque en renonçant à l'activité, **partager** le risque (assurance, sous-traitance, la responsabilité restant à l'organisation), ou **conserver** (accepter) le risque en connaissance de cause. ISO/IEC 27005:2022 et ISO 31000 utilisent ces termes ; tu rencontreras aussi « réduire, éviter, transférer, accepter ».

On détermine ensuite les **mesures** nécessaires, on les compare à l'Annexe A d'ISO/IEC 27001 (chapitre 2), et on rédige le **plan de traitement des risques** : pour chaque action, le risque traité, la mesure, le responsable, les ressources, l'échéance et l'effet attendu sur le niveau de risque.

On estime enfin le **risque résiduel** : le niveau qui subsistera une fois les mesures en place. Les propriétaires de risques doivent **approuver** le plan et **accepter formellement** les risques résiduels (clause 6.1.3 d'ISO/IEC 27001). Une acceptation est une décision signée, datée, avec une date de revue ; pas un silence.

| ID | Risque | Niveau initial | Option | Mesures | Responsable | Échéance | Niveau résiduel visé |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R-02 | Rançongiciel via VPN non corrigé | Critique | Réduire | Correctifs sous 72 h sur les équipements exposés, MFA VPN, sauvegardes hors ligne testées | DSI | T1 | Moyen |
| R-05 | Fraude au virement par usurpation du dirigeant | Élevé | Réduire | Double validation des virements, rappel sur numéro connu, sensibilisation comptabilité | DAF | T1 | Faible |
| R-09 | Indisponibilité du fournisseur cloud de messagerie | Moyen | Partager et conserver | Clauses de disponibilité, plan de communication de secours | DSI | T2 | Moyen accepté |
| R-12 | Fuite par l'ancien outil RH non maintenu | Élevé | Éviter | Migration et décommissionnement de l'outil | DRH | T3 | Faible |

## Le registre des risques, outil vivant

Le **registre des risques** rassemble l'ensemble : identifiant, description, propriétaire, actifs concernés, conséquences et vraisemblance avec justification, niveau, option de traitement, mesures, risque résiduel, décision d'acceptation, date de dernière revue. Il est **revu à intervalles planifiés** (au minimum annuellement) et **lors de changements importants** (clause 8.2 d'ISO/IEC 27001) : nouveau système, fusion, nouvel incident, nouvelle menace, nouvelle loi.

Des événements doivent déclencher une revue sans attendre l'échéance : un incident significatif, chez soi ou chez un pair du secteur ; une vulnérabilité critique exploitée sur un produit utilisé ; un nouveau fournisseur critique ; un changement réglementaire.

## Pratique

### Un registre minimal en CSV et son traitement

Un tableur suffit souvent. Voici un registre minimal et un petit script qui calcule les niveaux et signale les revues en retard. L'objectif n'est pas de remplacer un outil de gestion des risques (GRC), mais de comprendre la mécanique.

```text
id;risque;proprietaire;consequence;vraisemblance;derniere_revue
R-02;Rançongiciel via VPN non corrigé;DSI;4;3;2026-02-10
R-05;Fraude au virement;DAF;3;3;2026-06-01
R-09;Indisponibilité messagerie cloud;DSI;2;2;2025-09-15
R-12;Fuite via outil RH obsolète;DRH;3;2;2026-01-20
```

```python
import csv
from datetime import date

# Matrice du chapitre : (vraisemblance, conséquence) -> niveau
NIVEAU = {
    (4, 1): "Moyen", (4, 2): "Élevé", (4, 3): "Critique", (4, 4): "Critique",
    (3, 1): "Faible", (3, 2): "Moyen", (3, 3): "Élevé", (3, 4): "Critique",
    (2, 1): "Faible", (2, 2): "Moyen", (2, 3): "Moyen", (2, 4): "Élevé",
    (1, 1): "Faible", (1, 2): "Faible", (1, 3): "Moyen", (1, 4): "Élevé",
}
AUJOURDHUI = date(2026, 11, 27)

with open("registre.csv", encoding="utf-8") as f:
    for r in csv.DictReader(f, delimiter=";"):
        niveau = NIVEAU[int(r["vraisemblance"]), int(r["consequence"])]
        age = (AUJOURDHUI - date.fromisoformat(r["derniere_revue"])).days
        alerte = "  <- revue en retard" if age > 365 else ""
        print(f"{r['id']} {niveau:9} {r['proprietaire']:4} {r['risque']}{alerte}")
```

Le résultat attendu signale R-09, revu il y a plus d'un an. Dans une vraie organisation, le RSSI présenterait ce type d'extraction au comité de sécurité.

## Erreurs fréquentes

La première erreur est de **confondre la liste des vulnérabilités avec le registre des risques** : un scanner produit des vulnérabilités, pas des risques ; il manque la source, la conséquence métier et le propriétaire. La deuxième est de **ne pas fixer les critères avant l'appréciation**, ce qui rend les résultats incomparables et ouvre des débats sans fin.

On rencontre aussi des **registres de 400 lignes** que personne ne lit (mieux vaut 20 à 40 risques bien formulés au niveau stratégique), des **risques sans propriétaire** ou dont le propriétaire est systématiquement le RSSI, des **acceptations implicites**, et des registres **figés** depuis la certification. Enfin, « partager » un risque avec un assureur ne transfère jamais la responsabilité vis-à-vis des clients ou du régulateur.

## Lab — Mise en pratique

**Environnement** : terminal Nyx avec Python 3, ou tableur. Tu reprends le cas TerraPay du chapitre 2.

<Steps steps={[
  { title: "Fixer les critères", description: "Rédige une échelle de conséquences à quatre niveaux sur trois dimensions (financière, opérationnelle, juridique et image) adaptée à TerraPay, puis les critères d'acceptation : qui peut accepter quel niveau." },
  { title: "Formuler des risques", description: "Formule six risques complets (source, événement, chemin, conséquence), dont au moins un lié à un fournisseur, un lié à une erreur humaine et un lié à la disponibilité. Indique pour chacun le propriétaire métier." },
  { title: "Créer le registre", description: "Crée le fichier registre.csv avec tes six risques et leurs notes de conséquence et de vraisemblance, en justifiant chaque note dans une colonne supplémentaire.", code: "mkdir -p ~/lab-risques && cd ~/lab-risques\nnano registre.csv" },
  { title: "Calculer les niveaux", description: "Enregistre le script du chapitre sous le nom niveaux.py, adapte la date du jour si besoin, et exécute-le. Vérifie que chaque niveau correspond à ton intuition ; si ce n'est pas le cas, interroge tes notes plutôt que la matrice.", code: "python3 niveaux.py" },
  { title: "Construire le plan de traitement", description: "Pour les trois risques les plus élevés, choisis une option de traitement, deux mesures, un responsable, une échéance et un niveau résiduel visé. Relie chaque mesure à une mesure de l'Annexe A d'ISO/IEC 27001:2022." },
  { title: "Préparer l'acceptation", description: "Rédige la fiche d'acceptation d'un risque résiduel moyen : description, mesures en place, raison de l'acceptation, signataire selon tes critères, date de revue." },
]} />

## À retenir

- ISO/IEC 27005:2022 applique ISO 31000 à la sécurité de l'information et guide la mise en œuvre des clauses 6.1.2, 6.1.3 et 8.2 d'ISO/IEC 27001 ; elle n'est pas certifiable.
- Les critères (échelles de conséquences et de vraisemblance, critères d'acceptation et qui accepte) se fixent et se valident avant l'appréciation, puis restent stables.
- Deux approches d'identification : par les événements (stratégique, scénarios) et par les actifs (opérationnelle, détaillée) ; on les combine.
- Un risque bien formulé a une source, un événement, un chemin, une conséquence et un propriétaire.
- Options de traitement : modifier, éviter, partager, conserver ; le plan de traitement fixe mesures, responsables et échéances ; les risques résiduels sont acceptés formellement.
- Le registre des risques est revu au moins annuellement et à chaque changement important.

## Questions de révision

1. Quel est le lien entre ISO 31000, ISO/IEC 27005 et ISO/IEC 27001 ?
2. Pourquoi faut-il valider les critères de risque avant de mener l'appréciation ?
3. Compare l'approche par les événements et l'approche par les actifs : avantages, limites et usage typique.
4. Quelle est la différence entre un actif primaire et un actif support ? Donne un exemple de chaque.
5. Reformule « risque de phishing » en un risque complet et exploitable.
6. Cite les quatre options de traitement et donne un exemple pour chacune.
7. Qui doit accepter un risque résiduel, et sous quelle forme ?
8. Quels événements doivent déclencher une revue du registre des risques sans attendre l'échéance annuelle ?
