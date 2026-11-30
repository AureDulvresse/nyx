# IA & Agents en Cybersécurité — consignes NotebookLM

Cours `ia-cybersecurity` · 7 chapitres · catégorie IA / Cyber. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/ia-cybersecurity/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « IA & Agents en Cybersécurité » à de futurs apprenants en data et IA appliquées à la cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Des réseaux de neurones aux LLM — panorama

- **Source** : `content/courses/ia-cybersecurity/01-panorama-reseaux-neurones-llm.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 472 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « Des réseaux de neurones aux LLM — panorama » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer le principe d'un réseau de neurones comme empilement de transformations linéaires et non linéaires ; situer les LLM, le RAG et les agents dans l'outillage d'un SOC moderne. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer le principe d'un réseau de neurones comme empilement de transformations linéaires et non linéaires
- [ ] Distinguer machine learning classique et deep learning (caractéristiques, volume de données, interprétabilité)
- [ ] Décrire le cycle de vie d'un LLM — pré-entraînement, alignement, utilisation via prompt — et ses limites (hallucinations, fenêtre de contexte)
- [ ] Situer les LLM, le RAG et les agents dans l'outillage d'un SOC moderne
- [ ] Analyser le caractère dual-use de l'IA générative et les nouvelles surfaces d'attaque qu'elle crée

## Chapitre 2 — Détection d'anomalies par deep learning

- **Source** : `content/courses/ia-cybersecurity/02-detection-anomalies-deep-learning.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 471 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Détection d'anomalies par deep learning » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer le principe d'un autoencodeur et le rôle de sa représentation compressée ; utiliser l'erreur de reconstruction pour détecter des anomalies réseau sans exemples d'attaques étiquetés. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer le principe d'un autoencodeur et le rôle de sa représentation compressée
- [ ] Utiliser l'erreur de reconstruction pour détecter des anomalies réseau sans exemples d'attaques étiquetés
- [ ] Relier l'autoencodeur à la PCA et le comparer au clustering k-means et à l'Isolation Forest
- [ ] Choisir un seuil de détection en raisonnant sur le compromis faux positifs contre attaques manquées
- [ ] Identifier les pièges opérationnels — données non représentatives, dérive, empoisonnement — et les contourner

## Chapitre 3 — Traitement automatique du langage (NLP) appliqué à la sécurité

- **Source** : `content/courses/ia-cybersecurity/03-nlp-applique-securite.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 456 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « Traitement automatique du langage (NLP) appliqué à la sécurité » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : transformer du texte en vecteurs avec le sac de mots, TF-IDF et les embeddings ; calculer et interpréter une similarité cosinus entre deux textes. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Transformer du texte en vecteurs avec le sac de mots, TF-IDF et les embeddings
- [ ] Calculer et interpréter une similarité cosinus entre deux textes
- [ ] Construire un détecteur de phishing combinant texte vectorisé et caractéristiques structurelles
- [ ] Regrouper des logs en texte libre par log parsing pour les analyser à grande échelle
- [ ] Identifier les techniques d'évasion des classifieurs de texte et les risques d'un LLM lisant du contenu non fiable

## Chapitre 4 — Agents IA autonomes — principes et architecture

- **Source** : `content/courses/ia-cybersecurity/04-agents-ia-autonomes-principes.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 450 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « Agents IA autonomes — principes et architecture » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer ce qui distingue un agent IA d'un simple modèle de classification ; décrire le cycle observation-décision-action et sa mise en œuvre avec un LLM. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer ce qui distingue un agent IA d'un simple modèle de classification
- [ ] Décrire le cycle observation-décision-action et sa mise en œuvre avec un LLM
- [ ] Comprendre le mécanisme d'appel d'outils (tool calling) et le rôle du Model Context Protocol (MCP)
- [ ] Distinguer les formes de mémoire d'un agent, dont le RAG
- [ ] Concevoir des garde-fous contre l'agentivité excessive — moindre privilège, approbation humaine, budgets, journalisation

## Chapitre 5 — Agents IA pour l'automatisation SOC

- **Source** : `content/courses/ia-cybersecurity/05-agents-ia-automatisation-soc.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 490 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Agents IA pour l'automatisation SOC » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : identifier les tâches SOC où un agent IA apporte le plus de valeur, et celles où il ne doit pas décider seul ; décrire le cycle de triage assisté — enrichissement, score de priorité, escalade ou clôture documentée. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Identifier les tâches SOC où un agent IA apporte le plus de valeur, et celles où il ne doit pas décider seul
- [ ] Décrire le cycle de triage assisté — enrichissement, score de priorité, escalade ou clôture documentée
- [ ] Concevoir les garde-fous indispensables — traçabilité, seuils conservateurs, revue d'échantillons, moindre privilège
- [ ] Protéger un agent SOC contre les données d'alertes contrôlées par l'attaquant
- [ ] Mesurer la performance et la dérive d'un agent de triage avec des indicateurs adaptés

## Chapitre 6 — IA offensive et risques — prompt injection, deepfakes, IA adversariale

- **Source** : `content/courses/ia-cybersecurity/06-ia-offensive-risques.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 411 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « IA offensive et risques — prompt injection, deepfakes, IA adversariale » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer le prompt injection direct et indirect, et pourquoi aucun LLM n'en est totalement protégé. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer le prompt injection direct et indirect, et pourquoi aucun LLM n'en est totalement protégé
- [ ] Situer les risques des applications LLM dans l'OWASP Top 10 for LLM Applications 2025 et dans MITRE ATLAS
- [ ] Comprendre comment les deepfakes amplifient l'ingénierie sociale et mettre en place des procédures de vérification
- [ ] Expliquer le principe des attaques adversariales, de l'empoisonnement et des risques de chaîne d'approvisionnement des modèles
- [ ] Concevoir une défense en profondeur — filtres d'entrée et de sortie, outils à privilèges limités, approbation humaine, détection

## Chapitre 7 — Synthèse — gouvernance et limites de l'IA en cybersécurité

- **Source** : `content/courses/ia-cybersecurity/07-synthese-gouvernance-limites-ia.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 420 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « Synthèse — gouvernance et limites de l'IA en cybersécurité » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : appliquer les principes de gouvernance de l'IA en sécurité — transparence, supervision humaine, audit, conformité. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Appliquer les principes de gouvernance de l'IA en sécurité — transparence, supervision humaine, audit, conformité
- [ ] Expliquer la classification par niveaux de risque de l'AI Act européen et son calendrier d'application
- [ ] Situer le NIST AI RMF 1.0 et l'ISO/IEC 42001:2023 dans un dispositif de gouvernance
- [ ] Identifier les limites actuelles de l'IA en cybersécurité — biais, vulnérabilités, opacité, dérive, hallucinations
- [ ] Construire une synthèse complète du cours et un plan d'action pour un déploiement responsable
