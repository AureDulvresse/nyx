# Cybersécurité Défensive — consignes NotebookLM

Cours `cyber-defensive` · 10 chapitres · catégorie Défensif. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/cyber-defensive/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Cybersécurité Défensive » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Les principes de la défense en profondeur

- **Source** : `content/courses/cyber-defensive/01-principes-defense-en-profondeur.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 463 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Les principes de la défense en profondeur » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le principe de la défense en profondeur et ses six couches ; situer ce cours comme miroir défensif du parcours offensif ; comprendre pourquoi aucune couche de défense n'est suffisante seule. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le principe de la défense en profondeur et ses six couches
- [ ] Situer ce cours comme miroir défensif du parcours offensif
- [ ] Comprendre pourquoi aucune couche de défense n'est suffisante seule
- [ ] Combiner des contrôles préventifs, détectifs et correctifs sur chaque couche
- [ ] Relier la défense en profondeur aux référentiels actuels (NIST CSF 2.0, ISO/IEC 27001:2022, CIS Controls v8.1)
- [ ] Cartographier une chaîne d'attaque réelle sur les couches de défense pour identifier les manques

## Chapitre 2 — Durcissement des systèmes (synthèse pratique)

- **Source** : `content/courses/cyber-defensive/02-durcissement-systemes.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 494 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Durcissement des systèmes (synthèse pratique) » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : réutiliser en synthèse la checklist de durcissement déjà vue ; contrer directement les vecteurs d'attaque étudiés côté offensif ; prioriser les actions de durcissement selon le risque réel (exposition, CVSS 4.0, EPSS, CISA KEV). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Réutiliser en synthèse la checklist de durcissement déjà vue
- [ ] Contrer directement les vecteurs d'attaque étudiés côté offensif
- [ ] Prioriser les actions de durcissement selon le risque réel (exposition, CVSS 4.0, EPSS, CISA KEV)
- [ ] Appliquer les mesures essentielles de durcissement Linux (SSH, SUID, sysctl) et Windows (SMB, comptes, ASR)
- [ ] Utiliser les CIS Benchmarks et des outils d'audit comme Lynis ou OpenSCAP sans les appliquer mécaniquement
- [ ] Traiter le cas des systèmes legacy par isolement et surveillance

## Chapitre 3 — Segmentation réseau et Zero Trust

- **Source** : `content/courses/cyber-defensive/03-segmentation-reseau-zero-trust.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 499 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Segmentation réseau et Zero Trust » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : approfondir la segmentation réseau vue au cours Administration Systèmes et Réseaux ; concevoir une matrice de flux et une segmentation par fonction métier ; comprendre le principe du Zero Trust et son architecture de référence (NIST SP 800-207). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Approfondir la segmentation réseau vue au cours Administration Systèmes et Réseaux
- [ ] Concevoir une matrice de flux et une segmentation par fonction métier
- [ ] Comprendre le principe du Zero Trust et son architecture de référence (NIST SP 800-207)
- [ ] Comprendre pourquoi le Zero Trust répond directement au mouvement latéral
- [ ] Distinguer VPN traditionnel et ZTNA, segmentation et micro-segmentation
- [ ] Situer une organisation sur le modèle de maturité Zero Trust de la CISA

## Chapitre 4 — Gestion des identités et des accès en profondeur

- **Source** : `content/courses/cyber-defensive/04-gestion-identites-acces-avancee.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 499 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Gestion des identités et des accès en profondeur » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : approfondir l'IAM vu au cours Administration Systèmes et Réseaux ; comprendre la gestion des accès à privilèges (PAM) et l'élévation Just-In-Time ; mettre en place le modèle de tiering, les postes d'administration dédiés et Windows LAPS. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Approfondir l'IAM vu au cours Administration Systèmes et Réseaux
- [ ] Comprendre la gestion des accès à privilèges (PAM) et l'élévation Just-In-Time
- [ ] Relier chaque mesure IAM à un vecteur d'attaque étudié (Kerberoasting, Pass-the-Hash, vol de session)
- [ ] Mettre en place le modèle de tiering, les postes d'administration dédiés et Windows LAPS
- [ ] Protéger les comptes de service avec les comptes de service gérés (gMSA)
- [ ] Choisir un MFA résistant à l'hameçonnage et l'appliquer aussi aux actions sensibles

## Chapitre 5 — Détection — SIEM, EDR et supervision continue

- **Source** : `content/courses/cyber-defensive/05-detection-siem-edr-supervision.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 487 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Détection — SIEM, EDR et supervision continue » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : relier le SIEM vu au cours Analyse SOC à l'EDR et à la supervision réseau ; choisir l'outil de détection adapté à chaque vecteur d'attaque étudié ; configurer les sources de journaux essentielles (audit Windows, Sysmon, auditd). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Relier le SIEM vu au cours Analyse SOC à l'EDR et à la supervision réseau
- [ ] Choisir l'outil de détection adapté à chaque vecteur d'attaque étudié
- [ ] Configurer les sources de journaux essentielles (audit Windows, Sysmon, auditd)
- [ ] Écrire une règle de détection portable au format Sigma
- [ ] Mesurer la couverture de détection avec MITRE ATT&CK et identifier les angles morts
- [ ] Construire une architecture de détection cohérente et protégée contre la neutralisation

## Chapitre 6 — Réponse à incident — méthodologie complète

- **Source** : `content/courses/cyber-defensive/06-reponse-incident-methodologie-complete.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 438 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Réponse à incident — méthodologie complète » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : réunir les compétences SOC et DFIR dans une méthodologie de réponse à incident complète ; distinguer confinement, éradication et remédiation, et choisir une stratégie de confinement. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Réunir les compétences SOC et DFIR dans une méthodologie de réponse à incident complète
- [ ] Distinguer confinement, éradication et remédiation, et choisir une stratégie de confinement
- [ ] Coordonner SOC, DFIR, direction, juridique et équipes techniques dans une cellule de crise
- [ ] Préserver les preuves selon l'ordre de volatilité pendant le confinement
- [ ] Intégrer dès le début les obligations légales (RGPD, NIS2, DORA) et leurs délais
- [ ] Clôturer un incident par un retour d'expérience qui améliore la détection

## Chapitre 7 — Sauvegarde et continuité d'activité, dernière ligne de défense

- **Source** : `content/courses/cyber-defensive/07-sauvegarde-continuite-activite.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 461 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Sauvegarde et continuité d'activité, dernière ligne de défense » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : situer la sauvegarde comme dernière ligne de la défense en profondeur ; concevoir une stratégie de sauvegarde résistante au ransomware (3-2-1, 3-2-1-1-0, immuabilité, isolement). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Situer la sauvegarde comme dernière ligne de la défense en profondeur
- [ ] Concevoir une stratégie de sauvegarde résistante au ransomware (3-2-1, 3-2-1-1-0, immuabilité, isolement)
- [ ] Protéger l'infrastructure de sauvegarde elle-même (identités séparées, MFA, chiffrement)
- [ ] Définir et valider RPO, RTO et durée maximale d'interruption à partir d'une analyse d'impact
- [ ] Distinguer PRA et PCA et organiser un mode dégradé
- [ ] Tester réellement la restauration et en mesurer la durée

## Chapitre 8 — Threat intelligence et veille défensive

- **Source** : `content/courses/cyber-defensive/08-threat-intelligence-veille-defensive.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 474 caractères
- **Où la publier** : page du chapitre 8 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Threat intelligence et veille défensive » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre les trois niveaux de la threat intelligence et le cycle du renseignement ; définir des besoins en renseignement adaptés à son organisation ; exploiter des IOC dans le SIEM, y compris en recherche rétrospective. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre les trois niveaux de la threat intelligence et le cycle du renseignement
- [ ] Définir des besoins en renseignement adaptés à son organisation
- [ ] Exploiter des IOC dans le SIEM, y compris en recherche rétrospective
- [ ] Utiliser les standards de partage (STIX 2.1, TAXII 2.1, TLP 2.0) et une plateforme comme MISP ou OpenCTI
- [ ] Transformer un renseignement tactique (MITRE ATT&CK) en détection et en hypothèse de chasse
- [ ] Identifier les limites de la threat intelligence et la durée de vie des indicateurs

## Chapitre 9 — Exercices Red Team, Blue Team et Purple Team

- **Source** : `content/courses/cyber-defensive/09-exercices-red-blue-purple-team.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 493 caractères
- **Où la publier** : page du chapitre 9 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Exercices Red Team, Blue Team et Purple Team » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : distinguer les exercices Red Team, Blue Team et Purple Team et leurs objectifs ; comprendre pourquoi le Purple Team maximise l'apprentissage collectif ; concevoir un exercice Purple Team à partir de techniques MITRE ATT&CK pertinentes. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Distinguer les exercices Red Team, Blue Team et Purple Team et leurs objectifs
- [ ] Comprendre pourquoi le Purple Team maximise l'apprentissage collectif
- [ ] Concevoir un exercice Purple Team à partir de techniques MITRE ATT&CK pertinentes
- [ ] Encadrer un exercice (périmètre, règles d'engagement, autorisation, équipe blanche)
- [ ] Mesurer les résultats (taux de détection, délais) et suivre les améliorations
- [ ] Situer les cadres réglementaires de tests avancés (TIBER-EU, TLPT au titre de DORA)

## Chapitre 10 — Amélioration continue et maturité de sécurité

- **Source** : `content/courses/cyber-defensive/10-amelioration-continue-maturite-securite.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 475 caractères
- **Où la publier** : page du chapitre 10 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Amélioration continue et maturité de sécurité » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : mener un post-mortem constructif et sans blâme après un incident ou un exercice ; rechercher les causes racines au-delà du correctif immédiat ; inscrire la sécurité dans un cycle PDCA conforme à l'ISO/IEC 27001:2022. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Mener un post-mortem constructif et sans blâme après un incident ou un exercice
- [ ] Rechercher les causes racines au-delà du correctif immédiat
- [ ] Situer une organisation sur une échelle de maturité (réactif, géré, proactif) et sur les tiers du NIST CSF 2.0
- [ ] Piloter l'amélioration avec des indicateurs utiles (MTTD, MTTR, couverture, délais de correctifs)
- [ ] Inscrire la sécurité dans un cycle PDCA conforme à l'ISO/IEC 27001:2022
- [ ] Faire la synthèse du cours et du parcours Nyx
