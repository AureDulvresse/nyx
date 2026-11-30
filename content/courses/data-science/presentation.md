## Pour qui

Ce cours s'adresse à toi si tu veux tirer des conclusions fiables de données de sécurité : logs, trafic réseau, emails. Il va du cadrage d'un projet à l'évaluation rigoureuse d'un modèle de détection. Savoir mesurer des faux positifs ou repérer une fuite de données t'évite de déployer un détecteur qui semble excellent mais rate les attaques.

## Ce que tu sauras faire

- Cadrer un problème de détection avec des contraintes chiffrées et suivre la démarche CRISP-DM.
- Nettoyer des logs bruts sans effacer une vraie attaque.
- Explorer un jeu de données et comparer des groupes avec un test statistique et une taille d'effet.
- Entraîner des modèles supervisés et non supervisés avec scikit-learn, du k-NN à l'Isolation Forest.
- Évaluer un détecteur avec précision, rappel et validation croisée, et choisir un seuil selon le coût des erreurs.
- Repérer les biais d'un modèle et situer un projet face au RGPD, à l'AI Act et à NIS2.

## Prérequis

Les cours Mathématiques Appliquées et Algèbre Linéaire doivent être terminés. Le premier apporte probabilités et statistiques descriptives, le second les vecteurs, distances et la PCA sur lesquels reposent les modèles.

## Le parcours

1. **Le cycle de vie d'un projet de data science** — tu cadres un problème de sécurité et fais un premier diagnostic avec pandas.
2. **Collecte et nettoyage de données** — tu parses des logs et traites manques, doublons et valeurs extrêmes.
3. **Exploration et visualisation de données (EDA)** — tu résumes un jeu de données et repères des motifs révélateurs.
4. **Statistiques appliquées à la data science** — tu pratiques tests d'hypothèse, p-values et corrélations avec SciPy.
5. **Introduction au machine learning supervisé** — tu entraînes k-NN et arbres de décision, et détectes le surapprentissage.
6. **Machine learning non supervisé et détection d'anomalies** — tu regroupes avec k-means et isoles les anomalies.
7. **Évaluation de modèles — métriques et pièges** — tu choisis métriques et seuil, et traques les fuites de données.
8. **Data science appliquée à la cybersécurité — cas concrets** — tu étudies phishing, intrusion réseau et fraude, et la dérive des données.
9. **Synthèse et éthique des données** — tu évalues les biais par sous-groupe et pseudonymises des données.

Les chapitres suivent le cycle d'un vrai projet : comprendre les données, modéliser, évaluer, puis appliquer de façon responsable.

## Comment travailler ce cours

Compte environ 8 h 20 de lecture. Le cours n'a pas de TP dédié : chaque chapitre se termine par un lab en Python. Chaque chapitre est validé par son quiz (70 %), ses flashcards reviennent en Révision par répétition espacée, et l'examen final (réussite à 70 %) se débloque quand tous les chapitres sont validés.

<TipCallout>Note chaque décision de nettoyage ou de seuil avec sa justification : c'est ce qui rend une analyse vérifiable.</TipCallout>
