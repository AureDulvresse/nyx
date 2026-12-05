---
title: Chiffrement applicatif et enveloppe de clés
chapter: 1
course: cryptographie-appliquee
difficulty: intermediate
duration: 45
tags: [cryptographie-appliquee, chiffrement, aead, enveloppe, donnees]
objectives:
  - Distinguer chiffrement au niveau applicatif, du stockage et du transport
  - Expliquer le chiffrement par enveloppe et le rôle des clés de données et de protection
  - Définir les métadonnées nécessaires au déchiffrement sans exposer de secret
  - Établir des exigences de confidentialité, intégrité, disponibilité et restauration
---

## Introduction

Chiffrer un volume, activer TLS ou utiliser AES-GCM ne répond pas à la même question. TLS protège un échange en transit ; le chiffrement du disque protège certains scénarios de perte du support ; le chiffrement applicatif peut garder les champs sensibles protégés même lorsqu'un stockage ou une sauvegarde est consulté séparément. La bonne décision dépend de l'actif, du modèle de menace et des personnes qui doivent pouvoir lire les données.

Le chiffrement ne remplace ni les contrôles d'accès, ni les sauvegardes, ni la gestion des clés. Si une application autorisée déchiffre trop de données, ou si la clé est enregistrée avec les données, la protection promise disparaît.

## Où appliquer la protection

| Couche | Protection principale | Limite à vérifier |
| --- | --- | --- |
| Transport (TLS) | Réduit l'exposition des échanges entre deux extrémités | Les données sont généralement en clair dans chaque extrémité |
| Stockage ou volume | Protège notamment un support perdu ou mis au rebut | Un service qui monte le volume peut souvent lire les données |
| Application | Permet de limiter quels services et rôles déchiffrent certains champs | Complexifie recherche, partage, sauvegarde et rotation |

Avant de choisir, définis les données à protéger, la durée de conservation, les chemins de lecture et les impacts d'une indisponibilité de clé. Le chiffrement sélectif est utile lorsque les données et les rôles sont clairement identifiés ; il ajoute aussi des opérations et des modes de panne.

## Chiffrement par enveloppe

Pour éviter d'utiliser une même clé maîtresse directement sur un grand volume, un système peut générer une **clé de données** (DEK) aléatoire et chiffrer chaque objet avec un mode authentifié tel qu'AES-GCM. La DEK est ensuite protégée par une **clé de chiffrement de clés** (KEK), conservée séparément dans un service de gestion de clés.

```mermaid
flowchart LR
    P["Données"] --> E["Chiffrement AEAD avec DEK"]
    D["DEK aléatoire"] --> E
    D --> W["KEK protège la DEK"]
    K["KMS / HSM : KEK"] --> W
    E --> C["Chiffré + nonce + tag"]
    W --> M["DEK protégée"]
    C --> O["Objet stocké"]
    M --> O
```

Le stockage associe au chiffré le nonce, le tag d'authentification, l'identifiant de version de la KEK et la DEK protégée. Ces valeurs ne sont pas toutes secrètes, mais elles doivent être liées au bon objet et validées. Les métadonnées authentifiées supplémentaires (AAD), par exemple l'identifiant de l'enregistrement ou son type, empêchent de déplacer un chiffré vers un autre contexte sans détection.

La DEK ne doit pas être réutilisée avec un nonce GCM répété. Privilégie une bibliothèque reconnue qui génère correctement les nonces et vérifie le tag avant de livrer le clair. En cas d'échec d'authentification, le contenu doit être rejeté, jamais partiellement traité.

## Choisir une architecture opérable

L'enveloppe réduit le nombre de clés qui doivent être protégées et permet de re-protéger les DEK sans rechiffrer tout le volume lorsque la KEK change. Le déchiffrement dépend cependant du service KMS et de ses autorisations : prévois quotas, disponibilité, journalisation et procédure de reprise.

### Questions de conception

- Qui peut demander le déchiffrement, pour quelle opération et sous quelle identité de service ?
- Les métadonnées exposent-elles des informations sensibles, même si le contenu est chiffré ?
- Comment une sauvegarde conserve-t-elle les versions et les informations nécessaires à la restauration ?
- Quelle équipe peut restaurer l'accès si la région ou le compte KMS devient indisponible ?

## Erreurs fréquentes

- Stocker la clé de chiffrement dans la même base que les données protégées.
- Confondre transport chiffré avec chiffrement persistant au niveau applicatif.
- Supposer que des données chiffrées sont intègres sans vérifier un tag AEAD.
- Oublier qu'une sauvegarde chiffrée est inutilisable sans procédure de récupération de clé testée.

## À retenir

- Le chiffrement doit répondre à un modèle de menace et s'accompagner d'un contrôle d'accès.
- Une enveloppe sépare les DEK utilisées pour les données des KEK qui les protègent.
- Nonce, tag et version de clé font partie du format à conserver et à valider.
- La restauration doit être testée comme une exigence de sécurité et de disponibilité.

## Questions de révision

1. Pourquoi le chiffrement TLS ne protège-t-il pas une base de données copiée depuis le serveur ?
2. Quel est le rôle distinct d'une DEK et d'une KEK ?
3. Pourquoi l'identifiant d'un enregistrement peut-il être utile comme donnée authentifiée supplémentaire ?
