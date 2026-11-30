## Pour qui

Ce cours s'adresse à toi si tu connais l'OWASP Top 10 et veux aller au-delà de la page web : API, microservices et pipeline qui les construit. Il va du niveau intermédiaire à avancé. Une autorisation mal vérifiée ou une dépendance compromise suffit à exposer une application : c'est le terrain commun du pentester applicatif et de l'ingénieur DevSecOps.

## Ce que tu sauras faire

- Modéliser les menaces d'une API avec un diagramme de flux de données et STRIDE.
- Tester et corriger les failles d'autorisation BOLA, BOPLA et BFLA de l'OWASP API Security Top 10.
- Choisir un flux OAuth 2.0 adapté et valider un JWT.
- Durcir une API GraphQL et sécuriser les échanges entre microservices par mTLS.
- Générer un SBOM et renforcer l'intégrité du build par le verrouillage des versions et la signature.
- Placer SAST, SCA, détection de secrets et DAST dans un pipeline CI/CD avec une politique de blocage graduée.

## Prérequis

Il faut avoir terminé **Sécurité Web (OWASP)** (injections, authentification, contrôle d'accès, premières API) et **Fichiers et Bases de Données** (injection SQL en profondeur, formats de fichiers, sécurité des bases).

## Le parcours

1. **Cycle de développement sécurisé (SSDLC) et modélisation des menaces** — tu intègres la sécurité dès la conception et appliques STRIDE à une API.
2. **Sécurité des API REST — OWASP API Security Top 10** — tu reconnais et corriges les dix catégories, dont BOLA.
3. **Authentification et autorisation des API — OAuth 2.0, JWT et clés API** — tu choisis le bon flux et gères les secrets.
4. **GraphQL et sécurité des API modernes** — tu limites introspection, déni de service et accès non autorisés.
5. **Sécurité des microservices et communication inter-services** — tu appliques mTLS, Zero Trust interne et propagation de l'identité.
6. **Sécurité de la chaîne d'approvisionnement logicielle** — tu analyses les risques des dépendances et produis un SBOM.
7. **Tests de sécurité automatisés — SAST, DAST et SCA** — tu compares les approches et tries leurs résultats.
8. **DevSecOps — intégrer la sécurité dans un pipeline CI/CD** — tu assembles ces contrôles et mesures l'efficacité du programme.

Le cours suit la vie d'une application : conception, interfaces exposées, architecture interne, dépendances, puis automatisation des contrôles.

## Comment travailler ce cours

Compte environ 8 h 05 de lecture. Deux TP se font sur le terminal : au chapitre 2, tester une API du lab pour une vulnérabilité BOLA ; au chapitre 3, décoder et analyser un JWT intercepté. Chaque chapitre se termine aussi par un lab.

Chaque chapitre est validé par son quiz à 70 %, puis ses flashcards reviennent en Révision selon la répétition espacée. L'examen final se débloque quand tous les chapitres sont validés ; il se réussit à 70 %.

<TipCallout>Garde une seule API d'exemple pendant tout le cours : son modèle de menaces du chapitre 1 devient ta liste de contrôle.</TipCallout>
