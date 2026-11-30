## Pour qui

Ce cours s'adresse à toi si tu veux comprendre ce qui circule réellement sur un réseau, sans connaissance préalable. Une attaque, une alerte ou une règle de pare-feu se lit toujours en termes de couches, d'adresses, de ports et de protocoles. Sans ces bases, un scan Nmap ou une capture Wireshark reste illisible.

## Ce que tu sauras faire

- Situer une donnée, un outil ou une attaque dans les modèles OSI et TCP/IP, jusqu'à lire une trame en hexadécimal.
- Calculer à la main un sous-réseau IPv4, découper un réseau en VLSM et lire une adresse IPv6.
- Interpréter les états de ports renvoyés par Nmap à partir des échanges TCP et UDP observés.
- Lire une requête HTTP, une résolution DNS et un échange DHCP, et en repérer les faiblesses.
- Concevoir un zonage par VLAN et une politique de filtrage à refus par défaut avec nftables.
- Analyser une capture avec tcpdump, Wireshark et tshark, et relier chaque attaque réseau à ses contre-mesures et à ses signaux de détection.

## Prérequis

Aucun cours préalable. Savoir ce qu'est une adresse IP et ouvrir un terminal suffit ; les calculs binaires sont expliqués pas à pas.

## Le parcours

1. **Modèle OSI et TCP/IP** — tu suis l'encapsulation d'une requête et lis une trame Ethernet octet par octet.
2. **Adressage IP et sous-réseaux** — tu calcules réseau, broadcast et plage d'hôtes, puis abordes IPv6.
3. **Protocoles de la couche transport (TCP/UDP)** — tu décortiques TCP, UDP et QUIC et comprends comment Nmap conclut sur un port.
4. **Protocoles applicatifs courants (HTTP, DNS, DHCP)** — tu étudies ces trois protocoles, TLS 1.3 et DNSSEC.
5. **Équipements réseau et VLANs** — tu places chaque équipement à sa couche et segmentes le réseau avec 802.1Q.
6. **Sécurité réseau — pare-feu, NAT et VPN** — tu écris une politique nftables et compares IPsec, WireGuard et OpenVPN.
7. **Analyse de trafic avec Wireshark et tcpdump** — tu captures, filtres et reconnais un balayage ou un beaconing.
8. **Attaques réseau courantes et contre-mesures** — tu étudies ARP spoofing, empoisonnement LLMNR, attaques IPv6, usurpation DNS et déni de service.

Le cours monte la pile des couches basses aux applications, puis réutilise ces bases pour défendre, observer et enfin attaquer un réseau.

## Comment travailler ce cours

Compte environ 8 h 35 de lecture. Le chapitre 3 a un TP dans le terminal Nyx : maîtriser Nmap sur une cible Metasploitable2, du scan basique jusqu'à l'évasion.

Chaque chapitre est validé par son quiz (70 % de bonnes réponses), puis ses flashcards reviennent en révision espacée dans Révision. Le TP met la lecture en pratique. L'examen final, réussi à 70 %, se débloque quand tous les chapitres sont validés.

<TipCallout>Refais chaque calcul de sous-réseau à la main, sur papier, avant de le vérifier avec un outil : c'est ainsi que la méthode devient un réflexe.</TipCallout>
