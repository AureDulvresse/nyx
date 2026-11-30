# Cryptographie Avancée — consignes NotebookLM

Cours `cryptographie` · 8 chapitres · catégorie Fondamentaux. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/cryptographie/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Cryptographie Avancée » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Introduction à la cryptographie moderne

- **Source** : `content/courses/cryptographie/01-introduction-cryptographie.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 456 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Introduction à la cryptographie moderne » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer les quatre objectifs fondamentaux de la cryptographie et la primitive qui sert chacun d'eux ; maîtriser le vocabulaire de base (clair, chiffré, clé, cryptanalyse, niveau de sécurité en bits). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer les quatre objectifs fondamentaux de la cryptographie et la primitive qui sert chacun d'eux
- [ ] Maîtriser le vocabulaire de base (clair, chiffré, clé, cryptanalyse, niveau de sécurité en bits)
- [ ] Distinguer chiffrement symétrique, asymétrique et hybride, et savoir lequel choisir
- [ ] Comprendre le principe de Kerckhoffs et pourquoi il ne faut jamais inventer sa propre cryptographie
- [ ] Reconnaître les algorithmes obsolètes et les sources de recommandations à jour (NIST, ANSSI)

## Chapitre 2 — Chiffrement symétrique — AES et modes opératoires

- **Source** : `content/courses/cryptographie/02-chiffrement-symetrique-aes.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 439 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Chiffrement symétrique — AES et modes opératoires » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre la structure d'AES (blocs de 128 bits, tours, opérations internes) ; distinguer les principaux modes opératoires (ECB, CBC, CTR, GCM, XTS) et leurs garanties. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre la structure d'AES (blocs de 128 bits, tours, opérations internes)
- [ ] Distinguer les principaux modes opératoires (ECB, CBC, CTR, GCM, XTS) et leurs garanties
- [ ] Expliquer pourquoi ECB est dangereux et pourquoi la réutilisation d'un IV ou d'un nonce est catastrophique
- [ ] Choisir un chiffrement authentifié (AES-GCM, ChaCha20-Poly1305) et l'utiliser correctement
- [ ] Dériver une clé à partir d'un mot de passe avec une fonction adaptée

## Chapitre 3 — Chiffrement asymétrique — RSA et courbes elliptiques

- **Source** : `content/courses/cryptographie/03-chiffrement-asymetrique-rsa.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 447 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Chiffrement asymétrique — RSA et courbes elliptiques » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : dérouler un exemple chiffré complet de génération de clés, chiffrement et déchiffrement RSA ; comprendre l'échange de clé Diffie-Hellman et le problème du logarithme discret. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Dérouler un exemple chiffré complet de génération de clés, chiffrement et déchiffrement RSA
- [ ] Comprendre l'échange de clé Diffie-Hellman et le problème du logarithme discret
- [ ] Comparer RSA et la cryptographie sur courbes elliptiques (ECDH, ECDSA, X25519, Ed25519)
- [ ] Identifier les erreurs classiques d'implémentation RSA et ECDSA et leurs attaques
- [ ] Générer, inspecter et utiliser des clés avec OpenSSL 3

## Chapitre 4 — Fonctions de hachage — SHA-256, intégrité et mots de passe

- **Source** : `content/courses/cryptographie/04-fonctions-hachage.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 462 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Fonctions de hachage — SHA-256, intégrité et mots de passe » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : connaître les propriétés d'une fonction de hachage cryptographique et le paradoxe des anniversaires ; savoir pourquoi MD5 et SHA-1 sont cassés et choisir entre SHA-2, SHA-3 et BLAKE2. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Connaître les propriétés d'une fonction de hachage cryptographique et le paradoxe des anniversaires
- [ ] Savoir pourquoi MD5 et SHA-1 sont cassés et choisir entre SHA-2, SHA-3 et BLAKE2
- [ ] Utiliser un HMAC pour authentifier un message et éviter l'attaque par extension de longueur
- [ ] Distinguer hachage d'intégrité et hachage de mots de passe (Argon2id, scrypt, bcrypt, sel, poivre)
- [ ] Évaluer la résistance d'une base de hashs volée face à un outil comme hashcat

## Chapitre 5 — Infrastructure à clés publiques (PKI) et certificats

- **Source** : `content/courses/cryptographie/05-infrastructure-cles-publiques-pki.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 480 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Infrastructure à clés publiques (PKI) et certificats » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le rôle d'une autorité de certification et le cycle de vie d'un certificat (CSR, émission, renouvellement, révocation) ; lire les champs d'un certificat X.509 v3 et décrire la chaîne de confiance. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le rôle d'une autorité de certification et le cycle de vie d'un certificat (CSR, émission, renouvellement, révocation)
- [ ] Lire les champs d'un certificat X.509 v3 et décrire la chaîne de confiance
- [ ] Connaître les évolutions récentes (durées de validité raccourcies, ACME, Certificate Transparency, recul d'OCSP)
- [ ] Construire une mini-PKI de laboratoire avec OpenSSL
- [ ] Identifier les scénarios d'attaque liés aux certificats et les mesures de défense

## Chapitre 6 — Attaques cryptographiques classiques

- **Source** : `content/courses/cryptographie/06-attaques-cryptographiques-classiques.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 448 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Attaques cryptographiques classiques » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : distinguer les grandes familles d'attaques cryptographiques ; comprendre le principe d'une attaque par force brute et par dictionnaire ; reconnaître les attaques par canal auxiliaire (side-channel). Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Distinguer les grandes familles d'attaques cryptographiques
- [ ] Comprendre le principe d'une attaque par force brute et par dictionnaire
- [ ] Reconnaître les attaques par canal auxiliaire (side-channel)

## Chapitre 7 — TLS et HTTPS en pratique

- **Source** : `content/courses/cryptographie/07-tls-https-en-pratique.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 472 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « TLS et HTTPS en pratique » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : décrire précisément le handshake TLS 1.3 et ce qui le distingue de TLS 1.2 ; expliquer la confidentialité persistante (forward secrecy) et pourquoi ECDHE l'apporte ; lire et choisir des suites de chiffrement TLS 1.2 et TLS 1.3. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Décrire précisément le handshake TLS 1.3 et ce qui le distingue de TLS 1.2
- [ ] Expliquer la confidentialité persistante (forward secrecy) et pourquoi ECDHE l'apporte
- [ ] Lire et choisir des suites de chiffrement TLS 1.2 et TLS 1.3
- [ ] Comprendre l'échange de clé hybride X25519MLKEM768 déjà déployé sur le web
- [ ] Configurer HTTPS correctement (versions, suites, HSTS, preload) en s'appuyant sur les recommandations Mozilla
- [ ] Auditer une configuration TLS avec openssl s_client, testssl.sh et nmap

## Chapitre 8 — Cryptographie post-quantique et perspectives

- **Source** : `content/courses/cryptographie/08-cryptographie-post-quantique.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 489 caractères
- **Où la publier** : page du chapitre 8 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Cryptographie post-quantique et perspectives » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : expliquer intuitivement pourquoi les algorithmes de Shor et de Grover menacent différemment l'asymétrique et le symétrique ; évaluer l'urgence de la migration avec le scénario « harvest now, decrypt later » et l'inégalité de Mosca. Termine par 3 points à retenir.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Expliquer intuitivement pourquoi les algorithmes de Shor et de Grover menacent différemment l'asymétrique et le symétrique
- [ ] Évaluer l'urgence de la migration avec le scénario « harvest now, decrypt later » et l'inégalité de Mosca
- [ ] Connaître les standards NIST FIPS 203 (ML-KEM, ex-CRYSTALS-Kyber), FIPS 204 (ML-DSA, ex-CRYSTALS-Dilithium) et FIPS 205 (SLH-DSA, ex-SPHINCS+)
- [ ] Comprendre l'approche hybride et son déploiement dans TLS, SSH et les messageries
- [ ] Construire un plan de migration fondé sur l'inventaire cryptographique et la crypto-agilité
- [ ] Manipuler ML-KEM et ML-DSA avec OpenSSL 3.5
