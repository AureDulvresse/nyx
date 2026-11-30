# Active Directory & Windows — consignes NotebookLM

Cours `active-directory` · 8 chapitres · catégorie Offensif. Fichier généré par `npm run content:notebooklm` : ne pas l’éditer à la main.

## Présentation du cours (vidéo de 2 à 3 minutes)

- **Source** : `content/courses/active-directory/presentation.md`
- **Format conseillé** : vidéo, format court
- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »

```text
Présente en français, en tutoyant et en 2 à 3 minutes, le cours « Active Directory & Windows » à de futurs apprenants en cybersécurité : à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre qu’elle ne dise. Termine en invitant à commencer le chapitre 1.
```

## Chapitre 1 — Introduction à Active Directory et Windows Server

- **Source** : `content/courses/active-directory/01-introduction-active-directory.md` (seule source du notebook pour cette vidéo)
- **Niveau** : débutant · **Consigne** : 498 caractères
- **Où la publier** : page du chapitre 1 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau débutant, explique « Introduction à Active Directory et Windows Server » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre les concepts fondamentaux d'Active Directory (forêt, domaine, OU, objets) ; analyser les relations d'approbation et leurs risques inter-domaines. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre les concepts fondamentaux d'Active Directory (forêt, domaine, OU, objets)
- [ ] Situer le rôle du contrôleur de domaine, de LDAP et de Kerberos dans l'authentification
- [ ] Analyser les relations d'approbation et leurs risques inter-domaines
- [ ] Comprendre la logique de chemin d'attaque qui structure tout pentest AD

## Chapitre 2 — Énumération AD — LDAP, BloodHound et PowerView

- **Source** : `content/courses/active-directory/02-enumeration-ad.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 494 caractères
- **Où la publier** : page du chapitre 2 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Énumération AD — LDAP, BloodHound et PowerView » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre ce que l'énumération AD révèle et pourquoi elle est possible ; identifier les cibles prioritaires (comptes à privilèges, SPN, délégations). Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre ce que l'énumération AD révèle et pourquoi elle est possible
- [ ] Utiliser BloodHound Community Edition pour visualiser et auditer les chemins d'attaque
- [ ] Identifier les cibles prioritaires (comptes à privilèges, SPN, délégations)
- [ ] Détecter une reconnaissance LDAP anormale et durcir la lisibilité de l'annuaire

## Chapitre 3 — Kerberos et ses faiblesses — Kerberoasting et AS-REP Roasting

- **Source** : `content/courses/active-directory/03-kerberos-kerberoasting.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 435 caractères
- **Où la publier** : page du chapitre 3 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Kerberos et ses faiblesses — Kerberoasting et AS-REP Roasting » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le fonctionnement de l'authentification Kerberos (TGT, TGS, KDC). Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le fonctionnement de l'authentification Kerberos (TGT, TGS, KDC)
- [ ] Comprendre pourquoi le Kerberoasting (T1558.003) et l'AS-REP Roasting (T1558.004) sont possibles
- [ ] Détecter ces attaques via les événements Windows et le chiffrement des tickets
- [ ] Appliquer les contre-mesures (gMSA, mots de passe longs, chiffrement AES)

## Chapitre 4 — Mouvement latéral — Pass-the-Hash, Pass-the-Ticket et exécution distante

- **Source** : `content/courses/active-directory/04-mouvement-lateral.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 500 caractères
- **Où la publier** : page du chapitre 4 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Mouvement latéral — Pass-the-Hash, Pass-the-Ticket et exécution distante » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le principe du mouvement latéral dans un domaine ; distinguer Pass-the-Hash (T1550.002) et Pass-the-Ticket (T1550.003). Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le principe du mouvement latéral dans un domaine
- [ ] Distinguer Pass-the-Hash (T1550.002) et Pass-the-Ticket (T1550.003)
- [ ] Comprendre les techniques d'exécution distante (WinRM, PsExec, WMI) et leur détection
- [ ] Déployer les contre-mesures (LAPS, tiering, Credential Guard, détection comportementale)

## Chapitre 5 — Élévation de privilèges Windows locale

- **Source** : `content/courses/active-directory/05-elevation-privileges-windows.md` (seule source du notebook pour cette vidéo)
- **Niveau** : intermédiaire · **Consigne** : 484 caractères
- **Où la publier** : page du chapitre 5 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau intermédiaire, explique « Élévation de privilèges Windows locale » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : identifier les vecteurs d'élévation de privilèges Windows les plus courants ; comprendre comment un service ou un privilège mal configuré est abusé. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Identifier les vecteurs d'élévation de privilèges Windows les plus courants
- [ ] Comprendre comment un service ou un privilège mal configuré est abusé
- [ ] Auditer un poste avec les mêmes outils que l'attaquant, de façon défensive
- [ ] Corriger et détecter les configurations à risque

## Chapitre 6 — Abus de délégation Kerberos, d'ACL et de GPO

- **Source** : `content/courses/active-directory/06-abus-delegation-gpo.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 485 caractères
- **Où la publier** : page du chapitre 6 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Abus de délégation Kerberos, d'ACL et de GPO » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre les trois types de délégation Kerberos et leurs risques ; identifier les droits ACL dangereux sur des objets AD et leurs chemins d'attaque. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre les trois types de délégation Kerberos et leurs risques
- [ ] Identifier les droits ACL dangereux sur des objets AD et leurs chemins d'attaque
- [ ] Reconnaître l'abus de GPO comme vecteur de compromission de domaine
- [ ] Durcir la délégation, les ACL, les GPO et les services de certificats (ADCS)

## Chapitre 7 — Persistance — Golden Ticket, Silver Ticket et DCSync

- **Source** : `content/courses/active-directory/07-persistence-golden-silver-ticket.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 495 caractères
- **Où la publier** : page du chapitre 7 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Persistance — Golden Ticket, Silver Ticket et DCSync » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : comprendre le rôle du compte krbtgt et le mécanisme du Golden Ticket et du Silver Ticket ; comprendre l'attaque DCSync et ses conditions d'exploitation. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Comprendre le rôle du compte krbtgt et le mécanisme du Golden Ticket et du Silver Ticket
- [ ] Comprendre l'attaque DCSync et ses conditions d'exploitation
- [ ] Détecter ces techniques (événements 4662, 4769, durées de vie anormales)
- [ ] Mener une remédiation post-compromission (double rotation krbtgt, nettoyage des droits)

## Chapitre 8 — Méthodologie d'audit AD et durcissement — le modèle de tiering

- **Source** : `content/courses/active-directory/08-methodologie-audit-durcissement.md` (seule source du notebook pour cette vidéo)
- **Niveau** : avancé · **Consigne** : 491 caractères
- **Où la publier** : page du chapitre 8 → « Médias du chapitre (admin) »

```text
En français, en tutoyant, pour des apprenants en cybersécurité de niveau avancé, explique « Méthodologie d'audit AD et durcissement — le modèle de tiering » d'après la source seule, sans inventer de commande, de chiffre ni de date. Objectifs : structurer une méthodologie d'audit Active Directory complète ; prioriser les mesures de durcissement selon leur impact réel et leur coût. Termine par 3 points à retenir. Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.
```

Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :

- [ ] Structurer une méthodologie d'audit Active Directory complète
- [ ] Comprendre et appliquer le modèle de tiering (Tier 0/1/2) et son évolution, l'Enterprise Access Model
- [ ] Utiliser les outils d'audit défensif (PingCastle, BloodHound CE, points de contrôle ANSSI)
- [ ] Prioriser les mesures de durcissement selon leur impact réel et leur coût
