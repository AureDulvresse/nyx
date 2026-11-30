# Machine Learning — consignes NotebookLM

Cours `machine-learning` · 7 chapitres · catégorie Data. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/machine-learning/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Machine Learning » à de futurs apprenants en data et IA appliquées à la cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Qu'est-ce que l'apprentissage automatique — types et paradigmes

- **Source** : `content/courses/machine-learning/01-apprentissage-automatique-types-paradigmes.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 496 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « Qu'est-ce que l'apprentissage automatique — types et paradigmes » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : définir formellement l'apprentissage automatique (tâche, expérience, mesure de performance) ; comprendre la généralisation, le compromis biais-variance et le théorème « no free lunch ». Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Définir formellement l'apprentissage automatique (tâche, expérience, mesure de performance)
- [ ] Approfondir les paradigmes d'apprentissage au-delà du cours Data Science Complète, y compris le semi-supervisé et l'auto-supervisé
- [ ] Comprendre l'apprentissage par renforcement (agent, état, action, récompense, politique) et l'illustrer en code
- [ ] Comprendre la généralisation, le compromis biais-variance et le théorème « no free lunch »
- [ ] Situer ce cours comme approfondissement algorithmique du machine learning et associer chaque paradigme à des cas de cybersécurité

## Chapitre 2 — La régression linéaire et logistique en détail

- **Source** : `content/courses/machine-learning/02-regression-lineaire-logistique.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 476 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « La régression linéaire et logistique en détail » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le principe mathématique de la régression linéaire et calculer ses paramètres à la main ; définir l'erreur quadratique moyenne (MSE) et le coefficient de détermination R². Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le principe mathématique de la régression linéaire et calculer ses paramètres à la main
- [ ] Définir l'erreur quadratique moyenne (MSE) et le coefficient de détermination R²
- [ ] Comprendre et implémenter la descente de gradient, et le rôle du taux d'apprentissage
- [ ] Comprendre pourquoi la régression logistique est utilisée pour la classification (sigmoïde, log-loss, seuil)
- [ ] Interpréter les coefficients d'une régression logistique et maîtriser la régularisation L1 et L2

## Chapitre 3 — Arbres de décision et méthodes d'ensemble

- **Source** : `content/courses/machine-learning/03-arbres-decision-methodes-ensemble.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 483 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « Arbres de décision et méthodes d'ensemble » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le principe de construction d'un arbre de décision et calculer entropie, indice de Gini et gain d'information ; comprendre pourquoi combiner plusieurs modèles améliore la performance. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le principe de construction d'un arbre de décision et calculer entropie, indice de Gini et gain d'information
- [ ] Régler la complexité d'un arbre (profondeur, taille des feuilles, élagage) pour limiter le surapprentissage
- [ ] Comprendre pourquoi combiner plusieurs modèles améliore la performance
- [ ] Distinguer bagging (Random Forest) et boosting (Gradient Boosting, HistGradientBoosting) et savoir les régler
- [ ] Interpréter l'importance des variables et connaître ses pièges

## Chapitre 4 — Support Vector Machines et k-NN approfondi

- **Source** : `content/courses/machine-learning/04-svm-knn-approfondi.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 492 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Support Vector Machines et k-NN approfondi » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le principe de séparation par hyperplan à marge maximale des SVM, en version stricte et souple (paramètre C) ; comprendre l'astuce du noyau (kernel trick) et le rôle du paramètre gamma du noyau RBF. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le principe de séparation par hyperplan à marge maximale des SVM, en version stricte et souple (paramètre C)
- [ ] Comprendre l'astuce du noyau (kernel trick) et le rôle du paramètre gamma du noyau RBF
- [ ] Approfondir le fonctionnement de k-NN au-delà de son usage appliqué : distances, choix de k, pondération, coût
- [ ] Savoir pourquoi ces deux algorithmes exigent des données normalisées
- [ ] Utiliser une One-Class SVM pour la détection d'anomalies

## Chapitre 5 — Clustering approfondi — k-means, DBSCAN et hiérarchique

- **Source** : `content/courses/machine-learning/05-clustering-approfondi.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 489 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Clustering approfondi — k-means, DBSCAN et hiérarchique » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : approfondir le fonctionnement mathématique de k-means (inertie, convergence, k-means++) et savoir choisir k ; évaluer un clustering avec le coefficient de silhouette et l'indice de Rand ajusté. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Approfondir le fonctionnement mathématique de k-means (inertie, convergence, k-means++) et savoir choisir k
- [ ] Comprendre DBSCAN et le clustering par densité (eps, min_samples, cœur, bordure, bruit), ainsi que HDBSCAN
- [ ] Comprendre le clustering hiérarchique, les critères de liaison et la lecture d'un dendrogramme
- [ ] Évaluer un clustering avec le coefficient de silhouette et l'indice de Rand ajusté
- [ ] Appliquer le clustering à la détection d'anomalies réseau et au regroupement de malwares

## Chapitre 6 — Réduction de dimension et sélection de caractéristiques

- **Source** : `content/courses/machine-learning/06-reduction-dimension-selection-caracteristiques.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 492 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Réduction de dimension et sélection de caractéristiques » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le fléau de la dimension et le mesurer sur des distances ; comprendre le principe de l'ACP (PCA) et la dérouler sur un exemple chiffré (covariance, valeurs propres, variance expliquée). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le fléau de la dimension et le mesurer sur des distances
- [ ] Comprendre le principe de l'ACP (PCA) et la dérouler sur un exemple chiffré (covariance, valeurs propres, variance expliquée)
- [ ] Choisir le nombre de composantes et connaître les limites de l'ACP
- [ ] Distinguer réduction de dimension et sélection de caractéristiques, et connaître les méthodes filtre, enveloppe et intégrée
- [ ] Éviter la fuite de données lors de la sélection de caractéristiques

## Chapitre 7 — Évaluation rigoureuse et mise en production d'un modèle

- **Source** : `content/courses/machine-learning/07-evaluation-rigoureuse-mise-en-production.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 494 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Évaluation rigoureuse et mise en production d'un modèle » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : approfondir la validation croisée au-delà d'un simple split train/test (stratifiée, temporelle, par groupes, imbriquée) ; comprendre le paradoxe du taux de base et son impact sur la charge d'un SOC. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Approfondir la validation croisée au-delà d'un simple split train/test (stratifiée, temporelle, par groupes, imbriquée)
- [ ] Comprendre les pièges courants de l'évaluation d'un modèle, en particulier la fuite de données
- [ ] Choisir les bonnes métriques sur un jeu déséquilibré (précision, rappel, courbes ROC et précision-rappel) et régler le seuil de décision
- [ ] Comprendre le paradoxe du taux de base et son impact sur la charge d'un SOC
- [ ] Comprendre les enjeux de la mise en production d'un modèle de machine learning (sérialisation, service, surveillance de la dérive, réentraînement)
