## Pour qui

Ce cours s'adresse à toi si tu connais les bases de données et l'injection SQL, et que tu veux protéger une base en production, côté administrateur et défenseur. Le niveau est intermédiaire puis avancé. La base est souvent la cible finale d'une attaque : la durcir, la surveiller et la restaurer sert autant à l'administrateur qu'à l'analyste SOC ou à l'auditeur.

## Ce que tu sauras faire

- Construire le modèle de menaces d'une base et réduire son exposition réseau.
- Configurer une authentification solide (SCRAM-SHA-256, certificats clients) et sortir les secrets du code.
- Concevoir des rôles à moindre privilège et isoler des locataires avec la Row-Level Security.
- Choisir le bon niveau de chiffrement et organiser la gestion des clés.
- Configurer un audit exploitable et des cas de détection, honeytokens compris.
- Mettre en place des sauvegardes chiffrées résistantes à un rançongiciel et tester leur restauration.

## Prérequis

Il faut avoir terminé **Fichiers et Bases de Données** : bases relationnelles et NoSQL, SQL, injection SQL en profondeur, intégrité des données.

## Le parcours

1. **Modèle de menaces et durcissement de l'installation** — tu écris un pg_hba.conf restrictif et t'appuies sur les CIS Benchmarks.
2. **Authentification et gestion des secrets** — tu migres de md5 vers SCRAM, mets en place le mTLS et la rotation.
3. **Autorisations, moindre privilège et défense contre l'injection côté base** — tu sépares les rôles et limites l'impact d'une injection.
4. **Chiffrement en transit, au repos et gestion des clés** — tu actives TLS et compares TDE et chiffrement applicatif.
5. **Journalisation, audit et détection** — tu configures l'audit, le protèges contre l'administrateur et écris des règles pour un SOC.
6. **Sauvegardes chiffrées, restauration testée et résilience** — tu choisis une stratégie selon le RPO et le RTO.
7. **NoSQL, cloud managé et conformité** — tu durcis MongoDB et relies RGPD et PCI DSS aux mesures techniques.

Le cours suit les couches de défense : l'installation, qui entre, ce qu'il peut faire, ce qui est chiffré, ce qui est tracé, ce qui permet de repartir, puis le NoSQL et le cloud.

## Comment travailler ce cours

Compte environ 7 h 50 de lecture. Deux TP sans terminal, en exercices guidés et corrigés, accompagnent le chapitre 1 (auditer et durcir un serveur PostgreSQL) et le chapitre 6 (une stratégie de sauvegarde face à un rançongiciel).

Chaque chapitre se valide par son quiz (70 %). Les flashcards reviennent en répétition espacée dans Révision, les TP mettent les choix en pratique, et l'examen final, réussi à 70 %, se débloque quand tous les chapitres sont validés.

<TipCallout>Les labs se font sur ta machine personnelle avec Docker, pas dans le terminal Nyx. Supprime chaque conteneur de lab à la fin pour repartir d'une base propre au chapitre suivant.</TipCallout>
