---
title: "Injections côté serveur : commandes, SSTI, traversée de chemin, upload et XXE"
chapter: 9
course: web-security
difficulty: intermediate
duration: 75
tags: [web, command-injection, ssti, path-traversal, file-upload, xxe, rce]
ceh_modules: ["Module 14 - Hacking Web Applications"]
objectives:
  - Comprendre que l'injection ne se limite pas au SQL et touche tout interpréteur sollicité par le serveur
  - "Reconnaître et corriger l'injection de commandes OS et l'injection de template côté serveur (SSTI)"
  - "Détecter une traversée de chemin / inclusion de fichier et un upload de fichier dangereux"
  - Comprendre une attaque XXE et la neutraliser en désactivant les entités externes
  - "Appliquer la règle commune : ne jamais laisser une entrée atteindre un interpréteur sans séparation structurelle"
---

## Introduction

Le chapitre 3 a traité l'injection SQL en détail, mais l'injection est une **famille** bien plus large. Dès qu'une application passe une entrée utilisateur à un interpréteur — un shell système, un moteur de template, le système de fichiers, un parseur XML — la même confusion entre code et données peut se produire. Toutes ces failles relèvent principalement de **A05:2025 Injection (A03:2021)** ; certaines, comme la traversée de chemin ou l'upload dangereux, touchent aussi **A01:2025 Broken Access Control** ou **A02:2025 Security Misconfiguration**.

Ce chapitre regroupe les injections côté serveur les plus importantes après le SQL. Pour chacune, tu verras le mécanisme, un exemple d'entrée malveillante en contexte de lab, l'impact (souvent l'exécution de code à distance, ou **RCE**), et surtout la correction fiable. Le fil rouge est unique : une entrée ne doit jamais franchir la frontière vers un interpréteur sans séparation structurelle.

<LegalCallout>
Ces techniques se pratiquent uniquement sur les labs Nyx et les cibles d'entraînement autorisées. L'injection de commandes et le SSTI mènent fréquemment à une prise de contrôle totale du serveur : les manipuler hors d'un périmètre autorisé est une infraction pénale grave.
</LegalCallout>

## Injection de commandes OS

Une **injection de commandes** survient quand une application construit une commande système en y insérant une entrée utilisateur, puis l'exécute via un shell. Le shell interprète alors des métacaractères (`;`, `|`, `&&`, `` ` ``, `$()`) qui enchaînent ou substituent des commandes.

```php
// VULNÉRABLE : l'entrée est passée à un shell qui interprète ses métacaractères
$ip = $_GET['host'];
system("ping -c 1 " . $ip);
```

Si `host` vaut `10.10.0.5; id`, le shell exécute `ping` puis la commande `id`. Les séparateurs les plus courants s'illustrent ainsi en lab :

```text
# Enchaînement et séparateurs (cible de lab uniquement)
10.10.0.5; id          -> exécute ping puis id (séquentiel)
10.10.0.5 && whoami     -> whoami si ping réussit
10.10.0.5 | whoami      -> redirige la sortie vers whoami
10.10.0.5 $(hostname)   -> substitution de commande
```

Dans Burp, l'échange observé sur la page « diagnostic réseau » du lab ressemble à ceci : la sortie de la commande injectée apparaît directement sous celle de `ping`.

```http
POST /diagnostic HTTP/1.1
Host: 10.10.0.10
Content-Type: application/x-www-form-urlencoded

host=10.10.0.5%3B+id
```

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<pre>PING 10.10.0.5 (10.10.0.5) 56(84) bytes of data.
64 bytes from 10.10.0.5: icmp_seq=1 ttl=64 time=0.08 ms
uid=33(www-data) gid=33(www-data) groups=33(www-data)</pre>
```

La ligne `uid=33(www-data)` est la preuve de concept minimale à consigner dans le rapport : elle démontre l'exécution sans rien modifier sur le serveur, et indique en prime l'identité du processus web (d'où l'intérêt de le faire tourner avec un compte sans privilège).

Quand aucune sortie n'est renvoyée, l'injection est dite **aveugle** : on confirme l'exécution par un effet de bord observable, typiquement un délai (`; sleep 5`) ou une requête réseau sortante vers un serveur d'écoute contrôlé (détection hors bande, par exemple via Burp Collaborator en édition Professional).

L'injection de commandes n'est pas qu'un sujet de lab. La vulnérabilité **Shellshock** (CVE-2014-6271), découverte en 2014, permettait d'injecter des commandes via des variables d'environnement interprétées par le shell Bash, exposant d'innombrables serveurs web dont les scripts CGI passaient des en-têtes HTTP au shell. Elle illustre parfaitement le principe : une donnée extérieure (un en-tête `User-Agent`) atteignait un interpréteur de commandes sans séparation.

### Corriger : éviter le shell

La correction fiable n'est pas de filtrer les métacaractères — leur liste est longue et dépend du shell — mais d'**éviter complètement le shell** en appelant le programme directement avec ses arguments sous forme de liste. L'entrée devient alors un argument inerte, jamais réinterprété.

```python
# VULNÉRABLE : shell=True fait passer la chaîne par /bin/sh
subprocess.run(f"ping -c 1 {hote}", shell=True)

# CORRIGÉ : liste d'arguments, aucun shell, l'entrée est un argument littéral
subprocess.run(["ping", "-c", "1", hote])
```

```javascript
// VULNÉRABLE : exec interprète une ligne de shell complète
child_process.exec(`ping -c 1 ${hote}`)

// CORRIGÉ : execFile sépare le programme de ses arguments
child_process.execFile("ping", ["-c", "1", hote])
```

<WarningCallout>
`shell=True` en Python, `child_process.exec` en Node.js ou `Runtime.exec` mal utilisé en Java sont des signaux d'alerte en revue de code. La règle : utiliser une API qui prend le programme et un **tableau d'arguments** séparés (`execFile`, `subprocess.run([...])`), et valider l'entrée contre une liste blanche quand sa forme est connue (une adresse IP, par exemple).
</WarningCallout>

## Injection de template côté serveur (SSTI)

Les moteurs de template (Jinja2 en Python, Twig en PHP, Freemarker en Java, Thymeleaf) génèrent du HTML en évaluant des expressions dans un gabarit. Une **SSTI** (Server-Side Template Injection) survient quand une entrée utilisateur est concaténée dans le **gabarit lui-même** au lieu d'être passée comme simple variable à afficher. L'entrée est alors évaluée comme une expression du moteur.

```python
# VULNÉRABLE : l'entrée est injectée dans la source du template
template = f"<h1>Bonjour {nom}</h1>"
return render_template_string(template)

# CORRIGÉ : l'entrée est une variable, le gabarit reste fixe
return render_template_string("<h1>Bonjour {{ nom }}</h1>", nom=nom)
```

La détection classique consiste à soumettre une expression mathématique simple : si `{{7*7}}` (Jinja2, Twig) renvoie `49`, l'entrée est évaluée par le moteur. Le payload de confirmation varie selon le moteur (`${7*7}` en Freemarker, `#{7*7}` dans certains), ce qui aide aussi à l'identifier.

<CehCallout>
La gravité d'une SSTI vient de ce qu'un moteur de template donne souvent accès à des objets du langage hôte. En Jinja2, une expression peut remonter la hiérarchie des objets Python jusqu'à atteindre des primitives d'exécution, menant à une RCE complète. Retiens le principe pour l'examen : `{{7*7}}` renvoyant `49` confirme la SSTI, et son impact typique est l'exécution de code sur le serveur.
</CehCallout>

La correction tient en deux règles. D'abord, **ne jamais construire un gabarit à partir d'une entrée** : les données utilisateur sont toujours passées comme variables à un template fixe, où le moteur les échappe automatiquement. Ensuite, si une logique exige vraiment des gabarits fournis par l'utilisateur (cas rare, par exemple un éditeur d'e-mails personnalisables), utiliser un moteur en **bac à sable** (sandbox) aux capacités strictement limitées, en sachant que ces bacs à sable ont déjà été contournés. La distinction à garder en tête est celle entre une **injection de template** (le gabarit lui-même est altéré, côté serveur, d'où la RCE) et un simple XSS (du HTML injecté, exécuté côté client, voir chapitre 4) : confondre les deux conduit à appliquer la mauvaise défense.

## Traversée de chemin et inclusion de fichier

Une **traversée de chemin** (path traversal, ou directory traversal) survient quand une application construit un chemin de fichier à partir d'une entrée utilisateur sans la contraindre à un répertoire autorisé. Les séquences `../` permettent de remonter l'arborescence et de lire des fichiers hors de la zone prévue.

```text
# Fonctionnalité légitime : télécharger un document par son nom
GET /download?file=rapport.pdf

# Traversée : remonter vers un fichier système (lab)
GET /download?file=../../../../etc/passwd
```

Plusieurs contournements historiques méritent d'être connus pour les reconnaître en défense : l'**encodage URL** (`%2e%2e%2f` pour `../`), le double encodage (`%252e`), les variantes Windows avec `..\`, et le **null byte** `%00` qui, sur de vieilles piles PHP, tronquait une extension ajoutée par le code (`fichier%00.pdf`) — corrigé depuis longtemps mais emblématique. Quand le fichier lu est ensuite **interprété** (inclusion de fichier, ou LFI en PHP via `include`), l'impact dépasse la simple lecture et peut aller jusqu'à l'exécution de code.

```php
// VULNÉRABLE : include avec une entrée non contrôlée (LFI)
include($_GET['page'] . ".php");

// CORRIGÉ : liste blanche de pages autorisées
$pages = ["accueil", "contact", "aide"];
$page = in_array($_GET['page'], $pages, true) ? $_GET['page'] : "accueil";
include($page . ".php");
```

<AuditCallout>
La défense fiable contre la traversée de chemin est la **canonicalisation** : résoudre le chemin absolu réel (en Python `os.path.realpath`, en Java `getCanonicalPath`) puis **vérifier qu'il reste à l'intérieur du répertoire autorisé** avant tout accès. Compléter par une liste blanche d'identifiants de fichiers et un stockage hors de l'arborescence web. Ce contrôle d'accès aux fichiers relève aussi de A01:2025 Broken Access Control.
</AuditCallout>

La même règle s'écrit en quelques lignes en Python :

```python
# Lecture d'un fichier confinée à un répertoire autorisé
from pathlib import Path

BASE = Path("/srv/app/documents").resolve()

def lire_document(nom: str) -> bytes:
    chemin = (BASE / nom).resolve()          # résout les ../, liens symboliques et chemins absolus
    if not chemin.is_relative_to(BASE):      # le chemin final doit rester sous BASE (Python 3.9+)
        raise PermissionError("Accès refusé")
    return chemin.read_bytes()
```

Note que la vérification porte sur le chemin **après** résolution : filtrer la chaîne `../` avant résolution est contournable par les encodages et les variantes évoqués plus haut, et un nom absolu comme `/etc/passwd` remplacerait même entièrement `BASE` lors de la concaténation.

## Upload de fichiers dangereux

Une fonctionnalité d'upload mal sécurisée permet de déposer un fichier exécutable (un script serveur) puis de l'appeler, ce qui donne une exécution de code. Les contrôles naïfs échouent souvent :

<CompareTable
  titleA="Contrôle naïf"
  titleB="Contournement"
  rows={[
    { a: "Vérifier l'extension par liste noire", b: "Extensions alternatives (.php5, .phtml, .php.jpg selon la config serveur)" },
    { a: "Se fier au Content-Type déclaré", b: "L'en-tête Content-Type est fourni par le client et falsifiable" },
    { a: "Vérifier les octets d'en-tête (magic bytes)", b: "Un polyglotte : un fichier à en-tête d'image valide contenant aussi du code" },
    { a: "Interdire une seule extension", b: "Double extension ou casse (fichier.Php) selon la configuration" },
  ]}
/>

La défense combine plusieurs mesures, car aucune seule ne suffit : **liste blanche** d'extensions et de types réellement attendus, validation du contenu réel, **renommage** du fichier avec un identifiant généré (jamais le nom fourni), stockage **hors de la racine web** ou sur un domaine distinct servant les fichiers en pièce jointe, et retrait de toute permission d'exécution sur le répertoire de dépôt.

<WarningCallout>
Le danger maximal d'un upload n'est pas le fichier lui-même mais le fait qu'il soit **servi et interprété** par le serveur. Stocker les fichiers déposés dans un répertoire où le moteur applicatif n'exécute rien (ou sur un stockage objet dédié) neutralise l'essentiel du risque, même si un fichier malveillant passe la validation.
</WarningCallout>

## XXE : entités externes XML

Une **XXE** (XML External Entity) exploite un parseur XML configuré pour résoudre les **entités externes**. Un document XML peut déclarer une entité qui pointe vers un fichier local ou une URL ; si le parseur la résout, l'attaquant lit des fichiers du serveur ou provoque des requêtes sortantes (un SSRF, voir chapitre 7).

```xml
<!-- Document XML de lab déclarant une entité externe vers un fichier -->
<?xml version="1.0"?>
<!DOCTYPE donnees [ <!ENTITY xxe SYSTEM "file:///etc/passwd"> ]>
<donnees>&xxe;</donnees>
```

Quand le contenu lu n'est pas renvoyé dans la réponse, l'attaque devient **hors bande** (OOB) : l'entité pointe vers un serveur contrôlé pour exfiltrer la donnée via une requête réseau. L'impact typique inclut la lecture de fichiers, le SSRF et parfois un déni de service (l'« attaque du milliard de rires »).

```java
// CORRIGÉ : désactiver les DTD et entités externes sur le parseur
factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
factory.setFeature("http://xml.org/sax/features/external-general-entities", false);
factory.setXIncludeAware(false);
```

<AuditCallout>
La défense contre XXE est simple et radicale : **désactiver la résolution des DTD et des entités externes** dans la configuration du parseur XML (la propriété `disallow-doctype-decl` couvre l'essentiel). Beaucoup de bibliothèques modernes le font par défaut, mais il faut le vérifier. Préférer des formats plus simples comme JSON quand le XML n'est pas nécessaire réduit la surface.
</AuditCallout>

## Angle offensif et défensif

<AttackDefenseTable rows={[
  { phase: "Injection de commandes", attack: "Enchaîner des commandes via des métacaractères du shell", defense: "Appeler le programme sans shell, avec un tableau d'arguments (execFile, subprocess.run([...]))" },
  { phase: "SSTI", attack: "Faire évaluer une expression du moteur de template", defense: "Passer les données en variables d'un gabarit fixe, jamais construire le gabarit" },
  { phase: "Traversée de chemin", attack: "Remonter l'arborescence avec ../ et des encodages", defense: "Canonicaliser et vérifier l'appartenance au répertoire, liste blanche" },
  { phase: "Upload", attack: "Déposer puis faire exécuter un script serveur", defense: "Liste blanche, renommage, stockage hors racine web sans exécution" },
  { phase: "XXE", attack: "Déclarer une entité externe lisant un fichier ou émettant une requête", defense: "Désactiver DTD et entités externes dans le parseur XML" },
]} />

## Erreurs fréquentes

Le débutant croit que seul le SQL est concerné par l'injection et néglige les autres interpréteurs. Il tente de filtrer les métacaractères d'un shell au lieu d'éviter le shell, et voit la liste noire contournée. Il teste une SSTI sans comprendre qu'elle mène souvent à une RCE, sous-estimant l'impact. Il vérifie l'extension d'un upload sans en contrôler l'exécution ni le stockage. Enfin, il oublie que la plupart des parseurs XML anciens résolvent les entités externes par défaut, laissant une XXE béante dans une fonctionnalité jugée anodine.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell) et navigateur de test (observation, exploitation guidée et correction), cible `10.10.0.10`

<Steps steps={[
  { title: "Repérer une exécution de commande", description: "Sur une fonctionnalité de type ping, teste un séparateur sur la cible de lab et observe si une seconde commande s'exécute.", code: "curl \"http://10.10.0.10/ping?host=127.0.0.1;id\"" },
  { title: "Corriger l'injection de commandes", description: "Réécris l'appel système pour supprimer le shell et passer un tableau d'arguments, puis vérifie que le séparateur n'a plus d'effet." },
  { title: "Confirmer une SSTI", description: "Soumets une expression mathématique du moteur dans un champ réfléchi et vérifie si elle est évaluée.", code: "curl \"http://10.10.0.10/hello?name=%7B%7B7*7%7D%7D\"" },
  { title: "Tester une traversée de chemin", description: "Sur une fonctionnalité de téléchargement, remplace le nom de fichier par une séquence de remontée et observe si un fichier hors zone est servi.", code: "curl \"http://10.10.0.10/download?file=../../../../etc/passwd\"" },
  { title: "Durcir un upload", description: "Mets en place une liste blanche d'extensions, un renommage par identifiant généré et un stockage hors racine web sans droit d'exécution." },
  { title: "Neutraliser une XXE", description: "Dans le code de traitement XML, désactive la déclaration de DTD et les entités externes, puis reteste un document à entité externe pour confirmer qu'elle n'est plus résolue." },
  { title: "Documenter chaque correction", description: "Pour chaque faille, note la cause, la correction appliquée et le test de non-régression, en vue du rapport du chapitre 8." },
]} />

## À retenir

- L'injection dépasse le SQL : tout interpréteur sollicité avec une entrée non séparée (shell, template, système de fichiers, parseur XML) est exposé (A05:2025 Injection).
- L'injection de commandes se corrige en évitant le shell et en passant un tableau d'arguments, pas en filtrant des métacaractères.
- Une SSTI se confirme avec `{{7*7}}` → `49` et mène souvent à une RCE ; la défense est de ne jamais construire un gabarit à partir d'une entrée.
- La traversée de chemin se neutralise par canonicalisation et vérification d'appartenance au répertoire autorisé ; elle touche aussi A01:2025.
- Un upload sûr repose sur liste blanche, renommage et stockage hors racine web sans exécution.
- Une XXE se supprime en désactivant DTD et entités externes dans le parseur XML.

## Questions de révision

1. Pourquoi l'injection de commandes se corrige-t-elle mieux en évitant le shell qu'en filtrant les métacaractères ?
2. Comment confirme-t-on une injection de commandes aveugle, sans sortie renvoyée ?
3. Qu'est-ce qu'une SSTI, et pourquoi `{{7*7}}` renvoyant `49` la confirme-t-il ?
4. Quelle est la différence entre une traversée de chemin (lecture) et une inclusion de fichier (LFI) ?
5. Pourquoi se fier au Content-Type déclaré d'un upload est-il insuffisant, et que faut-il faire à la place ?
6. En quoi consiste une attaque XXE, et quelle configuration du parseur la neutralise ?
7. Quel principe commun relie l'injection SQL, de commandes, de template et XXE ?
