## Pour qui

Ce cours s'adresse à toi si tu connais déjà la démarche de la data science et veux la mettre en œuvre en code. Il part de l'environnement Python pour finir sur un pipeline complet et reproductible. Pour un analyste sécurité, savoir charger, nettoyer et interroger des milliers de lignes de logs en quelques lignes de pandas change la vitesse d'une investigation.

## Ce que tu sauras faire

- Préparer un environnement Python isolé et identifier les risques propres à l'écosystème (dépendances, pickle, notebooks).
- Manipuler des tableaux NumPy et des DataFrames pandas : filtrer, agréger, fusionner et parser des logs SSH.
- Nettoyer un jeu de données réel en traçant chaque décision, des valeurs manquantes déguisées aux fuseaux horaires.
- Produire des graphiques lisibles et honnêtes avec Matplotlib et Seaborn, y compris sur des séries temporelles de logs.
- Entraîner et comparer des modèles scikit-learn, puis industrialiser le prétraitement dans un Pipeline.

## Prérequis

Le cours Data Science Complète doit être terminé. Il t'apporte la démarche (nettoyage, exploration, apprentissage supervisé et non supervisé) et les métriques d'évaluation que ce cours traduit en code.

## Le parcours

1. **Python pour la data science — l'écosystème** — tu prépares ton environnement et situes chaque bibliothèque.
2. **NumPy — tableaux et calcul vectorisé** — tu vectorises tes calculs, filtres avec des masques et utilises le broadcasting.
3. **Pandas — manipuler des DataFrames** — tu charges, filtres et agrèges des données jusqu'à repérer une force brute SSH.
4. **Nettoyage de données avec Pandas** — tu traites manques, doublons, types et valeurs impossibles.
5. **Visualisation avec Matplotlib et Seaborn** — tu choisis le bon graphique et repères un pic d'activité.
6. **Analyse exploratoire d'un jeu de données de sécurité** — tu mènes une EDA de bout en bout jusqu'à des observations vérifiables.
7. **Introduction à scikit-learn — entraîner un premier modèle** — tu entraînes un détecteur de phishing et ajustes son seuil.
8. **Synthèse — construire un pipeline Python complet** — tu assembles tout dans un pipeline structuré, évalué dans le temps.

Les outils s'empilent : NumPy sert de socle à pandas, pandas alimente les graphiques puis les modèles, et le fichier produit au chapitre 6 sert encore aux deux derniers.

## Comment travailler ce cours

Compte environ 7 h 25 de lecture. Le TP du chapitre 3, « Nettoyer un jeu de données avec pandas », se fait étape par étape dans le terminal Nyx ; les autres chapitres finissent par un lab en Python. Chaque chapitre est validé par son quiz (70 %), ses flashcards reviennent en Révision par répétition espacée, et l'examen final (réussite à 70 %) se débloque quand tous les chapitres sont validés.

<TipCallout>Tape le code au lieu de le copier, et inspecte ton DataFrame avec info() après chaque transformation : tu verras tout de suite un type ou un nombre de lignes inattendu.</TipCallout>
