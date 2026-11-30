---
title: Attaques réseau courantes et contre-mesures
chapter: 8
course: reseaux
difficulty: intermediate
duration: 70
tags: [réseaux, arp-spoofing, mitm, llmnr, ipv6, dns-spoofing, ddos, syn-flood]
ceh_modules: ["Module 08 - Sniffing", "Module 10 - Denial-of-Service", "Module 11 - Session Hijacking"]
objectives:
  - Expliquer l'ARP spoofing et les attaques Man-in-the-Middle de couche 2, et les détecter
  - Comprendre l'empoisonnement LLMNR, NBT-NS et mDNS ainsi que les attaques IPv6 par faux Router Advertisement et DHCPv6
  - Distinguer usurpation DNS, empoisonnement de cache et SSL stripping, et leurs parades (DNSSEC, HSTS)
  - Décrire les familles de déni de service (volumétrique, protocolaire, applicatif) et les mécanismes de mitigation
  - Associer chaque attaque à ses contre-mesures et à ses signaux de détection
---

## Introduction

Ce dernier chapitre referme la boucle du cours. Tu connais maintenant les couches, l'adressage, TCP et UDP, les protocoles applicatifs, les switches, les pare-feu et l'analyse de trafic. Il est temps de voir comment tout cela s'attaque. Le constat est frappant : la plupart des attaques réseau classiques n'exploitent **aucune faille logicielle**. Elles exploitent la confiance que les protocoles accordent par conception : ARP croit la première réponse venue, Windows interroge tout le segment quand le DNS ne connaît pas un nom, une machine accepte les annonces de n'importe quel routeur IPv6, UDP ne vérifie jamais l'adresse source.

Ces attaques sont au programme du CEH (modules Sniffing, Session Hijacking et Denial-of-Service) et constituent le quotidien d'un test d'intrusion interne : dans beaucoup de missions sur un réseau Active Directory, le premier identifiant est obtenu en écoutant et en empoisonnant les résolutions de noms, bien avant toute exploitation. Côté défense, ce sont aussi des attaques très détectables pour qui sait quoi regarder, et presque toutes ont une contre-mesure de configuration simple.

À la fin de ce chapitre, tu sauras expliquer et détecter l'ARP spoofing, l'empoisonnement LLMNR et NBT-NS, les attaques IPv6 de type mitm6, l'usurpation DNS et le SSL stripping, puis décrire les grandes familles de déni de service et la façon dont on les absorbe.

<LegalCallout>
Les techniques d'interception présentées ici ne se pratiquent que dans le lab Nyx ou dans le périmètre écrit d'une mission autorisée. Intercepter des communications ou s'introduire dans un système sans droit est pénalement sanctionné (en France, articles 226-15 et 323-1 et suivants du Code pénal). Les attaques par déni de service ne se testent jamais, même en lab personnel.
</LegalCallout>

## Les attaques Man-in-the-Middle de couche 2

### ARP spoofing : le principe

Le protocole **ARP** (Address Resolution Protocol) associe une adresse IP à une adresse MAC sur un réseau local. Quand une machine veut joindre sa passerelle 10.0.0.1, elle diffuse « qui a 10.0.0.1 ? » et note la réponse dans son **cache ARP**. Le problème est double : ARP n'authentifie aucune réponse, et la plupart des systèmes acceptent même des réponses qu'ils n'ont pas sollicitées (**gratuitous ARP**), prévues à l'origine pour annoncer un changement d'adresse.

Un attaquant présent sur le même segment envoie donc en boucle deux mensonges : à la victime, « 10.0.0.1 est à mon adresse MAC » ; à la passerelle, « l'adresse de la victime est à mon adresse MAC ». Les deux caches sont empoisonnés, et tout le trafic entre la victime et Internet transite par l'attaquant, qui active le routage IP pour le relayer sans couper la connexion. Il est alors en position d'**homme du milieu** (Man-in-the-Middle) : il peut lire, modifier ou bloquer le trafic.

```mermaid
sequenceDiagram
    participant V as "Victime 10.0.0.20"
    participant A as "Attaquant 10.0.0.66"
    participant G as "Passerelle 10.0.0.1"
    A->>V: ARP reply non sollicité : 10.0.0.1 est à la MAC de l'attaquant
    A->>G: ARP reply non sollicité : 10.0.0.20 est à la MAC de l'attaquant
    V->>A: Trafic destiné à la passerelle
    A->>G: Relais (lecture ou modification au passage)
    G->>A: Réponse destinée à la victime
    A->>V: Relais de la réponse
```

Les outils de référence sont **Bettercap** (successeur d'ettercap) et `arpspoof` de la suite dsniff. Ils ne nécessitent qu'un accès au segment : une prise réseau libre, un Wi-Fi d'entreprise mal segmenté ou un poste déjà compromis suffisent.

<CehCallout>
L'ARP spoofing est l'attaque de couche 2 la plus testée au CEH. Retiens la chaîne : absence d'authentification d'ARP, acceptation des réponses non sollicitées, empoisonnement du cache des deux côtés, puis relais du trafic. L'attaque est limitée au domaine de diffusion, car ARP ne traverse pas les routeurs : c'est pourquoi la segmentation en VLAN en réduit la portée.
</CehCallout>

### Ce que permet la position d'homme du milieu

Être au milieu ne suffit pas à lire un trafic chiffré. Sur HTTP, FTP, Telnet, SMTP sans TLS ou SNMPv1, l'attaquant voit tout en clair, identifiants compris (chapitre 7). Sur HTTPS, il ne voit que les métadonnées, sauf s'il parvient à faire accepter un faux certificat ou à empêcher le passage en HTTPS. Il peut aussi rediriger les requêtes DNS de la victime vers ses propres réponses, ou injecter des RST pour couper des connexions.

### Détecter l'ARP spoofing

Plusieurs signaux trahissent l'attaque :

- une même adresse MAC associée à plusieurs adresses IP dans le cache ARP, en particulier celle de la passerelle ;
- un flot continu de réponses ARP non sollicitées, souvent toutes les secondes ou deux ;
- dans Wireshark, l'avertissement `arp.duplicate-address-detected` ;
- côté switch, les journaux de violation de Dynamic ARP Inspection ;
- un outil de surveillance comme `arpwatch`, qui signale tout changement de couple IP-MAC (« flip flop »).

### Les contre-mesures

Le **DAI** (Dynamic ARP Inspection) est la parade de référence sur les switches d'entreprise. Il croise chaque paquet ARP reçu sur un port non fiable avec une table de correspondance IP-MAC de confiance, généralement construite par le **DHCP snooping** (chapitre 4), et rejette tout paquet qui ne correspond pas. Les deux fonctions marchent en tandem : sans DHCP snooping, le DAI n'a pas de table de référence, sauf à la saisir à la main.

Sur quelques postes critiques, des **entrées ARP statiques** empêchent l'empoisonnement, mais elles ne passent pas à l'échelle. Surtout, le **chiffrement de bout en bout** (TLS, SSH, SMB signé et chiffré) rend la position d'homme du milieu largement inexploitable : l'attaquant intercepte, mais ne lit ni ne modifie rien sans être détecté.

<TipCallout>
DHCP snooping et Dynamic ARP Inspection fonctionnent en tandem : le premier construit la table de confiance, le second l'utilise pour filtrer. Activer l'un sans l'autre laisse la protection incomplète. Pense aussi aux machines à adresse fixe (serveurs, imprimantes), qui n'apparaissent pas dans les baux DHCP : il faut les déclarer dans une liste ARP explicite, sinon le DAI les bloquera.
</TipCallout>

### MAC flooding et DHCP starvation

Deux attaques voisines visent les équipements plutôt que les victimes. Le **MAC flooding**, vu au chapitre 5, sature la table CAM du switch avec de fausses adresses MAC pour le forcer à inonder le trafic sur tous ses ports. La **DHCP starvation** épuise le pool du serveur DHCP légitime en multipliant les requêtes Discover avec des adresses MAC usurpées ; une fois le pool vide, les nouvelles machines ne peuvent plus obtenir d'adresse, ce qui ouvre la voie à un serveur DHCP pirate, désormais seul à répondre.

<AttackDefenseTable rows={[
  { phase: "ARP spoofing", attack: "Empoisonner le cache ARP de la victime et de la passerelle pour intercepter le trafic", defense: "Dynamic ARP Inspection adossé au DHCP snooping, chiffrement systématique, arpwatch ou détection par l'IDS" },
  { phase: "MAC flooding", attack: "Saturer la table CAM pour que le switch diffuse tout le trafic", defense: "Port security avec un nombre maximal d'adresses MAC par port" },
  { phase: "DHCP starvation", attack: "Épuiser le pool DHCP avec des requêtes usurpées en masse", defense: "DHCP snooping avec limitation du débit de requêtes par port, port security" },
  { phase: "Rogue DHCP", attack: "Distribuer une fausse passerelle ou de faux serveurs DNS", defense: "DHCP snooping : messages serveur bloqués sur les ports non fiables" },
]} />

## Empoisonner la résolution de noms : LLMNR, NBT-NS et mDNS

### Le mécanisme

Quand un poste Windows ne parvient pas à résoudre un nom par DNS, par exemple parce qu'un utilisateur a tapé `\\fichier01` au lieu de `\\fichiers01`, il ne s'arrête pas là. Il pose la question à **tout le segment local** à l'aide de protocoles de repli : **LLMNR** (Link-Local Multicast Name Resolution, UDP 5355), **NBT-NS** (NetBIOS Name Service, UDP 137) et, sur les systèmes récents, **mDNS** (UDP 5353). Comme pour ARP, aucune réponse n'est authentifiée : la première machine qui répond « c'est moi » est crue.

Un attaquant qui écoute ces requêtes avec l'outil **Responder** répond à toutes. La victime se connecte alors à lui, en SMB ou en HTTP, et tente de s'authentifier automatiquement avec le protocole **NTLM**. L'attaquant récupère une réponse de défi **NetNTLMv2**, qu'il peut tenter de casser hors ligne si le mot de passe est faible, ou **relayer** en temps réel vers un autre serveur qui n'exige pas la signature SMB (attaque par relais NTLM).

```mermaid
sequenceDiagram
    participant V as "Poste Windows"
    participant D as "Serveur DNS"
    participant A as "Attaquant (Responder)"
    V->>D: Requête DNS pour fichier01
    D-->>V: NXDOMAIN, nom inconnu
    V->>A: Requête LLMNR ou NBT-NS en multicast : qui est fichier01 ?
    A-->>V: C'est moi
    V->>A: Connexion SMB et authentification NTLM
    Note over A: Hachage NetNTLMv2 capturé, à casser ou à relayer
```

<CehCallout>
L'empoisonnement LLMNR et NBT-NS est l'une des techniques les plus rentables d'un test d'intrusion interne, et un classique des certifications offensives comme l'OSCP. Retiens la cause (protocoles de repli non authentifiés), la conséquence (capture de hachages NetNTLMv2 ou relais NTLM) et les parades : désactiver LLMNR et NBT-NS, exiger la signature SMB.
</CehCallout>

### Neutraliser LLMNR et NBT-NS

- **Désactiver LLMNR** par stratégie de groupe (« Désactiver la résolution de noms multidiffusion »).
- **Désactiver NetBIOS sur TCP/IP** sur les interfaces, ou via les options DHCP.
- **Exiger la signature SMB**, qui empêche le relais vers les serveurs SMB. Windows 11 24H2 et Windows Server 2025 l'exigent désormais par défaut ; sur les parcs plus anciens, il faut l'imposer par stratégie de groupe.
- **Réduire l'usage de NTLM** au profit de Kerberos, et activer la protection étendue (EPA) sur les services web qui acceptent NTLM.
- **Détecter** : un poste qui répond à de nombreuses requêtes LLMNR pour des noms différents est presque toujours un Responder. Certains défenseurs diffusent volontairement des requêtes pour des noms inexistants afin de piéger toute machine qui y répond.

## Les attaques IPv6 sur un réseau « IPv4 »

Le chapitre 2 a montré que Windows et Linux activent IPv6 par défaut, même quand personne ne l'utilise. Cette pile oubliée est une cible de choix. Un attaquant sur le segment peut envoyer de faux **Router Advertisements** (RA) pour se déclarer routeur IPv6 par défaut, ou répondre aux requêtes **DHCPv6** que Windows émet périodiquement. C'est le principe de l'outil **mitm6** : il répond en DHCPv6, attribue une adresse IPv6 à la victime et, surtout, se déclare **serveur DNS**. Windows préférant IPv6 à IPv4, toutes les résolutions de noms de la victime passent alors par l'attaquant, qui peut les rediriger vers lui. Combiné à la découverte automatique de proxy (WPAD) et au relais NTLM, cela permet dans de nombreux réseaux Active Directory de passer d'un simple accès réseau à des droits élevés sur le domaine.

<WarningCallout>
« Nous n'utilisons pas IPv6 » ne protège de rien : si les postes ont une adresse `fe80::`, ils parlent IPv6 sur le segment et écoutent les annonces de routeurs. Soit tu gères IPv6 (RA Guard, DHCPv6 Guard, filtrage équivalent à IPv4), soit tu le neutralises de façon contrôlée, par exemple en bloquant DHCPv6 entrant et les RA non légitimes au pare-feu des postes.
</WarningCallout>

<AttackDefenseTable rows={[
  { phase: "LLMNR / NBT-NS poisoning", attack: "Répondre aux requêtes de repli pour capturer des hachages NetNTLMv2", defense: "Désactiver LLMNR et NetBIOS par GPO, signature SMB obligatoire, détection des réponses multicast anormales" },
  { phase: "Relais NTLM", attack: "Relayer l'authentification capturée vers un autre serveur", defense: "Signature SMB et LDAP, EPA sur les services web, réduction de NTLM au profit de Kerberos" },
  { phase: "Faux Router Advertisement", attack: "Se déclarer routeur IPv6 par défaut du segment", defense: "RA Guard sur les switches, surveillance des RA (outils comme ndpmon)" },
  { phase: "DHCPv6 spoofing (mitm6)", attack: "Devenir serveur DNS IPv6 des postes Windows", defense: "DHCPv6 Guard, blocage de DHCPv6 entrant sur les postes, désactivation de WPAD" },
]} />

## Usurpation DNS et interception HTTPS

### Usurpation DNS et empoisonnement de cache

L'**usurpation DNS** (DNS spoofing) consiste à faire accepter une fausse réponse DNS. Elle prend deux formes. En position d'homme du milieu, l'attaquant répond simplement à la place du résolveur, plus vite que lui. À distance, l'**empoisonnement de cache** vise le résolveur lui-même : l'attaquant inonde le résolveur de fausses réponses en devinant l'identifiant de transaction (16 bits) et le port source de la requête. En 2008, Dan Kaminsky a montré qu'en interrogeant des sous-domaines inexistants on pouvait multiplier les tentatives et empoisonner l'enregistrement de tout un domaine. La parade immédiate a été la **randomisation du port source**, qui multiplie le nombre de combinaisons à deviner.

La parade de fond est **DNSSEC** (chapitre 4) : un résolveur validant rejette toute réponse dont la signature ne remonte pas à la racine. Attention à ne pas confondre les rôles. **DoH** (DNS over HTTPS) et **DoT** (DNS over TLS) chiffrent et authentifient le trajet entre le client et son résolveur, ce qui neutralise l'usurpation par un homme du milieu local, mais ils ne garantissent pas que le résolveur lui-même n'a pas été empoisonné. DNSSEC protège l'intégrité des données de bout en bout ; DoH et DoT protègent le canal.

### SSL stripping et faux certificats

Face à HTTPS, l'homme du milieu a deux options. Le **SSL stripping**, popularisé par Moxie Marlinspike en 2009, exploite la première requête HTTP en clair (quand l'utilisateur tape `banque.fr` sans `https://`) : l'attaquant maintient une connexion HTTPS avec le serveur, mais sert la victime en HTTP clair et réécrit les liens. L'autre option consiste à présenter un **faux certificat** et à espérer que l'utilisateur ignore l'alerte du navigateur.

**HSTS** (HTTP Strict Transport Security) neutralise les deux : un navigateur qui a déjà vu l'en-tête HSTS d'un site n'y accède plus qu'en HTTPS et ne propose plus de contourner une alerte de certificat. La **liste de préchargement HSTS** (HSTS preload), intégrée aux navigateurs, protège même la toute première visite. Le **certificate pinning**, autrefois recommandé pour le web, est aujourd'hui réservé aux applications mobiles et aux clients maîtrisés : la transparence des certificats (Certificate Transparency) l'a remplacé pour détecter les certificats émis frauduleusement.

<AttackDefenseTable rows={[
  { phase: "DNS spoofing local", attack: "Répondre aux requêtes DNS de la victime plus vite que le résolveur", defense: "DoH ou DoT vers un résolveur de confiance, DNSSEC validé, détection des réponses multiples" },
  { phase: "Empoisonnement de cache", attack: "Injecter une fausse réponse dans le cache du résolveur", defense: "Résolveur à jour avec randomisation des ports et identifiants, validation DNSSEC" },
  { phase: "SSL stripping", attack: "Rétrograder la victime en HTTP clair pendant que l'attaquant parle HTTPS au serveur", defense: "HSTS avec preload, redirection HTTPS systématique, cookies Secure" },
  { phase: "Faux certificat", attack: "Présenter un certificat non valide et compter sur un clic de l'utilisateur", defense: "HSTS (plus de contournement possible), sensibilisation, Certificate Transparency" },
]} />

## Le déni de service (DoS et DDoS)

### Les familles d'attaques

Un **déni de service** vise la **disponibilité** : rendre un service inutilisable en épuisant une ressource (bande passante, table de connexions, processeur, mémoire, quotas applicatifs). Un **DoS** provient d'une seule source ; un **DDoS** (Distributed Denial of Service) est mené depuis de multiples sources simultanément, en général un **botnet** de machines compromises, aujourd'hui surtout des objets connectés, des routeurs domestiques et des serveurs mal protégés. On classe les attaques en trois familles.

<CompareTable
  titleA="Famille"
  titleB="Principe et exemples"
  rows={[
    { a: "Volumétrique (couches 3 et 4)", b: "Saturer la bande passante : UDP flood, attaques par amplification DNS, NTP, memcached ; mesurée en bits par seconde" },
    { a: "Protocolaire (couches 3 et 4)", b: "Épuiser les tables d'état des serveurs et des équipements : SYN flood, fragments, ICMP flood ; mesurée en paquets par seconde" },
    { a: "Applicative (couche 7)", b: "Requêtes valides mais coûteuses : HTTP flood, Slowloris, HTTP/2 Rapid Reset ; mesurée en requêtes par seconde" },
  ]}
/>

Les volumes ont explosé ces dernières années. Cloudflare a ainsi rapporté avoir bloqué fin 2025 une attaque de **31,4 Tbit/s**, attribuée au botnet Aisuru, après plusieurs records successifs au cours de la même année. Aucune entreprise ne peut absorber de tels volumes avec sa seule connexion : la mitigation passe forcément par l'opérateur ou par un service spécialisé.

<WarningCallout>
Contrairement aux autres techniques de ce cours, les attaques par déni de service ne doivent **jamais** être testées, même dans un lab personnel : un DoS mal maîtrisé peut affecter des systèmes tiers ou une infrastructure partagée, et lancer ou commander une attaque DDoS (services de « booter » ou « stresser ») est une infraction pénale. Les labs Nyx n'incluent volontairement aucun exercice de ce type. Les tests de charge légitimes se font avec l'accord écrit de l'hébergeur et de tous les intermédiaires.
</WarningCallout>

### SYN flood : pourquoi la table de connexions s'épuise

Un serveur TCP alloue une structure mémoire dès qu'il reçoit un SYN, puis attend le dernier ACK du handshake dans l'état SYN-RECEIVED (chapitre 3). Un attaquant qui envoie des SYN en masse avec des adresses source usurpées ne complète jamais ces handshakes : chaque demi-connexion reste en mémoire jusqu'à expiration, jusqu'à saturer la file d'attente (`backlog`) et faire rejeter les connexions légitimes.

```mermaid
sequenceDiagram
    participant A as Attaquant
    participant S as Serveur
    A->>S: SYN en masse, adresses source usurpées
    S-->>A: SYN-ACK envoyés vers des adresses qui ne répondront jamais
    Note over S: Demi-connexions en SYN-RECV jusqu'à expiration
    Note over S: Backlog saturé, connexions légitimes rejetées
```

Les **SYN cookies** sont la contre-mesure historique : au lieu de mémoriser la demi-connexion, le serveur encode les informations nécessaires dans le numéro de séquence de son SYN-ACK, qu'il sait vérifier quand l'ACK final arrive. Il n'y a plus de structure mémoire à épuiser. Sous Linux, ils s'activent automatiquement en cas de saturation (`net.ipv4.tcp_syncookies = 1`, valeur par défaut). Côté détection, un nombre anormal de sockets en `SYN-RECV` (`ss -tan state syn-recv`) est le symptôme direct.

### Les attaques par amplification

Une attaque par amplification combine deux faiblesses d'UDP vues au chapitre 3 : l'adresse source n'est pas vérifiée, et certaines requêtes courtes produisent des réponses très volumineuses. L'attaquant envoie à des serveurs tiers mal configurés des requêtes portant l'adresse IP de la victime comme source ; les réponses, beaucoup plus grosses, convergent toutes vers elle.

<CompareTable
  titleA="Protocole abusé"
  titleB="Facteur d'amplification (CISA, alerte TA14-017A)"
  rows={[
    { a: "DNS (requêtes ANY sur résolveur ouvert)", b: "×28 à ×54" },
    { a: "NTP (commande monlist, désactivée sur les versions corrigées)", b: "×556,9" },
    { a: "Memcached (UDP 11211 exposé)", b: "×10 000 à ×51 000, le facteur le plus élevé documenté" },
  ]}
/>

<CehCallout>
Le facteur d'amplification explique pourquoi ces attaques restent redoutables : un attaquant à la bande passante modeste peut générer un trafic supérieur à la capacité réseau d'une entreprise, simplement en usurpant l'IP de la victime dans ses requêtes vers des serveurs tiers mal configurés. La parade collective est le filtrage anti-usurpation à la source par les opérateurs (BCP 38, RFC 2827), qui empêche un réseau d'émettre des paquets portant une adresse source qui ne lui appartient pas, et la fermeture des résolveurs ouverts.
</CehCallout>

### DDoS applicatif : se fondre dans le trafic légitime

Un DDoS de couche 7 envoie des requêtes HTTP syntaxiquement valides, indiscernables du trafic normal par une simple inspection de paquets.

<CompareTable
  titleA="Technique couche 7"
  titleB="Principe"
  rows={[
    { a: "HTTP flood", b: "Requêtes GET ou POST légitimes en très grand volume, souvent vers des pages coûteuses (recherche, génération de rapport)" },
    { a: "Slowloris", b: "Ouvre de nombreuses connexions HTTP et les maintient en envoyant les en-têtes très lentement, épuisant le pool de connexions du serveur" },
    { a: "HTTP/2 Rapid Reset (CVE-2023-44487)", b: "Ouvre puis annule immédiatement des milliers de flux HTTP/2 sur une même connexion ; a permis en 2023 des pics de plusieurs centaines de millions de requêtes par seconde" },
  ]}
/>

### Détecter et absorber

La détection repose sur l'écart à la normale plutôt que sur des signatures. Les **journaux de flux** (NetFlow, sFlow, IPFIX) révèlent un pic soudain de paquets ou de connexions depuis des sources dispersées ; des seuils de débit par adresse ou par sous-réseau déclenchent une alerte avant la saturation ; pour la couche 7, on compare le comportement des clients (rythme, enchaînement des pages, empreinte TLS) à une référence.

<CompareTable
  titleA="Mécanisme"
  titleB="Principe"
  rows={[
    { a: "Scrubbing center", b: "Le trafic est redirigé vers un centre de nettoyage qui filtre l'attaque et ne relaie que le trafic légitime" },
    { a: "Anycast", b: "La même adresse IP est annoncée depuis de nombreux points de présence : l'attaque se répartit au lieu de saturer un site unique" },
    { a: "RTBH (Remotely Triggered Black Hole)", b: "Annonce BGP qui envoie tout le trafic vers l'IP visée dans le néant : on sacrifie cette adresse pour préserver le reste" },
    { a: "CDN et WAF en périphérie", b: "Absorbent, mettent en cache et filtrent le trafic HTTP au plus près des sources, avec limitation de débit et défis" },
    { a: "Durcissement local", b: "SYN cookies, limitation de débit (rate limiting), délais d'expiration courts, serveurs web asynchrones moins sensibles à Slowloris" },
  ]}
/>

<AuditCallout>
Un plan de réponse DDoS documenté (contacts de l'opérateur et du fournisseur anti-DDoS, seuils d'alerte, procédure d'activation du scrubbing, communication) vaut plus qu'une architecture coûteuse jamais testée. Il relève des fonctions « Respond » et « Recover » du NIST Cybersecurity Framework 2.0, qui compte depuis février 2024 six fonctions : Govern, Identify, Protect, Detect, Respond et Recover.
</AuditCallout>

## Contre-mesures réseau générales

<Steps steps={[
  { title: "Segmenter", description: "VLANs et zones filtrées limitent la portée des attaques de couche 2 (ARP, LLMNR, IPv6) à un seul domaine de diffusion." },
  { title: "Durcir les switches", description: "DHCP snooping, Dynamic ARP Inspection, port security, RA Guard et 802.1X ferment la plupart des attaques de couche 2." },
  { title: "Supprimer les protocoles de confiance implicite", description: "Désactiver LLMNR, NBT-NS et WPAD, exiger la signature SMB, gérer ou neutraliser IPv6." },
  { title: "Chiffrer partout", description: "TLS avec HSTS, SSH, SMB chiffré : une interception devient inexploitable même si l'attaquant est au milieu." },
  { title: "Surveiller", description: "IDS (Suricata, Zeek), journaux de flux et SIEM détectent balayages, réponses ARP ou LLMNR anormales, tunnels et pics de trafic." },
  { title: "Préparer la disponibilité", description: "Protection anti-DDoS de l'opérateur ou d'un CDN, SYN cookies, limitation de débit et plan de réponse testé." },
]} />

## OSINT réseau : la reconnaissance sans contact

Toutes les attaques ne commencent pas par un paquet envoyé à la cible. **Shodan** (et des moteurs comparables comme Censys) indexe en continu les services exposés sur Internet : bannières, versions, certificats, ports ouverts. Un attaquant y trouve des cibles vulnérables sans jamais scanner lui-même ; un défenseur y vérifie ce que son organisation expose réellement. **Recon-ng** est un framework modulaire qui automatise la collecte OSINT : sous-domaines, adresses e-mail, technologies utilisées.

```bash
# Rechercher des services exposés via l'API Shodan (nécessite une clé API : shodan init <clé>)
shodan search 'apache country:FR' --fields ip_str,port,org --limit 10

# Vérifier ce que Shodan sait d'une adresse que tu administres
shodan host 203.0.113.10
```

<CehCallout>
Shodan illustre un principe clé de la reconnaissance passive : l'information est souvent déjà publique et indexée. Il suffit de savoir où la chercher, sans interagir avec la cible ni risquer d'être détecté. Côté défense, surveiller sa propre empreinte sur Shodan fait partie de la gestion de la surface d'attaque externe.
</CehCallout>

## Erreurs fréquentes

La première erreur est de croire qu'un switch protège de l'écoute. Il isole le trafic unicast tant que personne ne ment, mais l'ARP spoofing ou le MAC flooding suffisent à le contourner si DAI et port security ne sont pas configurés.

La deuxième est de penser qu'un réseau sans IPv6 configuré est à l'abri des attaques IPv6, ou qu'un réseau « tout DNS » ne fait pas de LLMNR : les protocoles de repli et la pile IPv6 sont actifs par défaut sur Windows.

La troisième est de compter sur DoH pour se protéger de l'empoisonnement de cache, ou sur DNSSEC pour la confidentialité : DoH protège le trajet, DNSSEC l'authenticité des données. Enfin, beaucoup d'organisations pensent absorber un DDoS avec leur pare-feu : un équipement placé derrière un lien saturé ne peut rien filtrer, la mitigation doit se faire en amont.

## Lab — Mise en pratique

**Environnement** : Kali Linux (terminal Nyx Shell). Les étapes sont des observations et des vérifications défensives : tu apprends à reconnaître les signaux de ces attaques sur ton segment. Remplace `eth0` par ton interface si nécessaire.

<Steps steps={[
  { title: "Observer la table ARP locale", description: "Liste les associations IP-MAC connues sur ton segment, et repère l'adresse MAC de ta passerelle.", code: "ip neigh show\nip route show default" },
  { title: "Détecter une MAC partagée par plusieurs IP", description: "Affiche les adresses MAC qui apparaissent plusieurs fois dans la table de voisinage. Une MAC qui répond pour la passerelle et pour une autre IP est le signe typique d'un ARP spoofing.", code: "ip neigh show | awk '/lladdr/ {print $5}' | sort | uniq -d" },
  { title: "Surveiller les réponses ARP", description: "Capture uniquement les réponses ARP (opcode 2). Un flux régulier de réponses non sollicitées annonçant la passerelle trahit un empoisonnement.", code: "sudo tcpdump -i eth0 -nn -c 10 'arp[6:2] == 2'" },
  { title: "Écouter les résolutions de noms de repli", description: "Capture les requêtes LLMNR, NBT-NS et mDNS du segment. Chaque requête est un nom qu'un poste n'a pas pu résoudre par DNS, et donc une occasion pour un Responder.", code: "sudo tcpdump -i eth0 -nn -c 20 'udp port 5355 or udp port 137 or udp port 5353'" },
  { title: "Observer les annonces de routeur IPv6", description: "Capture les Router Advertisements (ICMPv6 type 134). Note l'adresse link-local du routeur annoncé : sur un réseau sain, elle doit être unique et connue.", code: "sudo tcpdump -i eth0 -nn -c 5 'icmp6 and ip6[40] == 134'" },
  { title: "Vérifier la protection contre le SYN flood", description: "Vérifie que les SYN cookies sont activés et compte les sockets en attente de fin de handshake. Un nombre élevé et croissant serait le symptôme d'un SYN flood.", code: "sysctl net.ipv4.tcp_syncookies\nss -tan state syn-recv | wc -l" },
  { title: "Rédiger un plan de contre-mesures", description: "Pour un réseau de PME Windows avec Active Directory, liste dans l'ordre de priorité les mesures contre l'ARP spoofing, l'empoisonnement LLMNR, mitm6, le SSL stripping et le DDoS, en indiquant pour chacune l'équipement concerné et le signal de détection." },
]} />

## Ce que tu as construit sur ces 8 chapitres

Ce cours t'a fait parcourir la pile réseau de bout en bout : des modèles OSI et TCP/IP jusqu'aux attaques concrètes, en passant par l'adressage IPv4 et IPv6, TCP, UDP et QUIC, les protocoles applicatifs, la segmentation, le périmètre (pare-feu, NAT, VPN) et l'analyse de trafic. Ces fondations, combinées à celles du cours Linux, forment le socle technique de tout le reste de ton parcours, offensif comme défensif.

## À retenir

- L'ARP spoofing exploite l'absence d'authentification d'ARP pour placer l'attaquant en homme du milieu ; DAI adossé au DHCP snooping et le chiffrement systématique le neutralisent.
- LLMNR, NBT-NS et mDNS répondent à la place du DNS sans authentification : Responder capture ainsi des hachages NetNTLMv2 ; on les désactive et on exige la signature SMB.
- IPv6 actif par défaut permet de faux Router Advertisements et le détournement DHCPv6 (mitm6) ; RA Guard, DHCPv6 Guard ou une neutralisation contrôlée s'imposent.
- DNSSEC protège l'authenticité des réponses DNS, DoH et DoT protègent le trajet ; HSTS avec preload neutralise le SSL stripping.
- Le DDoS vise la disponibilité : volumétrique (amplification), protocolaire (SYN flood, contré par les SYN cookies) ou applicatif (HTTP flood, Slowloris, Rapid Reset).
- La mitigation se fait en amont (scrubbing, Anycast, RTBH, CDN) ; BCP 38 et la fermeture des services UDP ouverts tarissent l'amplification.
- Les DoS ne se testent jamais ; les autres attaques uniquement en lab ou dans un périmètre autorisé.

## Questions de révision

1. Pourquoi l'ARP spoofing ne nécessite-t-il aucune vulnérabilité logicielle, et pourquoi reste-t-il limité au segment local ?
2. Sur quelle fonctionnalité repose le Dynamic ARP Inspection, et que se passe-t-il pour une machine à adresse fixe ?
3. Décris le déroulement d'un empoisonnement LLMNR avec Responder et deux mesures qui le neutralisent.
4. Comment mitm6 détourne-t-il les résolutions DNS d'un poste Windows sur un réseau qui « n'utilise pas IPv6 » ?
5. Quelle est la différence entre ce que protège DNSSEC et ce que protège DoH ?
6. Comment HSTS empêche-t-il le SSL stripping, et à quoi sert la liste de préchargement ?
7. Comment les SYN cookies neutralisent-ils un SYN flood sans épuiser la mémoire du serveur ?
8. Pourquoi une amplification memcached est-elle plus redoutable qu'une amplification DNS, et quelle mesure collective tarit ces attaques ?
9. Pourquoi un DDoS de couche 7 est-il plus difficile à détecter qu'un flood volumétrique ?
10. Pourquoi les labs Nyx n'incluent-ils aucun exercice de déni de service ?

Félicitations, tu viens de terminer le cours **Réseaux Informatiques** ! Direction le cours **Sécurité Web (OWASP)** pour appliquer ces fondations à l'exploitation d'applications web.
