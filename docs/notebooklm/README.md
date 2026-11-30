# Consignes NotebookLM

Fichiers générés par `npm run content:notebooklm` à partir de `content/courses/` : un fichier par cours,
avec la consigne de la vidéo de présentation et une consigne par chapitre. Relance la commande après
avoir modifié un cours.

## Méthode

1. **Un notebook par vidéo, une seule source** : le fichier `.md` du chapitre (ou `presentation.md`
   pour la présentation du cours). Une source unique évite que NotebookLM mélange les chapitres.
   Si le `.md` n'est pas accepté, colle son texte comme source « Texte copié ».
2. **Aperçu vidéo → Personnaliser** : colle la consigne du bloc `text` (500 caractères au plus ; si la case
   en accepte davantage, `npm run content:notebooklm -- --max 1000` y fait entrer plus d'objectifs).
   La même consigne marche pour un aperçu audio, à publier dans l'onglet Audio du chapitre.
3. **Regarde la vidéo en entier** et coche les objectifs listés sous la consigne. Refais-la si une
   commande, un chiffre ou un article de loi est faux : la vidéo ne doit jamais contredire le texte.
4. **Télécharge le MP4** et téléverse-le dans Nyx (page du chapitre ou du cours, encadré admin).
   Formats acceptés : MP4 (H.264/AAC) ou WebM jusqu'à 4 Go ; audio MP3/M4A/OGG/WAV jusqu'à 500 Mo.

La vidéo donne une vue d'ensemble ; le texte reste la référence et le quiz valide le chapitre.

## Cours

- [Linux pour la Cybersécurité](01-linux.md) — 7 chapitres
- [Réseaux Informatiques](02-reseaux.md) — 8 chapitres
- [Sécurité Web (OWASP)](03-web-security.md) — 10 chapitres
- [Introduction Cybersécurité](04-intro-cyber.md) — 5 chapitres
- [Active Directory & Windows](05-active-directory.md) — 8 chapitres
- [Forensics & DFIR](06-dfir.md) — 8 chapitres
- [Cryptographie Avancée](07-cryptographie.md) — 8 chapitres
- [Mathématiques Appliquées](08-maths.md) — 8 chapitres
- [Algèbre Linéaire](09-algebre-lineaire.md) — 7 chapitres
- [Data Science Complète](10-data-science.md) — 9 chapitres
- [Python pour la Data Science](11-python-datasci.md) — 8 chapitres
- [IA & Agents en Cybersécurité](12-ia-cybersecurity.md) — 7 chapitres
- [Analyse SOC](13-soc-analysis.md) — 8 chapitres
- [Psychologie & Ingénierie Sociale](14-psychologie.md) — 6 chapitres
- [Cybersécurité Offensive](15-cyber-offensive.md) — 10 chapitres
- [Cybersécurité Défensive](16-cyber-defensive.md) — 10 chapitres
- [Rédaction de Rapports et Documentation Technique](17-redaction-rapports.md) — 5 chapitres
- [Droit et Réglementation de la Cybersécurité](18-droit-cybersecurite.md) — 6 chapitres
- [Administration Systèmes et Réseaux d'Entreprise](19-administration-si.md) — 8 chapitres
- [Fichiers et Bases de Données](20-fichiers-bdd.md) — 7 chapitres
- [Machine Learning](21-machine-learning.md) — 7 chapitres
- [Deep Learning](22-deep-learning.md) — 7 chapitres
- [Sécurité des Applications et des API](23-securite-applications-api.md) — 8 chapitres
- [DevOps Fondamentaux](24-devops.md) — 8 chapitres
- [DevSecOps Avancé](25-devsecops.md) — 7 chapitres
- [Gestion de la cybersécurité](26-gestion-cybersecurite.md) — 7 chapitres
- [Audit interne et conformité](27-audit-conformite.md) — 7 chapitres
- [Sécurité des bases de données](28-securite-bdd.md) — 7 chapitres
- [Administration système et serveurs Linux](29-admin-linux-serveur.md) — 8 chapitres
- [Management, DSI et RSSI](30-management-dsi-rssi.md) — 8 chapitres
