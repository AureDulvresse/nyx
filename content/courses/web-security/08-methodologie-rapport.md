---
title: Méthodologie de test web et rédaction de rapport
chapter: 8
course: web-security
difficulty: intermediate
duration: 70
tags: [web, methodologie, rapport, pentest, cvss-4, owasp-wstg, owasp-asvs]
ceh_modules: ["Module 14 - Hacking Web Applications"]
objectives:
  - Structurer une méthodologie de test web complète et reproductible, alignée sur l'OWASP WSTG et l'OWASP ASVS 5.0
  - Cadrer une mission (périmètre, règles d'engagement, comptes de test) avant toute action
  - Calculer et justifier un score CVSS 4.0 à partir de ses métriques, puis le compléter avec EPSS et CISA KEV
  - Rédiger un rapport de pentest web professionnel avec des fiches de vulnérabilité reproductibles et des recommandations actionnables
  - Éviter les erreurs de rapport les plus fréquentes chez les débutants
---

## Introduction

Les chapitres précédents t'ont donné des techniques ; ce chapitre les assemble en une **méthode**, puis aborde l'étape trop souvent négligée par les débutants : la rédaction du rapport. Le rapport est en réalité le livrable qui donne toute sa valeur au test d'intrusion. Un client ne voit jamais tes requêtes Burp ni tes heures d'analyse ; il voit un document. Si ce document est confus, non reproductible ou sans recommandation claire, le travail technique, aussi brillant soit-il, n'aura servi à rien.

Une méthodologie répond à trois besoins. **La couverture** : garantir qu'aucune famille de risques n'a été oubliée. **La reproductibilité** : deux auditeurs qui suivent la même méthode sur la même application doivent aboutir à des constats comparables. **La traçabilité** : pouvoir prouver, longtemps après, ce qui a été testé, quand, comment et avec quel résultat.

À la fin de ce chapitre, tu sauras cadrer une mission, dérouler une méthodologie couvrant l'ensemble des risques vus dans ce cours (y compris ceux des chapitres 9 et 10), calculer un score CVSS 4.0 et le justifier, et rédiger un rapport qui permette à une direction de décider et à une équipe technique de corriger.

## Les référentiels de méthodologie

Plusieurs référentiels publics structurent le test web. Ils ne s'opposent pas : ils répondent à des questions différentes.

<CompareTable
  titleA="Référentiel"
  titleB="Rôle dans une mission"
  rows={[
    { a: "OWASP Web Security Testing Guide (WSTG), version stable 4.2", b: "Le « comment tester » : des centaines de cas de test identifiés (WSTG-INPV-05 pour l'injection SQL, WSTG-ATHZ-04 pour l'IDOR...), classés par catégorie" },
    { a: "OWASP ASVS 5.0 (mai 2025)", b: "Le « quoi vérifier » : un référentiel d'exigences de sécurité vérifiables, organisé en trois niveaux de profondeur, utile pour définir le périmètre d'un audit ou des critères d'acceptation" },
    { a: "OWASP Top 10:2025", b: "Le « quoi prioriser » : un document de sensibilisation sur les risques les plus critiques, pas une méthodologie de test exhaustive" },
    { a: "PTES (Penetration Testing Execution Standard)", b: "Le déroulé global d'une mission : pré-engagement, collecte d'information, modélisation des menaces, analyse, exploitation, post-exploitation, rapport" },
  ]}
/>

<CehCallout>
Erreur classique d'examen comme de terrain : présenter l'OWASP Top 10 comme une méthodologie de test. Le Top 10 est un document de sensibilisation qui hiérarchise des catégories de risques ; pour tester, on s'appuie sur le WSTG (cas de test) et, pour définir des exigences vérifiables, sur l'ASVS. Citer l'identifiant WSTG d'un test dans une fiche renforce sa crédibilité et sa reproductibilité.
</CehCallout>

## Une méthodologie de test web complète

Les phases ci-dessous reprennent la logique du WSTG et du PTES, reliée aux chapitres de ce cours.

```mermaid
flowchart TD
    A["Cadrage et autorisation"] --> B["Reconnaissance"]
    B --> C["Cartographie de l'application"]
    C --> D["Authentification et sessions"]
    D --> E["Contrôle d'accès et IDOR"]
    E --> F["Injections : SQL, XSS, commandes, SSTI, XXE"]
    F --> G["CSRF, CORS, API"]
    G --> H["Configuration, SSRF et composants"]
    H --> I["Priorisation des constats"]
    I --> J["Rédaction du rapport"]
    J --> K["Restitution et contre-test"]
```

<CompareTable
  titleA="Phase"
  titleB="Chapitres de ce cours associés"
  rows={[
    { a: "Cadrage, banc d'essai, bases HTTP", b: "Chapitre 1" },
    { a: "Reconnaissance et cartographie", b: "Chapitre 2" },
    { a: "Injection SQL et XSS", b: "Chapitres 3 et 4" },
    { a: "Authentification et contrôle d'accès", b: "Chapitres 5 et 6" },
    { a: "SSRF, configuration, chaîne d'approvisionnement", b: "Chapitre 7" },
    { a: "Priorisation et rapport", b: "Chapitre 8" },
    { a: "Injections côté serveur : commandes, SSTI, traversée de chemin, upload, XXE", b: "Chapitre 9" },
    { a: "CSRF, CORS, clickjacking et API", b: "Chapitre 10" },
  ]}
/>

### Avant le premier paquet : le cadrage

Le **cadrage** est la phase qui protège tout le monde, à commencer par toi. Il se formalise dans une lettre de mission et des **règles d'engagement** signées, qui précisent au minimum :

- le **périmètre exact** : domaines, sous-domaines, adresses IP, environnements (production ou recette), API incluses ; et ce qui est **hors périmètre** (un service hébergé par un tiers, par exemple, nécessite l'accord de ce tiers) ;
- les **dates et horaires** autorisés, et le niveau de bruit accepté (débit maximal, scans automatisés autorisés ou non) ;
- le **type d'approche** : boîte noire (aucune information), boîte grise (comptes de test, documentation d'API), boîte blanche (accès au code source) ;
- les **comptes de test** fournis, idéalement deux par rôle pour tester le contrôle d'accès horizontal (chapitre 6) ;
- les **exclusions** : pas de déni de service, pas d'ingénierie sociale, pas de modification de données réelles ;
- le **contact d'urgence** et la conduite à tenir en cas de découverte critique (une faille exploitée par un tiers, une fuite de données réelles) : on n'attend pas le rapport final, on alerte immédiatement.

<LegalCallout>
Sans autorisation écrite précisant le périmètre, un test d'intrusion constitue en droit français une atteinte à un système de traitement automatisé de données (articles 323-1 et suivants du Code pénal), même sans intention de nuire. L'autorisation doit émaner d'une personne habilitée à la donner pour le système concerné : un développeur ne peut pas autoriser le test d'une infrastructure qu'il ne contrôle pas, et un client ne peut pas autoriser le test de la plateforme de son hébergeur.
</LegalCallout>

### Pendant le test : documenter au fil de l'eau

Un test non documenté n'a pas de valeur. Les bonnes habitudes :

- **Horodater** les actions sensibles et conserver l'historique Burp (enregistrer le projet en édition Professional, exporter les requêtes utiles en Community) ; l'onglet Organizer de Burp permet de mettre de côté les requêtes intéressantes avec des notes.
- **Capturer la preuve au moment de la découverte** : la requête exacte, la réponse, une capture d'écran. Une faille que l'on ne parvient plus à reproduire le lendemain (session expirée, données changées) est une faille perdue.
- **Tenir la matrice de couverture** : pour chaque catégorie testée, noter le résultat, y compris « testé, rien trouvé ».
- **Minimiser l'impact** : prouver une injection SQL en lisant la version du SGBD suffit ; extraire toute la table clients n'apporte rien au rapport et crée un incident de données.

<TipCallout>
Suivre la séquence dans l'ordre n'est pas obligatoire en test réel : certaines vulnérabilités se révèlent en cascade, une IDOR pouvant par exemple révéler un endpoint qui présente ensuite une injection. Garde la structure comme checklist de couverture, pas comme un ordre rigide. Coche chaque catégorie testée, qu'elle ait révélé une faille ou non.
</TipCallout>

### Après : restitution et contre-test

La **restitution** présente les résultats oralement, d'abord à la direction (risque, priorités), puis aux équipes techniques (détail, questions). Le **contre-test** vérifie, après correction, que chaque vulnérabilité a bien disparu, et que la correction ne se contourne pas : un filtre ajouté contre une injection est-il réellement une requête préparée, ou une liste de blocage qu'on peut réécrire ? Le rapport est alors mis à jour avec le statut de chaque constat (corrigé, partiellement corrigé, non corrigé, risque accepté).

## Prioriser avec CVSS 4.0

Toutes les vulnérabilités ne se valent pas, et le client doit savoir par où commencer. Le **CVSS** (Common Vulnerability Scoring System), maintenu par le FIRST, attribue un score de 0 à 10. La version **4.0**, publiée le 1er novembre 2023, remplace progressivement la 3.1, encore très présente dans les bases de CVE et les anciens rapports.

### Les métriques de base de CVSS 4.0

<CompareTable
  titleA="Métrique (valeurs)"
  titleB="Question posée"
  rows={[
    { a: "AV — Attack Vector (N, A, L, P)", b: "D'où l'attaque est-elle possible ? Réseau (Network), réseau adjacent, accès local, accès physique" },
    { a: "AC — Attack Complexity (L, H)", b: "L'attaquant doit-il contourner une protection active (ASLR, mécanisme anti-exploitation) ?" },
    { a: "AT — Attack Requirements (N, P) — nouveau", b: "L'attaque dépend-elle de conditions propres au déploiement qu'il ne contrôle pas (situation de compétition, position réseau particulière) ?" },
    { a: "PR — Privileges Required (N, L, H)", b: "Faut-il être authentifié, et avec quel niveau de privilège ?" },
    { a: "UI — User Interaction (N, P, A)", b: "Une victime doit-elle agir : pas du tout, passivement (visiter une page) ou activement (cliquer, installer) ?" },
    { a: "VC, VI, VA (H, L, N)", b: "Impact sur la confidentialité, l'intégrité et la disponibilité du système vulnérable" },
    { a: "SC, SI, SA (H, L, N)", b: "Impact sur les systèmes en aval (subsequent systems) : par exemple les navigateurs des victimes d'un XSS" },
  ]}
/>

Par rapport à la 3.1, trois changements comptent pour le rapporteur. La métrique **Scope** disparaît : on distingue désormais explicitement l'impact sur le système vulnérable (VC/VI/VA) et sur les systèmes en aval (SC/SI/SA). L'interaction utilisateur devient plus fine (**Passive** ou **Active**). Enfin, une nomenclature indique quelles métriques ont été prises en compte : **CVSS-B** (base seule), **CVSS-BT** (base et menace), **CVSS-BE** (base et environnement), **CVSS-BTE** (les trois). Les métriques de menace (maturité de l'exploit) et d'environnement (exigences de sécurité du client) permettent d'adapter le score au contexte réel. Les plages de sévérité restent identiques :

<CompareTable
  titleA="Score CVSS"
  titleB="Sévérité"
  rows={[
    { a: "9.0 - 10.0", b: "Critique" },
    { a: "7.0 - 8.9", b: "Élevée" },
    { a: "4.0 - 6.9", b: "Moyenne" },
    { a: "0.1 - 3.9", b: "Faible" },
    { a: "0.0", b: "Aucune" },
  ]}
/>

### Exemple commenté

Prenons l'injection SQL non authentifiée du chapitre 3, qui donne lecture et écriture sur toute la base applicative :

```text
CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N

AV:N  exploitable à distance par le réseau
AC:L  aucune protection particulière à contourner
AT:N  aucune condition de déploiement requise
PR:N  aucun compte nécessaire
UI:N  aucune action d'une victime
VC:H  lecture de toute la base (confidentialité)
VI:H  modification des données (intégrité)
VA:H  suppression possible des tables (disponibilité)
SC/SI/SA:N  pas d'impact démontré sur d'autres systèmes

Score de base (CVSS-B) : 9.3 — Critique
```

Le même type de faille noté en CVSS 3.1 (`AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`) obtient **9.8** : les deux versions ne donnent pas le même chiffre pour la même faille, c'est pourquoi un rapport doit **toujours indiquer la version et le vecteur complet**, jamais un score seul. Pour une IDOR permettant à un client authentifié de lire les commandes des autres, on aurait `PR:L`, `VC:H`, `VI:N`, `VA:N` : un score nettement plus bas, mais un impact métier qui peut rester majeur. Le calculateur officiel du FIRST (lien dans les ressources) évite les erreurs de calcul.

### Compléter avec EPSS et CISA KEV

Le CVSS mesure la **gravité**, pas la **probabilité**. Deux référentiels complètent l'analyse, surtout pour les composants tiers porteurs de CVE (chapitre 7). L'**EPSS** (Exploit Prediction Scoring System), également maintenu par le FIRST, estime la probabilité qu'une CVE soit exploitée dans les trente jours. Le catalogue **CISA KEV** (Known Exploited Vulnerabilities) recense les vulnérabilités dont l'exploitation active est avérée. Une vulnérabilité présente au KEV ou à fort EPSS doit passer devant une vulnérabilité au CVSS plus élevé mais jamais exploitée.

<CehCallout>
Pour l'examen, retiens les plages de sévérité, les métriques principales (AV, AC, PR, UI, impacts C/I/A) et la différence entre gravité (CVSS) et probabilité d'exploitation (EPSS). Retiens aussi que CVSS 4.0 supprime la métrique Scope et ajoute Attack Requirements (AT), et qu'un score n'a de sens qu'accompagné de sa version et de son vecteur.
</CehCallout>

### Gravité technique et impact métier

Le score n'est pas tout. Une faille « critique » sur un serveur de test isolé, sans données réelles, n'a pas le même impact qu'en production. À l'inverse, une faille notée « moyenne » qui permet de modifier le prix d'un panier dans une boutique en ligne peut coûter très cher. Le rapport doit donc contextualiser : quelles données sont exposées, quel processus métier est touché, quelle obligation réglementaire est engagée (RGPD pour des données personnelles, PCI DSS 4.0.1 pour des données de carte de paiement, NIS2 pour une entité essentielle ou importante). Beaucoup de cabinets affichent les deux : la sévérité CVSS et un **niveau de risque** propre au client, qui combine probabilité et impact métier.

## Structure d'un rapport de pentest professionnel

<Steps steps={[
  { title: "Synthèse exécutive (1 à 2 pages)", description: "Destinée à la direction : contexte, niveau de risque global, nombre de vulnérabilités par sévérité, trois à cinq recommandations prioritaires, sans jargon technique." },
  { title: "Méthodologie et périmètre", description: "Périmètre testé, dates, approche (boîte noire, grise, blanche), référentiels suivis (OWASP WSTG 4.2, ASVS 5.0), limites du test et ce qui n'a PAS été testé." },
  { title: "Détail de chaque vulnérabilité", description: "Une fiche par constat : description, preuve de concept reproductible, score CVSS avec sa version et son vecteur, impact métier, recommandation de correction précise, références." },
  { title: "Annexes techniques", description: "Sorties d'outils, journaux, captures détaillées, matrice de couverture : pour l'équipe technique qui devra corriger et pour le contre-test." },
]} />

### Fiche modèle d'une vulnérabilité

```text
ID              : WEB-03
Titre           : Injection SQL sur le paramètre « id » de /produit.php
Sévérité        : Critique — CVSS-B 9.3
Vecteur         : CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N
Statut          : Ouvert
Description     : le paramètre « id » est concaténé dans la requête SQL sans paramétrage.
                  Un attaquant non authentifié peut lire et modifier l'ensemble de la base.
Preuve          : voir requête et réponse ci-dessous (données personnelles masquées).
Impact métier   : lecture de la base clients (noms, adresses, empreintes de mots de passe) ;
                  violation de données personnelles, notification RGPD à évaluer sous 72 h.
Recommandation  : remplacer la requête par une requête préparée avec paramètre lié
                  (PDO::prepare + execute) ; retirer au compte SQL applicatif les droits
                  d'administration ; désactiver l'affichage des erreurs SQL en production.
Détection       : alerter sur les erreurs SQL et les paramètres numériques contenant des
                  caractères non numériques (mesure transitoire en attendant le correctif).
Références      : OWASP Top 10:2025 A05 Injection (A03:2021) ; OWASP WSTG-INPV-05 ;
                  OWASP SQL Injection Prevention Cheat Sheet.
```

La preuve associée montre **la requête exacte** et **l'extrait pertinent de la réponse**, rien de plus :

```http
GET /produit.php?id=1%20UNION%20SELECT%20NULL,version(),NULL--%20- HTTP/1.1
Host: 10.10.0.10
Cookie: PHPSESSID=[masqué]
```

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=UTF-8

...
<h2>10.6.18-MariaDB-0+deb12u1</h2>
...
```

La version du SGBD affichée à la place du nom du produit suffit à démontrer l'injection, sans extraire la moindre donnée personnelle. C'est le principe de **preuve minimale** : démontrer la faille et son impact potentiel, pas l'exploiter au maximum.

<AuditCallout>
Une recommandation vague comme « sécuriser l'application » n'a aucune valeur actionnable. Une bonne recommandation est spécifique, technique et directement exploitable par l'équipe de développement, par exemple « utiliser `PDO::prepare()` avec des paramètres liés ». Elle peut aussi rattacher la correction à une exigence de l'OWASP ASVS 5.0, à un contrôle de l'ISO/IEC 27001:2022 ou du NIST CSF 2.0, ce qui aide le client à l'intégrer dans son plan de traitement des risques et à vérifier la correction.
</AuditCallout>

### Écrire pour deux publics

Le même rapport est lu par deux publics aux besoins opposés. La direction veut savoir si le risque est acceptable, ce qu'il faut faire en premier et combien cela coûte ; elle lit la synthèse exécutive et s'arrête souvent là. L'équipe technique veut reproduire et corriger ; elle lit les fiches et les annexes.

Compare ces deux formulations d'un même constat :

- Pour la direction : « Un attaquant sans compte peut, depuis Internet, lire les données personnelles de l'ensemble des clients. La correction est simple et peut être déployée en quelques jours. »
- Pour l'équipe technique : « Le paramètre `id` de `/produit.php` est concaténé dans une requête SQL ; remplacer par une requête préparée (voir WEB-03). »

La synthèse se rédige **en dernier**, une fois toutes les fiches stabilisées, et commence par la conclusion (le niveau de risque global) plutôt que par l'historique de la mission.

## Erreurs de rapport fréquentes

<WarningCallout>
Un rapport sans preuve de concept reproductible — « j'ai trouvé une injection SQL » sans la requête exacte — n'est pas crédible et ralentit considérablement la correction. Le client doit pouvoir reproduire le problème pour valider le correctif appliqué. Veille aussi à ne pas inclure de données personnelles réelles dans les preuves : masque-les.
</WarningCallout>

Plusieurs erreurs reviennent chez les débutants :

- **Confondre sévérité technique et impact métier**, en notant « critique » une faille sur un environnement sans données.
- **Donner un score sans version ni vecteur** : « CVSS 9.8 » ne permet ni de vérifier, ni de recalculer, ni de comparer.
- **Copier-coller la sortie brute d'un outil** sans l'expliquer en langage clair, ni vérifier les faux positifs : un scanner automatique se trompe, l'auditeur est responsable de chaque ligne du rapport.
- **Oublier de documenter ce qui a été testé sans trouver de vulnérabilité**, alors que cette information prouve la couverture réelle du test.
- **Rédiger des recommandations génériques**, ou recommander un WAF comme correction d'une injection.
- **Sur-exploiter** : extraire des milliers d'enregistrements pour « prouver » une faille déjà démontrée.
- **Livrer le rapport en clair par courriel**, alors qu'un rapport de pentest est un document hautement sensible (c'est un mode d'emploi pour attaquer le client) qui doit être chiffré et transmis par un canal sûr, avec une durée de conservation définie.

## Angle offensif et défensif

Le rapport est le point où l'angle offensif se convertit en amélioration défensive. Chaque fiche doit répondre à trois questions : qu'est-ce qui est vulnérable, comment le corriger, et comment détecter une exploitation future.

<AttackDefenseTable rows={[
  { phase: "Cadrage", attack: "Test hors périmètre ou sans autorisation", defense: "Règles d'engagement signées, périmètre et exclusions explicites, contact d'urgence" },
  { phase: "Constat", attack: "Vulnérabilité identifiée pendant le test", defense: "Fiche reproductible avec preuve minimale, CVSS versionné avec vecteur, impact métier" },
  { phase: "Correction", attack: "Cause racine dans le code ou la configuration", defense: "Recommandation précise et actionnable, rattachée à un référentiel (WSTG, ASVS)" },
  { phase: "Détection", attack: "Exploitation future possible avant correction", defense: "Règle de journalisation ou d'alerte proposée en mesure transitoire" },
  { phase: "Vérification", attack: "Correctif partiel ou contournable", defense: "Contre-test après correction et mise à jour du statut de chaque fiche" },
]} />

## Lab — Mise en pratique

**Environnement** : réflexion guidée, Burp Suite et Kali Linux (terminal Nyx Shell), cible de lab 10.10.0.10

<Steps steps={[
  { title: "Rédiger des règles d'engagement", description: "Pour la cible de lab, écris en dix lignes le périmètre, les horaires, l'approche (boîte grise), les comptes fournis, les exclusions et le contact d'urgence." },
  { title: "Capturer une preuve minimale", description: "Reprends l'injection SQL du chapitre 3 : enregistre dans Burp la requête et la réponse qui démontrent la faille en n'affichant que la version du SGBD, et exporte-les en texte.", code: "curl -s \"http://10.10.0.10/produit.php?id=1'\" -o reponse-erreur.html -w \"%{http_code}\\n\"" },
  { title: "Calculer un CVSS 4.0", description: "Avec le calculateur du FIRST, calcule le score de cette injection, puis celui d'une IDOR exigeant un compte (PR:L) et d'un en-tête Server révélant la version d'Apache ; note les vecteurs complets." },
  { title: "Affiner avec EPSS et KEV", description: "Pour un composant obsolète identifié au chapitre 7, recherche si sa CVE figure au catalogue CISA KEV et note sa valeur EPSS ; explique si cela modifie ta priorité." },
  { title: "Rédiger une fiche complète", description: "Rédige la fiche de l'injection selon le modèle de ce chapitre : sévérité, vecteur, preuve masquée, impact métier, recommandation précise, détection transitoire et références OWASP 2025 et WSTG." },
  { title: "Construire la matrice de couverture", description: "Liste les catégories testées (chapitres 2 à 7, 9 et 10) et indique pour chacune le résultat, y compris « testé, rien trouvé »." },
  { title: "Rédiger la synthèse exécutive", description: "En cinq lignes maximum, résume pour une direction non technique les résultats (une faille critique, trois moyennes) en termes de risque métier, en commençant par la conclusion." },
  { title: "Planifier le contre-test", description: "Pour chaque fiche, écris le test précis qui permettra de vérifier que la correction est effective et non contournable." },
]} />

## À retenir

- Le WSTG (v4.2) dit comment tester, l'ASVS 5.0 quoi vérifier, le Top 10:2025 quoi prioriser, le PTES comment dérouler la mission.
- Le cadrage (règles d'engagement signées, périmètre, exclusions, contact d'urgence) précède toute action ; la restitution et le contre-test referment la mission.
- On documente au fil de l'eau et on se limite à une preuve minimale, sans exploiter les données au-delà du nécessaire.
- CVSS 4.0 mesure la gravité avec les métriques AV, AC, AT, PR, UI et les impacts VC/VI/VA et SC/SI/SA ; un score s'accompagne toujours de sa version et de son vecteur.
- L'EPSS estime la probabilité d'exploitation, le CISA KEV signale l'exploitation avérée ; l'impact métier complète la sévérité technique.
- Un rapport professionnel comprend synthèse exécutive, méthodologie et périmètre, fiches de vulnérabilité reproductibles et annexes ; il est transmis chiffré.
- Documenter ce qui a été testé sans résultat prouve la couverture du test.

## Questions de révision

1. Quelle différence fais-tu entre l'OWASP WSTG, l'OWASP ASVS et l'OWASP Top 10 ?
2. Quels éléments doivent figurer dans des règles d'engagement avant le début d'un test ?
3. Que signifie l'acronyme CVSS, et quelles sont les principales nouveautés de la version 4.0 par rapport à la 3.1 ?
4. Pourquoi un score CVSS doit-il toujours être accompagné de sa version et de son vecteur complet ?
5. Quelle différence fais-tu entre CVSS, EPSS et le catalogue CISA KEV ?
6. Cite les quatre sections principales d'un rapport de pentest professionnel et le public de chacune.
7. Qu'est-ce que le principe de preuve minimale, et pourquoi est-il important ?
8. Pourquoi faut-il documenter ce qui a été testé sans trouver de vulnérabilité ?

Tu maîtrises maintenant la démarche complète d'un test web, du cadrage au rapport. Le chapitre 9 revient à la technique pour couvrir les injections côté serveur au-delà du SQL : commandes système, templates, traversée de chemin, upload de fichiers et XXE — autant de catégories à ajouter à ta matrice de couverture.
