## Pour qui

Ce cours s'adresse à toi si tu veux comprendre ce qui s'est passé après une attaque, que tu vises un poste en SOC, en réponse à incident ou en investigation numérique. Il suppose que tu es à l'aise avec Linux et les réseaux. Une investigation rigoureuse décide de la suite : contenir l'attaquant, prouver les faits, corriger la détection qui a échoué.

## Ce que tu sauras faire

- Conduire une investigation fondée sur des hypothèses, en respectant l'ordre de volatilité et la chaîne de preuve.
- Acquérir une image disque et la mémoire vive, et en garantir l'intégrité par un hash SHA-256.
- Analyser un dump mémoire avec Volatility 3 et repérer processus anormaux, connexions et injections.
- Exploiter les artefacts NTFS et Windows, retrouver des fichiers supprimés et détecter le timestomping.
- Corréler journaux Windows, Linux et réseau en UTC pour reconstruire une chronologie, repérer un C2 ou une exfiltration et écrire une règle YARA simple.
- Rédiger un rapport DFIR qui distingue faits établis et hypothèses, puis clôturer l'investigation.

## Prérequis

Ce cours s'appuie sur **Linux pour la Cybersécurité** (terminal, journaux système, processus) et sur **Réseaux Informatiques** (protocoles, capture et analyse de trafic avec tcpdump et Wireshark).

## Le parcours

1. **Introduction au DFIR et méthodologie d'investigation** — tu poses les cadres NIST et SANS, l'ordre de volatilité et le carnet d'investigation.
2. **Acquisition de preuves numériques** — tu choisis méthode et format d'image, puis vérifies l'intégrité.
3. **Analyse de la mémoire vive avec Volatility** — tu suis une méthode en cinq étapes pour extraire les indicateurs de compromission.
4. **Analyse forensique de disque** — tu explores NTFS et les artefacts Windows avec The Sleuth Kit.
5. **Analyse des logs et reconstruction de timeline** — tu tries les Event ID, appliques des règles Sigma et corrèles les sources.
6. **Forensique réseau — capture et analyse de trafic** — tu analyses une capture pour repérer beaconing, anomalies DNS et métadonnées TLS.
7. **Détection de malware et analyse statique/dynamique de base** — tu examines un binaire en sécurité et en tires des indicateurs.
8. **Rédiger un rapport DFIR et clôturer une investigation** — tu écris pour plusieurs publics et conduis le retour d'expérience.

Le cours suit le déroulé réel d'une investigation : méthode, collecte, analyse de chaque source de preuve, puis restitution.

## Comment travailler ce cours

Compte environ 8 h 15 de lecture. Le chapitre 3 a un TP dans le terminal Nyx : analyser la mémoire avec Volatility sur le lab dfir-001.

Chaque chapitre est validé par son quiz (70 % de bonnes réponses), puis ses flashcards reviennent en révision espacée dans Révision. Le TP met la lecture en pratique. L'examen final, réussi à 70 %, se débloque quand tous les chapitres sont validés.

<TipCallout>Tiens dès le premier chapitre un carnet d'investigation horodaté : chaque commande, chaque hash, chaque hypothèse. Il nourrira ton rapport final.</TipCallout>
