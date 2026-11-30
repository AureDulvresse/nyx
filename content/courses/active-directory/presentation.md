## Pour qui

Ce cours s'adresse à toi si tu veux auditer ou défendre un réseau d'entreprise sous Windows. Il suppose que tu connais déjà Linux, les réseaux et l'administration d'un annuaire. Active Directory centralise les identités de la plupart des organisations : le compromettre revient souvent à contrôler tout le système d'information, d'où sa place centrale en pentest interne comme en défense.

## Ce que tu sauras faire

- Énumérer un domaine via LDAP et BloodHound CE pour cartographier les chemins d'attaque et prioriser les cibles.
- Expliquer Kerberos, mener un Kerberoasting ou un AS-REP Roasting en lab et durcir les comptes de service.
- Reconnaître le mouvement latéral (Pass-the-Hash, Pass-the-Ticket, exécution distante) et l'élévation de privilèges Windows locale, puis les détecter.
- Identifier les abus de délégation, d'ACL, de GPO et d'ADCS, et corriger ces configurations.
- Détecter Golden Ticket, Silver Ticket et DCSync, et mener une remédiation après compromission.
- Conduire un audit AD et appliquer le modèle de tiering avec PingCastle et les points de contrôle ANSSI.

## Prérequis

Ce cours s'appuie sur **Réseaux Informatiques** (ports, DNS, analyse de trafic), **Linux pour la Cybersécurité** (le terminal Kali d'où partent les outils) et **Administration Systèmes et Réseaux d'Entreprise** (Windows Server, Active Directory côté administrateur, gestion des identités et des accès).

## Le parcours

1. **Introduction à Active Directory et Windows Server** — tu poses forêt, domaine, OU, contrôleur de domaine et relations d'approbation.
2. **Énumération AD — LDAP, BloodHound et PowerView** — tu cartographies l'annuaire et ses chemins d'attaque.
3. **Kerberos et ses faiblesses — Kerberoasting et AS-REP Roasting** — tu comprends TGT et TGS, puis leurs failles et leur détection.
4. **Mouvement latéral — Pass-the-Hash, Pass-the-Ticket et exécution distante** — tu suis l'attaquant de machine en machine.
5. **Élévation de privilèges Windows locale** — tu audites un poste avec les outils de l'attaquant.
6. **Abus de délégation Kerberos et de GPO** — tu étudies délégations, ACL dangereuses, GPO et ADCS.
7. **Persistance — Golden Ticket, Silver Ticket et DCSync** — tu comprends le rôle de krbtgt et la double rotation.
8. **Méthodologie d'audit AD et durcissement — le modèle de tiering** — tu structures un audit et priorises le durcissement.

Le cours suit un chemin d'attaque complet, de la reconnaissance à la persistance, associe chaque étape à sa détection, puis conclut sur la défense.

## Comment travailler ce cours

Compte environ 7 h 30 de lecture. Le chapitre 3 a un TP dans le terminal Nyx : extraire puis casser un ticket de service sur le lab ad-001.

Chaque chapitre est validé par son quiz (70 % de bonnes réponses), puis ses flashcards reviennent en révision espacée dans Révision. Le TP met la lecture en pratique. L'examen final, réussi à 70 %, se débloque quand tous les chapitres sont validés.

<TipCallout>Tiens un tableau à trois colonnes, technique, événement Windows qui la trahit, contre-mesure : il résume le cours et prépare directement un audit.</TipCallout>
