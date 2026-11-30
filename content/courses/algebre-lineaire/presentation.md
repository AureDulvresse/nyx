## Pour qui

Ce cours s'adresse à toi si tu veux comprendre ce qui se passe à l'intérieur d'un modèle de machine learning plutôt que de l'utiliser comme une boîte noire. Il démarre au niveau débutant et monte jusqu'à la PCA. En cybersécurité, c'est la base pour transformer emails, URL ou connexions réseau en vecteurs, puis mesurer leur ressemblance ou repérer une anomalie.

## Ce que tu sauras faire

- Représenter une donnée de sécurité brute comme un vecteur de caractéristiques et manipuler des matrices avec NumPy et pandas.
- Calculer à la main un produit matriciel, un déterminant ou l'inverse d'une matrice 2×2, puis résoudre un système linéaire avec NumPy.
- Interpréter une matrice comme une transformation et relier ce mécanisme aux couches d'un réseau de neurones.
- Réaliser une PCA pas à pas et utiliser son erreur de reconstruction pour détecter du trafic réseau anormal.
- Choisir entre distance euclidienne, Manhattan, similarité cosinus et Mahalanobis selon le problème.

## Prérequis

Le cours Mathématiques Appliquées doit être terminé. Il t'apporte la logique, les probabilités, les statistiques descriptives et l'arithmétique modulaire, que tu retrouves ici avec le chiffre de Hill.

## Le parcours

1. **Vecteurs et espaces vectoriels** — tu manipules produit scalaire et norme, et tu vectorises des données brutes.
2. **Matrices — opérations fondamentales** — tu maîtrises le produit matriciel et calcules des milliers de scores d'un coup.
3. **Déterminant et inverse d'une matrice** — tu résous des systèmes linéaires et comprends pourquoi le chiffre de Hill est cassé.
4. **Transformations linéaires** — tu composes des transformations et fais le lien avec les réseaux de neurones.
5. **Valeurs propres et vecteurs propres** — tu mènes une PCA jusqu'à la détection d'anomalies réseau.
6. **Normes et distances entre vecteurs** — tu compares les mesures de distance et l'effet de la mise à l'échelle sur un k-NN.
7. **Synthèse — l'algèbre linéaire au service de la data et du ML** — tu construis un pipeline scikit-learn, puis refais sa prédiction à la main.

Le fil est simple : des vecteurs, des matrices qui les transforment, puis les directions et distances qui en découlent, jusqu'à un pipeline où tout se retrouve.

## Comment travailler ce cours

Compte environ 6 h 25 de lecture. Le cours n'a pas de TP dédié : la pratique se fait dans le lab de fin de chapitre, avec des calculs à la main vérifiés ensuite en Python. Chaque chapitre est validé par son quiz (70 %), ses flashcards reviennent en Révision par répétition espacée, et l'examen final (réussite à 70 %) se débloque quand tous les chapitres sont validés.

<TipCallout>Fais toujours le calcul à la main avant de lancer NumPy : en comparant les deux résultats, tu repères vite une erreur de dimension ou d'ordre des produits.</TipCallout>
