---
title: Protocoles de la couche transport (TCP/UDP)
chapter: 3
course: reseaux
difficulty: beginner
duration: 60
tags: [réseaux, tcp, udp, quic, ports, nmap, ss]
ceh_modules: ["Module 03 - Scanning Networks"]
objectives:
  - Expliquer le rôle des ports et des sockets, et connaître les plages de ports définies par l'IANA
  - Lire un en-tête TCP, ses drapeaux et ses numéros de séquence, et décrire l'ouverture et la fermeture d'une connexion
  - Distinguer TCP, UDP et QUIC, et choisir le bon transport selon l'usage
  - Interpréter les états d'un port renvoyés par Nmap (open, closed, filtered) à partir des réponses observées sur le réseau
  - Observer les connexions d'une machine avec ss et les échanges sur le fil avec tcpdump
---

## Introduction

Nmap, le premier outil que tout pentester apprend à maîtriser, repose entièrement sur la couche transport. Quand il annonce qu'un port est « open », « closed » ou « filtered », il ne fait que traduire la réponse (ou l'absence de réponse) de la pile TCP/IP de la cible à un paquet qu'il a soigneusement construit. Sans comprendre ce qui se passe au niveau de TCP et d'UDP, on lit un résultat de scan sans savoir ce qu'il signifie, et on passe à côté des services qui comptent.

La couche transport est aussi au cœur de la défense. Un pare-feu à état suit les connexions TCP ; un SYN flood épuise la mémoire réservée aux connexions en cours d'ouverture ; une connexion bloquée en `CLOSE-WAIT` trahit un bug applicatif ; un poste qui ouvre des connexions vers des centaines de ports en quelques secondes trahit un balayage. Et depuis l'arrivée de **QUIC** et de **HTTP/3**, une part importante du trafic web circule désormais sur UDP, ce qui change la visibilité des équipements de sécurité.

À la fin de ce chapitre, tu sauras ce qu'est un port et une socket, lire un en-tête TCP et ses drapeaux, suivre l'ouverture et la fermeture d'une connexion avec ses numéros de séquence, comprendre pourquoi UDP est plus difficile à scanner, situer QUIC, et interpréter chaque état renvoyé par Nmap à partir des paquets échangés.

## Le rôle de la couche transport

### Des machines aux applications : les ports

La couche réseau (IP) achemine un paquet jusqu'à une **machine**. Mais sur cette machine tournent des dizaines de programmes : un serveur web, un serveur SSH, un navigateur, un client de messagerie. La couche transport ajoute donc un niveau d'adressage supplémentaire, le **numéro de port**, un entier de 16 bits (de 0 à 65535) qui désigne une application. Ce mécanisme s'appelle le **multiplexage** : plusieurs conversations partagent la même adresse IP, et le port permet de remettre chaque segment au bon processus.

Une connexion est identifiée de façon unique par un **quintuplet** : protocole, adresse IP source, port source, adresse IP destination, port destination. C'est ce qui permet à ton navigateur d'ouvrir dix connexions simultanées vers le même serveur sur le port 443 : chacune utilise un port source différent. L'association d'une adresse IP et d'un port s'appelle une **socket** ; c'est l'objet que manipulent les programmes pour communiquer.

### Les plages de ports

L'IANA (Internet Assigned Numbers Authority) découpe l'espace des ports en trois plages (RFC 6335).

| Plage | Nom | Usage |
| --- | --- | --- |
| 0 à 1023 | Ports systèmes (well-known) | Services standard : 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS ; sous Linux, écouter dessus demande des privilèges |
| 1024 à 49151 | Ports enregistrés | Services applicatifs : 3306 MySQL, 3389 RDP, 5432 PostgreSQL, 8080 HTTP alternatif |
| 49152 à 65535 | Ports dynamiques ou éphémères | Ports source choisis automatiquement par le système pour les connexions sortantes |

Dans la pratique, chaque système choisit sa propre plage éphémère : Windows utilise la plage IANA 49152-65535, tandis que Linux utilise par défaut 32768-60999 (réglable dans `net.ipv4.ip_local_port_range`). Quand tu lis une capture, un port élevé et changeant côté client et un port bas et fixe côté serveur te disent immédiatement qui a initié la connexion.

<TipCallout>
Un numéro de port n'est qu'une convention : rien n'empêche de faire tourner SSH sur le port 443 ou un serveur web sur le port 22. C'est pour cela qu'en reconnaissance on ne se contente jamais du nom de service affiché par défaut par Nmap ; l'option `-sV` interroge réellement le service pour identifier ce qui écoute.
</TipCallout>

## TCP : fiable et orienté connexion

**TCP** (Transmission Control Protocol, aujourd'hui spécifié par la RFC 9293 qui a remplacé la RFC 793 en 2022) transforme un réseau IP qui peut perdre, dupliquer ou désordonner les paquets en un **flux d'octets fiable et ordonné**. Pour y parvenir, il numérote chaque octet, accuse réception de ce qu'il reçoit, retransmet ce qui se perd, et régule son débit pour ne saturer ni le destinataire ni le réseau. Tout cela a un coût : une phase d'établissement de connexion et un en-tête plus lourd que celui d'UDP.

### L'en-tête TCP

L'en-tête TCP fait **20 octets au minimum**, jusqu'à 60 octets avec les options.

| Champ | Taille | Rôle |
| --- | --- | --- |
| Port source et port destination | 16 bits chacun | Identifient les deux applications |
| Numéro de séquence | 32 bits | Position, dans le flux, du premier octet de données de ce segment |
| Numéro d'accusé de réception (ACK) | 32 bits | Prochain octet attendu de la part de l'autre côté |
| Longueur d'en-tête (data offset) | 4 bits | Taille de l'en-tête en mots de 32 bits, donc 5 sans option |
| Drapeaux | 8 bits | CWR, ECE, URG, ACK, PSH, RST, SYN, FIN |
| Fenêtre | 16 bits | Quantité de données que le récepteur accepte encore (contrôle de flux) |
| Somme de contrôle | 16 bits | Détection des erreurs de transmission |
| Options | 0 à 40 octets | MSS, SACK, facteur d'échelle de fenêtre, horodatages |

### Les drapeaux TCP

Les drapeaux sont le vocabulaire de TCP. Les connaître par cœur est indispensable, car les scans Nmap et les filtres de capture les manipulent directement.

<CompareTable
  titleA="Drapeau"
  titleB="Signification"
  rows={[
    { a: "SYN (synchronize)", b: "Demande d'ouverture de connexion et annonce du numéro de séquence initial" },
    { a: "ACK (acknowledgment)", b: "Le champ d'accusé de réception est valide ; présent dans tous les segments après le premier SYN" },
    { a: "FIN (finish)", b: "L'émetteur n'a plus de données à envoyer : fermeture propre de son sens de la connexion" },
    { a: "RST (reset)", b: "Interruption brutale : connexion refusée (port fermé) ou annulée" },
    { a: "PSH (push)", b: "Demande de remettre immédiatement les données à l'application" },
    { a: "URG (urgent)", b: "Le pointeur d'urgence est valide ; quasiment plus utilisé" },
    { a: "ECE et CWR", b: "Notification explicite de congestion (ECN), sans rapport avec l'état des ports" },
  ]}
/>

### Le three-way handshake

Avant d'échanger des données, les deux extrémités se synchronisent en trois messages : le **three-way handshake**. Chacune choisit un **numéro de séquence initial** (ISN) et l'autre l'acquitte en renvoyant ce numéro plus un.

```mermaid
sequenceDiagram
    participant C as "Client (port 46242)"
    participant S as "Serveur (port 80)"
    Note over S: État LISTEN
    C->>S: SYN, seq=1000
    Note over C: État SYN-SENT
    S->>C: SYN-ACK, seq=5000, ack=1001
    Note over S: État SYN-RECEIVED
    C->>S: ACK, seq=1001, ack=5001
    Note over C,S: État ESTABLISHED des deux côtés
```

Le SYN et le FIN consomment chacun un numéro de séquence, d'où le « plus un ». Ensuite, chaque segment de données fait avancer le numéro de séquence du nombre d'octets envoyés, et l'autre côté acquitte avec le numéro du prochain octet attendu. Si un accusé ne revient pas à temps, l'émetteur **retransmet**.

<WarningCallout>
Les ISN doivent être imprévisibles. Dans les années 1990, des piles TCP utilisaient des numéros de séquence prévisibles : un attaquant pouvait alors forger un handshake complet avec une adresse IP source usurpée sans jamais voir les réponses. C'est le principe de l'attaque menée par Kevin Mitnick en 1994. Les systèmes modernes génèrent des ISN aléatoires (RFC 6528), ce qui rend ce détournement à l'aveugle pratiquement impossible.
</WarningCallout>

Dans une capture tcpdump, les numéros de séquence sont affichés par défaut de façon **relative** à partir du deuxième paquet (le SYN montre le vrai ISN, puis `ack 1`). L'option `-S` affiche les valeurs absolues ; Wireshark propose la même bascule dans les préférences du protocole TCP.

```text
10:12:03.100 IP 10.10.0.5.46242 > 10.10.0.10.80: Flags [S], seq 2917384011, win 64240, options [mss 1460,sackOK,TS val 1 ecr 0,nop,wscale 7], length 0
10:12:03.101 IP 10.10.0.10.80 > 10.10.0.5.46242: Flags [S.], seq 811230456, ack 2917384012, win 5792, options [mss 1460,sackOK,TS val 9 ecr 1,nop,wscale 5], length 0
10:12:03.101 IP 10.10.0.5.46242 > 10.10.0.10.80: Flags [.], ack 1, win 502, length 0
```

Dans la notation de tcpdump, `S` désigne SYN, `.` désigne ACK, `F` FIN, `R` RST et `P` PSH : `[S.]` est donc un SYN-ACK. Les options du SYN révèlent la MSS (1460 octets, vue au chapitre 1), le support de SACK (accusés sélectifs) et le facteur d'échelle de fenêtre.

### Fenêtre, contrôle de flux et congestion

Le champ **fenêtre** indique combien d'octets le récepteur peut encore accepter sans les avoir traités : l'émetteur ne doit pas en envoyer davantage. C'est le **contrôle de flux**, qui protège un récepteur lent. Le **contrôle de congestion**, lui, protège le réseau : l'émetteur augmente progressivement son débit tant que tout va bien et le réduit dès qu'il détecte des pertes. Linux utilise par défaut l'algorithme **CUBIC** ; **BBR**, développé par Google, estime plutôt la bande passante disponible et le délai. Une fenêtre qui tombe à zéro (`TCP ZeroWindow` dans Wireshark) signale une application qui ne lit plus ses données.

### Fermer une connexion : FIN et RST

Une connexion TCP se ferme proprement en quatre messages, car chaque sens se ferme indépendamment : un FIN, son ACK, puis un FIN dans l'autre sens et son ACK. Le côté qui ferme en premier passe ensuite par l'état **TIME-WAIT**, qui dure deux fois la durée de vie maximale d'un segment (60 secondes sous Linux), afin qu'un paquet retardé de l'ancienne connexion ne soit pas confondu avec une nouvelle.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Serveur
    C->>S: FIN
    Note over C: FIN-WAIT-1
    S->>C: ACK
    Note over S: CLOSE-WAIT, l'application doit fermer
    S->>C: FIN
    Note over S: LAST-ACK
    C->>S: ACK
    Note over C: TIME-WAIT puis CLOSED
```

Le **RST** est la fermeture brutale. Une pile TCP l'envoie quand elle reçoit un SYN sur un port où rien n'écoute, ou quand une application interrompt une connexion. Un RST n'est pas acquitté : la connexion disparaît immédiatement des deux côtés. Les équipements de filtrage s'en servent aussi pour couper une connexion jugée malveillante, et un attaquant placé sur le chemin peut en injecter pour interrompre une session (attaque par RST forgé).

### Les états d'une connexion, vus avec ss

La commande `ss` (qui remplace `netstat`) affiche l'état de chaque socket. Savoir les lire sert autant à l'administrateur qu'à l'analyste.

| État | Ce qu'il signifie | Ce qu'il peut trahir |
| --- | --- | --- |
| LISTEN | Un service attend des connexions | Un service exposé que tu ne connaissais pas |
| SYN-SENT | Connexion sortante en attente de réponse | Beaucoup de SYN-SENT : poste qui balaie le réseau ou destination filtrée |
| SYN-RECV | SYN reçu, SYN-ACK envoyé, ACK final attendu | Des centaines de SYN-RECV : SYN flood en cours (chapitre 8) |
| ESTABLISHED | Connexion ouverte, données échangées | Connexion persistante vers une adresse inconnue : possible canal de commande |
| CLOSE-WAIT | L'autre côté a fermé, l'application locale ne l'a pas encore fait | Accumulation : bug applicatif, fuite de sockets |
| TIME-WAIT | Fermeture terminée, attente de sécurité | Normal, même en grand nombre sur un serveur chargé |

## UDP : rapide et sans connexion

**UDP** (User Datagram Protocol, RFC 768) fait le strict minimum : il ajoute des ports et une somme de contrôle aux paquets IP, et c'est tout. Pas de handshake, pas d'accusé de réception, pas de retransmission, pas d'ordre garanti. Son en-tête ne fait que **8 octets** : port source, port destination, longueur et somme de contrôle.

Ce dépouillement est un avantage pour les usages où la latence compte plus que la perfection, ou où l'application gère elle-même la fiabilité : une requête DNS tient dans un seul datagramme et une seule réponse ; une communication vocale préfère perdre un fragment de son que l'attendre ; un serveur DHCP doit répondre à un client qui n'a pas encore d'adresse.

<CompareTable
  titleA="TCP"
  titleB="UDP"
  rows={[
    { a: "Orienté connexion (three-way handshake)", b: "Sans connexion : chaque datagramme est indépendant" },
    { a: "Livraison garantie, ordonnée, sans doublon", b: "Aucune garantie de livraison ni d'ordre" },
    { a: "En-tête de 20 à 60 octets", b: "En-tête fixe de 8 octets" },
    { a: "Contrôle de flux et de congestion", b: "Aucune régulation : l'application doit s'en charger" },
    { a: "HTTP/1.1 et HTTP/2, SSH, SMTP, SMB, RDP", b: "DNS, DHCP, NTP, SNMP, syslog, VoIP, QUIC (HTTP/3), WireGuard" },
  ]}
/>

L'absence de handshake a deux conséquences de sécurité majeures. D'abord, l'adresse source d'un datagramme UDP n'est jamais vérifiée : il suffit d'usurper l'adresse de la victime pour que la réponse lui soit envoyée. C'est le ressort des **attaques par amplification** (DNS, NTP, memcached) étudiées au chapitre 8. Ensuite, comme un port UDP ouvert ne répond souvent rien à un datagramme vide, **scanner UDP est lent et ambigu**, comme tu le verras plus bas.

## QUIC : le transport moderne construit sur UDP

**QUIC** (RFC 9000, publié en 2021) est un protocole de transport conçu à l'origine par Google et normalisé par l'IETF. Il fonctionne au-dessus d'UDP, généralement sur le **port 443**, et réimplémente dans l'espace utilisateur tout ce que TCP apporte (fiabilité, ordre, contrôle de congestion) en y ajoutant plusieurs améliorations.

- **Chiffrement intégré** : la poignée de main QUIC embarque TLS 1.3 (RFC 9001). Il n'existe pas de QUIC en clair, et même la plupart des métadonnées de transport (numéros de paquets, accusés) sont chiffrées.
- **Établissement rapide** : transport et chiffrement sont négociés en un seul aller-retour, voire en zéro aller-retour (0-RTT) lors d'une reprise de session.
- **Flux indépendants** : plusieurs flux sont multiplexés dans une connexion sans que la perte d'un paquet bloque les autres, contrairement à HTTP/2 sur TCP.
- **Migration de connexion** : la connexion est identifiée par un identifiant de connexion et non par le quintuplet, ce qui lui permet de survivre au passage du Wi-Fi à la 4G.

**HTTP/3** (RFC 9114) est la version de HTTP qui s'appuie sur QUIC ; elle est prise en charge par tous les navigateurs majeurs et par les grands CDN.

<WarningCallout>
QUIC change la donne pour les défenseurs. Un pare-feu ou un proxy qui inspecte HTTPS sur TCP 443 peut ne rien voir du trafic QUIC sur UDP 443, dont l'essentiel est chiffré. Beaucoup d'entreprises bloquent donc UDP 443 en sortie pour forcer les navigateurs à se replier sur TCP, là où leurs outils d'inspection fonctionnent. Le 0-RTT pose aussi un risque de rejeu des premières données : les serveurs ne doivent l'accepter que pour des requêtes sans effet de bord.
</WarningCallout>

## Ports courants à connaître

<CompareTable
  titleA="Port"
  titleB="Service"
  rows={[
    { a: "21 (TCP)", b: "FTP (contrôle) ; identifiants en clair" },
    { a: "22 (TCP)", b: "SSH, SFTP" },
    { a: "23 (TCP)", b: "Telnet (non chiffré, obsolète)" },
    { a: "25 (TCP)", b: "SMTP (relais de messagerie) ; 587 pour la soumission authentifiée" },
    { a: "53 (UDP et TCP)", b: "DNS" },
    { a: "67 et 68 (UDP)", b: "DHCP (serveur et client)" },
    { a: "80 (TCP)", b: "HTTP" },
    { a: "123 (UDP)", b: "NTP" },
    { a: "161 (UDP)", b: "SNMP ; souvent oublié dans les scans TCP" },
    { a: "443 (TCP et UDP)", b: "HTTPS ; en UDP, QUIC et HTTP/3" },
    { a: "445 (TCP)", b: "SMB (partage de fichiers Windows)" },
    { a: "3389 (TCP et UDP)", b: "RDP (Bureau à distance Windows)" },
  ]}
/>

En environnement Windows et Active Directory, quelques ports reviennent constamment en reconnaissance offensive.

<CompareTable
  titleA="Port"
  titleB="Service et intérêt en pentest"
  rows={[
    { a: "88 (TCP et UDP)", b: "Kerberos : signe d'un contrôleur de domaine" },
    { a: "135 (TCP)", b: "RPC Endpoint Mapper de Windows" },
    { a: "139 (TCP)", b: "NetBIOS Session Service, souvent associé au 445/SMB" },
    { a: "389 et 636 (TCP)", b: "LDAP et LDAPS : annuaire Active Directory" },
    { a: "1433 (TCP)", b: "Microsoft SQL Server" },
    { a: "3306 (TCP)", b: "MySQL et MariaDB" },
    { a: "5985 et 5986 (TCP)", b: "WinRM : administration à distance Windows (HTTP et HTTPS)" },
  ]}
/>

<WarningCallout>
Un service sur un port non standard (par exemple SSH sur le port 2222) n'est pas invisible : un scan complet (`-p-`) le détectera, et `-sV` l'identifiera. Changer un port réduit le bruit des robots, mais la sécurité par l'obscurité ne remplace jamais un vrai durcissement.
</WarningCallout>

## Du paquet au verdict : comment Nmap déduit l'état d'un port

### Les états renvoyés par Nmap

Nmap ne « voit » pas un port : il envoie une sonde et interprète la réponse. Il distingue six états.

| État Nmap | Signification | Réponse typique observée |
| --- | --- | --- |
| open | Une application accepte des connexions sur ce port | SYN-ACK en TCP, ou réponse applicative en UDP |
| closed | Le port est joignable mais rien n'y écoute | RST en TCP, ICMP port unreachable en UDP |
| filtered | Un filtre empêche de savoir | Aucune réponse, ou ICMP unreachable de type « administrativement interdit » |
| unfiltered | Joignable, mais état ouvert ou fermé indéterminé | Résultat propre au scan ACK |
| open\|filtered | Impossible de trancher entre ouvert et filtré | Aucune réponse à une sonde UDP, FIN, NULL ou Xmas |
| closed\|filtered | Impossible de trancher entre fermé et filtré | Rare, propre au scan IP ID idle |

L'option `--reason` ajoute à chaque ligne la réponse qui a motivé le verdict (`syn-ack`, `reset`, `no-response`, `port-unreach`) : c'est la meilleure façon d'apprendre à lire un scan.

### Le SYN scan

Le **SYN scan** (`-sS`) envoie un SYN et observe la réponse : un SYN-ACK signifie « ouvert », un RST « fermé », le silence ou une erreur ICMP « filtré ». Si le port est ouvert, Nmap n'envoie jamais l'ACK final : c'est le noyau de la machine de scan, surpris de recevoir un SYN-ACK qu'il n'a pas demandé, qui répond par un RST. La connexion n'est donc jamais établie, d'où les noms de **half-open scan** et de scan « furtif ».

```mermaid
sequenceDiagram
    participant N as Nmap
    participant P1 as "Port ouvert"
    participant P2 as "Port fermé"
    participant P3 as "Port filtré"
    N->>P1: SYN
    P1->>N: SYN-ACK
    N->>P1: RST (pas de connexion établie)
    N->>P2: SYN
    P2->>N: RST
    N->>P3: SYN
    Note over N,P3: Aucune réponse, Nmap réessaie puis conclut filtered
```

<CehCallout>
Le SYN scan exige de forger des paquets bruts, donc des privilèges root (ou les capacités `CAP_NET_RAW` et `CAP_NET_ADMIN`). C'est le scan par défaut de Nmap lancé avec `sudo`. Sans privilèges, Nmap bascule automatiquement sur le Connect scan (`-sT`), qui passe par l'appel système `connect()` et réalise un handshake complet. Retiens aussi que « furtif » est relatif : un IDS moderne repère un SYN scan sans difficulté.
</CehCallout>

### Les autres techniques de scan TCP

<CompareTable
  titleA="Type de scan"
  titleB="Comportement réseau"
  rows={[
    { a: "-sS (SYN scan)", b: "Half-open : SYN, puis RST si le port est ouvert ; jamais de connexion complète. Nécessite les privilèges root" },
    { a: "-sT (Connect scan)", b: "Handshake TCP complet par l'appel connect() ; plus lent et journalisé par les applications, mais sans privilège" },
    { a: "-sF, -sN, -sX (FIN, NULL, Xmas)", b: "Sondes sans SYN : selon la RFC, un port fermé répond RST et un port ouvert ignore la sonde. Windows répond RST partout, ce qui rend ces scans peu fiables contre lui" },
    { a: "-sA (ACK scan)", b: "Ne détermine pas l'état du port mais la présence d'un filtrage : RST reçu signifie unfiltered, silence signifie filtered" },
    { a: "-sU (UDP scan)", b: "Datagrammes UDP, vides ou avec une charge propre au protocole ; lent car les réponses ICMP sont limitées en débit" },
  ]}
/>

Les scans FIN, NULL et Xmas exploitent une règle de la spécification TCP : un segment sans SYN, ACK ni RST reçu sur un port fermé provoque un RST, alors qu'un port ouvert l'ignore. Un pare-feu sans état qui ne bloque que les SYN entrants les laisse passer ; un pare-feu à état, qui rejette tout segment n'appartenant à aucune connexion connue, les arrête.

### Pourquoi le scan UDP est lent et ambigu

Un port UDP **fermé** répond normalement par un message ICMP « port unreachable » (type 3, code 3). Un port UDP **ouvert**, lui, ne répond souvent rien à un datagramme qui ne respecte pas son protocole, exactement comme un port filtré. Nmap doit donc retransmettre ses sondes plusieurs fois avant de conclure `open|filtered`. De plus, beaucoup de systèmes, dont Linux, limitent le nombre de messages ICMP d'erreur émis par seconde, ce qui ralentit énormément un scan de nombreux ports fermés.

Pour améliorer la précision, Nmap envoie des charges utiles propres aux protocoles connus (une vraie requête DNS sur le port 53, une requête SNMP sur le port 161), et l'option `-sV` sollicite davantage de services pour transformer un `open|filtered` en `open`. En pratique, on limite le scan UDP aux ports les plus courants (`--top-ports`).

### Timing et discrétion

Nmap adapte sa vitesse au temps de réponse (RTT, Round Trip Time) de la cible et propose six modèles de timing, de `-T0` (paranoïaque) à `-T5` (insensé). `-T3` est le défaut.

```bash
# Timing prudent : utile pour réduire le risque de détection, mais très lent
sudo nmap -sS -T1 -p 1-1000 10.10.0.10

# Timing agressif : adapté à un réseau local fiable comme un lab
sudo nmap -sS -T4 -p- 10.10.0.10

# Afficher la raison de chaque verdict et limiter les retransmissions
sudo nmap -sS --reason --max-retries 2 -p 21,22,80,445,3389 10.10.0.10
```

<TipCallout>
`-T4` est un bon compromis sur un réseau local fiable. Réserve `-T1` ou `-T2` aux contextes où la discrétion prime réellement, et garde en tête qu'un timing trop agressif sur un lien instable produit des faux négatifs : des ports ouverts classés filtered parce que les réponses sont arrivées trop tard.
</TipCallout>

<LegalCallout>
Un scan de ports, même « simple », envoie des paquets vers des systèmes qui ne t'appartiennent pas. Sans autorisation écrite du propriétaire, il peut constituer une tentative d'accès frauduleux à un système de traitement automatisé de données (article 323-1 du Code pénal en France, et des dispositions équivalentes dans la plupart des pays). Limite-toi aux cibles du lab Nyx ou à un périmètre contractuel explicite.
</LegalCallout>

## Observer la couche transport sur sa propre machine

Avant de scanner les autres, observe ta propre machine. La commande `ss` est l'outil standard sous Linux.

```bash
# Services en écoute, TCP et UDP, sans résolution de noms, avec le processus (root pour voir tous les processus)
sudo ss -tulpn

# Toutes les connexions TCP et leur état
ss -tan

# Compter les connexions par état : utile pour repérer un SYN flood ou une fuite de sockets
ss -tan | awk 'NR>1 {print $1}' | sort | uniq -c | sort -rn

# Tester la connexion à un port TCP précis avec netcat
nc -zv 10.10.0.10 22
```

```text
Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
udp   UNCONN 0      0            0.0.0.0:68         0.0.0.0:*     users:(("dhclient",pid=412,fd=7))
tcp   LISTEN 0      128          0.0.0.0:22         0.0.0.0:*     users:(("sshd",pid=655,fd=3))
tcp   LISTEN 0      511        127.0.0.1:5432       0.0.0.0:*     users:(("postgres",pid=702,fd=6))
```

La colonne **Local Address** est essentielle : un service lié à `0.0.0.0` (ou `[::]` en IPv6) écoute sur toutes les interfaces et peut être joint depuis le réseau, alors qu'un service lié à `127.0.0.1` n'est accessible que localement. En audit, chaque ligne `LISTEN` sur `0.0.0.0` doit correspondre à un service voulu et filtré.

<AttackDefenseTable rows={[
  { phase: "Découverte des services", attack: "Scan SYN de tous les ports TCP et des ports UDP courants", defense: "Ne lier les services qu'aux interfaces nécessaires, pare-feu à refus par défaut, détection de balayage par l'IDS" },
  { phase: "Identification des versions", attack: "Détection de version avec -sV pour trouver un service vulnérable", defense: "Correctifs à jour, bannières minimales, inventaire des services exposés" },
  { phase: "Contournement de filtrage", attack: "Scans FIN, NULL ou Xmas contre un filtrage sans état", defense: "Pare-feu à état qui rejette les segments hors connexion (ct state invalid drop)" },
  { phase: "Angle mort UDP et QUIC", attack: "Services UDP oubliés (SNMP, NTP), trafic QUIC non inspecté", defense: "Scans UDP réguliers en audit interne, filtrage d'UDP 443 sortant si l'inspection l'exige" },
]} />

## Erreurs fréquentes

La première erreur est de lire « filtered » comme « fermé ». Un port filtré peut héberger un service parfaitement actif derrière un pare-feu qui laisse passer d'autres sources que la tienne : c'est une information, pas une impasse. À l'inverse, `open|filtered` en UDP ne prouve pas qu'un service tourne.

La deuxième erreur est d'oublier UDP. Beaucoup de pentesters débutants ne lancent qu'un scan TCP et passent à côté de SNMP (161), de TFTP (69) ou d'un service IPMI (623), qui ont pourtant fourni des accès initiaux dans de nombreuses missions.

La troisième erreur est de lancer Nmap sans `sudo` et de croire faire un SYN scan : sans privilèges, c'est un Connect scan, plus lent et plus visible. Enfin, beaucoup confondent fermeture propre et brutale : FIN ferme un sens de la connexion après échange des données restantes, RST annule tout immédiatement.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell), cible Metasploitable2 en 10.10.0.10. Utilise deux terminaux pour les étapes de capture.

<Steps steps={[
  { title: "Inventorier tes propres sockets", description: "Liste les services en écoute sur ta machine Kali, puis les connexions TCP et leur état. Pour chaque ligne LISTEN, note si le service écoute sur toutes les interfaces ou uniquement en local.", code: "sudo ss -tulpn\nss -tan" },
  { title: "Observer le three-way handshake", description: "Dans le premier terminal, capture le trafic vers le port 80 de la cible avec les numéros de séquence absolus (-S). Dans le second, lance une requête HTTP. Vérifie que l'ACK du SYN-ACK vaut l'ISN du client plus un.", code: "sudo tcpdump -i any -nn -S -c 6 'host 10.10.0.10 and tcp port 80'\n# second terminal :\ncurl -s http://10.10.0.10/ > /dev/null" },
  { title: "Provoquer un RST", description: "Tente une connexion vers un port où rien n'écoute, tout en capturant. Tu dois voir un SYN suivi immédiatement d'un RST-ACK, ce que Nmap traduira par closed.", code: "sudo tcpdump -i any -nn -c 2 'host 10.10.0.10 and tcp port 3389' &\nnc -zv -w 2 10.10.0.10 3389" },
  { title: "Scanner en SYN avec les raisons", description: "Lance un SYN scan sur quelques ports et lis la colonne REASON : syn-ack pour un port ouvert, reset pour un port fermé.", code: "sudo nmap -sS --reason -p 21,22,23,80,445,3389 10.10.0.10" },
  { title: "Comparer avec un Connect scan", description: "Relance le même scan en Connect scan. Le résultat est identique, mais chaque port ouvert a vu une connexion complète, que le service a pu journaliser.", code: "nmap -sT --reason -p 21,22,23,80,445,3389 10.10.0.10" },
  { title: "Scanner les ports UDP courants", description: "Scanne les 20 ports UDP les plus courants avec la détection de version et note la durée. Repère les ports open, closed et open|filtered, ainsi que la raison de chaque verdict.", code: "sudo nmap -sU -sV --reason --top-ports 20 10.10.0.10" },
  { title: "Tester un scan sans SYN", description: "Lance un scan Xmas sur les mêmes ports TCP. La cible étant un Linux, les ports fermés répondent RST et les ports ouverts ne répondent rien : compare avec le SYN scan.", code: "sudo nmap -sX --reason -p 21,22,23,80,445,3389 10.10.0.10" },
]} />

## À retenir

- Un port (16 bits) identifie une application ; une connexion est identifiée par un quintuplet. Les ports 0-1023 sont les ports systèmes, 49152-65535 la plage éphémère de l'IANA (Linux utilise 32768-60999 par défaut).
- L'en-tête TCP fait au moins 20 octets ; ses drapeaux essentiels sont SYN, ACK, FIN, RST et PSH.
- TCP ouvre une connexion par SYN, SYN-ACK, ACK en synchronisant des numéros de séquence aléatoires, la ferme proprement par FIN dans chaque sens (puis TIME-WAIT) ou brutalement par RST.
- UDP (en-tête de 8 octets) n'a ni connexion, ni garantie, ni vérification de la source : rapide, mais exploitable pour l'amplification et difficile à scanner.
- QUIC (RFC 9000) apporte sur UDP 443 un transport fiable, chiffré par TLS 1.3, base d'HTTP/3 ; il échappe souvent aux outils d'inspection conçus pour TCP.
- Nmap déduit l'état d'un port des réponses : SYN-ACK pour open, RST pour closed, silence ou ICMP pour filtered ; `--reason` affiche la preuve.
- Le SYN scan exige les privilèges root ; sans eux, Nmap fait un Connect scan. Le scan UDP est lent car un port ouvert répond rarement et les erreurs ICMP sont limitées en débit.

## Questions de révision

1. Quelles sont les trois étapes du three-way handshake TCP, et que vaut le numéro d'accusé de réception du SYN-ACK si l'ISN du client est 1000 ?
2. Pourquoi des numéros de séquence initiaux prévisibles étaient-ils dangereux ?
3. Quelle différence fais-tu entre une fermeture par FIN et une fermeture par RST ? Que signifie un grand nombre de sockets en CLOSE-WAIT ?
4. Pourquoi le scan UDP est-il plus lent et moins fiable que le scan TCP ?
5. Quels avantages QUIC apporte-t-il par rapport à TCP, et pourquoi complique-t-il le travail des équipements d'inspection ?
6. Que signifient les états Nmap open, closed et filtered, et quelles réponses réseau les produisent lors d'un SYN scan ?
7. Pourquoi un `nmap` lancé sans `sudo` ne réalise-t-il pas un SYN scan ?
8. Sur quel port standard tourne le service SMB, et lequel pour RDP ?
