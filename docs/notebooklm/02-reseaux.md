# Réseaux Informatiques — consignes NotebookLM

Cours `reseaux` · 8 chapitres · catégorie Fondamentaux. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/reseaux/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Réseaux Informatiques » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Modèle OSI et TCP/IP

- **Source** : `content/courses/reseaux/01-modele-osi-tcpip.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 500 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Modèle OSI et TCP/IP » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : décrire le rôle de chacune des 7 couches du modèle OSI et nommer leur unité de données ; faire correspondre le modèle TCP/IP à 4 couches (et le modèle hybride à 5 couches) au modèle OSI ; expliquer l'encapsulation et la décapsulation d'une requête de bout en bout. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Décrire le rôle de chacune des 7 couches du modèle OSI et nommer leur unité de données
- [ ] Faire correspondre le modèle TCP/IP à 4 couches (et le modèle hybride à 5 couches) au modèle OSI
- [ ] Expliquer l'encapsulation et la décapsulation d'une requête de bout en bout
- [ ] Lire une trame Ethernet en hexadécimal et identifier le protocole transporté grâce à l'EtherType
- [ ] Situer une attaque, une défense ou un outil de pentest à sa couche

## Chapitre 2 — Adressage IP et sous-réseaux

- **Source** : `content/courses/reseaux/02-adressage-ip-sous-reseaux.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 458 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Adressage IP et sous-réseaux » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : convertir une adresse IPv4 en binaire et comprendre la notation CIDR ; calculer adresse réseau, broadcast, plage d'hôtes et nombre d'hôtes d'un sous-réseau ; découper un réseau en sous-réseaux égaux puis avec VLSM. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Convertir une adresse IPv4 en binaire et comprendre la notation CIDR
- [ ] Calculer adresse réseau, broadcast, plage d'hôtes et nombre d'hôtes d'un sous-réseau
- [ ] Découper un réseau en sous-réseaux égaux puis avec VLSM
- [ ] Distinguer adresses privées, publiques et réservées (RFC 1918, CGNAT, link-local, loopback)
- [ ] Lire et compresser une adresse IPv6 et identifier ses principaux types
- [ ] Exploiter ces calculs en reconnaissance (Nmap) et repérer les angles morts IPv6

## Chapitre 3 — Protocoles de la couche transport (TCP/UDP)

- **Source** : `content/courses/reseaux/03-protocoles-transport-tcp-udp.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 475 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Protocoles de la couche transport (TCP/UDP) » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer le rôle des ports et des sockets, et connaître les plages de ports définies par l'IANA ; lire un en-tête TCP, ses drapeaux et ses numéros de séquence, et décrire l'ouverture et la fermeture d'une connexion. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer le rôle des ports et des sockets, et connaître les plages de ports définies par l'IANA
- [ ] Lire un en-tête TCP, ses drapeaux et ses numéros de séquence, et décrire l'ouverture et la fermeture d'une connexion
- [ ] Distinguer TCP, UDP et QUIC, et choisir le bon transport selon l'usage
- [ ] Interpréter les états d'un port renvoyés par Nmap (open, closed, filtered) à partir des réponses observées sur le réseau
- [ ] Observer les connexions d'une machine avec ss et les échanges sur le fil avec tcpdump

## Chapitre 4 — Protocoles applicatifs courants (HTTP, DNS, DHCP)

- **Source** : `content/courses/reseaux/04-protocoles-applicatifs.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 472 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Protocoles applicatifs courants (HTTP, DNS, DHCP) » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : lire une requête et une réponse HTTP, interpréter les codes de statut et les en-têtes de sécurité ; expliquer ce que TLS 1.3 apporte à HTTP, décrire sa poignée de main et vérifier un certificat avec openssl. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Lire une requête et une réponse HTTP, interpréter les codes de statut et les en-têtes de sécurité
- [ ] Expliquer ce que TLS 1.3 apporte à HTTP, décrire sa poignée de main et vérifier un certificat avec openssl
- [ ] Situer HTTP/2 et HTTP/3 (QUIC) et leurs conséquences pour l'inspection du trafic
- [ ] Décrire une résolution DNS récursive et choisir le bon type d'enregistrement (A, AAAA, MX, NS, TXT, CNAME, PTR, SOA)
- [ ] Expliquer DNSSEC, le transfert de zone AXFR et la façon de le restreindre
- [ ] Décrire l'échange DHCP DORA, les options transmises et la protection par DHCP snooping

## Chapitre 5 — Équipements réseau et VLANs

- **Source** : `content/courses/reseaux/05-equipements-reseau-vlans.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 462 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Équipements réseau et VLANs » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : distinguer hub, switch, routeur, switch de niveau 3, point d'accès et pare-feu, et situer chacun dans le modèle OSI ; expliquer comment un switch apprend les adresses MAC et pourquoi il inonde les trames inconnues. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Distinguer hub, switch, routeur, switch de niveau 3, point d'accès et pare-feu, et situer chacun dans le modèle OSI
- [ ] Expliquer comment un switch apprend les adresses MAC et pourquoi il inonde les trames inconnues
- [ ] Décrire la segmentation par VLAN, le tag 802.1Q, les ports d'accès et les trunks
- [ ] Comprendre le VLAN hopping au niveau conceptuel et appliquer les configurations qui l'empêchent
- [ ] Concevoir un zonage réseau (utilisateurs, serveurs, DMZ, administration, invités, IoT) et ses contrôles d'accès

## Chapitre 6 — Sécurité réseau — pare-feu, NAT et VPN

- **Source** : `content/courses/reseaux/06-pare-feu-nat-vpn.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 453 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Sécurité réseau — pare-feu, NAT et VPN » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : distinguer les pare-feu sans état, à état, applicatifs (WAF, proxy) et de nouvelle génération ; lire et écrire une politique de filtrage à refus par défaut avec suivi de connexion sous nftables. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Distinguer les pare-feu sans état, à état, applicatifs (WAF, proxy) et de nouvelle génération
- [ ] Lire et écrire une politique de filtrage à refus par défaut avec suivi de connexion sous nftables
- [ ] Expliquer SNAT, masquerade, DNAT, PAT et CGNAT, et pourquoi le NAT n'est pas un mécanisme de sécurité
- [ ] Comparer IPsec, WireGuard et OpenVPN, et évaluer les risques d'un accès distant (MFA, split tunneling, équipements exposés)
- [ ] Comprendre conceptuellement les techniques d'évasion de pare-feu et d'IDS pour mieux les détecter, et situer l'approche Zero Trust

## Chapitre 7 — Analyse de trafic avec Wireshark et tcpdump

- **Source** : `content/courses/reseaux/07-analyse-trafic-wireshark.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 453 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Analyse de trafic avec Wireshark et tcpdump » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : choisir un point de capture (hôte, port miroir, TAP) et capturer proprement avec tcpdump ; écrire des filtres de capture BPF et des filtres d'affichage Wireshark, et savoir lequel utiliser. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Choisir un point de capture (hôte, port miroir, TAP) et capturer proprement avec tcpdump
- [ ] Écrire des filtres de capture BPF et des filtres d'affichage Wireshark, et savoir lequel utiliser
- [ ] Analyser une capture avec Wireshark et tshark : suivi de flux, statistiques, extraction de champs
- [ ] Reconnaître dans une capture les motifs d'un balayage, d'un trafic en clair, d'une anomalie ARP ou DNS et d'un beaconing
- [ ] Situer l'analyse de paquets par rapport aux journaux de flux et aux outils de détection (Zeek, Suricata)
- [ ] Mesurer les limites de visibilité imposées par TLS 1.3, QUIC et ECH

## Chapitre 8 — Attaques réseau courantes et contre-mesures

- **Source** : `content/courses/reseaux/08-attaques-reseau-contre-mesures.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 472 caractères
- **Où la publier** : page du chapitre 8 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Attaques réseau courantes et contre-mesures » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer l'ARP spoofing et les attaques Man-in-the-Middle de couche 2, et les détecter ; comprendre l'empoisonnement LLMNR, NBT-NS et mDNS ainsi que les attaques IPv6 par faux Router Advertisement et DHCPv6. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer l'ARP spoofing et les attaques Man-in-the-Middle de couche 2, et les détecter
- [ ] Comprendre l'empoisonnement LLMNR, NBT-NS et mDNS ainsi que les attaques IPv6 par faux Router Advertisement et DHCPv6
- [ ] Distinguer usurpation DNS, empoisonnement de cache et SSL stripping, et leurs parades (DNSSEC, HSTS)
- [ ] Décrire les familles de déni de service (volumétrique, protocolaire, applicatif) et les mécanismes de mitigation
- [ ] Associer chaque attaque à ses contre-mesures et à ses signaux de détection
