---
title: Formats de fichiers courants et leur structure interne
chapter: 2
course: fichiers-bdd
difficulty: beginner
duration: 55
tags: [formats-fichiers, magic-bytes, forensics, encodage, pdf, office, polyglotte, entropie]
ceh_modules: ["Module 7 - Malware Threats", "Module 14 - Hacking Web Applications"]
objectives:
  - Identifier le vrai type d'un fichier grâce à sa signature (magic bytes) avec file et xxd
  - Distinguer formats texte et formats binaires, et comprendre encodage et boutisme
  - Décrire la structure interne de formats courants (PNG, ZIP et Office, PDF, ELF et PE, SQLite)
  - Expliquer les abus classiques des formats (fausse extension, polyglotte, macros, désérialisation)
  - Mesurer l'entropie d'un fichier pour repérer un contenu chiffré ou compressé
  - Valider correctement un fichier téléversé par un utilisateur
---

## Introduction

Le chapitre précédent a montré comment le système de fichiers range les fichiers et leurs métadonnées. Il ne dit rien de ce que contient un fichier : pour le noyau, un fichier n'est qu'une suite d'octets. C'est le **format** qui donne un sens à ces octets, c'est-à-dire la convention qu'une application suit pour les écrire et les relire. Une image PNG, un document Word, un exécutable Windows ou une base SQLite ne sont, sur le disque, que des octets organisés selon des règles précises.

Pourquoi est-ce important concrètement en sécurité ? Parce que presque toutes les attaques passent, à un moment, par un fichier. Une pièce jointe de phishing qui se fait passer pour une facture, un formulaire de téléversement qui accepte un script déguisé en image, un PDF piégé qui exploite un lecteur vulnérable, un document Office avec une macro : à chaque fois, l'attaquant joue sur l'écart entre ce que le fichier **prétend** être et ce qu'il **est** réellement. Côté défense, l'analyste DFIR identifie et récupère des fichiers sans se fier à leur nom (file carving, cours Forensics & DFIR, chapitre 4), et le développeur doit valider un fichier reçu sans se laisser tromper.

À la fin de ce chapitre, tu sauras identifier le vrai type d'un fichier par sa signature, lire un en-tête en hexadécimal, distinguer texte et binaire, décrire la structure de quelques formats majeurs, reconnaître les abus classiques (fausse extension, polyglotte, macro, désérialisation), mesurer l'entropie d'un fichier, et proposer une validation robuste d'un téléversement. Ce dernier point prépare directement la suite du cours : un fichier SQLite, que tu vas disséquer ici, est déjà une base de données relationnelle.

## La signature de fichier (magic bytes)

### Le principe

La plupart des formats binaires commencent par une courte séquence d'octets fixe, appelée **signature** ou **magic bytes** (on parle aussi de « nombre magique »). Elle permet à un programme de vérifier en quelques octets qu'il a bien affaire au format attendu. Un fichier PNG commence toujours par les huit octets `89 50 4E 47 0D 0A 1A 0A`, quel que soit son nom. Le système d'exploitation, lui, se fie souvent à l'**extension** (`.png`, `.pdf`) pour choisir l'application qui ouvrira le fichier : or l'extension n'est qu'une partie du nom, modifiable à volonté et sans aucun effet sur le contenu.

<CehCallout>
Rappel du cours Forensics & DFIR (chapitre 4, file carving) : c'est la signature, et non l'extension, qui identifie fiablement le vrai type d'un fichier. Les outils de carving comme PhotoRec ou foremost parcourent un disque brut à la recherche de ces signatures d'en-tête (et parfois de fin de fichier) pour reconstituer des fichiers supprimés dont le nom a disparu. Pour l'examen, retiens au moins les signatures de PNG, JPEG, PDF, ZIP et des exécutables Windows (MZ) et Linux (ELF).
</CehCallout>

### Les signatures à connaître

| Format | Octets (hexadécimal) | Lecture ASCII | Remarque |
| --- | --- | --- | --- |
| PNG | `89 50 4E 47 0D 0A 1A 0A` | `.PNG....` | Le premier octet non ASCII détecte un transfert en mode texte |
| JPEG | `FF D8 FF` | non imprimable | Se termine par `FF D9` |
| GIF | `47 49 46 38 39 61` | `GIF89a` | Ou `GIF87a` pour l'ancienne version |
| PDF | `25 50 44 46 2D` | `%PDF-` | Suivi de la version, par exemple `%PDF-1.7` ou `%PDF-2.0` |
| ZIP | `50 4B 03 04` | `PK..` | Aussi DOCX, XLSX, PPTX, ODT, JAR, APK : ce sont des archives ZIP |
| OLE2 (Office ancien) | `D0 CF 11 E0 A1 B1 1A E1` | non imprimable | DOC, XLS, PPT, MSI, fichiers MSG d'Outlook |
| Exécutable Windows (PE) | `4D 5A` | `MZ` | Initiales de Mark Zbikowski, ingénieur de MS-DOS |
| Exécutable Linux (ELF) | `7F 45 4C 46` | `.ELF` | Binaires, bibliothèques `.so`, modules noyau |
| gzip | `1F 8B` | non imprimable | Archives `.gz`, `.tgz` |
| SQLite 3 | `53 51 4C 69 74 65 20 66 6F 72 6D 61 74 20 33 00` | `SQLite format 3` | Seize octets, terminés par un octet nul |
| Script | `23 21` | `#!` | Le « shebang » indique l'interpréteur à utiliser |

Tous les formats n'ont pas de signature. Un fichier texte brut, un CSV ou un JSON n'en ont aucune : `file` les reconnaît alors par heuristique, en analysant les caractères présents. C'est pour cela que l'identification d'un format texte est moins fiable que celle d'un format binaire.

### Identifier un fichier en pratique

La commande `file` s'appuie sur la bibliothèque **libmagic** et sa base de signatures. Elle lit le début du fichier, et parfois d'autres positions, sans jamais tenir compte de l'extension. La commande `xxd` affiche les octets bruts en hexadécimal, ce qui permet de vérifier soi-même.

```bash
# Le nom ment, la signature non
cp image.png facture.pdf
file facture.pdf            # répond : PNG image data, 1 x 1, 8-bit grayscale
xxd -l 16 facture.pdf       # affiche les 16 premiers octets
file --mime-type facture.pdf   # répond : image/png (format utile pour un script)
```

```text
00000000: 8950 4e47 0d0a 1a0a 0000 000d 4948 4452  .PNG........IHDR
```

Lisons cette ligne. À gauche, `00000000` est la position (offset) du premier octet affiché, en hexadécimal. Au centre, les octets groupés par deux : `89 50 4E 47 0D 0A 1A 0A` est la signature PNG, puis `00 00 00 0D` annonce un bloc de 13 octets nommé `IHDR` (l'en-tête de l'image, qui contient largeur et hauteur). À droite, la traduction ASCII, où chaque octet non imprimable est remplacé par un point. Prendre l'habitude de lire cette colonne permet de repérer instantanément `MZ`, `PK`, `%PDF` ou `SQLite format 3`.

<WarningCallout>
Renommer un exécutable malveillant en `.jpg` ou en `.pdf` ne change ni sa signature ni son comportement à l'exécution. Windows masque par défaut les extensions connues : `facture.pdf.exe` s'affiche alors `facture.pdf`. Une variante utilise le caractère Unicode de forçage droite-à-gauche (U+202E) pour inverser visuellement la fin d'un nom, de sorte qu'un `.exe` paraisse se terminer par `.pdf`. MITRE ATT&CK référence ces ruses sous T1036.007 (Double File Extension), T1036.002 (Right-to-Left Override) et T1036.008 (Masquerade File Type). Elles se combinent souvent au phishing (cours Psychologie & Ingénierie Sociale, chapitre 3).
</WarningCallout>

## Formats texte et formats binaires

### Deux philosophies

Un **format texte** stocke ses données sous forme de caractères lisibles : CSV, JSON, XML, YAML, HTML, code source, fichiers de configuration. Un **format binaire** stocke des valeurs dans leur représentation machine : un entier sur quatre octets, un nombre flottant, une image compressée.

<CompareTable
  titleA="Format texte"
  titleB="Format binaire"
  rows={[
    { a: "Lisible directement par un humain (CSV, JSON, XML, code source)", b: "Nécessite un décodage spécifique pour être interprété (images, exécutables, bases de données)" },
    { a: "Modifiable avec un simple éditeur de texte", b: "Modification nécessitant généralement un outil dédié ou un éditeur hexadécimal" },
    { a: "Plus volumineux à information égale : le nombre 4000000000 occupe 10 caractères", b: "Plus compact : le même entier tient sur 4 octets" },
    { a: "Souvent sans signature, identifié par heuristique", b: "Généralement doté d'une signature et d'un en-tête structuré" },
    { a: "Analyse simple mais ambiguë (séparateurs, échappements, encodages)", b: "Analyse plus complexe, source historique de nombreuses vulnérabilités de parseurs" },
  ]}
/>

<TipCallout>
Rappel du cours Python pour la Data Science (chapitre 3) : Pandas charge directement des formats texte structurés comme le CSV ou le JSON, tandis que des formats binaires en colonnes comme Parquet offrent de bien meilleures performances et une compression efficace sur de très grands volumes, au prix d'une lisibilité humaine directe perdue.
</TipCallout>

### L'encodage des caractères

Même un fichier texte est binaire au fond : chaque caractère est codé par un ou plusieurs octets selon un **encodage**. L'ASCII code 128 caractères sur un octet, sans accents. L'**UTF-8**, devenu l'encodage dominant du web, code les caractères ASCII sur un octet et les autres sur deux à quatre octets : le « é » devient `C3 A9`. L'UTF-16, utilisé en interne par Windows, code la plupart des caractères sur deux octets. Un fichier peut commencer par une marque d'ordre des octets, le **BOM** : `EF BB BF` pour UTF-8, `FF FE` pour UTF-16 little-endian.

```bash
printf 'café\n' | xxd
```

```text
00000000: 6361 66c3 a90a                           caf...
```

Les quatre lettres occupent cinq octets, car `é` en prend deux ; le `0A` final est le saut de ligne Unix (LF). Sous Windows, une fin de ligne est `0D 0A` (CRLF), ce qui explique certains scripts Bash qui échouent avec une erreur `\r` incompréhensible après avoir été édités sous Windows. Un texte affiché « cafÃ© » est le symptôme classique d'un texte UTF-8 relu comme du Latin-1.

### Le boutisme (endianness)

Un entier de plusieurs octets peut être rangé dans deux ordres. En **little-endian**, utilisé par les processeurs x86 et ARM dans leur mode courant, l'octet de poids faible vient en premier : la valeur `0x12345678` est stockée `78 56 34 12`. En **big-endian**, dit aussi ordre réseau, l'octet de poids fort vient en premier : `12 34 56 78`. PNG et les protocoles réseau utilisent le big-endian, les formats PE et la plupart des structures Windows le little-endian. Lire un champ dans le mauvais ordre donne une valeur absurde : c'est une erreur très fréquente quand on décode un en-tête à la main.

## La structure interne de quelques formats majeurs

Un format binaire suit presque toujours le même plan : une **signature**, un **en-tête** décrivant le contenu (taille, version, nombre d'éléments), un **corps** organisé en blocs, et parfois une **table d'index** ou un marqueur de fin. Connaître ce plan pour quelques formats suffit à raisonner sur tous les autres.

```mermaid
flowchart LR
    A["Signature (magic bytes)"] --> B["En-tête : version, tailles, décalages"]
    B --> C["Corps : blocs ou objets"]
    C --> D["Index ou table de références"]
    D --> E["Marqueur de fin (selon le format)"]
```

### PNG : une suite de blocs typés

Après sa signature, un PNG est une suite de **chunks** : chacun contient sa longueur sur quatre octets (big-endian), un type de quatre lettres (`IHDR`, `IDAT`, `IEND`…), les données, puis une somme de contrôle CRC-32. Le bloc `IHDR` vient en premier, `IEND` termine le fichier. Des blocs textuels (`tEXt`, `iTXt`) peuvent porter des métadonnées, et tout octet placé après `IEND` est ignoré par les visionneuses : c'est une cachette simple pour de la stéganographie rudimentaire.

### ZIP, et donc Office, Java et Android

Le format ZIP a une particularité décisive : il se lit **par la fin**. Son répertoire central, qui liste les fichiers de l'archive, se trouve à la fin du fichier, et l'outil de décompression le cherche en remontant depuis la fin. Conséquence : on peut placer des données arbitraires **avant** une archive ZIP sans l'empêcher de s'ouvrir.

Un très grand nombre de formats sont en réalité des archives ZIP. Un document Word moderne (`.docx`) est une archive contenant des fichiers XML : `[Content_Types].xml`, `word/document.xml`, les métadonnées dans `docProps/core.xml` (auteur, dates), et, pour un document avec macros (`.docm`), un fichier `vbaProject.bin`. Il en va de même pour XLSX, PPTX, les documents LibreOffice, les archives Java (JAR) et les applications Android (APK).

```bash
unzip -l rapport.docx        # liste le contenu de l'archive
unzip -p rapport.docx docProps/core.xml   # affiche les métadonnées (auteur, dates)
```

Les anciens formats Office (DOC, XLS, PPT) utilisent un autre conteneur, OLE2, sorte de mini système de fichiers dans un fichier, reconnaissable à sa signature `D0 CF 11 E0`. Les outils comme `olevba` (suite oletools) extraient les macros des deux familles.

<WarningCallout>
Les macros VBA ont été pendant des années le premier vecteur d'infection par pièce jointe (Emotet, Qakbot). Depuis 2022, Microsoft bloque par défaut les macros des fichiers portant la « marque du Web », le flux `Zone.Identifier` vu au chapitre 1. Les attaquants se sont alors reportés sur d'autres conteneurs : images ISO, archives, raccourcis LNK, fichiers OneNote. Le principe reste identique : faire exécuter du code à partir d'un fichier présenté comme un simple document.
</WarningCallout>

### PDF : un format texte et binaire, presque un programme

Un PDF commence par `%PDF-` suivi de la version (la norme actuelle est l'ISO 32000-2, PDF 2.0). Il contient ensuite des **objets** numérotés (`1 0 obj … endobj`) : pages, polices, images, flux compressés. Une **table de références croisées** (`xref`) indique la position de chaque objet, puis un **trailer** désigne l'objet racine, et le fichier se termine par `%%EOF`. Un PDF peut être modifié par **mise à jour incrémentale** : les nouveaux objets sont ajoutés à la fin, avec un nouveau `xref` et un nouveau `%%EOF`. Plusieurs `%%EOF` dans un même fichier signalent donc des versions successives, parfois récupérables en forensique.

Le PDF est aussi un format riche, ce qui en fait une surface d'attaque. Certains mots-clés méritent une attention particulière lors d'une analyse : `/JavaScript` et `/JS` (code JavaScript embarqué), `/OpenAction` et `/AA` (actions automatiques à l'ouverture), `/Launch` (lancement d'un programme), `/EmbeddedFile` (fichier joint). Les outils `pdfid` et `pdf-parser` de Didier Stevens comptent et extraient ces éléments sans exécuter le document. La complexité du format explique la longue liste de vulnérabilités des lecteurs PDF.

### ELF et PE : les exécutables

Un exécutable Linux au format **ELF** commence par `7F 45 4C 46`, puis un en-tête indique l'architecture (x86-64, ARM), le point d'entrée et la position des tables de sections et de segments. Un exécutable Windows au format **PE** commence par l'en-tête historique MS-DOS `MZ`, qui contient à la position `0x3C` le décalage vers la véritable signature `PE\0\0`. Les sections (`.text` pour le code, `.data` pour les données, `.rsrc` pour les ressources) et la table des imports, qui liste les fonctions Windows appelées, sont au cœur de l'analyse statique de malware.

```bash
file /bin/ls
readelf -h /bin/ls | head -12    # en-tête ELF : classe, boutisme, architecture, point d'entrée
```

### SQLite : une base de données dans un fichier

Le format SQLite fait le lien avec le chapitre suivant. Une base SQLite entière (tables, index, schéma) tient dans **un seul fichier** qui commence par la chaîne `SQLite format 3` suivie d'un octet nul. L'en-tête de 100 octets donne ensuite la taille des pages, puis le fichier est découpé en pages contenant des arbres B. Les navigateurs (historique de Firefox et de Chrome), les messageries mobiles et de nombreuses applications stockent leurs données dans ce format, ce qui en fait l'une des sources de preuves les plus fréquentes en forensique. Des enregistrements supprimés subsistent souvent dans les pages libres ou dans le fichier journal `-wal` voisin, jusqu'à leur réécriture.

## Quand le format devient une arme

### Les fichiers polyglottes

Un **polyglotte** est un fichier valide dans deux formats à la fois. Puisqu'un PNG ignore ce qui suit `IEND` et qu'un ZIP se lit par la fin, la simple concaténation d'une image et d'une archive produit un fichier qui s'affiche comme une image et s'ouvre comme une archive. D'autres combinaisons existent (GIF et JavaScript, PDF et ZIP, JPEG et archive JAR). Un filtre qui vérifie seulement la signature d'en-tête sera satisfait, alors que le fichier transporte autre chose. C'est l'une des raisons pour lesquelles une validation robuste **réencode** les images au lieu de simplement vérifier leur en-tête.

### Le CSV et l'injection de formules

Même un format aussi simple que le CSV est piégeable. Si une cellule commence par `=`, `+`, `-` ou `@`, un tableur comme Excel ou LibreOffice Calc peut l'interpréter comme une **formule**. Une application qui exporte en CSV des données saisies par des utilisateurs (un nom, un commentaire) peut ainsi livrer à un administrateur un fichier contenant une formule malveillante, capable d'exfiltrer des données ou de déclencher un avertissement trompeur. On parle d'**injection CSV** ou de formula injection (CWE-1236). La correction consiste à préfixer d'une apostrophe les cellules qui commencent par l'un de ces caractères lors de l'export. Le CSV reste aussi fragile par construction : une valeur contenant une virgule, un guillemet ou un saut de ligne doit être entourée de guillemets, et les implémentations ne s'accordent pas toujours sur ces règles.

### La désérialisation : quand lire un fichier exécute du code

Certains formats ne décrivent pas seulement des données, mais des **objets** que le programme reconstruit en mémoire. Le module `pickle` de Python, la sérialisation native de Java ou de PHP, et le chargement YAML non sécurisé peuvent exécuter du code au moment même de la lecture. Charger un fichier `pickle` reçu d'un tiers revient à exécuter un programme inconnu. La règle est simple : ne jamais désérialiser une donnée non fiable avec un format capable d'instancier des objets arbitraires, et préférer des formats de données purs (JSON validé par un schéma, `yaml.safe_load` en Python). Cette catégorie de faille relève de A08:2025 (Software or Data Integrity Failures) dans l'OWASP Top 10.

### Les métadonnées qui trahissent

Les formats embarquent souvent plus d'informations que leur auteur ne le croit. Une photo JPEG contient des métadonnées **EXIF** : modèle d'appareil, date de prise de vue, et parfois coordonnées GPS. Un document Office ou un PDF conserve le nom de l'auteur, le logiciel utilisé, les dates de création et de modification. Pour un analyste OSINT, ces métadonnées sont une mine ; pour une organisation, une fuite à maîtriser avant toute publication. L'outil `exiftool` lit et supprime ces métadonnées sur la plupart des formats.

<AttackDefenseTable rows={[
  { phase: "Leurre", attack: "Exécutable renommé en .pdf, double extension ou caractère RLO (T1036)", defense: "Afficher les extensions, vérifier la signature avec file, bloquer les exécutables en pièce jointe" },
  { phase: "Exécution", attack: "Document Office avec macro ou PDF avec /OpenAction et JavaScript", defense: "Blocage des macros issues d'Internet, analyse avec olevba et pdfid, lecteurs à jour" },
  { phase: "Contournement de filtre", attack: "Fichier polyglotte image et archive téléversé sur un site", defense: "Réencoder les images, refuser tout contenu non conforme, stocker hors de la racine web" },
  { phase: "Injection", attack: "Formule =… injectée dans un export CSV", defense: "Préfixer d'une apostrophe les cellules commençant par =, +, - ou @" },
  { phase: "Exécution différée", attack: "Fichier pickle ou objet sérialisé malveillant", defense: "Ne jamais désérialiser une donnée non fiable, formats de données purs validés par schéma" },
  { phase: "Fuite d'information", attack: "Collecte des métadonnées EXIF, auteur et logiciel des documents publiés", defense: "Nettoyer les métadonnées avant publication (exiftool -all=)" },
]} />

## L'entropie : repérer le chiffré et le compressé

L'**entropie de Shannon** mesure le désordre d'une suite d'octets, entre 0 et 8 bits par octet. Un texte en français tourne autour de 4 à 5 : certaines lettres sont bien plus fréquentes que d'autres. Un fichier compressé ou chiffré approche 8 : tous les octets y sont quasiment équiprobables. Cette mesure simple rend de grands services. Un exécutable dont une section a une entropie proche de 8 est probablement **packé** ou chiffré, une technique courante pour masquer un malware à l'analyse statique. Pendant une attaque par rançongiciel, des fichiers dont l'entropie bondit soudain trahissent un chiffrement en cours, ce que certains EDR surveillent. L'outil `binwalk -E` trace l'entropie le long d'un fichier, et `binwalk` sans option recherche des signatures connues à l'intérieur, par exemple un système de fichiers caché dans un firmware.

## Valider un fichier téléversé

Le formulaire de téléversement est l'endroit où ce chapitre devient très concret pour un développeur web. Un téléversement non maîtrisé (CWE-434, Unrestricted Upload of File with Dangerous Type) peut mener à l'exécution d'un script sur le serveur, au stockage de contenus malveillants servis à d'autres utilisateurs, ou à un déni de service. Une validation robuste combine plusieurs contrôles, car aucun ne suffit seul.

<Steps steps={[
  { title: "Liste blanche d'extensions", description: "N'accepter que les extensions attendues (par exemple png, jpg, pdf), jamais une liste noire d'extensions interdites, toujours incomplète." },
  { title: "Vérification du contenu réel", description: "Contrôler la signature et le type MIME détecté côté serveur (libmagic), sans jamais se fier à l'en-tête Content-Type envoyé par le client." },
  { title: "Réencodage", description: "Pour les images, les décoder puis les réencoder : le polyglotte, les données ajoutées en fin de fichier et les métadonnées EXIF disparaissent." },
  { title: "Stockage sûr", description: "Renommer avec un identifiant aléatoire, stocker hors de la racine web, sans droit d'exécution, avec une taille maximale." },
  { title: "Service sûr", description: "Servir avec le bon Content-Type, l'en-tête X-Content-Type-Options: nosniff et, si besoin, Content-Disposition: attachment ou une politique CSP sandbox." },
]} />

<TipCallout>
Nyx applique lui-même ces principes : les fichiers téléversés sont validés par type MIME autorisé et taille maximale, rangés sous des clés protégées contre le path traversal, et servis avec une politique CSP `sandbox` qui neutralise un SVG contenant du script. Un SVG est un format texte (XML) capable de porter du JavaScript : c'est l'exemple parfait d'une « image » qui n'en est pas tout à fait une.
</TipCallout>

## Erreurs fréquentes

La première erreur consiste à se fier à l'extension, ou à l'en-tête `Content-Type` envoyé par le navigateur, deux informations entièrement contrôlées par l'expéditeur. La deuxième est de croire qu'une signature valide suffit : un polyglotte possède une signature parfaitement valide. La troisième est d'oublier que DOCX, XLSX, JAR ou APK sont des archives ZIP, et donc qu'on peut les ouvrir et en inspecter le contenu. La quatrième est de lire un champ binaire dans le mauvais ordre d'octets. La cinquième est de traiter le CSV et le JSON comme inoffensifs parce qu'ils sont textuels, en oubliant l'injection de formules ou la désérialisation. Enfin, beaucoup publient des documents ou des photos sans en retirer les métadonnées, livrant noms d'auteurs, versions de logiciels ou positions GPS.

<AuditCallout>
L'ISO/IEC 27001:2022 rattache ces sujets à la protection contre les logiciels malveillants (A.8.7), au filtrage web (A.8.23) et au codage sécurisé (A.8.28), qui inclut la validation des entrées, fichiers compris. La fuite de métadonnées relève de la classification et de l'étiquetage de l'information (A.5.12 et A.5.13) et, pour les données personnelles comme une position GPS, du RGPD.
</AuditCallout>

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell). Tous les fichiers sont créés localement, dans un dossier de travail.

<Steps steps={[
  { title: "Créer une vraie image PNG", description: "Ce script Python génère une image PNG de 1 pixel, avec sa signature et ses blocs IHDR, IDAT et IEND. Vérifie son type et ses premiers octets.", code: "mkdir -p ~/formats && cd ~/formats\npython3 -c \"import zlib,struct;c=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d));open('image.png','wb').write(b'\\x89PNG\\r\\n\\x1a\\n'+c(b'IHDR',struct.pack('>IIBBBBB',1,1,8,0,0,0,0))+c(b'IDAT',zlib.compress(b'\\x00\\x00'))+c(b'IEND',b''))\"\nfile image.png\nxxd image.png" },
  { title: "Faire mentir l'extension", description: "Copie l'image sous un nom de document. file l'identifie toujours comme une image PNG, car il lit la signature et ignore le nom.", code: "cp image.png facture.pdf\nfile facture.pdf\nfile --mime-type facture.pdf\nxxd -l 8 facture.pdf" },
  { title: "Disséquer un faux document Office", description: "Crée une archive ZIP qui imite la structure d'un DOCX, puis observe que file la reconnaît comme un document Word alors qu'il s'agit d'un ZIP.", code: "python3 -c \"import zipfile;z=zipfile.ZipFile('rapport.docx','w');z.writestr('[Content_Types].xml','<Types/>');z.writestr('word/document.xml','<document/>');z.writestr('docProps/core.xml','<creator>Alice Martin</creator>');z.close()\"\nfile rapport.docx\nxxd -l 4 rapport.docx\nunzip -l rapport.docx\nunzip -p rapport.docx docProps/core.xml" },
  { title: "Construire un polyglotte", description: "Concatène l'image et une archive ZIP. Le résultat est vu comme une image PNG par file, mais s'ouvre aussi comme une archive : un filtre qui ne lit que l'en-tête est trompé.", code: "echo 'contenu cache' > note.txt\npython3 -m zipfile -c archive.zip note.txt\ncat image.png archive.zip > polyglotte.png\nfile polyglotte.png\npython3 -m zipfile -l polyglotte.png" },
  { title: "Reconnaître une base SQLite", description: "Crée une petite base SQLite avec Python sous un nom trompeur, puis retrouve sa signature SQLite format 3 dans les 16 premiers octets.", code: "python3 -c \"import sqlite3;c=sqlite3.connect('cache.dat');c.execute('CREATE TABLE comptes(nom TEXT, email TEXT)');c.execute(\\\"INSERT INTO comptes VALUES ('alice','alice@example.com')\\\");c.commit()\"\nfile cache.dat\nxxd -l 16 cache.dat\nstrings cache.dat | head" },
  { title: "Mesurer l'entropie", description: "Compare l'entropie d'un fichier texte, d'une archive compressée et de données aléatoires, qui simulent un contenu chiffré. Les deux derniers approchent 8 bits par octet.", code: "cat > entropie.py << 'EOF'\nimport math, sys, collections\nfor f in sys.argv[1:]:\n    d = open(f, 'rb').read()\n    n = len(d)\n    h = -sum(c / n * math.log2(c / n) for c in collections.Counter(d).values())\n    print(f'{f:25} {h:.2f} bits/octet')\nEOF\nhead -c 65536 /dev/urandom > chiffre.bin\ngzip -c /etc/services > services.gz\npython3 entropie.py /etc/services services.gz chiffre.bin" },
  { title: "Analyser un risque", description: "Explique pourquoi un formulaire qui vérifie uniquement l'extension, puis uniquement la signature, accepterait polyglotte.png, et propose les contrôles qui le bloqueraient." },
]} />

## À retenir

- La signature (magic bytes) identifie le vrai type d'un fichier ; l'extension n'est qu'une partie du nom, modifiable à volonté.
- `file` (libmagic) lit le contenu, `xxd` affiche les octets bruts : PNG `89 50 4E 47`, PDF `%PDF-`, ZIP `PK`, PE `MZ`, ELF `7F 45 4C 46`, SQLite `SQLite format 3`.
- Les formats texte sont lisibles mais ambigus ; les formats binaires sont compacts et structurés. Encodage (UTF-8) et boutisme déterminent la lecture des octets.
- DOCX, XLSX, JAR et APK sont des archives ZIP ; un PDF est fait d'objets, d'une table `xref` et d'un trailer, et peut embarquer du JavaScript.
- Polyglottes, macros, injection CSV et désérialisation montrent qu'un fichier peut être une arme même avec une signature valide.
- Une entropie proche de 8 bits par octet signale un contenu compressé ou chiffré, utile pour repérer un malware packé ou un rançongiciel.
- Valider un téléversement exige une liste blanche, la vérification du contenu côté serveur, le réencodage et un stockage sûr.

## Questions de révision

1. Qu'est-ce qu'une signature de fichier (magic bytes), et pourquoi est-elle plus fiable que l'extension ?
2. Dans la sortie `xxd`, que représentent les trois colonnes, et comment reconnais-tu un exécutable Windows ?
3. Quelle est la principale différence entre un format texte et un format binaire, et pourquoi un fichier CSV n'a-t-il pas de signature ?
4. Comment la valeur `0x12345678` est-elle stockée en little-endian et en big-endian ?
5. Pourquoi peut-on ouvrir un fichier `.docx` avec `unzip`, et que peut y trouver un analyste ?
6. Pourquoi la concaténation d'une image PNG et d'une archive ZIP produit-elle un fichier valide dans les deux formats ?
7. Quels mots-clés d'un PDF doivent attirer l'attention lors d'une analyse, et pourquoi ?
8. Que signifie une entropie proche de 8 bits par octet, et dans quelles situations est-ce un indice utile ?
9. Quels contrôles combinerais-tu pour valider une image téléversée sur un site web ?
