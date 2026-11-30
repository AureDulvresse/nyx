# Data Science Complète — consignes NotebookLM

Cours `data-science` · 9 chapitres · catégorie Data. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/data-science/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Data Science Complète » à de futurs apprenants en data et IA appliquées à la cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Le cycle de vie d'un projet de data science

- **Source** : `content/courses/data-science/01-cycle-de-vie-data-science.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 454 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau débutant, explique « Le cycle de vie d'un projet de data science » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre les grandes étapes d'un projet de data science et la méthode CRISP-DM ; comprendre pourquoi la majorité du temps est passée sur les données, pas les modèles. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre les grandes étapes d'un projet de data science et la méthode CRISP-DM
- [ ] Comprendre pourquoi la majorité du temps est passée sur les données, pas les modèles
- [ ] Situer la data science par rapport au machine learning et à l'IA
- [ ] Cadrer un problème de sécurité avec des contraintes chiffrées (faux positifs, latence, volume d'alertes)
- [ ] Mettre en place un environnement Python moderne et réaliser un premier diagnostic de données avec pandas

## Chapitre 2 — Collecte et nettoyage de données

- **Source** : `content/courses/data-science/02-collecte-nettoyage-donnees.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 435 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau débutant, explique « Collecte et nettoyage de données » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : identifier les sources de données courantes en sécurité et leurs limites ; transformer des logs bruts en tableau typé avec pandas et les expressions régulières. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Identifier les sources de données courantes en sécurité et leurs limites
- [ ] Transformer des logs bruts en tableau typé avec pandas et les expressions régulières
- [ ] Traiter les valeurs manquantes selon leur mécanisme (MCAR, MAR, MNAR), les doublons et les valeurs aberrantes
- [ ] Distinguer erreur de mesure, événement rare et attaque réelle avant de nettoyer
- [ ] Standardiser et normaliser des variables sans provoquer de fuite de données

## Chapitre 3 — Exploration et visualisation de données (EDA)

- **Source** : `content/courses/data-science/03-exploration-visualisation-donnees.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 474 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau débutant, explique « Exploration et visualisation de données (EDA) » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre l'objectif de l'analyse exploratoire de données (EDA) et en suivre une démarche structurée ; résumer un jeu de données avec pandas (describe, value_counts, groupby, resample). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre l'objectif de l'analyse exploratoire de données (EDA) et en suivre une démarche structurée
- [ ] Résumer un jeu de données avec pandas (describe, value_counts, groupby, resample)
- [ ] Choisir le bon type de visualisation selon la question posée et le produire avec matplotlib ou seaborn
- [ ] Identifier des motifs révélateurs pour la sécurité (bimodalité, valeurs aberrantes, ruptures temporelles)
- [ ] Interpréter une corrélation avec prudence et repérer redondances et fuites de données

## Chapitre 4 — Statistiques appliquées à la data science

- **Source** : `content/courses/data-science/04-statistiques-appliquees.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 469 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « Statistiques appliquées à la data science » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : réutiliser et approfondir les statistiques descriptives du cours Mathématiques Appliquées ; comprendre le principe d'un test d'hypothèse, la p-value et les erreurs de type I et II. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Réutiliser et approfondir les statistiques descriptives du cours Mathématiques Appliquées
- [ ] Comprendre le principe d'un test d'hypothèse, la p-value et les erreurs de type I et II
- [ ] Réaliser un test t de Welch, un test de Mann-Whitney et un test du khi-deux avec SciPy
- [ ] Compléter une p-value par une taille d'effet et un intervalle de confiance
- [ ] Comprendre la corrélation de Pearson, celle de Spearman et leurs limites

## Chapitre 5 — Introduction au machine learning supervisé

- **Source** : `content/courses/data-science/05-introduction-machine-learning-supervise.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 428 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « Introduction au machine learning supervisé » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le principe de l'apprentissage supervisé et le vocabulaire associé (caractéristiques, étiquette, entraînement, généralisation). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le principe de l'apprentissage supervisé et le vocabulaire associé (caractéristiques, étiquette, entraînement, généralisation)
- [ ] Distinguer classification et régression à partir d'exemples de cybersécurité
- [ ] Comprendre et implémenter le principe des k plus proches voisins et des arbres de décision
- [ ] Entraîner, comparer et lire des modèles avec l'API fit / predict de scikit-learn
- [ ] Repérer le surapprentissage en comparant les scores d'entraînement et de test

## Chapitre 6 — Machine learning non supervisé et détection d'anomalies

- **Source** : `content/courses/data-science/06-machine-learning-non-supervise.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 474 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « Machine learning non supervisé et détection d'anomalies » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre la différence entre apprentissage supervisé et non supervisé ; comprendre et implémenter le principe du clustering (k-means), puis l'utiliser avec scikit-learn. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre la différence entre apprentissage supervisé et non supervisé
- [ ] Comprendre et implémenter le principe du clustering (k-means), puis l'utiliser avec scikit-learn
- [ ] Choisir le nombre de groupes avec la méthode du coude et le score de silhouette
- [ ] Détecter des anomalies par distance aux centres et avec Isolation Forest
- [ ] Anticiper et gérer les faux positifs propres à la détection d'anomalies

## Chapitre 7 — Évaluation de modèles — métriques et pièges

- **Source** : `content/courses/data-science/07-evaluation-modeles-metriques-pieges.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 499 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Évaluation de modèles — métriques et pièges » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre la matrice de confusion et les métriques qui en dérivent (précision, rappel, F1) ; comprendre pourquoi l'accuracy est trompeuse sur des données déséquilibrées et lui préférer les courbes précision-rappel. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre la matrice de confusion et les métriques qui en dérivent (précision, rappel, F1)
- [ ] Comprendre pourquoi l'accuracy est trompeuse sur des données déséquilibrées et lui préférer les courbes précision-rappel
- [ ] Choisir un seuil de décision en fonction du coût des faux positifs et des faux négatifs
- [ ] Comprendre le surapprentissage (overfitting) et le diagnostiquer avec une courbe de validation
- [ ] Mettre en place une validation croisée et éviter les fuites de données, y compris temporelles

## Chapitre 8 — Data science appliquée à la cybersécurité — cas concrets

- **Source** : `content/courses/data-science/08-data-science-cas-concrets-cybersecurite.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 463 caractères
- **Où la publier** : page du chapitre 8 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Data science appliquée à la cybersécurité — cas concrets » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : étudier des cas concrets d'application de la data science en sécurité (phishing, intrusion réseau, fraude) ; détecter une dérive des données avec un test statistique. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Étudier des cas concrets d'application de la data science en sécurité (phishing, intrusion réseau, fraude)
- [ ] Comprendre et construire les caractéristiques utilisées pour chaque cas, y compris à partir de texte et de noms de domaine
- [ ] Identifier les défis spécifiques de chaque application (dérive de concept, déséquilibre, adversaire actif)
- [ ] Détecter une dérive des données avec un test statistique
- [ ] Concevoir une architecture de détection combinant règles, modèles supervisés et non supervisés, et analyste humain

## Chapitre 9 — Synthèse et éthique des données

- **Source** : `content/courses/data-science/09-synthese-ethique-des-donnees.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 494 caractères
- **Où la publier** : page du chapitre 9 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « Synthèse et éthique des données » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre les principaux biais pouvant affecter un modèle de données et les détecter par une évaluation par sous-groupe ; situer un projet de détection par rapport au règlement européen sur l'IA (AI Act) et à NIS2. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre les principaux biais pouvant affecter un modèle de données et les détecter par une évaluation par sous-groupe
- [ ] Relier la data science aux obligations RGPD déjà vues au cours Droit et Réglementation (minimisation, décisions automatisées, AIPD)
- [ ] Situer un projet de détection par rapport au règlement européen sur l'IA (AI Act) et à NIS2
- [ ] Pseudonymiser et généraliser des données de sécurité correctement
- [ ] Construire une synthèse complète du cours et des pistes suivantes
