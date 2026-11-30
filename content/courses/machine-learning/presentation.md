## Pour qui

Ce cours s'adresse à toi si tu as déjà pratiqué la data science et veux comprendre ce qui se passe à l'intérieur des algorithmes. En cybersécurité, le machine learning sert à détecter des anomalies, classer des malwares ou trier des alertes : savoir l'évaluer avec rigueur t'évite de déployer un modèle qui noie un SOC sous les faux positifs.

## Ce que tu sauras faire

- Calculer à la main les paramètres d'une régression linéaire et implémenter la descente de gradient.
- Régler arbres de décision, Random Forest et Gradient Boosting, et interpréter l'importance des variables.
- Choisir et paramétrer un SVM, un k-NN ou une One-Class SVM pour détecter des anomalies.
- Évaluer un clustering k-means, DBSCAN ou hiérarchique avec le coefficient de silhouette.
- Réduire la dimension avec l'ACP et sélectionner des caractéristiques sans fuite de données.
- Valider un modèle sur un jeu déséquilibré, régler son seuil de décision et surveiller sa dérive en production.

## Prérequis

Il faut avoir terminé **Data Science Complète** (cycle de la donnée, du nettoyage à la visualisation), **Algèbre Linéaire** (vecteurs, matrices, transformations linéaires) et **Mathématiques Appliquées** (probabilités, logique).

## Le parcours

1. **Qu'est-ce que l'apprentissage automatique — types et paradigmes** — tu formalises l'apprentissage, le compromis biais-variance et le renforcement.
2. **La régression linéaire et logistique en détail** — tu dérives la fonction de coût, la descente de gradient et la régularisation L1 et L2.
3. **Arbres de décision et méthodes d'ensemble** — tu calcules entropie et indice de Gini, puis compares bagging et boosting.
4. **Support Vector Machines et k-NN approfondi** — tu manipules la marge, le noyau RBF et la normalisation des données.
5. **Clustering approfondi — k-means, DBSCAN et hiérarchique** — tu regroupes du trafic réseau et des malwares sans étiquettes.
6. **Réduction de dimension et sélection de caractéristiques** — tu déroules une ACP chiffrée et évites la fuite de données.
7. **Évaluation rigoureuse et mise en production d'un modèle** — tu choisis validation croisée et métriques, puis prépares la mise en production.

Le cours avance du supervisé au non supervisé, puis termine par ce qui rend un modèle fiable : la préparation des données et l'évaluation.

## Comment travailler ce cours

Compte environ 7 h de lecture. Le chapitre 2 a un TP sur le terminal : entraîner une régression avec scikit-learn, lire ses coefficients et mesurer son erreur. Chaque chapitre se termine aussi par un lab en Python avec scikit-learn et NumPy.

Chaque chapitre est validé par son quiz à 70 %, puis ses flashcards reviennent en Révision selon la répétition espacée. L'examen final se débloque quand tous les chapitres sont validés ; il se réussit à 70 %.

<TipCallout>Refais à la main, sur papier, au moins un calcul par chapitre (un pas de gradient, un indice de Gini, une variance expliquée) avant de le confier à scikit-learn.</TipCallout>
