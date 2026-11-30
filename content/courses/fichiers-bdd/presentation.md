## Pour qui

Ce cours s'adresse à toi si tu es à l'aise avec Linux et que tu as déjà rencontré l'injection SQL côté web. Il va du niveau débutant à avancé. Fichiers et bases de données sont à la fois la cible principale d'un attaquant et la matière première de l'investigation : connaître leur structure interne sert au pentest, à la forensique et au durcissement.

## Ce que tu sauras faire

- Lire les métadonnées d'un fichier (inode ext4, MFT NTFS, horodatages MACB) et repérer un timestomping.
- Identifier le vrai type d'un fichier par sa signature et son entropie, puis valider un fichier téléversé.
- Écrire des requêtes SQL de jointure, d'agrégation et de modification, et interroger le catalogue système.
- Manipuler MongoDB et Redis, et prévenir l'injection NoSQL.
- Durcir un SGBDR par le moindre privilège, le chiffrement, les requêtes paramétrées et l'audit des accès.
- Mener une injection SQL union-based ou en aveugle en lab, puis sauvegarder et restaurer une base PostgreSQL.

## Prérequis

Il faut avoir terminé **Linux pour la Cybersécurité** (terminal, permissions, scripting Bash, journaux) et **Sécurité Web (OWASP)**, qui apporte les vulnérabilités de l'OWASP Top 10, dont l'injection SQL que ce cours approfondit.

## Le parcours

1. **Systèmes de fichiers — structure et métadonnées** — tu explores inodes, liens et horodatages sur une image de disque.
2. **Formats de fichiers courants et leur structure interne** — tu analyses magic bytes, formats binaires et abus de format.
3. **Fondamentaux des bases de données relationnelles** — tu construis un schéma normalisé et écris tes requêtes SQL.
4. **Bases de données NoSQL — principes et cas d'usage** — tu compares les familles NoSQL, le théorème CAP et BASE.
5. **Sécurité des bases de données — durcissement et contrôle d'accès** — tu bâtis le modèle de menace et appliques rôles, GRANT et vues.
6. **Injection SQL en profondeur — au-delà des bases** — tu conduis des injections union-based, en aveugle et second-order, et tu encadres l'usage de sqlmap.
7. **Sauvegarde et intégrité des données** — tu relies ACID au journal de transactions et vérifies une sauvegarde par hachage.

Le cours descend du disque au fichier puis à la base, avant de l'attaquer, la défendre et la sauvegarder.

## Comment travailler ce cours

Compte environ 7 h de lecture. Le chapitre 3 a un TP sur le terminal : se connecter à PostgreSQL avec psql, créer des tables liées et écrire une jointure. Chaque chapitre se termine aussi par un lab.

Chaque chapitre est validé par son quiz à 70 %, puis ses flashcards reviennent en Révision selon la répétition espacée. L'examen final se débloque quand tous les chapitres sont validés ; il se réussit à 70 %.

<TipCallout>Les labs des chapitres 4, 5 et 7 se font sur ta propre machine avec Docker, pas dans le terminal Nyx.</TipCallout>
