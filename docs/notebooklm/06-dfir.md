# Forensics & DFIR — consignes NotebookLM

Cours `dfir` · 8 chapitres · catégorie Défensif. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/dfir/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Forensics & DFIR » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Introduction au DFIR et méthodologie d'investigation

- **Source** : `content/courses/dfir/01-introduction-dfir-methodologie.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 418 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Introduction au DFIR et méthodologie d'investigation » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre les objectifs et le périmètre du DFIR ; distinguer réponse à incident et investigation forensique, et arbitrer entre contenir et préserver. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre les objectifs et le périmètre du DFIR
- [ ] Distinguer réponse à incident et investigation forensique, et arbitrer entre contenir et préserver
- [ ] Situer le cycle NIST SP 800-61 (révision 2 et révision 3 alignée sur le CSF 2.0) et le modèle SANS PICERL
- [ ] Appliquer l'ordre de volatilité et les principes fondamentaux de l'investigation
- [ ] Structurer une méthodologie d'investigation reproductible fondée sur des hypothèses

## Chapitre 2 — Acquisition de preuves numériques

- **Source** : `content/courses/dfir/02-acquisition-preuves-numeriques.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 473 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Acquisition de preuves numériques » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : réaliser une acquisition forensique de disque conforme aux bonnes pratiques ; comprendre le rôle d'un write-blocker et du calcul de hash SHA-256 ; choisir entre acquisition physique, logique et ciblée selon le contexte. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Réaliser une acquisition forensique de disque conforme aux bonnes pratiques
- [ ] Comprendre le rôle d'un write-blocker et du calcul de hash SHA-256
- [ ] Choisir entre acquisition physique, logique et ciblée selon le contexte
- [ ] Choisir un format d'image (brut, E01) et un outil adapté (dc3dd, dcfldd, ewfacquire)
- [ ] Acquérir la mémoire vive et tenir compte des SSD, du chiffrement et du cloud

## Chapitre 3 — Analyse de la mémoire vive avec Volatility

- **Source** : `content/courses/dfir/03-analyse-memoire-volatility.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 429 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Analyse de la mémoire vive avec Volatility » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre pourquoi l'analyse mémoire est indispensable en DFIR moderne ; connaître les différences entre Volatility 2 (profils) et Volatility 3 (tables de symboles). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre pourquoi l'analyse mémoire est indispensable en DFIR moderne
- [ ] Connaître les différences entre Volatility 2 (profils) et Volatility 3 (tables de symboles)
- [ ] Utiliser Volatility 3 pour extraire processus, lignes de commande, connexions réseau et injections
- [ ] Reconnaître les relations parent-enfant normales des processus Windows et repérer les anomalies
- [ ] Identifier des indicateurs de compromission en mémoire et les relier à MITRE ATT&CK

## Chapitre 4 — Analyse forensique de disque

- **Source** : `content/courses/dfir/04-analyse-forensique-disque.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 447 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Analyse forensique de disque » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre la structure NTFS utile à l'enquêteur (MFT, attributs, journal USN, flux alternatifs) ; exploiter les artefacts Windows clés (Prefetch, Amcache, ShimCache, registre, LNK, corbeille, USB). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre la structure NTFS utile à l'enquêteur (MFT, attributs, journal USN, flux alternatifs)
- [ ] Exploiter les artefacts Windows clés (Prefetch, Amcache, ShimCache, registre, LNK, corbeille, USB)
- [ ] Retrouver des fichiers supprimés par le système de fichiers et par carving
- [ ] Construire une timeline à partir des métadonnées et détecter le timestomping
- [ ] Utiliser The Sleuth Kit et connaître les outils de référence (Autopsy, outils d'Eric Zimmerman, plaso)

## Chapitre 5 — Analyse des logs et reconstruction de timeline

- **Source** : `content/courses/dfir/05-analyse-logs-timeline.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 433 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Analyse des logs et reconstruction de timeline » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : identifier les journaux et Event ID Windows les plus utiles en investigation, et les prérequis d'audit ; exploiter les journaux Linux et les journaux de serveurs web. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Identifier les journaux et Event ID Windows les plus utiles en investigation, et les prérequis d'audit
- [ ] Exploiter les journaux Linux et les journaux de serveurs web
- [ ] Utiliser des outils de triage de journaux (EvtxECmd, Hayabusa, Chainsaw) et des règles Sigma
- [ ] Corréler des logs multi-sources après normalisation en UTC pour reconstruire une chronologie
- [ ] Éviter les pièges classiques d'interprétation et détecter l'effacement de journaux

## Chapitre 6 — Forensique réseau — capture et analyse de trafic

- **Source** : `content/courses/dfir/06-forensique-reseau.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 436 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Forensique réseau — capture et analyse de trafic » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre la place du réseau dans une investigation DFIR et les différents types de données réseau ; capturer du trafic proprement avec tcpdump et sceller la capture. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre la place du réseau dans une investigation DFIR et les différents types de données réseau
- [ ] Capturer du trafic proprement avec tcpdump et sceller la capture
- [ ] Analyser une capture avec Wireshark, tshark et Zeek pour identifier un C2 ou une exfiltration
- [ ] Mesurer la régularité d'un beaconing et reconnaître les anomalies DNS
- [ ] Exploiter les métadonnées TLS (SNI, JA3, JA4) et connaître les limites liées au chiffrement

## Chapitre 7 — Détection de malware et analyse statique/dynamique de base

- **Source** : `content/courses/dfir/07-detection-analyse-malware.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 482 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Détection de malware et analyse statique/dynamique de base » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : distinguer analyse statique et analyse dynamique de malware, et les enchaîner dans une méthode sûre ; réaliser une analyse statique de base (hash, type, chaînes, imports, entropie, signature) en toute sécurité. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Distinguer analyse statique et analyse dynamique de malware, et les enchaîner dans une méthode sûre
- [ ] Réaliser une analyse statique de base (hash, type, chaînes, imports, entropie, signature) en toute sécurité
- [ ] Reconnaître un binaire packé et comprendre les limites de l'analyse statique
- [ ] Comprendre le rôle, l'architecture et les limites d'une sandbox d'analyse, y compris l'évasion
- [ ] Écrire une règle YARA simple et produire des indicateurs exploitables par la détection

## Chapitre 8 — Rédiger un rapport DFIR et clôturer une investigation

- **Source** : `content/courses/dfir/08-rapport-dfir-cloture-investigation.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 434 caractères
- **Où la publier** : page du chapitre 8 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Rédiger un rapport DFIR et clôturer une investigation » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : structurer un rapport d'investigation DFIR complet adapté à plusieurs publics ; distinguer explicitement les faits établis des hypothèses, avec un niveau de confiance. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Structurer un rapport d'investigation DFIR complet adapté à plusieurs publics
- [ ] Distinguer explicitement les faits établis des hypothèses, avec un niveau de confiance
- [ ] Présenter chronologie, vecteur d'accès, portée et indicateurs de façon exploitable (ATT&CK, IOC neutralisés, TLP)
- [ ] Définir les critères de clôture d'une investigation et l'archivage des preuves
- [ ] Conduire un retour d'expérience actionnable centré sur les défaillances de détection
