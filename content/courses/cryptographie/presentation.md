## Pour qui

Ce cours s'adresse à toi si tu veux comprendre ce qui protège réellement les données, au-delà du cadenas du navigateur. Il suppose que l'arithmétique modulaire et les probabilités ne te font plus peur. Choisir un algorithme, auditer une configuration TLS ou repérer une erreur d'implémentation fait partie du quotidien en sécurité, et la transition post-quantique rend ces compétences encore plus demandées.

## Ce que tu sauras faire

- Choisir entre chiffrement symétrique, asymétrique et hybride, et reconnaître les algorithmes obsolètes.
- Utiliser correctement un chiffrement authentifié (AES-GCM, ChaCha20-Poly1305) et dériver une clé depuis un mot de passe.
- Dérouler un exemple RSA complet, expliquer Diffie-Hellman et comparer RSA et courbes elliptiques.
- Distinguer hachage d'intégrité, HMAC et hachage de mots de passe avec Argon2id ou bcrypt.
- Construire une mini-PKI avec OpenSSL et auditer une configuration TLS avec openssl s_client, testssl.sh et nmap.
- Évaluer l'urgence d'une migration post-quantique et bâtir un plan fondé sur l'inventaire et la crypto-agilité.

## Prérequis

Ce cours s'appuie sur **Mathématiques Appliquées** : arithmétique modulaire, exponentiation rapide, inverse modulaire, PGCD, XOR, entropie et paradoxe des anniversaires y sont travaillés et servent ici directement.

## Le parcours

1. **Introduction à la cryptographie moderne** — tu poses le vocabulaire, les quatre objectifs et le principe de Kerckhoffs.
2. **Chiffrement symétrique — AES et modes opératoires** — tu comprends AES, les modes et le danger d'un nonce réutilisé.
3. **Chiffrement asymétrique — RSA et courbes elliptiques** — tu calcules un RSA complet et manipules des clés avec OpenSSL 3.
4. **Fonctions de hachage — SHA-256, intégrité et mots de passe** — tu étudies collisions, HMAC, sel et poivre.
5. **Infrastructure à clés publiques (PKI) et certificats** — tu lis un certificat X.509 et suis la chaîne de confiance.
6. **Attaques cryptographiques classiques** — tu passes en revue force brute, canaux auxiliaires, rejeu et homme du milieu.
7. **TLS et HTTPS en pratique** — tu décortiques le handshake TLS 1.3 et configures HTTPS.
8. **Cryptographie post-quantique et perspectives** — tu découvres ML-KEM, ML-DSA et l'approche hybride.

Le cours assemble les primitives une à une, puis les montre combinées dans TLS avant d'ouvrir sur leur remplacement post-quantique.

## Comment travailler ce cours

Compte environ 7 h 45 de lecture. Le chapitre 3 a un TP dans le terminal Nyx avec OpenSSL : chiffrer et déchiffrer un fichier en AES-256, générer une paire de clés RSA et un certificat auto-signé.

Chaque chapitre est validé par son quiz (70 % de bonnes réponses), puis ses flashcards reviennent en révision espacée dans Révision. Le TP met la lecture en pratique. L'examen final, réussi à 70 %, se débloque quand tous les chapitres sont validés.

<TipCallout>Refais à la main, avec de petits nombres, l'exemple RSA du chapitre 3 avant de passer à OpenSSL : tu verras exactement ce que l'outil calcule pour toi.</TipCallout>
