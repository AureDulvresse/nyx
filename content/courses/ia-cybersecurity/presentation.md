## Pour qui

Ce cours s'adresse à toi si tu maîtrises déjà les bases de la data science en Python et veux comprendre comment l'IA moderne s'insère dans la défense, et comment elle est attaquée. Les LLM et les agents arrivent dans les SOC : savoir ce qu'ils peuvent automatiser, où ils échouent et comment les protéger devient une compétence attendue.

## Ce que tu sauras faire

- Expliquer le fonctionnement d'un réseau de neurones et d'un LLM, ainsi que leurs limites (hallucinations, fenêtre de contexte).
- Détecter des anomalies réseau avec un autoencodeur et régler son seuil selon le coût des faux positifs.
- Vectoriser du texte pour construire un détecteur de phishing et regrouper des logs non structurés.
- Concevoir un agent de triage SOC avec appel d'outils, moindre privilège et approbation humaine.
- Défendre une application LLM contre le prompt injection et les attaques adversariales, avec une défense en profondeur.
- Situer un déploiement d'IA face à l'AI Act, au NIST AI RMF et à l'ISO/IEC 42001.

## Prérequis

Les cours Data Science Complète et Python pour la Data Science doivent être terminés. Le premier apporte l'apprentissage supervisé et non supervisé et l'évaluation des modèles, le second la pratique de pandas et scikit-learn que tous les labs utilisent.

## Le parcours

1. **Des réseaux de neurones aux LLM — panorama** — tu passes du modèle classique au deep learning puis aux LLM, RAG et agents.
2. **Détection d'anomalies par deep learning** — tu construis un autoencodeur avec PyTorch et le compares aux approches classiques.
3. **Traitement automatique du langage (NLP) appliqué à la sécurité** — tu vectorises des emails et des logs, et étudies l'évasion des classifieurs.
4. **Agents IA autonomes — principes et architecture** — tu codes un agent minimal et ses garde-fous.
5. **Agents IA pour l'automatisation SOC** — tu conçois un triage assisté et mesures sa performance.
6. **IA offensive et risques — prompt injection, deepfakes, IA adversariale** — tu cartographies les risques avec l'OWASP et MITRE ATLAS et bâtis des contrôles.
7. **Synthèse — gouvernance et limites de l'IA en cybersécurité** — tu construis un plan de déploiement responsable.

Le cours va du modèle à l'agent, puis de l'agent à ses risques et à sa gouvernance : chaque capacité nouvelle est suivie des contrôles qu'elle exige.

## Comment travailler ce cours

Compte environ 7 h de lecture. Le cours n'a pas de TP dédié : chaque chapitre finit par un lab en Python, et celui du chapitre 6 reste entièrement défensif. Chaque chapitre est validé par son quiz (70 %), ses flashcards reviennent en Révision par répétition espacée, et l'examen final (réussite à 70 %) se débloque quand tous les chapitres sont validés.

<TipCallout>Installe la version CPU de PyTorch avant le chapitre 2 : elle suffit pour les petits jeux de données du cours.</TipCallout>
