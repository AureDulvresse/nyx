## Pour qui

Ce cours s'adresse à toi si tu sais faire tourner un pipeline CI/CD, des conteneurs et un cluster Kubernetes, et que tu veux y intégrer la sécurité à chaque étape. Le niveau est intermédiaire à avancé. C'est le terrain des ingénieurs DevSecOps et AppSec, face à des attaques réelles contre les pipelines et la chaîne d'approvisionnement logicielle.

## Ce que tu sauras faire

- Modéliser les menaces d'un pipeline avec STRIDE et l'OWASP Top 10 CI/CD Security Risks.
- Durcir une chaîne CI/CD : runners, credentials à moindre privilège, secrets, workflows vulnérables.
- Transformer des scans SAST, DAST et SCA en quality gate et prioriser avec CVSS, EPSS et KEV.
- Réduire la surface d'attaque d'une image et cloisonner un cluster avec RBAC et NetworkPolicies.
- Générer un SBOM et signer des artefacts avec cosign.
- Traduire une exigence de conformité en règle Rego appliquée automatiquement.

## Prérequis

Il faut avoir terminé **DevOps Fondamentaux** (Git, CI, Docker, Kubernetes, Infrastructure as Code) et **Sécurité des Applications et des API** (développement sécurisé, OWASP, sécurité des API).

## Le parcours

1. **Fondamentaux du DevSecOps et shift-left** — tu modélises les menaces du pipeline et situes les référentiels.
2. **Sécurisation de la chaîne CI/CD** — tu durcis runners, secrets et workflows, et audites un pipeline qui expose une clé cloud.
3. **SAST, DAST et SCA en intégration continue** — tu définis une politique de sévérité, une baseline et centralises en SARIF.
4. **Sécurité des conteneurs et des images** — tu scannes avec Trivy, passes en distroless non-root et comprends le container escape.
5. **Sécurité de Kubernetes — RBAC, network policies et admission controllers** — tu restreins les droits et audites un cluster.
6. **Supply chain security — SBOM et signature** — tu inventories les dépendances et situes ta chaîne sur SLSA.
7. **Conformité, policy as code et synthèse DevSecOps** — tu appliques des règles Rego en CI, à l'admission et en audit continu.

Le cours remonte la chaîne de livraison : le pipeline, le code, l'image, le cluster, les dépendances, puis la conformité qui encadre l'ensemble.

## Comment travailler ce cours

Compte environ 8 h 30 de lecture. Il n'y a pas de TP dédié : la pratique passe par le lab de fin de chapitre, dans le terminal Nyx Shell, dont le lab « Le Pipeline Compromis » aux chapitres 2 et 5.

Chaque chapitre se valide par son quiz (70 %). Tes erreurs deviennent des flashcards qui reviennent en répétition espacée dans Révision, et l'examen final, réussi à 70 %, se débloque quand tous les chapitres sont validés.

<TipCallout>Pour chaque contrôle étudié, note dans un carnet à quelle étape du pipeline il s'exécute et ce qu'il bloque : au chapitre 7, ce carnet devient ta propre carte des contrôles.</TipCallout>
