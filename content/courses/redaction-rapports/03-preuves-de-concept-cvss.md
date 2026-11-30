---
title: Rédiger des preuves de concept claires et scorer avec CVSS
chapter: 3
course: redaction-rapports
difficulty: intermediate
duration: 75
tags: [redaction, poc, cvss, cvss-4, fiche-vulnerabilite, impact, recommandation, epss]
ceh_modules: ["Module 20 - Penetration Testing Fundamentals"]
objectives:
  - Rédiger une fiche de vulnérabilité complète, reproductible et compréhensible par ses deux publics
  - Écrire une preuve de concept minimale, vérifiable et respectueuse des données du client
  - Formuler un impact métier et une recommandation actionnable
  - Calculer et justifier un score CVSS 4.0 (Base, Threat, Environmental) et lire un vecteur complet
  - Faire la correspondance entre un vecteur CVSS 3.1 et un vecteur CVSS 4.0 sans conversion mécanique
  - Distinguer sévérité technique, risque contextuel et priorité de correction (EPSS, catalogue KEV)
---

## Introduction

Ce chapitre s'attaque au cœur technique du rapport : la **fiche de vulnérabilité**, parfois appelée « finding ». C'est l'endroit où la rédaction doit être la plus rigoureuse, car c'est elle qui permet au client de comprendre le problème, de le reproduire, de le corriger puis, lors du contre-audit, de vérifier que la faille a bien disparu.

Une fiche a deux lecteurs très différents. Le développeur qui va corriger veut la requête exacte, le paramètre fautif et le correctif. Le responsable qui va arbitrer le budget veut savoir ce que la faille permet réellement et à quel point c'est urgent. Une bonne fiche sert les deux sans les mélanger : un titre et un impact lisibles par tous, une preuve de concept et une recommandation pour la technique, et un score de sévérité qui sert de langage commun.

Ce score, dans la quasi-totalité des rapports, est calculé avec **CVSS**, le Common Vulnerability Scoring System maintenu par le FIRST. La version **4.0**, publiée le 1er novembre 2023, remplace progressivement la version 3.1, que tu croiseras encore très souvent dans les bases de vulnérabilités, les scanners et les anciens rapports. Tu dois donc savoir lire les deux, et surtout savoir expliquer pourquoi un même constat n'a pas forcément le même score dans l'une et dans l'autre.

À la fin de ce chapitre, tu sauras rédiger chaque partie d'une fiche, écrire une preuve de concept reproductible et éthique, construire un vecteur CVSS 4.0 justifié métrique par métrique, l'ajuster au contexte du client, et distinguer la sévérité d'une faille de la priorité de sa correction.

## Théorie

### Anatomie d'une fiche de vulnérabilité

Toutes les fiches d'un rapport suivent le même gabarit. Cette régularité n'est pas une coquetterie : elle permet au lecteur de savoir où chercher, et à l'équipe de remédiation de transformer chaque fiche en ticket sans reformuler.

<Steps steps={[
  { title: "Identifiant et titre", description: "Un identifiant stable (VULN-01) et un titre court qui nomme le type de faille ET le composant. Ex : « Injection SQL sur le paramètre id de /produit.php »." },
  { title: "Sévérité, score et vecteur", description: "Le niveau (Critique, Élevée, Moyenne, Faible, Informative), le score numérique et le vecteur CVSS complet, avec la version utilisée." },
  { title: "Composant et périmètre", description: "URL, hôte, version du logiciel, rôle de l'utilisateur nécessaire, environnement (production, préproduction)." },
  { title: "Description", description: "Le mécanisme de la faille en langage clair : ce qui manque (validation, contrôle d'accès, chiffrement) et pourquoi c'est exploitable." },
  { title: "Preuve de concept (PoC)", description: "Les étapes, la requête ou la commande EXACTE, la réponse observée et la capture référencée, avec date et heure." },
  { title: "Impact", description: "Ce qu'un attaquant réel pourrait obtenir, d'abord en termes métier, puis en termes techniques." },
  { title: "Recommandation", description: "Le correctif précis, une mesure de défense en profondeur et la façon de vérifier la correction." },
  { title: "Références et statut", description: "CWE, catégorie OWASP avec son année, technique MITRE ATT&CK si utile, et statut (nouveau, déjà connu, corrigé au contre-audit)." },
]} />

### Le titre et la description

Le titre est souvent la seule ligne lue par un chef de projet qui parcourt le tableau récapitulatif. Il doit permettre de **localiser** et de **comprendre** le problème sans ouvrir la fiche.

| Titre faible | Titre efficace |
| --- | --- |
| Injection SQL | Injection SQL sur le paramètre `id` de `/produit.php` (lecture de la base clients) |
| Problème de droits | Accès aux factures d'autres clients par modification de l'identifiant dans `/api/factures/{id}` |
| XSS | Script injecté dans les commentaires produits et exécuté chez tous les visiteurs (XSS stockée) |
| Mauvaise configuration | Console d'administration Tomcat exposée sur Internet avec les identifiants par défaut |

La **description** explique le mécanisme en trois à cinq phrases. Elle répond à trois questions : que fait l'application, qu'est-ce qui manque, et pourquoi cela ouvre une faille. On évite deux excès : la description qui se contente de nommer la catégorie (« l'application est vulnérable aux injections SQL ») et celle qui recopie une page encyclopédique sur l'histoire des injections. La définition générique d'une vulnérabilité a sa place dans le glossaire ou dans la bibliothèque de findings vue au chapitre 5, pas dans chaque fiche.

```text
Description faible :
« L'application est vulnérable aux injections SQL, une faille très dangereuse
du Top 10 OWASP. »

Description efficace :
« La page /produit.php reçoit l'identifiant du produit dans le paramètre id et
l'insère tel quel dans une requête SQL, sans requête préparée ni contrôle de type.
Un attaquant peut donc ajouter ses propres instructions SQL à la requête et lire
d'autres tables de la base, dont la table users qui contient les identifiants
des comptes. Aucune authentification n'est nécessaire. »
```

Les **références** donnent au lecteur technique de quoi approfondir : **CWE-89** pour l'injection SQL, CWE-79 pour le cross-site scripting, CWE-639 pour l'accès à un objet par simple modification de son identifiant (IDOR), CWE-798 pour des identifiants codés en dur. Cite toujours l'**année** d'une catégorie OWASP, par exemple « A05:2025 Injection », car les numéros changent d'une édition à l'autre.

### Une preuve de concept reproductible, pas une affirmation

<WarningCallout>
« J'ai trouvé une injection SQL sur ce endpoint » sans la requête exacte n'est pas une preuve : c'est une affirmation. Le client ne peut ni la vérifier, ni confirmer après correction que le problème a disparu. Une PoC doit toujours pouvoir être rejouée telle quelle par quelqu'un d'autre, à partir du seul rapport.
</WarningCallout>

Une preuve de concept, ou **PoC**, démontre que la faille existe et qu'elle est exploitable, avec le minimum d'actions nécessaires. Une PoC complète contient cinq éléments.

1. **Les prérequis** : compte utilisé et son rôle, configuration particulière, outil et version.
2. **Les étapes** numérotées, dans l'ordre, sans étape implicite.
3. **La requête ou la commande exacte**, copiable-collable. Pour le web, la requête HTTP brute est souvent plus fiable qu'une capture d'écran de Burp Suite.
4. **La réponse observée**, réduite à l'extrait qui prouve la faille, et la capture d'écran référencée.
5. **L'horodatage** avec fuseau, qui permet au client de retrouver l'action dans ses journaux et de la distinguer d'une attaque réelle.

```text
Mauvaise PoC (affirmation) :
« Le paramètre id est vulnérable à une injection SQL permettant de dumper la base. »

Bonne PoC (reproductible) :
Prérequis : aucun compte ; navigateur ou curl.
Date : 2026-03-05T10:42:00Z, depuis l'adresse source 203.0.113.25.

1. Envoyer la requête suivante :
   GET /produit.php?id=1' UNION SELECT username,password FROM users-- - HTTP/1.1
   Host: shop.lab
2. Observer la réponse : la page produit affiche, à la place de la description,
   « admin | 5f4dcc3b…cf99 » (empreinte MD5 tronquée volontairement).
3. Capture : annexe C, figure 4.

Confirmation automatisée (extrait) :
sqlmap -u "http://shop.lab/produit.php?id=1" -p id --batch --technique=U
→ « Parameter: id (GET) is vulnerable. Type: UNION query »
```

Remarque les choix rédactionnels : la requête est complète, l'outil automatique n'est cité qu'en **confirmation**, et seule la ligne pertinente de sa sortie apparaît dans le corps. La sortie complète, si elle est utile, part en annexe, conformément au chapitre 2.

### Une preuve minimale et respectueuse des données

<LegalCallout>
Une PoC démontre une possibilité, elle n'a pas besoin de l'exercer jusqu'au bout. Lire trois enregistrements suffit à prouver qu'on peut lire toute une table : extraire la base entière n'ajoute rien à la preuve, mais crée une violation de données personnelles dont le prestataire devient dépositaire. La convention d'audit fixe ce qui est autorisé ; en cas de doute, on s'arrête et on demande. Dans le rapport, masque systématiquement mots de passe, empreintes, jetons et données personnelles, et indique ce que tu as conservé et supprimé.
</LegalCallout>

Le même principe vaut pour les autres familles de failles. Pour une exécution de commande à distance, `id` ou `hostname` prouvent l'accès sans rien modifier. Pour un téléversement de fichier, un fichier texte inoffensif au nom explicite, par exemple `pentest-2026-03-nyx.txt`, suffit, et il figure dans la liste des artefacts à supprimer. Pour un déni de service, on se contente en général de démontrer la condition, sans faire tomber le service, sauf autorisation explicite.

### Écrire l'impact : du technique au métier

L'impact répond à la question « et alors ? ». C'est la partie que lisent les décideurs, et c'est souvent la plus mal écrite : soit trop technique (« lecture arbitraire de la base »), soit alarmiste (« l'entreprise peut faire faillite »). Une bonne rédaction suit trois étapes.

1. **Le scénario** : qui peut attaquer, depuis où, avec quels prérequis.
2. **La conséquence concrète** : quelles données, quels systèmes, quelle quantité, ce que l'attaquant peut lire, modifier ou bloquer.
3. **L'effet pour l'organisation** : clients, obligations légales, continuité d'activité, fraude, image.

<CompareTable
  titleA="Impact technique seul"
  titleB="Impact rédigé pour les deux publics"
  rows={[
    { a: "Lecture arbitraire de la base de données.", b: "Un attaquant anonyme sur Internet peut lire la base clients (environ 40 000 fiches avec nom, adresse et historique d'achats) ainsi que les empreintes de mots de passe des administrateurs. Une telle fuite constituerait une violation de données personnelles à notifier à la CNIL sous 72 heures." },
    { a: "IDOR sur /api/factures.", b: "Tout client connecté peut télécharger les factures des autres clients en changeant un numéro dans l'adresse. Les factures contiennent des adresses postales et des montants : atteinte à la confidentialité et risque de perte de confiance des clients professionnels." },
    { a: "XSS stockée dans les commentaires.", b: "Un attaquant qui publie un commentaire peut exécuter du code dans le navigateur de chaque visiteur de la page, y compris les administrateurs, et agir en leur nom dans l'application." },
  ]}
/>

Reste factuel. Distingue ce que tu as **démontré** (« trois fiches clients ont été lues ») de ce que tu **déduis** (« la requête permettrait de lire l'ensemble de la table »). Et n'invente pas de chiffres : si tu ne connais pas le nombre de clients, écris « l'ensemble des clients enregistrés » plutôt qu'un nombre imaginé.

### Écrire une recommandation actionnable

Une recommandation se juge à une question : un développeur peut-il en faire un ticket sans revenir vers toi ? « Renforcer la sécurité de l'application » ne passe pas ce test. Une bonne recommandation comporte trois niveaux.

| Niveau | Contenu | Exemple pour l'injection SQL |
| --- | --- | --- |
| Correctif | La correction de la cause, précise et vérifiable | Remplacer la concaténation par une requête préparée avec paramètres liés dans `produit.php` |
| Défense en profondeur | Ce qui limite les dégâts si le correctif échoue ailleurs | Compte SQL applicatif en lecture seule sur les seules tables utiles ; mots de passe stockés avec Argon2id |
| Vérification | Comment prouver que c'est corrigé | Rejouer la PoC ; ajouter un test automatisé qui envoie une apostrophe dans `id` |

Quand c'est utile, un court extrait de code corrigé lève toute ambiguïté.

```php
// Avant : l'entrée utilisateur est concaténée dans la requête (CWE-89)
$sql = "SELECT nom, prix FROM produits WHERE id = " . $_GET['id'];

// Après : requête préparée, l'identifiant est transmis comme une donnée, jamais comme du SQL
$stmt = $pdo->prepare('SELECT nom, prix FROM produits WHERE id = :id');
$stmt->execute(['id' => (int) $_GET['id']]);   // le transtypage ajoute un contrôle de type
```

Évite les recommandations qui déplacent le problème, comme « ajouter un pare-feu applicatif » présenté comme seul correctif : un WAF est une mesure de défense en profondeur utile, pas une correction. Et renvoie vers une référence stable, par exemple l'OWASP Cheat Sheet Series pour la prévention des injections SQL.

## Scorer avec CVSS 4.0

<CehCallout>
CVSS mesure la **sévérité technique** d'une vulnérabilité, pas le risque pour une organisation précise. Le FIRST le rappelle dans sa documentation : le score de base seul ne suffit pas à décider d'une priorité. C'est pourquoi la version 4.0 insiste sur l'usage des métriques de menace et d'environnement, et sur l'affichage explicite de ce qui a été pris en compte.
</CehCallout>

### Les quatre groupes de métriques

```mermaid
flowchart LR
    B["Base : propriétés intrinsèques de la faille"] --> T["Threat : maturité de l'exploitation (E)"]
    T --> E["Environmental : exigences et configuration du client"]
    E --> S["Score final, noté CVSS-B, CVSS-BT, CVSS-BE ou CVSS-BTE"]
    SUP["Supplemental : informations complémentaires"] -. "n'influencent pas le score" .-> S
```

- **Base** : ce qui ne dépend ni du temps ni du client, comme le vecteur d'accès ou l'impact. C'est le score que publient les éditeurs.
- **Threat** : une seule métrique, la **maturité de l'exploitation** (E), qui évolue dans le temps.
- **Environmental** : les exigences de sécurité du client et les éventuelles modifications des métriques de base liées à sa configuration.
- **Supplemental** : des informations utiles à la décision, comme l'automatisation possible de l'attaque, qui ne modifient pas le score.

La version 4.0 impose une **nomenclature** qui dit quels groupes ont été utilisés : **CVSS-B** pour la base seule, **CVSS-BT** avec la menace, **CVSS-BE** avec l'environnement, **CVSS-BTE** avec les trois. Dans un rapport, écris par exemple « CVSS-BE 7.1 » plutôt que « CVSS 7.1 » : le lecteur sait immédiatement que le contexte du client a été intégré.

### Les onze métriques de base

| Métrique | Question | Valeurs |
| --- | --- | --- |
| AV, Attack Vector | D'où l'attaque peut-elle être lancée ? | N réseau, A réseau adjacent, L local, P physique |
| AC, Attack Complexity | L'attaquant doit-il contourner une protection active (ASLR, chiffrement) ? | L faible, H élevée |
| AT, Attack Requirements | Le succès dépend-il de conditions de déploiement qu'il ne contrôle pas (course critique, position d'interception) ? | N aucune, P présentes |
| PR, Privileges Required | Faut-il déjà un compte, et avec quels droits ? | N aucun, L faibles, H élevés |
| UI, User Interaction | Une autre personne doit-elle agir ? | N aucune, P passive, A active |
| VC, VI, VA | Impact sur la confidentialité, l'intégrité et la disponibilité du **système vulnérable** | H élevé, L faible, N aucun |
| SC, SI, SA | Impact sur la confidentialité, l'intégrité et la disponibilité des **systèmes suivants** | H élevé, L faible, N aucun |

Trois nuances sont nouvelles par rapport à la version 3.1 et changent la manière de rédiger la justification.

- **AT** sépare de AC les conditions qui ne dépendent pas de l'attaquant. AC mesure désormais les protections qu'il doit contourner ; AT mesure les circonstances qui doivent être réunies, par exemple gagner une course critique.
- **UI** distingue l'interaction **passive**, comme simplement visiter une page piégée, de l'interaction **active**, comme cliquer sur un lien précis, importer un fichier ou ignorer un avertissement.
- La métrique **Scope** disparaît. On note à la place, séparément, l'impact sur le système vulnérable (VC, VI, VA) et l'impact sur les systèmes **suivants** (SC, SI, SA). Pour une XSS, le système vulnérable est l'application web, mais l'impact porte surtout sur le navigateur de la victime, donc sur SC et SI.

### Menace, environnement et métriques supplémentaires

La métrique de menace **E** (Exploit Maturity) prend trois valeurs : **A** (Attacked) si des attaques ou des outils d'exploitation sont connus, **P** (Proof-of-Concept) si une preuve publique existe sans attaque connue, **U** (Unreported) si rien n'est public. Quand elle n'est pas renseignée, CVSS 4.0 la traite comme A, la valeur la plus défavorable : le score de base correspond donc au pire cas.

Les métriques d'**environnement** permettent d'adapter le score au client. Les **exigences de sécurité** CR, IR et AR indiquent l'importance de la confidentialité, de l'intégrité et de la disponibilité pour l'actif concerné (H, M ou L, élevé par défaut). Les **métriques modifiées**, de MAV à MSA, remplacent une valeur de base quand la configuration du client la change : un service uniquement joignable depuis le réseau interne, une protection déjà en place. MSI et MSA acceptent en plus la valeur **S** (Safety) quand l'exploitation peut blesser des personnes, cas typique des systèmes industriels ou médicaux.

Les métriques **supplémentaires** ne changent pas le score, mais elles nourrissent la décision : **Safety** (S), **Automatable** (AU, l'attaque peut-elle être automatisée à grande échelle ?), **Recovery** (R), **Value Density** (V), **Vulnerability Response Effort** (RE) et **Provider Urgency** (U, la couleur d'urgence attribuée par l'éditeur).

### Lire un vecteur et l'échelle qualitative

Un vecteur CVSS 4.0 commence par `CVSS:4.0/` et liste les onze métriques de base dans un ordre fixe, puis les éventuelles métriques de menace, d'environnement et supplémentaires.

```text
CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N
         └───── exploitabilité ─────┘ └ système vulnérable ┘ └ systèmes suivants ┘

Avec menace et environnement (CVSS-BTE) :
CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:P/CR:H/IR:M/AR:L
```

L'échelle qualitative n'a pas changé entre les versions 3.1 et 4.0.

| Score | Niveau |
| --- | --- |
| 0.0 | Aucune (None) |
| 0.1 à 3.9 | Faible (Low) |
| 4.0 à 6.9 | Moyenne (Medium) |
| 7.0 à 8.9 | Élevée (High) |
| 9.0 à 10.0 | Critique (Critical) |

Le calcul, en revanche, a complètement changé. CVSS 4.0 n'utilise plus une formule algébrique : des experts ont regroupé les combinaisons de métriques en **MacroVectors** de sévérité comparable, chacun associé à un score de référence, puis le score exact est interpolé selon la position du vecteur dans son groupe. Il est donc impossible de calculer un score 4.0 de tête.

<TipCallout>
Utilise toujours le calculateur officiel du FIRST et copie le vecteur qu'il produit dans la fiche. Ne calcule jamais un score « à l'instinct » : un score sans vecteur n'est pas vérifiable, et un vecteur sans justification n'est pas discutable. Le couple « vecteur plus une phrase par métrique » rend le score défendable devant n'importe quel relecteur.
</TipCallout>

## Correspondance CVSS 3.1 et CVSS 4.0

Beaucoup de clients, de scanners et de bases publiques affichent encore des scores 3.1, et certains contrats imposent une version. Tu dois savoir passer de l'une à l'autre, en sachant qu'il n'existe **pas de conversion automatique** : certaines informations nécessaires en 4.0, comme AT ou la nature passive ou active de l'interaction, n'existent pas dans un vecteur 3.1. Il faut réévaluer la vulnérabilité.

| CVSS 3.1 | CVSS 4.0 | Ce qui change |
| --- | --- | --- |
| AV (N, A, L, P) | AV (N, A, L, P) | Inchangé |
| AC (L, H) | AC (L, H) et AT (N, P) | La complexité est scindée : protections à contourner d'un côté, conditions de déploiement de l'autre |
| PR (N, L, H) | PR (N, L, H) | Inchangé |
| UI (N, R) | UI (N, P, A) | Required devient Passive ou Active |
| S (U, C) | Supprimé | Remplacé par les impacts sur les systèmes suivants SC, SI, SA |
| C, I, A | VC, VI, VA | Impact limité au système vulnérable |
| Temporal : E, RL, RC | Threat : E (A, P, U) | Remediation Level et Report Confidence disparaissent |
| Environmental : CR, IR, AR et métriques modifiées | Mêmes principes, étendus à MAT, MSC, MSI, MSA | Valeur Safety possible pour MSI et MSA |
| Aucune | Supplemental : S, AU, R, V, RE, U | Informations sans effet sur le score |

Les exemples officiels publiés par le FIRST montrent que les scores évoluent dans les deux sens.

| Vulnérabilité | Vecteur et score CVSS 3.1 | Vecteur et score CVSS 4.0 |
| --- | --- | --- |
| Exécution de code à distance sans compte (Shellshock, CVE-2014-6271) ; même vecteur que notre injection SQL à contrôle total | `AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`, 9.8 Critique | `AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N`, 9.3 Critique |
| Injection SQL en lecture avec un compte peu privilégié (CVE-2023-30545) | `AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N`, 6.5 Moyenne | `AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N`, 7.1 Élevée |
| XSS réfléchie (CVE-2022-24682) | `AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N`, 6.1 Moyenne | `AV:N/AC:L/AT:N/PR:N/UI:A/VC:N/VI:N/VA:N/SC:L/SI:L/SA:N`, 5.1 Moyenne |
| CSRF modifiant un réglage (CVE-2023-5602) | `AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:L/A:N`, 4.3 Moyenne | `AV:N/AC:L/AT:N/PR:N/UI:A/VC:N/VI:L/VA:N/SC:N/SI:N/SA:N`, 5.1 Moyenne |

Le deuxième exemple est instructif : la même faille passe de « Moyenne » à « Élevée ». Si ton client compare un ancien rapport en 3.1 à ton rapport en 4.0, il peut croire que la situation s'est aggravée alors que seule l'échelle a changé. D'où une règle de rédaction simple : **indique toujours la version de CVSS**, et si le client est habitué à la 3.1, donne les deux vecteurs pendant la transition, en expliquant l'écart.

## Pratique

### Justifier un vecteur métrique par métrique

Reprenons l'injection SQL de `/produit.php`, exploitable sans compte et donnant un contrôle total de la base. Voici comment la justification se rédige dans la fiche. Chaque ligne est courte, factuelle, et renvoie à la preuve.

```text
Score : CVSS-B 9.3 (Critique)
Vecteur : CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N

AV:N  la page est accessible depuis Internet (PoC envoyée depuis 203.0.113.25).
AC:L  aucune protection à contourner : la charge utile fonctionne au premier essai.
AT:N  aucune condition de déploiement particulière n'est requise.
PR:N  aucun compte n'est nécessaire.
UI:N  aucune action d'un autre utilisateur n'est nécessaire.
VC:H  lecture de toutes les tables, dont users (PoC, étape 2).
VI:H  le compte SQL applicatif peut modifier les tables (vérifié sur une ligne de test).
VA:H  le même compte peut supprimer des tables (déduit des droits, non exercé).
SC/SI/SA:N  aucun impact démontré au-delà du serveur de base de données.
```

Note la mention « déduit des droits, non exercé » : tu justifies une valeur sans avoir détruit quoi que ce soit, et tu le dis. C'est exactement l'honnêteté qu'on attend d'une fiche.

### Contextualiser avec la menace et l'environnement

Le score de base décrit la faille dans l'absolu. Le rapport peut aller plus loin, à condition de le signaler par la nomenclature. Deux situations reviennent souvent.

- **La menace.** Si aucune exploitation publique n'existe pour une faille spécifique au client, E:U fait baisser le score. Pour une faille développée maison, découverte pendant l'audit, c'est fréquent. À l'inverse, une faille de produit présente dans le catalogue des vulnérabilités exploitées de la CISA justifie E:A.
- **L'environnement.** Dans l'exemple officiel du FIRST consacré à Log4Shell déployé dans des conteneurs immuables, le score passe de 8.2 en CVSS-B à 5.5 en CVSS-BTE, une fois la menace et les métriques modifiées renseignées. Le constat n'a pas disparu : son impact réel dans ce contexte est moindre.

<WarningCallout>
Les métriques d'environnement ne servent pas à « adoucir » un rapport pour faire plaisir au client. Chaque valeur modifiée doit être justifiée par un fait vérifié pendant l'audit (filtrage réseau constaté, donnée de test uniquement) ou par une information écrite du client, citée dans la fiche. Garde toujours le score de base visible à côté du score contextualisé.
</WarningCallout>

### Sévérité, risque et priorité

Un rapport mature distingue trois notions que les débutants confondent.

| Notion | Question | Outil |
| --- | --- | --- |
| Sévérité | À quel point la faille est-elle grave en elle-même ? | CVSS-B |
| Risque contextuel | Qu'est-ce que cela représente pour ce client, cet actif, ces données ? | CVSS-BE ou BTE, analyse du testeur |
| Priorité de correction | Que corriger d'abord, avec quelles ressources ? | Plan de remédiation, exploitation observée, effort |

Pour les vulnérabilités de produits connus (CVE), deux sources complètent CVSS dans la priorisation. **EPSS**, l'Exploit Prediction Scoring System, également maintenu par le FIRST, estime la probabilité qu'une CVE soit exploitée dans les trente jours. Le catalogue **KEV** (Known Exploited Vulnerabilities) de la CISA liste les CVE dont l'exploitation réelle est avérée. Une faille « Élevée » présente dans KEV passe en général avant une faille « Critique » sans exploitation connue. Pour une faille propre à l'application du client, découverte pendant l'audit, ces sources ne s'appliquent pas : c'est ton analyse et la preuve de concept qui font foi.

### Une fiche complète

Voici une fiche finale, telle qu'elle apparaît dans le corps du rapport. Elle assemble tout ce qui précède.

```markdown
## VULN-01 — Injection SQL sur le paramètre id de /produit.php

| Champ          | Valeur                                                                     |
|----------------|----------------------------------------------------------------------------|
| Sévérité       | Critique — CVSS-B 9.3                                                       |
| Vecteur        | CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N             |
| CVSS 3.1       | 9.8 — CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H (pour comparaison)       |
| Composant      | https://shop.lab/produit.php, paramètre GET id, PHP 8.2 / MariaDB           |
| Statut         | Nouveau                                                                    |
| Références     | CWE-89 ; OWASP A05:2025 Injection ; ATT&CK T1190                           |

### Description
La page insère le paramètre id dans une requête SQL sans requête préparée.
Un attaquant peut ajouter ses propres instructions et lire d'autres tables.

### Preuve de concept
Le 2026-03-05 à 10:42 UTC, depuis 203.0.113.25 :
GET /produit.php?id=1' UNION SELECT username,password FROM users-- -
Réponse : « admin | 5f4dcc3b…cf99 » (empreinte tronquée). Capture : annexe C, figure 4.
Trois enregistrements lus pour preuve, non conservés.

### Impact
Un attaquant anonyme sur Internet peut lire la base clients et les empreintes
des mots de passe administrateurs, puis prendre le contrôle du back-office.
Violation de données personnelles à notifier sous 72 heures (RGPD, art. 33).

### Recommandation
1. Correctif : requêtes préparées avec PDO pour toutes les requêtes du module.
2. Défense en profondeur : compte SQL en lecture seule ; mots de passe en Argon2id.
3. Vérification : rejouer la PoC ; test automatisé avec une apostrophe dans id.
```

## Erreurs fréquentes

- **Copier-coller une sortie d'outil brute** (100 lignes de sqlmap) dans le corps au lieu d'extraire la ligne pertinente.
- **Donner un score sans son vecteur**, ou un vecteur sans sa version : le client ne peut ni vérifier ni comparer.
- **Mélanger les versions** : un vecteur 3.1 avec un score 4.0, ou la métrique S dans un vecteur 4.0.
- **Recopier le score de base d'une CVE** sans regarder si le contexte du client change les choses, ou au contraire baisser le score sans justification écrite.
- **Confondre sévérité technique et impact métier** : une faille « Critique » sur un environnement de test isolé sans données réelles n'a pas le même impact qu'en production ; cela se documente avec les métriques d'environnement.
- **Surexploiter pour prouver** : extraire toute une base de données au lieu de trois lignes.
- **Laisser des secrets en clair** dans les captures et les PoC.
- **Une recommandation vague** ou qui se limite à un WAF.
- **Un impact alarmiste ou inventé** : chiffres non vérifiés, scénario catastrophe sans lien avec la preuve.

## Lab — Mise en pratique

**Environnement** : terminal Kali de Nyx et un éditeur de texte, avec tes notes du lab web-001. Toute action offensive se fait uniquement sur les cibles du lab, dans le cadre autorisé.

<Steps steps={[
  { title: "Préparer la fiche", description: "Crée le fichier de la fiche à partir des titres du gabarit. Observe que chaque section correspond à un élément de l'anatomie vue dans ce chapitre.", code: "mkdir -p ~/rapports/fiches && cd ~/rapports/fiches\nprintf '## VULN-01 — \\n\\n### Description\\n\\n### Preuve de concept\\n\\n### Impact\\n\\n### Recommandation\\n' > vuln-01.md\ncat vuln-01.md" },
  { title: "Rédiger une PoC reproductible", description: "Reprends l'injection SQL du lab web-001 et rédige sa PoC : prérequis, étapes, requête exacte, extrait de la réponse observée, horodatage UTC. Limite-toi à la ligne qui prouve la faille." },
  { title: "Horodater la preuve", description: "Récupère l'horodatage UTC au format ISO 8601 à noter dans la PoC, pour que le client puisse retrouver ton action dans ses journaux.", code: "date -u +%Y-%m-%dT%H:%M:%SZ" },
  { title: "Masquer les secrets", description: "Vérifie qu'aucune empreinte MD5 complète (32 caractères hexadécimaux) ne subsiste dans la fiche, puis tronque-les automatiquement. Observe le résultat avant et après.", code: "grep -nE '[0-9a-f]{32}' vuln-01.md || echo 'Aucune empreinte complète'\nsed -i -E 's/([0-9a-f]{8})[0-9a-f]{20}([0-9a-f]{4})/\\1…\\2/g' vuln-01.md" },
  { title: "Construire et justifier le vecteur CVSS 4.0", description: "Pour cette injection (à distance, sans compte, lecture de la base), choisis la valeur de chacune des onze métriques de base et écris une phrase de justification par métrique. Génère ensuite le score avec le calculateur du FIRST et reporte le vecteur complet." },
  { title: "Vérifier la forme du vecteur", description: "Contrôle que le vecteur copié dans la fiche respecte l'ordre et les valeurs autorisées de CVSS 4.0. Une métrique S oubliée de la version 3.1 fera échouer le contrôle.", code: "grep -oE 'CVSS:4\\.0/AV:[NALP]/AC:[LH]/AT:[NP]/PR:[NLH]/UI:[NPA]/VC:[HLN]/VI:[HLN]/VA:[HLN]/SC:[HLN]/SI:[HLN]/SA:[HLN]' vuln-01.md || echo 'Vecteur absent ou invalide'" },
  { title: "Faire la correspondance avec CVSS 3.1", description: "Écris le vecteur CVSS 3.1 de la même faille et compare les deux scores. Explique en une phrase, destinée au client, pourquoi les scores diffèrent sans que la situation ait changé." },
  { title: "Rédiger l'impact et la recommandation", description: "Rédige l'impact en trois temps (scénario, conséquence, effet pour l'entreprise fictive) puis une recommandation en trois niveaux (correctif, défense en profondeur, vérification). Relis-la en te demandant si un développeur pourrait en faire un ticket sans te poser de question." },
]} />

## À retenir

- Une fiche de vulnérabilité comprend : identifiant et titre, sévérité avec score et vecteur, composant, description, PoC, impact, recommandation, références et statut.
- Une PoC est reproductible telle quelle : prérequis, étapes, requête exacte, réponse observée, horodatage. Elle reste minimale et masque les secrets.
- L'impact se rédige du scénario vers la conséquence métier, en distinguant ce qui est démontré de ce qui est déduit.
- Une recommandation actionnable donne le correctif, une mesure de défense en profondeur et la méthode de vérification.
- CVSS 4.0 compte onze métriques de base (AV, AC, AT, PR, UI, VC, VI, VA, SC, SI, SA), une métrique de menace (E), des métriques d'environnement et des métriques supplémentaires sans effet sur le score.
- La nomenclature CVSS-B, BT, BE ou BTE indique quels groupes ont été utilisés ; l'échelle qualitative est la même qu'en 3.1.
- Il n'y a pas de conversion automatique de 3.1 vers 4.0 : Scope disparaît au profit de SC, SI, SA ; AC est scindé avec AT ; UI distingue passif et actif.
- Sévérité, risque contextuel et priorité sont trois notions différentes ; EPSS et le catalogue KEV aident à prioriser les CVE.

## Questions de révision

1. Pourquoi une PoC sans requête ou commande exacte n'a-t-elle aucune valeur probatoire ?
2. Quels sont les cinq éléments d'une PoC complète ?
3. Pourquoi une PoC doit-elle rester minimale, et comment le démontrer dans le cas d'une injection SQL ?
4. Réécris l'impact « lecture arbitraire de la base » pour qu'il soit compris par un directeur général.
5. Cite les onze métriques de base de CVSS 4.0 et explique la différence entre AC et AT.
6. Par quoi la métrique Scope de CVSS 3.1 a-t-elle été remplacée en 4.0 ? Illustre avec une XSS.
7. Que signifient les notations CVSS-B et CVSS-BTE, et pourquoi les afficher dans un rapport ?
8. Pourquoi ne peut-on pas convertir automatiquement un vecteur 3.1 en vecteur 4.0 ?
9. Quelle est la différence entre la sévérité d'une vulnérabilité et la priorité de sa correction ?
