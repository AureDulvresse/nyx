# Fichiers et Bases de Données — consignes NotebookLM

Cours `fichiers-bdd` · 7 chapitres · catégorie Fondamentaux. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/fichiers-bdd/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Fichiers et Bases de Données » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Systèmes de fichiers — structure et métadonnées

- **Source** : `content/courses/fichiers-bdd/01-systemes-fichiers-structure-metadonnees.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 499 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Systèmes de fichiers — structure et métadonnées » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer le rôle d'un système de fichiers entre le disque physique et les applications ; décrire la structure d'un inode ext4 et d'un enregistrement de la MFT NTFS ; distinguer les conventions d'horodatage MACB et MACE et leurs pièges. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer le rôle d'un système de fichiers entre le disque physique et les applications
- [ ] Décrire la structure d'un inode ext4 et d'un enregistrement de la MFT NTFS
- [ ] Lire et interpréter les métadonnées d'un fichier avec stat, ls et debugfs
- [ ] Distinguer les conventions d'horodatage MACB et MACE et leurs pièges
- [ ] Différencier lien physique (hard link) et lien symbolique
- [ ] Relier ces notions à la forensique et aux techniques d'attaque comme le timestomping

## Chapitre 2 — Formats de fichiers courants et leur structure interne

- **Source** : `content/courses/fichiers-bdd/02-formats-fichiers-structure-interne.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 442 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Formats de fichiers courants et leur structure interne » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : identifier le vrai type d'un fichier grâce à sa signature (magic bytes) avec file et xxd ; distinguer formats texte et formats binaires, et comprendre encodage et boutisme. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Identifier le vrai type d'un fichier grâce à sa signature (magic bytes) avec file et xxd
- [ ] Distinguer formats texte et formats binaires, et comprendre encodage et boutisme
- [ ] Décrire la structure interne de formats courants (PNG, ZIP et Office, PDF, ELF et PE, SQLite)
- [ ] Expliquer les abus classiques des formats (fausse extension, polyglotte, macros, désérialisation)
- [ ] Mesurer l'entropie d'un fichier pour repérer un contenu chiffré ou compressé
- [ ] Valider correctement un fichier téléversé par un utilisateur

## Chapitre 3 — Fondamentaux des bases de données relationnelles

- **Source** : `content/courses/fichiers-bdd/03-fondamentaux-bases-donnees-relationnelles.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 495 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Fondamentaux des bases de données relationnelles » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : décrire le modèle relationnel (tables, lignes, colonnes, types, contraintes) ; distinguer clé primaire et clé étrangère et expliquer l'intégrité référentielle ; appliquer les trois premières formes normales à un schéma simple. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Décrire le modèle relationnel (tables, lignes, colonnes, types, contraintes)
- [ ] Distinguer clé primaire et clé étrangère et expliquer l'intégrité référentielle
- [ ] Appliquer les trois premières formes normales à un schéma simple
- [ ] Écrire des requêtes SQL de lecture, de jointure, d'agrégation et de modification
- [ ] Interroger le catalogue système (information_schema) d'une base
- [ ] Expliquer pourquoi la maîtrise de la syntaxe SQL légitime est le prérequis pour comprendre l'injection SQL

## Chapitre 4 — Bases de données NoSQL — principes et cas d'usage

- **Source** : `content/courses/fichiers-bdd/04-bases-donnees-nosql.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 490 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Bases de données NoSQL — principes et cas d'usage » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer pourquoi le NoSQL a émergé en complément du modèle relationnel ; distinguer les quatre grandes familles NoSQL et choisir la bonne selon le besoin ; expliquer le théorème CAP et la différence entre ACID et BASE. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer pourquoi le NoSQL a émergé en complément du modèle relationnel
- [ ] Distinguer les quatre grandes familles NoSQL et choisir la bonne selon le besoin
- [ ] Expliquer le théorème CAP et la différence entre ACID et BASE
- [ ] Manipuler MongoDB avec mongosh et Redis avec redis-cli
- [ ] Comprendre et prévenir l'injection NoSQL sur MongoDB
- [ ] Identifier les erreurs de configuration NoSQL les plus exploitées

## Chapitre 5 — Sécurité des bases de données — durcissement et contrôle d'accès

- **Source** : `content/courses/fichiers-bdd/05-securite-bases-donnees.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 496 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Sécurité des bases de données — durcissement et contrôle d'accès » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : construire le modèle de menace d'une base de données ; appliquer le moindre privilège avec des rôles, des GRANT et des vues ; durcir la configuration réseau, l'authentification et les fonctionnalités d'un SGBDR. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Construire le modèle de menace d'une base de données
- [ ] Appliquer le moindre privilège avec des rôles, des GRANT et des vues
- [ ] Durcir la configuration réseau, l'authentification et les fonctionnalités d'un SGBDR
- [ ] Distinguer chiffrement au repos et chiffrement en transit et savoir les activer
- [ ] Utiliser les requêtes paramétrées comme correctif de l'injection SQL
- [ ] Mettre en place une journalisation et un audit des accès sensibles

## Chapitre 6 — Injection SQL en profondeur — au-delà des bases

- **Source** : `content/courses/fichiers-bdd/06-injection-sql-en-profondeur.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 457 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Injection SQL en profondeur — au-delà des bases » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : replacer l'injection SQL dans le socle relationnel (chapitre 3) et le cours Sécurité Web (chapitre 3) ; mener une injection union-based de façon méthodique, du nombre de colonnes à l'exfiltration. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Replacer l'injection SQL dans le socle relationnel (chapitre 3) et le cours Sécurité Web (chapitre 3)
- [ ] Mener une injection union-based de façon méthodique, du nombre de colonnes à l'exfiltration
- [ ] Comprendre et conduire une injection en aveugle (boolean, time) et hors-bande (OOB)
- [ ] Reconnaître l'injection second-order et les points d'injection non évidents
- [ ] Comprendre l'évasion de filtres et de WAF, et pourquoi elle ne tient jamais face aux requêtes préparées
- [ ] Utiliser sqlmap de façon raisonnée dans le cadre strict d'un lab autorisé

## Chapitre 7 — Sauvegarde et intégrité des données

- **Source** : `content/courses/fichiers-bdd/07-sauvegarde-integrite-donnees.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 486 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Sauvegarde et intégrité des données » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : appliquer la règle 3-2-1 et les objectifs RPO et RTO à une base de données ; distinguer sauvegarde à froid et à chaud, logique et physique ; expliquer les quatre garanties ACID et leur mise en œuvre par le journal de transactions. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Appliquer la règle 3-2-1 et les objectifs RPO et RTO à une base de données
- [ ] Distinguer sauvegarde à froid et à chaud, logique et physique
- [ ] Expliquer les quatre garanties ACID et leur mise en œuvre par le journal de transactions
- [ ] Réaliser, vérifier par hachage et restaurer une sauvegarde PostgreSQL
- [ ] Protéger les sauvegardes contre un rançongiciel
- [ ] Construire une synthèse complète du cours
