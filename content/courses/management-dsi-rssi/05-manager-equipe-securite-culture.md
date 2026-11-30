---
title: Manager une équipe sécurité et développer la culture
chapter: 5
course: management-dsi-rssi
difficulty: intermediate
duration: 60
tags: [management-equipe, recrutement, competences, ecsf, nice, montee-en-competence, retention, culture-securite, champions]
objectives:
  - Structurer une équipe sécurité selon la taille et les besoins de l'organisation
  - Recruter sur des compétences et des comportements plutôt que sur une liste de certifications
  - Construire une matrice de compétences et un plan de montée en compétence avec l'ECSF ou le NICE Framework
  - Prévenir l'épuisement et fidéliser une équipe soumise à la pression des incidents
  - Utiliser les leviers de management qui font évoluer la culture de sécurité au-delà de la sensibilisation
---

## Introduction

Beaucoup de RSSI et de DSI sont devenus managers parce qu'ils étaient les meilleurs techniciens de leur équipe. C'est une promotion piégeuse : les qualités qui font un excellent expert, comme la maîtrise du détail ou la capacité à tout résoudre soi-même, deviennent des défauts lorsqu'il s'agit de faire réussir les autres. Le manager d'une équipe de sécurité affronte en plus des difficultés propres au domaine : des compétences rares et convoitées, une pression permanente des incidents, des astreintes, et un métier dont le succès est invisible, puisqu'il consiste à ce que rien n'arrive.

Ce chapitre traite du management des personnes : organiser l'équipe, recruter, développer les compétences, fidéliser. Il aborde ensuite la **culture de sécurité** de l'organisation entière, sous l'angle des leviers dont dispose un manager. Le programme de sensibilisation lui-même, ses niveaux et son calendrier sont détaillés dans le cours Gestion de la cybersécurité, chapitre 5.

## Théorie

### Structurer l'équipe

Une équipe sécurité complète couvre plusieurs familles d'activités. Dans une petite structure, une seule personne en couvre plusieurs ; dans un grand groupe, chacune devient un service.

<CompareTable
  titleA="Famille d'activités"
  titleB="Rôles typiques"
  rows={[
    { a: "Gouvernance, risques et conformité (GRC)", b: "Politiques, appréciation des risques, conformité réglementaire, préparation des audits, gestion des tiers, indicateurs" },
    { a: "Sécurité des projets et architecture", b: "Architectes sécurité, accompagnement des projets, revues de conception, exigences de sécurité, sécurité du cloud" },
    { a: "Opérations de sécurité", b: "Analystes SOC, gestion des vulnérabilités, administration des outils de sécurité, gestion des identités et des accès" },
    { a: "Réponse aux incidents et investigation", b: "Intervenants en réponse à incident, analystes forensiques, threat intelligence" },
    { a: "Évaluation et tests", b: "Pentesters internes, red team, revues de code, souvent complétés par des prestataires" },
    { a: "Sensibilisation et formation", b: "Chargé de sensibilisation, animation du réseau de correspondants" },
  ]}
/>

Trois principes guident l'organisation :

- **couvrir d'abord les risques majeurs** : si le rançongiciel est le premier risque, la détection, la réponse et la résilience passent avant la GRC documentaire ;
- **éviter les personnes uniques** sur une compétence critique : chaque activité essentielle doit avoir au moins un suppléant, interne ou chez un prestataire ;
- **décider ce qui est externalisé** (chapitre 4) et garder en interne la capacité à piloter les prestataires.

### Recruter

Le marché des compétences en cybersécurité est tendu dans la plupart des pays, en Europe comme en Afrique. Les études publiées chaque année par des organismes professionnels comme ISC2 font état d'un écart important entre besoins et candidats disponibles, même si les chiffres varient selon les méthodes. Pour un manager, la conséquence est pratique : il faut savoir recruter **des potentiels**, pas seulement des profils déjà parfaits.

**Une fiche de poste réaliste.** Les annonces qui exigent dix ans d'expérience, cinq certifications et la maîtrise de vingt outils pour un poste de niveau intermédiaire découragent les bons candidats, notamment ceux qui doutent d'eux-mêmes, et attirent ceux qui gonflent leur CV. Distingue les compétences **indispensables à l'embauche** de celles **acquérables en six mois**.

**Des compétences et des comportements.** Pour la plupart des postes de sécurité, les qualités les plus prédictives sont la curiosité, la rigueur, la capacité à apprendre seul, l'aisance à l'écrit et le sens du service. Elles s'évaluent mieux par une mise en situation que par une liste de diplômes.

**Un processus d'entretien structuré** :

1. un premier échange sur la motivation et le parcours ;
2. une **mise en situation** proche du poste : analyser une alerte, commenter un extrait de journal, rédiger un avis de sécurité sur un projet, expliquer un risque à un non-spécialiste ;
3. un entretien technique avec des pairs ;
4. une rencontre avec un interlocuteur métier, pour vérifier la capacité à communiquer ;
5. une décision collective à partir d'une grille de critères définie avant les entretiens, pour limiter les biais.

<TipCallout>
Les **reconversions** sont une source précieuse de talents : un administrateur système, un développeur, un contrôleur de gestion ou un juriste apportent une expérience que n'a pas un jeune diplômé en cybersécurité. Un ancien auditeur financier fera souvent un excellent profil GRC ; un administrateur réseau, un très bon analyste SOC après quelques mois de formation. Diversifier les profils réduit aussi les angles morts collectifs.
</TipCallout>

### Décrire les compétences : ECSF et NICE

Pour structurer les rôles, la formation et les parcours, deux cadres publics font référence :

- le **cadre européen des compétences en cybersécurité** de l'ENISA (*European Cybersecurity Skills Framework*, ECSF), qui décrit douze profils de rôles, par exemple *Chief Information Security Officer*, *Cyber Incident Responder*, *Cybersecurity Risk Manager*, *Penetration Tester* ou *Cybersecurity Educator*, avec leur mission, leurs livrables, leurs tâches et leurs compétences ;
- le **NICE Workforce Framework for Cybersecurity** du NIST (publication spéciale SP 800-181, révision 1), plus détaillé, qui décrit des rôles de travail par des énoncés de tâches, de connaissances et de compétences, et dont les composants sont mis à jour régulièrement.

En France, le Panorama des métiers de la cybersécurité de l'ANSSI, présenté au chapitre 1, joue un rôle comparable. Ces cadres servent à rédiger des fiches de poste cohérentes, à construire une **matrice de compétences** de l'équipe et à repérer les manques.

### Développer les compétences

La sécurité évolue trop vite pour qu'une compétence acquise reste valable longtemps sans entretien. Un plan de montée en compétence combine plusieurs leviers :

- **du temps réservé** à l'apprentissage, par exemple une demi-journée par semaine ou une part fixe du temps de travail, protégée des urgences ;
- **des formations et certifications** choisies selon le parcours de chacun, pas collectionnées : une certification a de la valeur si elle correspond à une compétence utile au poste ou au projet de carrière ;
- **la pratique** : labs, plateformes d'entraînement, exercices internes, participation à des exercices de crise, retours d'expérience après incident ;
- **le partage** : présentations internes, binômes, documentation, mentorat entre profils seniors et juniors ;
- **la rotation** : faire passer un analyste SOC quelques semaines sur un projet d'architecture, ou un profil GRC sur une investigation, élargit la vision et prépare les évolutions.

L'entretien annuel, et idéalement des points réguliers, fixent avec chacun deux ou trois objectifs de développement, mesurables et reliés aux besoins de l'équipe.

### Fidéliser et prévenir l'épuisement

Les équipes sécurité sont exposées à l'**épuisement professionnel** : astreintes, incidents la nuit et le week-end, sentiment de responsabilité sans pouvoir suffisant, travail invisible quand tout va bien et pointé du doigt quand un incident survient. Un profil compétent et épuisé partira, et la concurrence pour les talents rend son remplacement long et coûteux.

Les leviers du manager :

- **dimensionner l'astreinte** : un roulement suffisant, une compensation claire, un repos après une intervention de nuit, des procédures qui évitent de réveiller tout le monde ;
- **protéger l'équipe des urgences artificielles** : toute demande n'est pas urgente, et le manager sert de filtre ;
- **rendre visible le travail** : partager avec la direction les incidents évités, les vulnérabilités corrigées, les projets sécurisés ;
- **donner du sens** : relier le travail quotidien aux risques de l'organisation et aux personnes protégées ;
- **gérer les crises comme des marathons** : relèves organisées, durée maximale des vacations, repas, et retour d'expérience incluant la charge humaine (voir le chapitre 7) ;
- **offrir des perspectives** : évolution vers l'expertise ou vers le management, mobilité interne, projets nouveaux.

<WarningCallout>
Une culture du « héros » qui résout tout seul la crise de la nuit est dangereuse : elle épuise la personne, crée une dépendance et masque les défauts d'organisation. Le bon indicateur d'une équipe mature n'est pas le nombre de nuits blanches, c'est la capacité à traiter un incident sérieux avec des procédures, des relèves et sans dépendre d'un seul individu.
</WarningCallout>

### La culture de sécurité : les leviers du manager

La **culture de sécurité** désigne les valeurs, les croyances et les comportements partagés qui déterminent ce que les gens font réellement quand personne ne regarde. Une sensibilisation réussie en est une condition, pas un équivalent. Le cours Gestion de la cybersécurité (chapitre 5) a présenté les bases : canal de signalement simple, absence de sanction pour une erreur signalée de bonne foi, exemplarité de la direction. Du point de vue du RSSI manager, quatre leviers supplémentaires font la différence.

**La culture juste** (*just culture*). Issue de la sécurité aérienne et hospitalière, elle distingue l'**erreur humaine**, qui appelle du soutien et une amélioration du système, le **comportement à risque**, qui appelle un accompagnement, et la **violation délibérée**, qui seule appelle une sanction. Elle conditionne le signalement : personne ne signale un clic sur un lien piégé s'il craint d'être humilié.

**Le réseau de champions.** Des volontaires dans chaque direction, formés un peu plus que les autres, relaient les messages, remontent les difficultés du terrain et servent de premier contact. Ils multiplient la portée de l'équipe sécurité. Un programme de champions vit si les volontaires ont du temps reconnu par leur manager, une animation régulière et une reconnaissance visible.

**La sécurité comme service.** Une équipe sécurité qui répond vite, explique ses refus et propose une alternative est consultée tôt. Une équipe qui dit non sans explication est contournée. Le délai de réponse aux demandes des métiers est un indicateur de culture aussi important que le taux de clic sur les simulations d'hameçonnage.

**Mesurer la culture.** Au-delà des taux de participation, on observe des comportements : taux et délai de signalement des courriels suspects, nombre de demandes d'avis de sécurité spontanées des projets, nombre de dérogations demandées plutôt que de contournements découverts, résultats d'enquêtes anonymes sur la perception de la sécurité.

## Pratique

### Une matrice de compétences d'équipe

Une matrice simple, mise à jour chaque semestre, aide à repérer les fragilités. Niveaux : 0 aucun, 1 notions, 2 autonome, 3 référent.

```text
MATRICE DE COMPÉTENCES — Équipe sécurité (5 personnes) — S1 2027

Compétence                       Awa  Jean  Mireille  Paul  Kevin   Référents  Risque
Appréciation des risques (EBIOS)  3    1      2        0     1         1       moyen
Analyse d'alertes SIEM/EDR        1    3      1        2     2         1       moyen
Réponse à incident                1    3      0        2     1         1       ÉLEVÉ
Sécurité du cloud                 0    1      3        1     0         1       moyen
Gestion des identités (AD/Entra)  1    2      1        3     2         1       moyen
Conformité NIS2 / RGPD            3    0      1        0     1         1       moyen
Animation, sensibilisation        2    0      1        0     3         1       faible

# Lecture : une seule personne autonome en réponse à incident (Jean). S'il est
# absent pendant une crise, l'équipe dépend entièrement du prestataire.
# Action : former Paul au niveau 3 d'ici S2 (formation, binôme sur incidents,
# exercice de crise) ; vérifier le contrat d'astreinte du prestataire.
```

### Une grille de mise en situation pour un analyste SOC

```text
MISE EN SITUATION — Analyste SOC confirmé (45 minutes)

Matériel fourni : extrait de journaux d'authentification, alerte EDR, schéma réseau.
Consigne : « Analyse cette alerte, dis-moi ce qui s'est passé, ce que tu ferais
maintenant, et rédige trois lignes pour le RSSI. »

Critère                                         1  2  3  4   Observations
Démarche d'analyse méthodique
Exploitation correcte des journaux
Hypothèses formulées et vérifiées
Proposition de confinement proportionnée
Message au RSSI clair et sans jargon
Capacité à dire « je ne sais pas » et à chercher       # signe de maturité

# Grille définie avant les entretiens, identique pour tous les candidats.
```

## Erreurs fréquentes

- **Rester l'expert de l'équipe** : le nouveau manager reprend les dossiers techniques les plus intéressants, ne délègue pas, et devient le goulot d'étranglement. Son rôle est désormais de faire réussir les autres, et de garder une culture technique suffisante pour comprendre et arbitrer.
- **Recruter son propre clone** : une équipe de profils identiques partage les mêmes angles morts. Varie les parcours : technique, audit, développement, métier.
- **Sous-estimer l'intégration** : un nouvel arrivant laissé seul avec des accès et une documentation obsolète met des mois à devenir productif. Prévois un parcours d'accueil, un binôme et des objectifs pour les trois premiers mois.
- **Confondre formation et certification** : financer une certification sans projet d'utilisation de la compétence produit un CV plus attractif, pas une équipe plus efficace, et facilite parfois le départ.
- **Humilier publiquement les erreurs** : diffuser les noms des personnes qui ont cliqué lors d'une simulation d'hameçonnage détruit la confiance et fait chuter le signalement, qui est pourtant le comportement le plus utile.
- **Ignorer les signaux faibles d'épuisement** : retards inhabituels, irritabilité, arrêts répétés. Un point individuel régulier permet de les repérer avant le départ ou l'arrêt maladie.

## Lab — Mise en pratique

<Steps steps={[
  { title: "Dessiner une organisation", description: "Pour une entreprise de 1 500 salariés dans quatre pays d'Afrique centrale, propose l'organisation d'une équipe sécurité de huit personnes : familles d'activités couvertes, rôles, activités externalisées, suppléances." },
  { title: "Réécrire une annonce", description: "Trouve une offre d'emploi de poste sécurité aux exigences excessives (ou imagine-la) et réécris-la en séparant compétences indispensables à l'embauche et compétences acquérables en six mois." },
  { title: "Utiliser l'ECSF", description: "Consulte le profil Cybersecurity Risk Manager de l'ECSF de l'ENISA. Liste ses principales tâches et compétences, puis identifie celles que tu possèdes déjà et celles qui te manquent." },
  { title: "Construire une matrice de compétences", description: "Construis une matrice pour une équipe réelle ou fictive de quatre personnes sur huit compétences. Repère les compétences sans suppléant et propose un plan de montée en compétence sur un an." },
  { title: "Concevoir un réseau de champions", description: "Rédige la charte d'un réseau de champions sécurité : rôle, temps consacré, formation initiale, animation, reconnaissance, indicateurs de réussite." }
]} />

## À retenir

- Une équipe sécurité couvre la GRC, la sécurité des projets, les opérations, la réponse aux incidents, les tests et la sensibilisation, en commençant par les activités qui traitent les risques majeurs.
- On recrute sur des compétences et des comportements évalués en mise en situation, avec une grille définie à l'avance ; les reconversions sont une source précieuse de talents.
- L'ECSF de l'ENISA (douze profils) et le NICE Framework du NIST (SP 800-181 rév. 1) structurent rôles, fiches de poste et matrices de compétences.
- Le développement des compétences combine temps protégé, formations ciblées, pratique, partage et rotation.
- L'épuisement est un risque majeur pour une équipe sécurité : astreintes dimensionnées, filtre des urgences, visibilité du travail, perspectives.
- La culture de sécurité progresse par la culture juste, un réseau de champions, une équipe perçue comme un service, et une mesure des comportements.

## Questions de révision

1. Quelles familles d'activités une équipe sécurité doit-elle couvrir, et dans quel ordre les renforcer ?
2. Pourquoi une fiche de poste trop exigeante est-elle contre-productive ?
3. Que mesure une mise en situation que ne mesure pas un entretien classique ?
4. À quoi servent l'ECSF et le NICE Framework pour un manager ?
5. Cite quatre leviers pour prévenir l'épuisement d'une équipe soumise aux astreintes.
6. Qu'est-ce que la culture juste, et pourquoi conditionne-t-elle le signalement des incidents ?
7. Quels indicateurs permettent de mesurer une culture de sécurité au-delà des taux de participation aux formations ?
