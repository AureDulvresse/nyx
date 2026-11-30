# Sécurité Web (OWASP) — consignes NotebookLM

Cours `web-security` · 10 chapitres · catégorie Offensif. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/web-security/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Sécurité Web (OWASP) » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Introduction à la sécurité web et l'OWASP Top 10

- **Source** : `content/courses/web-security/01-introduction-owasp-top10.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 443 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Introduction à la sécurité web et l'OWASP Top 10 » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre pourquoi les applications web sont la surface d'attaque la plus exposée d'une organisation. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre pourquoi les applications web sont la surface d'attaque la plus exposée d'une organisation
- [ ] Connaître les dix catégories de l'OWASP Top 10 2025 et leur correspondance avec l'édition 2021
- [ ] Lire une requête et une réponse HTTP ligne par ligne (méthodes, en-têtes, cookies, codes de statut)
- [ ] Comprendre la politique de même origine (SOP), socle de la sécurité côté navigateur
- [ ] Monter un banc d'essai légal avec Burp Suite et son navigateur intégré, ZAP et des cibles d'entraînement

## Chapitre 2 — Reconnaissance web — cartographier une application

- **Source** : `content/courses/web-security/02-reconnaissance-web.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 459 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Reconnaissance web — cartographier une application » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : distinguer reconnaissance passive et active et exploiter les sources passives (certificats, archives, security.txt). Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Distinguer reconnaissance passive et active et exploiter les sources passives (certificats, archives, security.txt)
- [ ] Énumérer répertoires, fichiers, sous-domaines, virtual hosts et paramètres cachés avec gobuster, ffuf et feroxbuster
- [ ] Analyser les fichiers JavaScript et la documentation d'API pour découvrir des endpoints non liés
- [ ] Piloter Burp Suite en détail : scope, HTTP history, Repeater, Intruder, Comparer, Logger
- [ ] Identifier précisément les technologies et versions utilisées par une cible

## Chapitre 3 — Injection SQL — comprendre, exploiter en lab et corriger

- **Source** : `content/courses/web-security/03-injection-sql.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 433 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Injection SQL — comprendre, exploiter en lab et corriger » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le mécanisme d'une injection SQL et pourquoi elle reste si répandue. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le mécanisme d'une injection SQL et pourquoi elle reste si répandue
- [ ] Reconnaître les différents types d'injection : union, boolean-blind, time-blind, error-based, second-order
- [ ] Confirmer et analyser pas à pas une injection dans le lab autorisé
- [ ] Utiliser sqlmap de façon maîtrisée à partir d'une requête capturée dans Burp
- [ ] Corriger par des requêtes préparées et éviter les pièges des ORM (requêtes brutes, ORDER BY)
- [ ] Détecter une tentative d'injection dans les journaux et durcir le compte de base de données

## Chapitre 4 — Cross-Site Scripting (XSS) — comprendre, exploiter en lab et prévenir

- **Source** : `content/courses/web-security/04-xss.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 462 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Cross-Site Scripting (XSS) — comprendre, exploiter en lab et prévenir » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le mécanisme du Cross-Site Scripting et ses trois variantes (réfléchi, stocké, DOM). Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le mécanisme du Cross-Site Scripting et ses trois variantes (réfléchi, stocké, DOM)
- [ ] Identifier le contexte d'injection d'une donnée et les couples source/sink du DOM
- [ ] Reconnaître les contournements de filtres les plus courants et pourquoi les listes noires échouent
- [ ] Appliquer les défenses modernes : encodage contextuel, frameworks, DOMPurify, CSP stricte, Trusted Types, HttpOnly
- [ ] Prouver un XSS en lab, en mesurer l'impact réel et vérifier sa correction

## Chapitre 5 — Authentification et gestion de sessions

- **Source** : `content/courses/web-security/05-authentification-sessions.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 478 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Authentification et gestion de sessions » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : identifier les failles courantes d'authentification et de gestion de session ; comprendre la structure d'un JWT et ses faiblesses classiques. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Identifier les failles courantes d'authentification et de gestion de session
- [ ] Comprendre le principe du bruteforce automatisé et comment le détecter et le contrer
- [ ] Comprendre la structure d'un JWT et ses faiblesses classiques
- [ ] Appliquer les défenses fiables : MFA résistante au phishing, limitation de débit, messages génériques, validation stricte des jetons
- [ ] Appliquer la politique de mots de passe du NIST SP 800-63B-4 et sécuriser le cycle de vie d'une session (création, régénération, expiration, révocation)

## Chapitre 6 — Contrôle d'accès cassé et IDOR

- **Source** : `content/courses/web-security/06-controle-acces-idor.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 494 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Contrôle d'accès cassé et IDOR » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre pourquoi le contrôle d'accès cassé est la catégorie n°1 de l'OWASP Top 10 ; reconnaître une référence directe non sécurisée à un objet (IDOR) dans le code. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre pourquoi le contrôle d'accès cassé est la catégorie n°1 de l'OWASP Top 10
- [ ] Reconnaître une référence directe non sécurisée à un objet (IDOR) dans le code
- [ ] Distinguer élévation de privilèges verticale et horizontale
- [ ] Concevoir et vérifier un contrôle d'accès centralisé et appliqué côté serveur
- [ ] Reconnaître les variantes propres aux API : BOLA, BFLA et mass assignment
- [ ] Tester méthodiquement l'autorisation avec plusieurs comptes et l'extension Autorize

## Chapitre 7 — SSRF, mauvaises configurations et chaîne d'approvisionnement

- **Source** : `content/courses/web-security/07-ssrf-configuration-composants.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 476 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « SSRF, mauvaises configurations et chaîne d'approvisionnement » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le mécanisme d'une attaque SSRF, ses variantes aveugles et les contournements de filtres les plus courants. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le mécanisme d'une attaque SSRF, ses variantes aveugles et les contournements de filtres les plus courants
- [ ] Expliquer pourquoi le SSRF est critique en environnement cloud et comment IMDSv2 réduit le risque
- [ ] Identifier les erreurs de configuration de sécurité les plus courantes et déployer les en-têtes HTTP de sécurité modernes
- [ ] Sécuriser la chaîne d'approvisionnement logicielle (SBOM, lockfiles, audit de dépendances, signatures)
- [ ] Prioriser les vulnérabilités connues avec trois référentiels : CVSS 4.0, EPSS et CISA KEV
- [ ] Reconnaître une mauvaise gestion des conditions exceptionnelles (fail-open, erreurs verbeuses)

## Chapitre 8 — Méthodologie de test web et rédaction de rapport

- **Source** : `content/courses/web-security/08-methodologie-rapport.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 458 caractères
- **Où la publier** : page du chapitre 8 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Méthodologie de test web et rédaction de rapport » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : structurer une méthodologie de test web complète et reproductible, alignée sur l'OWASP WSTG et l'OWASP ASVS 5.0. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Structurer une méthodologie de test web complète et reproductible, alignée sur l'OWASP WSTG et l'OWASP ASVS 5.0
- [ ] Cadrer une mission (périmètre, règles d'engagement, comptes de test) avant toute action
- [ ] Calculer et justifier un score CVSS 4.0 à partir de ses métriques, puis le compléter avec EPSS et CISA KEV
- [ ] Rédiger un rapport de pentest web professionnel avec des fiches de vulnérabilité reproductibles et des recommandations actionnables
- [ ] Éviter les erreurs de rapport les plus fréquentes chez les débutants

## Chapitre 9 — Injections côté serveur : commandes, SSTI, traversée de chemin, upload et XXE

- **Source** : `content/courses/web-security/09-injections-serveur.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 479 caractères
- **Où la publier** : page du chapitre 9 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Injections côté serveur : commandes, SSTI, traversée de chemin, upload et XXE » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre que l'injection ne se limite pas au SQL et touche tout interpréteur sollicité par le serveur. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre que l'injection ne se limite pas au SQL et touche tout interpréteur sollicité par le serveur
- [ ] Reconnaître et corriger l'injection de commandes OS et l'injection de template côté serveur (SSTI)
- [ ] Détecter une traversée de chemin / inclusion de fichier et un upload de fichier dangereux
- [ ] Comprendre une attaque XXE et la neutraliser en désactivant les entités externes
- [ ] Appliquer la règle commune : ne jamais laisser une entrée atteindre un interpréteur sans séparation structurelle

## Chapitre 10 — CSRF, CORS, clickjacking et sécurité des API

- **Source** : `content/courses/web-security/10-csrf-cors-api.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 463 caractères
- **Où la publier** : page du chapitre 10 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « CSRF, CORS, clickjacking et sécurité des API » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre pourquoi le navigateur envoie les cookies d'un site à partir d'une page tierce, et comment le CSRF l'exploite. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre pourquoi le navigateur envoie les cookies d'un site à partir d'une page tierce, et comment le CSRF l'exploite
- [ ] Appliquer les défenses CSRF modernes : SameSite explicite, jetons, vérification de l'origine, Fetch Metadata
- [ ] Distinguer la Same-Origin Policy de CORS et repérer une configuration CORS dangereuse
- [ ] Se protéger du clickjacking avec la directive CSP frame-ancestors
- [ ] Tester une API selon l'OWASP API Security Top 10 2023 (BOLA, BFLA, mass assignment, consommation de ressources)
