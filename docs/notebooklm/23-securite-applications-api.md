# Sécurité des Applications et des API — consignes NotebookLM

Cours `securite-applications-api` · 8 chapitres · catégorie Offensif. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/securite-applications-api/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Sécurité des Applications et des API » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Cycle de développement sécurisé (SSDLC) et modélisation des menaces

- **Source** : `content/courses/securite-applications-api/01-cycle-developpement-securise-modelisation-menaces.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 454 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Cycle de développement sécurisé (SSDLC) et modélisation des menaces » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre pourquoi la sécurité doit être intégrée dès la conception (SSDLC, shift left). Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre pourquoi la sécurité doit être intégrée dès la conception (SSDLC, shift left)
- [ ] Situer les référentiels de développement sécurisé (NIST SSDF, OWASP SAMM, ISO/IEC 27001:2022)
- [ ] Conduire une modélisation des menaces avec un diagramme de flux de données et le modèle STRIDE
- [ ] Appliquer la modélisation des menaces à une API et prioriser les mesures d'atténuation

## Chapitre 2 — Sécurité des API REST — OWASP API Security Top 10

- **Source** : `content/courses/securite-applications-api/02-securite-api-rest-owasp-top-10.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 497 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Sécurité des API REST — OWASP API Security Top 10 » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre pourquoi les API nécessitent un référentiel de sécurité dédié ; connaître les dix catégories de l'OWASP API Security Top 10 (édition 2023). Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre pourquoi les API nécessitent un référentiel de sécurité dédié
- [ ] Connaître les dix catégories de l'OWASP API Security Top 10 (édition 2023)
- [ ] Distinguer BOLA, BOPLA et BFLA et savoir les corriger dans le code
- [ ] Concevoir les défenses transverses d'une API (filtrage des réponses, limitation de débit, inventaire)

## Chapitre 3 — Authentification et autorisation des API — OAuth 2.0, JWT et clés API

- **Source** : `content/courses/securite-applications-api/03-authentification-autorisation-api-oauth-jwt.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 467 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Authentification et autorisation des API — OAuth 2.0, JWT et clés API » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le rôle d'OAuth 2.0 et d'OpenID Connect, et choisir le bon flux (code d'autorisation avec PKCE). Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le rôle d'OAuth 2.0 et d'OpenID Connect, et choisir le bon flux (code d'autorisation avec PKCE)
- [ ] Appliquer les bonnes pratiques actuelles (RFC 9700, OAuth 2.1, jetons liés à l'émetteur, modèle BFF)
- [ ] Comprendre la structure d'un JWT, ses vulnérabilités classiques et les règles de validation
- [ ] Distinguer clés API et jetons, et gérer correctement les secrets

## Chapitre 4 — GraphQL et sécurité des API modernes

- **Source** : `content/courses/securite-applications-api/04-graphql-securite-api-modernes.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 433 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « GraphQL et sécurité des API modernes » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre en quoi GraphQL diffère structurellement d'une API REST et ce que cela change pour la sécurité. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre en quoi GraphQL diffère structurellement d'une API REST et ce que cela change pour la sécurité
- [ ] Comprendre les risques de l'introspection et savoir la maîtriser en production
- [ ] Comprendre les risques de déni de service par imbrication et par batching, et les limiter
- [ ] Appliquer l'autorisation au niveau des resolvers et connaître les enjeux de gRPC et des WebSockets

## Chapitre 5 — Sécurité des microservices et communication inter-services

- **Source** : `content/courses/securite-applications-api/05-securite-microservices-communication-inter-services.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 429 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Sécurité des microservices et communication inter-services » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre pourquoi une architecture microservices élargit la surface d'attaque. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre pourquoi une architecture microservices élargit la surface d'attaque
- [ ] Comprendre le principe du mTLS et le rôle d'un service mesh pour l'appliquer de façon cohérente
- [ ] Appliquer le Zero Trust aux communications internes (identité de service, moindre privilège, segmentation)
- [ ] Concevoir la propagation de l'identité utilisateur et la gestion des secrets entre services

## Chapitre 6 — Sécurité de la chaîne d'approvisionnement logicielle

- **Source** : `content/courses/securite-applications-api/06-securite-chaine-approvisionnement-logicielle.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 452 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Sécurité de la chaîne d'approvisionnement logicielle » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre ce qu'est la chaîne d'approvisionnement logicielle et pourquoi elle est devenue une cible majeure. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre ce qu'est la chaîne d'approvisionnement logicielle et pourquoi elle est devenue une cible majeure
- [ ] Identifier les risques liés aux dépendances tierces (CVE, abandon, typosquatting, confusion de dépendances, compromission de mainteneur)
- [ ] Générer, conserver et exploiter un SBOM (CycloneDX, SPDX)
- [ ] Renforcer l'intégrité du build et des artefacts (verrouillage des versions, SLSA 1.2, signature sans clé avec Sigstore, publication par OIDC)
- [ ] Tirer les leçons des attaques récentes contre la CI/CD et les registres (tj-actions, Shai-Hulud, Trivy)

## Chapitre 7 — Tests de sécurité automatisés — SAST, DAST et SCA

- **Source** : `content/courses/securite-applications-api/07-tests-securite-automatises-sast-dast-sca.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 432 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Tests de sécurité automatisés — SAST, DAST et SCA » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : distinguer SAST, DAST et SCA, ainsi que les approches voisines (IAST, détection de secrets). Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Distinguer SAST, DAST et SCA, ainsi que les approches voisines (IAST, détection de secrets)
- [ ] Comprendre les forces, les limites et les faux positifs de chaque approche
- [ ] Lire et trier les résultats d'un outil pour les transformer en corrections
- [ ] Expliquer pourquoi ces approches sont complémentaires et comment les combiner

## Chapitre 8 — DevSecOps — intégrer la sécurité dans un pipeline CI/CD

- **Source** : `content/courses/securite-applications-api/08-devsecops-integrer-securite-pipeline-cicd.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 498 caractères
- **Où la publier** : page du chapitre 8 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « DevSecOps — intégrer la sécurité dans un pipeline CI/CD » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le principe du DevSecOps et son lien direct avec le SSDLC ; placer SAST, SCA, détection de secrets et DAST au bon moment d'un pipeline CI/CD. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le principe du DevSecOps et son lien direct avec le SSDLC
- [ ] Placer SAST, SCA, détection de secrets et DAST au bon moment d'un pipeline CI/CD
- [ ] Concevoir une politique de blocage graduée selon la criticité, et gérer les exceptions
- [ ] Mesurer l'efficacité du programme et construire une synthèse complète du cours
