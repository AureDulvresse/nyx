# Nyx — Spécification projet

> **Nyx** — plateforme d'apprentissage de la cybersécurité et de l'IA (multi-comptes, comptes créés par un admin).
> *"Master the night, own the light."* — Aure, Pointe-Noire, Congo.

Ce document est la référence pour toute contribution (humaine ou IA). Il décrit **ce qui existe et
les règles à respecter**, pas un tutoriel de génération. En cas de doute, le code fait foi :
mettre ce fichier à jour quand une règle ou un choix d'architecture change.

---

## 1. Périmètre

Tout est au service d'une boucle d'apprentissage unique :
**lire → valider par le quiz → réviser (répétition espacée) → pratiquer → examen final**.

| Navigation | Contenu |
| --- | --- |
| **Aujourd'hui** (`/`) | Séance du jour ordonnée (révision → reprise du chapitre → consolidation), série de jours, maîtrise, cours en cours, pratique débloquée |
| **Cours** (`/courses`) | Parcours recommandés + catalogue ; page chapitre = lecture (audio Piper), quiz intégré qui **valide** le chapitre, note personnelle, ressources ; examen final débloqué quand tous les chapitres sont validés |
| **Révision** (`/flashcards`) | Séance mélangeant tous les cours (SM-2) : révisions dues + au plus 15 nouvelles cartes (cours entamés uniquement) ; une carte ratée revient en fin de séance |
| **Pratique** (`/practice`) | TP par chapitre, Nyx Labs (Docker, terminal web, flags), mémo des commandes (`/cheatsheet`) |

Règles de la boucle (ne pas casser) :
- Un chapitre n'est **validé que par son quiz** (seuil `QUIZ_PASS_RATIO` = 70 %, identique à l'examen et au seuil « chapitre faible ») ; pas de bouton « marquer terminé ».
- Les étapes d'un TP se révèlent progressivement : l'étape suivante apparaît après validation de la précédente. Chaque étape explique son objectif, l'action à réaliser et le résultat à observer/interpréter. Le journal conserve les commandes, leur sortie et leur code de retour ; les critères déclarés sont vérifiés côté serveur et une étape automatisée ne peut pas être validée manuellement. Le TP se termine automatiquement quand toutes ses étapes sont validées.
- Un TP sans terminal déclare `requiresTerminal: false` et fournit un exercice interactif vérifiable pour chaque étape : choix unique/multiple, associations (`matching`) ou classement (`ordering`). Les réponses sont corrigées côté serveur ; les corrigés ne sont jamais envoyés au navigateur, les indices se dévoilent progressivement après les erreurs et seule la réussite valide l'étape.
- Les étapes de rédaction peuvent fournir une `rubric` de critères à vérifier. La grille est enregistrée par apprenant et valide l'étape quand tous ses critères sont cochés ; elle ne se combine ni avec un exercice ni avec une validation automatique.
- Une étape validée propose un débrief personnel facultatif (« quelle preuve as-tu observée, et que t'apprend-elle ? »), conservé par apprenant sans bloquer la progression.
- Les `tags` des questions de quiz/examen et des exercices TP, ainsi que ceux des étapes TP vérifiées, servent d'identifiants de notions. Les bilans d'évaluation, les recommandations du jour et les tendances admin s'appuient sur les réponses à ces notions ; réutiliser les mêmes tags dans le contenu lié.
- Chaque mauvaise réponse de quiz/examen ou d'exercice TP devient une flashcard personnelle (`contentKey` `mistake:…`), réinitialisée si l'erreur se répète et intégrée à la séance SM-2.
- La séance du jour suit l'ordre révision due → reprise du chapitre → notion faible → consolidation. Les faiblesses sont calculées sur les dernières réponses par question, sur les six derniers mois.
- Gamification limitée à la **série de jours** et à la **maîtrise** (chapitres validés, examens) : pas de points, crédits ni niveaux.
- **Prérequis** : un cours s'ouvre quand tous les cours de son `dependsOn` sont terminés (chapitres + examen). Exceptions : un cours déjà entamé reste ouvert, les admins voient tout. Vérifié côté serveur (`resolveCourseAccess`) sur chapitre, examen, quiz et ouverture de chapitre.
- **Résultat d'examen** : annoncé dans une modale (correction → score qui monte vers le seuil → verdict) qui ne se ferme que sur un geste explicite de l'apprenant ; le détail reste sur la page et l'annonce peut être rejouée. `prefers-reduced-motion` saute le suspense.
- **Médias de chapitre et de cours** : un admin téléverse vidéos et audios depuis la page chapitre, ou une présentation depuis la page du cours (upload reprenable tus → service `tusd`) ; l'apprenant peut lire, regarder ou écouter le chapitre (onglets Vidéo/Audio, vitesse, reprise de la position). La présentation d'un cours reste lisible quand il est verrouillé ; les médias de chapitre suivent le verrou. Formats lisibles par le navigateur uniquement (MP4/WebM, MP3/M4A/OGG/WAV), sans transcodage.
- **Lecture audio** : le texte lu est préparé par `stripMarkdownForSpeech` (composants `Steps`/tableaux lus, encadrés annoncés, code remplacé par un repère) ; prononciations corrigées dans `content/speech-lexicon.json` ; lecteur flottant toujours visible (Espace = pause, Échap = arrêt).

### Comptes

- Pas d'inscription publique : un admin crée les comptes (`/admin/users`), avec mot de passe provisoire généré et affiché une seule fois ; il peut changer le rôle, désactiver, réinitialiser ou supprimer (jamais son propre compte, et il reste toujours un admin actif).
- La page admin affiche le suivi pédagogique sans classement : chapitres validés, TP terminés, réussites aux examens et activité récente, avec le détail des cours commencés, la prochaine étape des TP en cours et les notions à retravailler collectivement. Les tendances de notions couvrent les 30 derniers jours et nécessitent plusieurs réponses et apprenants.
- Chaque apprenant a sa propre progression : `ChapterProgress`, `FlashcardReview`, `TPProgress`, `CheatFavorite`, tentatives de quiz/examen, sessions de lab, ressources perso, cartes d'erreur (`Flashcard.ownerId`). Le contenu reste partagé.
- `getCurrentUser()` relit le compte en base à chaque requête (désactivation/rôle effectifs immédiatement) ; pages : `requireUser()` / `requireAdmin()` (→ 403 via `forbidden()`) ; actions : `runUserAction()` — **toute action touchant des données d'apprenant passe par lui**, et vérifie la propriété (sessions de lab/TP, ressources, examens).
- Le WebSocket du terminal authentifie le cookie Auth.js et vérifie que la session Docker appartient à l'utilisateur. Une session TP est indexée par utilisateur et TP : un rafraîchissement reprend le même conteneur au lieu d'en créer un autre.
- Caches Redis de progression indexés par utilisateur (`u:<userId>:…`).

**Hors périmètre (supprimé volontairement — ne pas réintroduire sans décision explicite)** :
assistant IA « Ask Nyx » (Ollama), reconnaissance vocale (Whisper), stockage objet MinIO/S3,
portfolio, projets, suivi de certifications, graphe de dépendances, notes globales, commentaires,
points/crédits/niveaux, upload de couverture de cours.
Objectif : une application légère — **PostgreSQL + Redis** (+ **Piper** pour la lecture audio, facultatif).

---

## 2. Stack

- **Next.js 16** (App Router, Server Components, Server Actions) · **React 19** · **TypeScript strict**
  - ⚠️ Cette version de Next diffère des versions connues : consulter `node_modules/next/dist/docs/` avant d'utiliser une API.
- **Serveur custom** `server.ts` (Next + WebSocket `/ws/terminal` + `node-pty`), lancé avec `tsx`
- **PostgreSQL 16** via **Prisma 7** (`@prisma/adapter-pg`)
- **Redis 7** (`ioredis`) : cache, sessions de labs, rate-limit
- **Docker** (`dockerode`) : environnements de labs
- **Auth** : NextAuth v5 (JWT, page `/login`), routes protégées par `src/proxy.ts`, rôles `admin` / `learner` ; pages d'erreur `not-found.tsx` (404) et `forbidden.tsx` (403, `experimental.authInterrupts`)
- **UI** : Tailwind 4, composants [shadcn/ui](https://ui.shadcn.com/docs/) dans `src/components/ui` (Radix via `radix-ui`, `components.json` configuré), **hugeicons-react** (jamais Lucide — adapter les icônes des composants shadcn ajoutés), framer-motion, xterm.js, Mermaid. Avant de créer un composant d'interface, vérifier s'il existe dans shadcn.
- **Validation** : zod · **Notifications** : Sonner (`components/ui/sonner.tsx`, hook `useToast`), en haut à droite sous l'en-tête (le bas est occupé par le lecteur audio et la barre mobile)
- **Synthèse vocale** : Piper (`infra/piper`, FastAPI) appelé par `src/app/api/tts/route.ts` (auth + rate-limit), audio mis en cache sur disque (bucket `tts`), lecture continue côté client via Web Audio API (`useTextToSpeech`)
- **Fichiers uploadés** : disque local (`STORAGE_DIR`, défaut `./storage`), servis par `src/app/uploads/[...path]/route.ts`
- **Médias de cours** : service `tusd` (upload reprenable, protocole tus, libre et hors ligne). Le navigateur envoie vers `/media-upload/` (relayé par `server.ts`, même origine) ; tusd demande l'autorisation à `/api/media/hook` en transmettant le cookie (admin requis, type/taille vérifiés, cible = un chapitre **ou** un cours, jamais les deux), puis l'app enregistre `ChapterMedia` (`chapterId` ou `courseId`) après relecture du `.info` sur disque. Lecture par `src/app/media/[id]/route.ts` (HTTP Range ; verrou du cours appliqué aux médias de chapitre). Fichiers dans `MEDIA_DIR` (volume `media_data` partagé app/tusd).

---

## 3. Services Docker

| Fichier | Contenu |
| --- | --- |
| `docker-compose.yml` | `postgres`, `redis`, `piper`, `tusd` (upload des médias, sans port publié), `app` (stage `dev` du Dockerfile, code monté, hot reload) |
| `docker-compose.preprod.yml` | `app` (stage `runner`, build de prod) + `tusd` + `nginx` sur `:8080`, réseau `nyx_default` |
| `Dockerfile` | Stages `base` → `deps` → `dev` / `builder` → `runner` (sans outils de compilation ni devDependencies) |
| `infra/kali-tools`, `infra/labs/*` | Images des labs (`npm run docker:build-kali`, `npm run docker:build-labs`) |

Règles :

- Images **épinglées sur une version** (`postgres:16-alpine`, `redis:7-alpine`…), jamais d'image non maintenue.
- Le conteneur `app` réécrit `DATABASE_URL`/`REDIS_URL` vers les noms de service : un seul `.env.local` sert à l'hôte et à Docker.
- Volumes nommés : `postgres_data`, `redis_data`, `uploads_data`, `media_data` (médias de cours, partagé app/tusd).

---

## 4. Variables d'environnement (`.env.local`)

```dotenv
DATABASE_URL="postgresql://nyx:nyx_dev_secret@localhost:5432/nyx?schema=public"
DIRECT_URL="postgresql://nyx:nyx_dev_secret@localhost:5432/nyx?schema=public"
REDIS_URL="redis://localhost:6379"
REDIS_PREFIX="nyx:"
NEXTAUTH_SECRET="<openssl rand -base64 32>"
NEXTAUTH_URL="http://localhost:3000"
DOCKER_SOCKET="/var/run/docker.sock"
LAB_SESSION_TIMEOUT_HOURS="2"
LAB_MAX_CONCURRENT_SESSIONS="3"
PIPER_URL="http://localhost:8082"
NYX_ADMIN_EMAIL="…"          # compte admin créé par db:seed si aucun utilisateur n'existe
NYX_ADMIN_PASSWORD="…"
# NYX_ADMIN_NAME="…"         # optionnel
# STORAGE_DIR="./storage"   # optionnel
# MEDIA_DIR="./storage/media"         # médias de cours (dans Docker : /media, volume partagé avec tusd)
# TUSD_URL="http://localhost:1080"    # service d'upload (dans Docker : http://tusd:8080)
```

Toute nouvelle variable : l'ajouter ici **et** dans le README.

---

## 5. Architecture en couches

```
app/ (routing)  →  components/features (UI)  →  hooks (état client)  →  actions (Server Actions)
                                                                            ↓
                                    services (logique pure)  ←  repositories (Prisma + cache Redis)
                                                                            ↓
                                                       infrastructure (docker, cache, storage, content)
domain/ : types métier purs, importables partout
lib/    : prisma singleton, schémas zod, utilitaires, constantes
```

| Couche | Dossier | Rôle | Interdit |
| --- | --- | --- | --- |
| Routing | `src/app` | Server Component : charge via repositories, passe des props, `notFound()` si absent | Logique métier, `!` sur des entités potentiellement absentes |
| Domain | `src/domain` | Types et interfaces purs | Toute dépendance (framework, Prisma) |
| Repositories | `src/repositories` | Accès données, cache Redis + invalidation après mutation. Interface dans `interfaces/`, implémentation Prisma dans `prisma/`, singletons dans `index.ts` | Logique métier |
| Services | `src/services` | Logique métier pure et testable (SM-2, scoring, progression, streak, labs via DI) | Prisma, Redis, Next |
| Actions | `src/actions` | Fines : valider (zod) → appeler service/repo → `revalidatePath()` → `ActionResult` | Prisma direct, logique métier |
| Infrastructure | `src/infrastructure` | Clients et adaptateurs : `docker`, `cache`, `storage`, `content` (MDX) | Logique métier |
| Composants | `src/components` | `ui/` atomes, `common/` molécules réutilisables, `features/<feature>/` organismes | Prisma, repositories |
| Hooks | `src/hooks` | État client, appels d'actions, WebSocket terminal | Accès données direct |

### Contrat des Server Actions

```ts
// src/lib/utils/result.ts
export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string }

// Schéma type d'une action
'use server'
export async function updateChapterStatus(input: UpdateChapterStatusInput): Promise<ActionResult<Chapter>> {
  const v = UpdateChapterStatusSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')
  try {
    const chapter = await chapterRepo.updateStatus(v.data.chapterId, v.data.status)
    revalidatePath('/courses')
    return ok(chapter)
  } catch {
    return err('Échec de la mise à jour du chapitre.', 'DB_ERROR')
  }
}
```

Les schémas zod vivent dans `src/lib/schemas/` et sont partagés entre actions et UI.

---

## 6. Règles de code

### TypeScript

- `strict`, aucun `any` (utiliser `unknown` + narrowing).
- Type de retour explicite sur toute fonction / méthode / composant / hook exporté.
- Imports absolus `@/…`.

### React / Next

- Server Components par défaut ; `'use client'` seulement si nécessaire (état, effets, événements, API navigateur).
- Pas de `setState` synchrone dans le corps d'un `useEffect` : dériver l'état, ou le réinitialiser dans le gestionnaire d'événement.
- Nettoyer timers, listeners et WebSockets dans les effets ; tableaux de dépendances complets.
- ESLint doit passer (`npm run lint`) ainsi que `npx tsc --noEmit`.

### Style / thème

- Couleurs uniquement via les tokens de `src/app/globals.css` — jamais de hex en dur dans un composant (seule exception : le thème xterm, aligné sur `--code-bg`).
- Identité : **cadre nuit** (`frame`, navigation) autour d'un **canevas de lecture** ; un seul violet de marque (`violet-nyx`, texte d'accent `purple`) ; police de titres Plus Jakarta Sans (`font-display`), texte Geist.
- Deux thèmes, clair « papier » et sombre « nuit douce », pensés pour de longues sessions : jamais de blanc ni de noir purs, couleurs sémantiques désaturées, pastels (`lime`, `lavender`, `coral`, `sky`, `sand`) réservés aux fonds d'encarts. Thème choisi via `data-theme` sur `<html>` (clair / sombre / système), appliqué avant le premier rendu ; la variante `dark:` suit ce choix.
- Tokens shadcn (`primary`, `muted`, `accent`, `popover`, `ring`…) mappés sur les tokens Nyx dans `@theme` : les composants du registre s'utilisent tels quels.
- Les blocs de code et le terminal restent sombres dans les deux thèmes ; `prefers-reduced-motion` est respecté.
- Icônes : `hugeicons-react` uniquement.

### Général

- DRY sans sur-abstraction : extraire dans `components/common` ou `lib/` dès qu'un motif se répète réellement.
- Pas de code mort ni de commentaires obsolètes ; les commentaires expliquent le *pourquoi*.
- Textes UI en français.

---

## 7. Redis

- Clés centralisées dans `src/infrastructure/cache/cache.keys.ts`, TTL dans `CACHE_TTL`.
- **Toujours un TTL** ; invalidation dans les repositories après chaque mutation.
- Sessions de labs et de TP en Redis (TTL 2 h), compteur de sessions actives ; les sessions TP sont aussi indexées par utilisateur et TP pour permettre leur reprise après rechargement.

---

## 8. Labs Docker

- Un réseau bridge isolé par session (sous-réseau déterministe), un conteneur Kali + les cibles du lab.
- Ressources limitées : 512 Mo RAM, 0,5 CPU, ulimits ; **jamais `--privileged`**.
- Maximum `LAB_MAX_CONCURRENT_SESSIONS` sessions simultanées (vérifié avant démarrage).
- Timeout automatique (`LAB_SESSION_TIMEOUT_HOURS`) avec nettoyage Docker + Redis.
- Terminal : WebSocket `/ws/terminal?sessionId=…` → `docker exec` via `node-pty` (resize via message JSON `{type:'resize',cols,rows}`).
- Les flags ne sont jamais envoyés au client (types `LabFlagPublic`).

---

## 9. Stockage des fichiers

- `storageService` (`src/infrastructure/storage`) implémente `IStorageService` sur disque local.
- Clés résolues sous `STORAGE_DIR` avec protection contre le path traversal ; buckets logiques `courses`, `labs`, `uploads`, `tts` (cache audio).
- Servi sous `/uploads/<bucket>/<key>` (authentifié via le proxy), avec un CSP `sandbox` pour neutraliser les SVG.
- Uploads validés : type MIME autorisé, 25 Mo max, rate-limit Redis.

---

## 10. Contenu (`content/`)

Tout le contenu pédagogique vit dans `content/` et est importé par `npm run db:seed`
(`prisma/seed.ts`, schémas zod dans `prisma/content/`) : import **idempotent** qui met à jour le
contenu sans jamais toucher à l'état de l'apprenant. Ne jamais remettre de contenu dans le code.

- Cours : `content/courses/<slug>/` — `course.json` (métadonnées + chapitres), `NN-titre.md`,
  `quizzes.json`, `exam.json`, `flashcards.json` (`id` stables), `resources.json`, `tps.json`.
- `presentation.md` (facultatif) : présentation du cours affichée sur sa page, sans frontmatter ni H1, sections « Pour qui », « Ce que tu sauras faire », « Prérequis », « Le parcours », « Comment travailler ce cours » (300 à 450 mots). Lue sur disque comme les chapitres, compilée par `content:check` ; ouverte tant que le cours n'est pas commencé, repliée ensuite. Elle sert aussi de source à la vidéo de présentation.
- Dans `tps.json`, `requiresTerminal` vaut `true` par défaut. Pour un TP sans shell, mettre `false` et définir `exercise` sur chaque étape : consigne, questions à choix unique/multiple, options, identifiants des réponses correctes, explication et seuil `passingScore` (pourcentage).
- Labs : `content/labs/<slug>.json` (métadonnées, cibles, flags) + `content/labs/<slug>.md` (énoncé).
- Mémo des commandes : `content/cheatsheet.json`.

```markdown
---
title: Titre du chapitre
chapter: 1
course: linux
difficulty: beginner | intermediate | advanced
duration: 45
tags: [tag1, tag2]
ceh_modules: ["Module X"]
objectives:
  - Comprendre …
---

## Introduction
## Théorie            (texte + code + diagramme ```mermaid)
## Pratique           (code commenté)
## Lab — Mise en pratique   (<Steps steps={[…]} />)
## Questions de révision
```

Composants MDX disponibles (`src/components/features/mdx/mdx-components.tsx`) :
`CehCallout`, `AuditCallout`, `TipCallout`, `WarningCallout`, `LegalCallout`, `Figure`,
`CompareTable`, `Steps`, `AttackDefenseTable` ; `img` → `Figure`, `table` → wrapper défilable.
Images statiques : `public/images/courses/<slug>/`.

---

## 11. Commandes

```bash
docker compose up -d postgres redis piper    # dépendances
npx prisma generate && npm run db:push       # schéma
npm run content:check [-- <slug>…]           # vérifie content/ (MDX compilable + schémas), tout ou quelques cours
npm run db:seed                              # importe content/ (idempotent, progression conservée)
npm run content:notebooklm                   # régénère docs/notebooklm/ (consignes vidéo par cours et chapitre)
npm run dev                                  # serveur custom + hot reload (tsx watch)
npm run lint && npx tsc --noEmit             # qualité
docker compose up -d --build                 # tout dans Docker (dev)
docker compose -f docker-compose.preprod.yml up -d --build   # préprod sur :8080
```
