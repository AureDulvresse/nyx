## Pour qui

Ce cours s'adresse à toi si tu vises le pentest, le bug bounty ou le développement sécurisé, et que le terminal et HTTP te sont familiers. Les applications web sont la surface d'attaque la plus exposée d'une organisation : y trouver une faille, la prouver en lab et la faire corriger est une compétence centrale du métier.

## Ce que tu sauras faire

- Cartographier une application avec les sources passives, l'énumération de contenu et Burp Suite.
- Confirmer en lab une injection SQL, un XSS, une SSTI ou une XXE, puis la corriger en séparant données et code.
- Évaluer authentification, sessions et JWT, et débusquer les IDOR avec plusieurs comptes.
- Repérer un SSRF, un CSRF ou une politique CORS dangereuse, et appliquer les défenses modernes.
- Prioriser les vulnérabilités avec CVSS 4.0, EPSS et CISA KEV.
- Rédiger un rapport de pentest web avec des fiches reproductibles et des recommandations actionnables.

## Prérequis

Ce cours s'appuie sur **Linux pour la Cybersécurité** (terminal, scripting Bash, traitement de texte avec grep et awk) et sur **Réseaux Informatiques** (HTTP, DNS, TLS, ports et analyse de trafic).

## Le parcours

1. **Introduction à la sécurité web et l’OWASP Top 10** — tu lis HTTP et montes ton banc d'essai.
2. **Reconnaissance web — cartographier une application** — tu énumères le contenu et identifies la stack.
3. **Injection SQL — détection et exploitation** — tu confirmes, automatises puis corriges une injection.
4. **Cross-Site Scripting (XSS)** — tu analyses les contextes d'injection et appliques CSP et encodage.
5. **Authentification et gestion de sessions** — tu étudies bruteforce, MFA, sessions et JWT.
6. **Contrôle d’accès cassé et IDOR** — tu testes l'autorisation horizontale et verticale.
7. **SSRF, mauvaises configurations et chaîne d'approvisionnement** — tu traites SSRF, en-têtes et dépendances vulnérables.
8. **Méthodologie de test web et rédaction de rapport** — tu cadres une mission, scores avec CVSS 4.0 et rédiges le rapport.
9. **Injections côté serveur : commandes, SSTI, traversée de chemin, upload et XXE** — tu étends l'injection à tout interpréteur côté serveur.
10. **CSRF, CORS, clickjacking et sécurité des API** — tu sécurises les échanges entre origines et testes une API.

Chaque chapitre suit le même fil : comprendre le mécanisme, le prouver en lab autorisé, puis le corriger et le détecter.

## Comment travailler ce cours

Compte environ 12 h 15 de lecture. Deux TP se font dans le terminal Nyx : sqlmap sur une boutique vulnérable (chapitre 3) et Hydra sur un formulaire de connexion (chapitre 5).

Chaque chapitre est validé par son quiz (70 % de bonnes réponses), puis ses flashcards reviennent en révision espacée dans Révision. Les TP mettent la lecture en pratique. L'examen final, réussi à 70 %, se débloque quand tous les chapitres sont validés.

<TipCallout>Pour chaque faille, garde la requête qui la prouve et la correction qui la ferme : ces paires forment la matière première de ton futur rapport.</TipCallout>
