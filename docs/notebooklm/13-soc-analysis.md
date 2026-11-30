# Analyse SOC — consignes NotebookLM

Cours `soc-analysis` · 8 chapitres · catégorie Défensif. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/soc-analysis/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Analyse SOC » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Le SOC — rôles, niveaux et quotidien d'un analyste

- **Source** : `content/courses/soc-analysis/01-le-soc-roles-niveaux-quotidien.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 459 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Le SOC — rôles, niveaux et quotidien d'un analyste » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre la mission d'un SOC (Security Operations Center) et sa place face au CSIRT et au NOC ; distinguer les niveaux d'analystes SOC (N1, N2, N3) et les rôles spécialisés qui les entourent. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre la mission d'un SOC (Security Operations Center) et sa place face au CSIRT et au NOC
- [ ] Distinguer les niveaux d'analystes SOC (N1, N2, N3) et les rôles spécialisés qui les entourent
- [ ] Comparer les modèles d'organisation (SOC interne, MSSP, MDR, hybride)
- [ ] Comprendre le quotidien réel d'un analyste SOC niveau 1, de la passation à l'escalade
- [ ] Connaître les métriques (MTTD, MTTA, MTTR) et les obligations réglementaires (NIS2, DORA) qui pilotent un SOC

## Chapitre 2 — Triage d'alertes — méthodologie et priorisation

- **Source** : `content/courses/soc-analysis/02-triage-alertes-methodologie.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 500 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Triage d'alertes — méthodologie et priorisation » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : appliquer une méthodologie structurée de triage d'alertes en quatre étapes ; classer une alerte en vrai positif, faux positif ou vrai positif bénin ; enrichir une alerte avec du contexte (actif, utilisateur, réputation, historique). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Appliquer une méthodologie structurée de triage d'alertes en quatre étapes
- [ ] Classer une alerte en vrai positif, faux positif ou vrai positif bénin
- [ ] Enrichir une alerte avec du contexte (actif, utilisateur, réputation, historique)
- [ ] Prioriser des alertes selon leur criticité et leur confiance
- [ ] Reconnaître et limiter la fatigue d'alerte par le tuning et l'automatisation

## Chapitre 3 — SIEM — collecte, corrélation et règles de détection

- **Source** : `content/courses/soc-analysis/03-siem-collecte-correlation-regles.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 455 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « SIEM — collecte, corrélation et règles de détection » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le rôle central d'un SIEM et son architecture (collecte, normalisation, stockage, corrélation) ; identifier les sources de logs prioritaires et les événements Windows clés. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le rôle central d'un SIEM et son architecture (collecte, normalisation, stockage, corrélation)
- [ ] Identifier les sources de logs prioritaires et les événements Windows clés
- [ ] Comprendre le principe de la corrélation d'événements et ses fenêtres temporelles
- [ ] Écrire une règle de détection simple en pseudo-code, en SPL, en KQL et au format Sigma
- [ ] Connaître les limites des règles rigides et la complémentarité avec le machine learning

## Chapitre 4 — La Cyber Kill Chain et MITRE ATT&CK

- **Source** : `content/courses/soc-analysis/04-cyber-kill-chain-mitre-attack.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 499 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « La Cyber Kill Chain et MITRE ATT&CK » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre les sept phases de la Cyber Kill Chain et leur intérêt défensif ; comprendre la structure du framework MITRE ATT&CK (tactiques, techniques, sous-techniques, groupes, mitigations) ; interroger les données ATT&CK en ligne de commande. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre les sept phases de la Cyber Kill Chain et leur intérêt défensif
- [ ] Comprendre la structure du framework MITRE ATT&CK (tactiques, techniques, sous-techniques, groupes, mitigations)
- [ ] Situer une alerte dans une chronologie d'attaque plus large avec les deux modèles
- [ ] Cartographier une couverture de détection avec ATT&CK Navigator et identifier les angles morts
- [ ] Interroger les données ATT&CK en ligne de commande

## Chapitre 5 — Investigation d'une alerte — de la détection à la conclusion

- **Source** : `content/courses/soc-analysis/05-investigation-alerte-detection-conclusion.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 459 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Investigation d'une alerte — de la détection à la conclusion » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : mener une investigation structurée d'une alerte escaladée, de l'hypothèse à la recommandation ; distinguer les sources de preuve mobilisables et leur ordre d'examen selon la volatilité. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Mener une investigation structurée d'une alerte escaladée, de l'hypothèse à la recommandation
- [ ] Distinguer les sources de preuve mobilisables et leur ordre d'examen selon la volatilité
- [ ] Pivoter d'un indicateur à l'autre pour mesurer l'étendue d'un incident
- [ ] Construire une chronologie multi-sources et repérer les biais d'analyse
- [ ] Conclure une investigation de façon rigoureuse et documentée, en séparant faits et hypothèses

## Chapitre 6 — Playbooks et réponse à incident (SOAR)

- **Source** : `content/courses/soc-analysis/06-playbooks-reponse-incident-soar.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 500 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Playbooks et réponse à incident (SOAR) » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le rôle d'un playbook de réponse à incident et sa structure type ; situer la réponse à incident dans le NIST SP 800-61r3 et le modèle historique en quatre phases ; anticiper les détournements d'une automatisation par un attaquant. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le rôle d'un playbook de réponse à incident et sa structure type
- [ ] Situer la réponse à incident dans le NIST SP 800-61r3 et le modèle historique en quatre phases
- [ ] Comprendre le principe du SOAR (orchestration et automatisation) et ses intégrations
- [ ] Distinguer ce qui doit rester manuel de ce qui peut être automatisé
- [ ] Anticiper les détournements d'une automatisation par un attaquant

## Chapitre 7 — Threat hunting — la recherche proactive de menaces

- **Source** : `content/courses/soc-analysis/07-threat-hunting-recherche-proactive.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 434 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Threat hunting — la recherche proactive de menaces » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre ce qui distingue le threat hunting de la détection réactive ; connaître les types de chasse (par hypothèse, par renseignement, par référence) et le cadre PEAK. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre ce qui distingue le threat hunting de la détection réactive
- [ ] Connaître les types de chasse (par hypothèse, par renseignement, par référence) et le cadre PEAK
- [ ] Formuler une hypothèse de chasse spécifique et vérifiable à partir de MITRE ATT&CK
- [ ] Appliquer des techniques d'analyse comme le stacking et la détection de beaconing
- [ ] Transformer le résultat d'une chasse en détection durable et en documentation

## Chapitre 8 — Synthèse — construire sa progression vers l'analyste SOC niveau 2

- **Source** : `content/courses/soc-analysis/08-synthese-progression-analyste-n2.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 451 caractères
- **Où la publier** : page du chapitre 8 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Synthèse — construire sa progression vers l'analyste SOC niveau 2 » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : relier chaque compétence du cours à la progression N1 vers N2 ; dérouler un cas complet en mobilisant triage, corrélation, ATT&CK, investigation, playbook et chasse. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Relier chaque compétence du cours à la progression N1 vers N2
- [ ] Dérouler un cas complet en mobilisant triage, corrélation, ATT&CK, investigation, playbook et chasse
- [ ] Identifier les compétences techniques et comportementales complémentaires à approfondir
- [ ] Choisir des certifications et des plateformes d'entraînement pertinentes
- [ ] Construire un laboratoire personnel de détection et un plan de progression
