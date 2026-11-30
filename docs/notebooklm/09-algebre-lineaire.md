# Algèbre Linéaire — consignes NotebookLM

Cours `algebre-lineaire` · 7 chapitres · catégorie Fondamentaux. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/algebre-lineaire/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Algèbre Linéaire » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Vecteurs et espaces vectoriels

- **Source** : `content/courses/algebre-lineaire/01-vecteurs-et-espaces-vectoriels.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 444 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Vecteurs et espaces vectoriels » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre ce qu'est un vecteur au-delà de la simple flèche géométrique ; réaliser à la main et avec NumPy les opérations de base (addition, multiplication par un scalaire, produit scalaire, norme). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre ce qu'est un vecteur au-delà de la simple flèche géométrique
- [ ] Réaliser à la main et avec NumPy les opérations de base (addition, multiplication par un scalaire, produit scalaire, norme)
- [ ] Interpréter le produit scalaire comme une mesure de similarité de direction
- [ ] Définir un espace vectoriel, sa dimension, une combinaison linéaire et une famille libre
- [ ] Transformer une donnée brute (email, URL, connexion réseau) en vecteur de caractéristiques

## Chapitre 2 — Matrices — opérations fondamentales

- **Source** : `content/courses/algebre-lineaire/02-matrices-operations-fondamentales.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 493 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Matrices — opérations fondamentales » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre une matrice comme un tableau de vecteurs et comme un jeu de données ; réaliser l'addition, la multiplication par un scalaire et la transposition ; calculer un produit matriciel à la main et vérifier la compatibilité des dimensions. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre une matrice comme un tableau de vecteurs et comme un jeu de données
- [ ] Réaliser l'addition, la multiplication par un scalaire et la transposition
- [ ] Calculer un produit matriciel à la main et vérifier la compatibilité des dimensions
- [ ] Comprendre pourquoi la multiplication matricielle n'est pas commutative
- [ ] Utiliser la matrice identité et le produit matrice-vecteur avec NumPy et pandas

## Chapitre 3 — Déterminant et inverse d'une matrice

- **Source** : `content/courses/algebre-lineaire/03-determinant-et-inverse.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 495 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Déterminant et inverse d'une matrice » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre ce que mesure le déterminant d'une matrice, algébriquement et géométriquement ; calculer un déterminant 2×2 et 3×3 et l'inverse d'une matrice 2×2 ; expliquer pourquoi on préfère np.linalg.solve au calcul explicite de l'inverse. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre ce que mesure le déterminant d'une matrice, algébriquement et géométriquement
- [ ] Calculer un déterminant 2×2 et 3×3 et l'inverse d'une matrice 2×2
- [ ] Résoudre un système d'équations linéaires sous forme matricielle, à la main et avec NumPy
- [ ] Expliquer pourquoi on préfère np.linalg.solve au calcul explicite de l'inverse
- [ ] Relier l'inversion modulaire au chiffre de Hill et comprendre pourquoi ce chiffre est cassé

## Chapitre 4 — Transformations linéaires

- **Source** : `content/courses/algebre-lineaire/04-transformations-lineaires.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 493 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Transformations linéaires » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre une matrice comme une fonction qui transforme des vecteurs ; vérifier la propriété de linéarité et distinguer transformation linéaire et transformation affine ; composer des transformations en respectant l'ordre des produits matriciels. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre une matrice comme une fonction qui transforme des vecteurs
- [ ] Vérifier la propriété de linéarité et distinguer transformation linéaire et transformation affine
- [ ] Identifier les transformations géométriques courantes (mise à l'échelle, rotation, projection, cisaillement) et leurs matrices
- [ ] Composer des transformations en respectant l'ordre des produits matriciels
- [ ] Relier ce concept aux couches d'un réseau de neurones et l'implémenter avec NumPy

## Chapitre 5 — Valeurs propres et vecteurs propres

- **Source** : `content/courses/algebre-lineaire/05-valeurs-propres-vecteurs-propres.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 498 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Valeurs propres et vecteurs propres » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre intuitivement ce que représentent valeurs et vecteurs propres ; calculer à la main les valeurs propres d'une matrice 2×2 avec le polynôme caractéristique ; calculer une matrice de covariance et interpréter ses vecteurs et valeurs propres. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre intuitivement ce que représentent valeurs et vecteurs propres
- [ ] Calculer à la main les valeurs propres d'une matrice 2×2 avec le polynôme caractéristique
- [ ] Calculer une matrice de covariance et interpréter ses vecteurs et valeurs propres
- [ ] Réaliser une PCA pas à pas avec NumPy puis avec scikit-learn, et choisir le nombre de composantes
- [ ] Utiliser l'erreur de reconstruction de la PCA pour détecter des anomalies dans du trafic réseau

## Chapitre 6 — Normes et distances entre vecteurs

- **Source** : `content/courses/algebre-lineaire/06-normes-et-distances.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 416 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Normes et distances entre vecteurs » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre et calculer les principales normes vectorielles (L1, L2, L∞) ; calculer une distance euclidienne, une distance de Manhattan et une similarité cosinus. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre et calculer les principales normes vectorielles (L1, L2, L∞)
- [ ] Calculer une distance euclidienne, une distance de Manhattan et une similarité cosinus
- [ ] Mesurer l'effet de la mise à l'échelle sur un algorithme fondé sur les distances (k-NN)
- [ ] Utiliser la distance de Mahalanobis pour tenir compte des corrélations entre variables
- [ ] Choisir la mesure adaptée à un problème de classification, de recherche documentaire ou de détection d'anomalies

## Chapitre 7 — Synthèse — l'algèbre linéaire au service de la data et du ML

- **Source** : `content/courses/algebre-lineaire/07-synthese-algebre-lineaire-pour-la-data.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 433 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Synthèse — l'algèbre linéaire au service de la data et du ML » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : relier chaque notion du cours à un usage concret en data science et ML ; comprendre la place de l'algèbre linéaire dans un pipeline de machine learning. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Relier chaque notion du cours à un usage concret en data science et ML
- [ ] Comprendre la place de l'algèbre linéaire dans un pipeline de machine learning
- [ ] Construire un pipeline scikit-learn complet et refaire sa prédiction à la main avec NumPy
- [ ] Identifier les pièges numériques et méthodologiques qui traversent tout le cours
- [ ] Construire un pont clair vers les cours Data Science et IA & Cybersécurité
