# Deep Learning — consignes NotebookLM

Cours `deep-learning` · 7 chapitres · catégorie IA / Cyber. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/deep-learning/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Deep Learning » à de futurs apprenants en data et IA appliquées à la cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Le perceptron et la descente de gradient

- **Source** : `content/courses/deep-learning/01-perceptron-descente-gradient.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 421 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau intermédiaire, explique « Le perceptron et la descente de gradient » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : décrire le calcul d'un perceptron (somme pondérée, biais, fonction d'activation) et le relier à la régression linéaire et logistique. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Décrire le calcul d'un perceptron (somme pondérée, biais, fonction d'activation) et le relier à la régression linéaire et logistique
- [ ] Comparer les fonctions d'activation usuelles (sigmoïde, tanh, ReLU, GELU) et justifier le besoin de non-linéarité
- [ ] Expliquer pourquoi un perceptron isolé ne peut pas apprendre XOR (séparabilité linéaire)
- [ ] Dérouler à la main un pas de descente de gradient sur un perceptron, puis le reproduire avec numpy et PyTorch 2.x
- [ ] Identifier les erreurs fréquentes (taux d'apprentissage, normalisation, saturation)

## Chapitre 2 — Réseaux de neurones profonds et rétropropagation

- **Source** : `content/courses/deep-learning/02-reseaux-neurones-profonds-retropropagation.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 475 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Réseaux de neurones profonds et rétropropagation » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : décrire l'architecture d'un perceptron multicouche (couche d'entrée, couches cachées, couche de sortie) et compter ses paramètres ; calculer une propagation avant sous forme matricielle. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Décrire l'architecture d'un perceptron multicouche (couche d'entrée, couches cachées, couche de sortie) et compter ses paramètres
- [ ] Calculer une propagation avant sous forme matricielle
- [ ] Dérouler la rétropropagation avec la règle de dérivation en chaîne sur un petit réseau, avec des valeurs numériques
- [ ] Expliquer pourquoi la profondeur et la non-linéarité permettent de résoudre XOR
- [ ] Reconnaître les gradients qui s'évanouissent ou explosent et connaître les remèdes (ReLU, initialisation, normalisation)
- [ ] Entraîner un réseau avec PyTorch 2.x et autograd

## Chapitre 3 — Réseaux de neurones convolutifs (CNN)

- **Source** : `content/courses/deep-learning/03-reseaux-neurones-convolutifs-cnn.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 494 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Réseaux de neurones convolutifs (CNN) » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer pourquoi un réseau dense est mal adapté aux images (nombre de poids, structure spatiale) ; calculer une convolution et une carte d'activation à la main, avec les notions de pas, de remplissage et de canaux. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer pourquoi un réseau dense est mal adapté aux images (nombre de poids, structure spatiale)
- [ ] Calculer une convolution et une carte d'activation à la main, avec les notions de pas, de remplissage et de canaux
- [ ] Expliquer le partage de poids, le max-pooling et la hiérarchie des représentations d'un CNN
- [ ] Construire un CNN avec PyTorch 2.x et suivre la forme des tenseurs couche par couche
- [ ] Connaître les usages des CNN en sécurité (phishing visuel, malware en image, CNN 1D sur octets) et leurs limites

## Chapitre 4 — Réseaux de neurones récurrents et séquences (RNN/LSTM)

- **Source** : `content/courses/deep-learning/04-reseaux-neurones-recurrents-sequences.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 488 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Réseaux de neurones récurrents et séquences (RNN/LSTM) » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer pourquoi les réseaux denses et les CNN sont inadaptés aux séquences de longueur variable ; décrire le fonctionnement d'un RNN et le rôle de son état caché, puis le dérouler à la main. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer pourquoi les réseaux denses et les CNN sont inadaptés aux séquences de longueur variable
- [ ] Décrire le fonctionnement d'un RNN et le rôle de son état caché, puis le dérouler à la main
- [ ] Expliquer le gradient qui s'évanouit à travers le temps et le gradient qui explose
- [ ] Décrire les trois portes d'un LSTM, la mémoire de cellule et la variante GRU
- [ ] Utiliser nn.LSTM de PyTorch 2.x et appliquer les RNN à des cas de sécurité (domaines DGA, logs, commandes)

## Chapitre 5 — Les Transformers et l'attention

- **Source** : `content/courses/deep-learning/05-transformers-attention.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 487 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Les Transformers et l'attention » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer quelle limite des RNN/LSTM l'attention dépasse (traitement séquentiel, dépendances lointaines) ; calculer à la main une attention par produit scalaire mis à l'échelle avec les vecteurs Query, Key et Value. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer quelle limite des RNN/LSTM l'attention dépasse (traitement séquentiel, dépendances lointaines)
- [ ] Calculer à la main une attention par produit scalaire mis à l'échelle avec les vecteurs Query, Key et Value
- [ ] Décrire un bloc Transformer (attention multi-têtes, réseau feed-forward, connexions résiduelles, normalisation, position)
- [ ] Distinguer encodeur (BERT), décodeur (GPT) et encodeur-décodeur, et résumer comment un LLM est entraîné
- [ ] Connaître les applications des Transformers en sécurité et leurs limites (hallucinations, coût quadratique, prompt injection)

## Chapitre 6 — Entraîner un modèle deep learning — GPU, batchs, régularisation

- **Source** : `content/courses/deep-learning/06-entrainement-gpu-batchs-regularisation.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 498 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Entraîner un modèle deep learning — GPU, batchs, régularisation » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer pourquoi les GPU accélèrent le deep learning et écrire du code PyTorch indépendant du matériel ; distinguer batch complet, mini-batch et exemple unique, et définir époque et itération. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer pourquoi les GPU accélèrent le deep learning et écrire du code PyTorch indépendant du matériel
- [ ] Distinguer batch complet, mini-batch et exemple unique, et définir époque et itération
- [ ] Choisir un optimiseur (SGD avec momentum, Adam, AdamW) et un plan de taux d'apprentissage
- [ ] Diagnostiquer le surapprentissage avec les courbes d'entraînement et de validation
- [ ] Appliquer dropout, weight decay, arrêt précoce et augmentation de données dans une boucle d'entraînement complète
- [ ] Sécuriser le cycle d'entraînement (intégrité des données, chargement sûr des checkpoints)

## Chapitre 7 — Déploiement et limites du deep learning en sécurité

- **Source** : `content/courses/deep-learning/07-deploiement-limites-deep-learning-securite.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 428 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en data et IA appliquées à la cybersécurité de niveau avancé, explique « Déploiement et limites du deep learning en sécurité » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : identifier les contraintes de déploiement propres au deep learning (taille, coût de calcul, latence) et les techniques pour les réduire. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Identifier les contraintes de déploiement propres au deep learning (taille, coût de calcul, latence) et les techniques pour les réduire
- [ ] Expliquer le principe des attaques adversariales, pourquoi elles fonctionnent, et évaluer la robustesse d'un modèle
- [ ] Connaître les autres menaces sur les modèles (empoisonnement, porte dérobée, extraction, inférence d'appartenance) et les situer dans MITRE ATLAS
- [ ] Mettre en place les défenses et la surveillance d'un modèle en production (validation des entrées, dérive, supervision humaine)
- [ ] Synthétiser les limites du deep learning en sécurité et justifier son rôle d'aide à la décision
