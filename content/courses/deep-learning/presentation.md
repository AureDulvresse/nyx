## Pour qui

Ce cours s'adresse à toi si tu maîtrises les algorithmes classiques de machine learning et que tu veux comprendre les réseaux de neurones jusqu'aux Transformers. Il va du niveau intermédiaire à avancé. Les modèles profonds analysent des pages d'hameçonnage, des noms de domaine ou des journaux, et sont eux-mêmes attaqués : savoir comment ils apprennent est la condition pour les utiliser et les défendre avec lucidité.

## Ce que tu sauras faire

- Dérouler à la main une propagation avant et une rétropropagation sur un petit réseau.
- Calculer une convolution, un pas de RNN et une attention par produit scalaire avec Query, Key et Value.
- Construire et entraîner des réseaux denses, CNN et LSTM avec PyTorch, en suivant la forme des tenseurs.
- Diagnostiquer le surapprentissage et choisir optimiseur, taille de batch et régularisation.
- Évaluer la robustesse d'un modèle face aux attaques adversariales et situer les menaces dans MITRE ATLAS.

## Prérequis

Il faut avoir terminé **Machine Learning** (régression logistique, descente de gradient, régularisation, évaluation d'un modèle) et **Algèbre Linéaire** (vecteurs, matrices et produit matriciel, au cœur de chaque couche).

## Le parcours

1. **Le perceptron et la descente de gradient** — tu relies le perceptron à la régression et découvres pourquoi il échoue sur XOR.
2. **Réseaux de neurones profonds et rétropropagation** — tu appliques la dérivation en chaîne et traites les gradients instables.
3. **Réseaux de neurones convolutifs (CNN)** — tu calcules convolution et pooling, puis construis un CNN.
4. **Réseaux de neurones récurrents et séquences (RNN/LSTM)** — tu modélises des séquences comme des domaines DGA ou des journaux.
5. **Les Transformers et l'attention** — tu calcules une attention et distingues encodeur, décodeur et LLM.
6. **Entraîner un modèle deep learning — GPU, batchs, régularisation** — tu écris une boucle d'entraînement complète et sûre.
7. **Déploiement et limites du deep learning en sécurité** — tu réduis le coût d'un modèle et analyses attaques adversariales, empoisonnement et extraction.

Chaque architecture répond à la limite de la précédente : le perceptron ne sépare pas XOR, le réseau dense ignore la structure spatiale, le RNN peine sur les longues séquences. Le cours finit par l'entraînement et le déploiement.

## Comment travailler ce cours

Compte environ 7 h 20 de lecture. Le cours n'a pas de TP dédié, mais chaque chapitre se termine par un lab en Python, d'abord avec NumPy puis avec PyTorch.

Chaque chapitre est validé par son quiz à 70 %, puis ses flashcards reviennent en Révision selon la répétition espacée. L'examen final se débloque quand tous les chapitres sont validés ; il se réussit à 70 %.

<TipCallout>Dans les labs, garde la même session Python d'une étape à l'autre, et vérifie tes calculs à la main contre le résultat de NumPy avant de passer à PyTorch.</TipCallout>
