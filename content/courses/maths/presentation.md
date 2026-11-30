## Pour qui

Ce cours s'adresse à toi si les mathématiques te semblent loin de la sécurité ou si tu les as laissées de côté depuis le lycée. Il part de notions simples et les relie chaque fois à un usage concret : chiffrement, mots de passe, alertes SOC, chemins d'attaque. Sans ces bases, la cryptographie reste une boîte noire et la détection d'anomalies, une affaire d'intuition.

## Ce que tu sauras faire

- Calculer un modulo, une exponentiation modulaire rapide et un inverse modulaire, à la main et en Python.
- Utiliser l'algorithme d'Euclide et expliquer pourquoi la sécurité de RSA repose sur la factorisation.
- Simplifier une condition booléenne et manipuler les opérateurs bit à bit, du masque réseau au XOR.
- Estimer l'espace de recherche d'un mot de passe, la durée d'une force brute et la fiabilité d'une alerte avec Bayes.
- Mesurer une entropie et repérer des données chiffrées ou compressées.
- Construire un seuil d'alerte robuste (médiane, MAD, IQR) et lire un chemin d'attaque comme un graphe.

## Prérequis

Aucun cours préalable. Savoir faire une division avec reste et lire une puissance suffit ; quelques bases de Python aident pour vérifier les calculs.

## Le parcours

1. **Arithmétique modulaire** — tu calcules des restes, des puissances et des inverses modulaires, jusqu'à Diffie-Hellman.
2. **Nombres premiers, PGCD et algorithme d'Euclide** — tu utilises le crible, Euclide étendu et le lien avec RSA.
3. **Logique booléenne** — tu manipules tables de vérité, lois de De Morgan et XOR.
4. **Probabilités — fondamentaux** — tu dénombres, appliques Bayes et découvres le paradoxe des anniversaires.
5. **Théorie de l'information et entropie** — tu mesures l'entropie d'un mot de passe, d'une distribution et d'un fichier.
6. **Statistiques descriptives** — tu décris une distribution et construis un seuil de détection d'anomalies.
7. **Théorie des graphes appliquée à la sécurité** — tu relies nœuds, arcs et chemins à l'analyse d'Active Directory.
8. **Synthèse — les mathématiques au service de la cybersécurité** — tu relies chaque notion à son usage et choisis quoi approfondir.

Les trois premiers chapitres préparent la cryptographie, les trois suivants la mesure du risque et la détection, et le dernier fait le lien avec les cours suivants.

## Comment travailler ce cours

Compte environ 6 h 20 de lecture. Ce cours n'a pas de TP : chaque chapitre se termine par un lab guidé et ses questions de révision.

Chaque chapitre est validé par son quiz (70 % de bonnes réponses), puis ses flashcards reviennent en révision espacée dans Révision. L'examen final, réussi à 70 %, se débloque quand tous les chapitres sont validés.

<TipCallout>Fais chaque calcul d'abord sur papier, puis vérifie-le en Python : l'écart entre les deux montre exactement où ta méthode a dérapé.</TipCallout>
