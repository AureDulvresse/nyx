## Pour qui

Ce cours s'adresse à toi si tu sais déjà administrer un SI, trier des alertes et mener une investigation, et que tu veux assembler ces briques en une défense cohérente. C'est le miroir défensif du parcours offensif : chaque mesure répond à une technique d'attaque déjà étudiée, ce qui en fait le socle des métiers de la Blue Team.

## Ce que tu sauras faire

- Cartographier une chaîne d'attaque sur les couches de défense pour repérer les manques.
- Prioriser le durcissement Linux et Windows selon le risque réel (CVSS 4.0, EPSS, catalogue KEV).
- Limiter le mouvement latéral par la segmentation, le Zero Trust et la gestion des accès à privilèges.
- Écrire une règle Sigma et mesurer sa couverture avec MITRE ATT&CK.
- Conduire une réponse à incident en intégrant les obligations légales.
- Mener un post-mortem sans blâme et suivre des indicateurs comme le MTTD et le MTTR.

## Prérequis

Trois cours doivent être terminés : **Administration Systèmes et Réseaux d'Entreprise** (Windows Server, Linux en production, sauvegarde), **Analyse SOC** (triage d'alertes, corrélation SIEM, Cyber Kill Chain) et **Forensics & DFIR** (acquisition de preuves, analyse mémoire et disque, chronologie d'attaque).

## Le parcours

1. **Les principes de la défense en profondeur** — tu combines contrôles préventifs, détectifs et correctifs sur six couches.
2. **Durcissement des systèmes (synthèse pratique)** — tu appliques les mesures essentielles Linux et Windows.
3. **Segmentation réseau et Zero Trust** — tu conçois une matrice de flux et distingues VPN et ZTNA.
4. **Gestion des identités et des accès en profondeur** — tu mets en place PAM, tiering, LAPS et gMSA.
5. **Détection — SIEM, EDR et supervision continue** — tu configures Sysmon et auditd, puis une détection Sigma.
6. **Réponse à incident — méthodologie complète** — tu coordonnes confinement, éradication et remédiation.
7. **Sauvegarde et continuité d'activité, dernière ligne de défense** — tu conçois une sauvegarde 3-2-1-1-0 et testes la restauration.
8. **Threat intelligence et veille défensive** — tu transformes des IOC et des TTP en détections.
9. **Exercices Red Team, Blue Team et Purple Team** — tu encadres un exercice Purple Team mesurable.
10. **Amélioration continue et maturité de sécurité** — tu analyses les causes racines et évalues la maturité.

Le fil du cours : prévenir, détecter, répondre, restaurer, puis apprendre de chaque incident.

## Comment travailler ce cours

Compte environ 9 h 45 de lecture. Le cours n'a pas de TP dédié, mais chaque chapitre se termine par un lab guidé mêlant réflexion et commandes sur le terminal Kali.

Chaque chapitre est validé par son quiz à 70 %, puis ses flashcards reviennent en Révision selon la répétition espacée. L'examen final se débloque quand tous les chapitres sont validés ; il se réussit à 70 %.

<TipCallout>Garde le scénario du chapitre 1 (hameçonnage puis mouvement latéral) et note, à chaque chapitre, la mesure qui l'aurait arrêté.</TipCallout>
