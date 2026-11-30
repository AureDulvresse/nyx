## Pour qui

Ce cours s'adresse à toi si tu vises un poste d'analyste SOC ou si tu veux comprendre le travail de détection au quotidien. Il part des rôles et du quotidien d'un analyste niveau 1 et te mène vers les compétences du niveau 2 : investigation, réponse et chasse.

## Ce que tu sauras faire

- Trier une alerte : la classer, l'enrichir de contexte et la prioriser selon criticité et confiance.
- Écrire une règle de corrélation simple en SPL, en KQL et au format Sigma.
- Situer une alerte dans une chronologie d'attaque avec la Cyber Kill Chain et MITRE ATT&CK, et repérer les angles morts de détection.
- Mener une investigation jusqu'à une conclusion documentée qui sépare faits et hypothèses.
- Décider ce qu'un playbook SOAR peut automatiser et ce qui doit rester manuel.
- Formuler une hypothèse de chasse et la transformer en détection durable.

## Prérequis

Les cours Réseaux Informatiques et Forensics & DFIR doivent être terminés. Le premier t'apporte les protocoles, l'adressage et l'analyse de trafic ; le second l'acquisition de preuves, l'analyse des logs et la reconstruction de timeline.

## Le parcours

1. **Le SOC — rôles, niveaux et quotidien d'un analyste** — tu découvres l'organisation d'un SOC, ses métriques et son cadre réglementaire.
2. **Triage d'alertes — méthodologie et priorisation** — tu appliques une méthode de triage en quatre étapes et luttes contre la fatigue d'alerte.
3. **SIEM — collecte, corrélation et règles de détection** — tu comprends l'architecture d'un SIEM et écris tes premières règles.
4. **La Cyber Kill Chain et MITRE ATT&CK** — tu cartographies une couverture de détection et interroges ATT&CK en ligne de commande.
5. **Investigation d'une alerte — de la détection à la conclusion** — tu pivotes entre indicateurs et construis une chronologie multi-sources.
6. **Playbooks et réponse à incident (SOAR)** — tu écris un mini-playbook automatisé avec approbation humaine.
7. **Threat hunting — la recherche proactive de menaces** — tu chasses par stacking et détection de beaconing.
8. **Synthèse — construire sa progression vers l'analyste SOC niveau 2** — tu déroules un cas complet et montes ton laboratoire de détection.

Le cours suit le chemin d'une alerte : elle est triée, corrélée, replacée dans l'attaque, investiguée, traitée, puis la chasse cherche ce qu'aucune alerte n'a vu.

## Comment travailler ce cours

Compte environ 7 h 10 de lecture. Le TP du chapitre 3 te fait trier une alerte à partir de logs bruts dans le terminal Nyx, sur le lab soc-001 ; les autres chapitres finissent par un lab dans le terminal Kali. Chaque chapitre est validé par son quiz (70 %), ses flashcards reviennent en Révision par répétition espacée, et l'examen final (réussite à 70 %) se débloque quand tous les chapitres sont validés.

<TipCallout>Pour chaque lab, rédige une courte fiche de clôture : verdict, preuves observées, technique ATT&CK et action recommandée.</TipCallout>
