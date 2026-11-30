# Nyx

Nyx est une plateforme personnelle d'apprentissage de la cybersécurité et de l'IA. Une boucle simple : lire un chapitre, le valider par son quiz (chaque erreur devient une flashcard), réviser chaque jour en répétition espacée, puis pratiquer (TP guidés, labs isolés dans Docker) et passer l'examen final du cours. L'interface et les contenus sont en français.

## Stack et architecture

- **Application** : Next.js 16, React 19 et TypeScript.
- **Serveur** : serveur Node personnalisé ([server.ts](./server.ts)) pour Next.js et le terminal WebSocket des labs.
- **Données** : PostgreSQL avec Prisma 7 ; Redis pour le cache et les sessions.
- **Fichiers** : stockage disque local (`./storage`, volume `uploads_data` dans Docker), servi sous `/uploads`.
- **Labs** : conteneurs Docker ; images et scénarios dans [infra/](./infra/) et [content/labs/](./content/labs/).
- **Lecture audio** : Piper, synthèse vocale neuronale locale (service `piper` du Compose), audio mis en cache sur disque.
- **Interface** : Tailwind 4, thème clair/sombre par tokens CSS, composants [shadcn/ui](https://ui.shadcn.com/docs/) (Radix) dans [src/components/ui/](./src/components/ui/).
- **Code** : application sous [src/](./src/), schéma et import du contenu sous [prisma/](./prisma/), contenu pédagogique sous [content/](./content/).

Les scripts et services disponibles sont définis dans [package.json](./package.json) et [docker-compose.yml](./docker-compose.yml). Il existe également une configuration de préproduction avec Nginx dans [docker-compose.preprod.yml](./docker-compose.preprod.yml).

## Prérequis

Pour le développement local :

- Node.js 20 ou plus récent et npm ;
- Docker avec le plugin Docker Compose ;
- Git.

Les labs nécessitent que Docker soit accessible depuis le serveur Nyx. Pour utiliser le terminal/labs dans l'application lancée directement sur l'hôte, le compte qui exécute Node doit pouvoir accéder au socket ou au moteur Docker. Le mode préproduction monte `/var/run/docker.sock` dans le conteneur app : cela donne à l'application un accès étendu au moteur Docker.

## Lancer en développement

### 1. Récupérer le projet et installer les dépendances

```bash
git clone <URL_DU_DEPOT>
cd nyx
npm ci
```

### 2. Créer `.env.local`

Ce fichier est ignoré par Git. Pour exécuter Next.js **sur l'hôte** et les services de données dans Docker, utiliser des adresses `localhost` :

```dotenv
DATABASE_URL="postgresql://nyx:nyx_dev_secret@localhost:5432/nyx?schema=public"
DIRECT_URL="postgresql://nyx:nyx_dev_secret@localhost:5432/nyx?schema=public"

REDIS_URL="redis://localhost:6379"
REDIS_PREFIX="nyx:"

NEXTAUTH_SECRET="<secret-aleatoire>"
NEXTAUTH_URL="http://localhost:3000"

DOCKER_SOCKET="/var/run/docker.sock"
LAB_SESSION_TIMEOUT_HOURS="2"
LAB_MAX_CONCURRENT_SESSIONS="3"

PIPER_URL="http://localhost:8082"

# Compte créé par `npm run db:seed` uniquement si aucun utilisateur n'existe
NYX_ADMIN_EMAIL="<ton-email>"
NYX_ADMIN_PASSWORD="<mot-de-passe-fort>"
# NYX_ADMIN_NAME="<ton-nom>"   # optionnel

# Optionnel — répertoire des fichiers uploadés (défaut : ./storage)
# STORAGE_DIR="./storage"

# Optionnel — médias de cours. Dans Docker, le Compose fixe MEDIA_DIR=/media et
# TUSD_URL=http://tusd:8080 ; hors Docker, lancer tusd soi-même et pointer TUSD_URL dessus.
# MEDIA_DIR="./storage/media"
# TUSD_URL="http://localhost:1080"

# Optionnel — médias de cours (vidéos/audios). Dans Docker, le Compose fixe MEDIA_DIR=/media et
# TUSD_URL=http://tusd:8080 ; hors Docker, lancer tusd soi-même et pointer TUSD_URL dessus.
# MEDIA_DIR="./storage/media"
# TUSD_URL="http://localhost:1080"
```

Générer le secret d'authentification avec `openssl rand -base64 32`, puis remplacer `<secret-aleatoire>`. Les valeurs PostgreSQL ci-dessus sont des valeurs locales de développement, pas des secrets de déploiement.

### 3. Démarrer les dépendances

```bash
docker compose up -d postgres redis piper
```

PostgreSQL est publié sur `localhost:5432`, Redis sur `localhost:6379` et Piper sur `localhost:8082`. Le premier build de Piper télécharge la voix française (~60 Mo). Piper est facultatif : sans lui, seul le bouton « Écouter ce chapitre » est indisponible.

### 4. Initialiser la base et importer le contenu

```bash
npx prisma generate
npm run db:push
npm run db:seed
```

Le premier compte est administrateur ; il crée ensuite les autres comptes depuis **Gestion des comptes** (menu du compte, en haut à droite). Il n'y a pas d'inscription publique, et chaque compte a sa propre progression.

`db:seed` synchronise la base avec [content/](./content/) et peut être relancé à volonté : il met à jour le contenu (cours, quiz, examens, flashcards, TP, labs, mémo des commandes) **sans toucher à la progression** (chapitres validés, tentatives, état des flashcards, favoris, TP terminés, sessions de lab). Il crée le compte `NYX_ADMIN_EMAIL` seulement si la base n'a encore aucun utilisateur, et ne vide que les caches de lecture Redis. Un élément retiré de `content/` n'est pas supprimé de la base : l'import le signale.

Les étapes de TP peuvent être validées par vérification serveur du journal de commandes, par exercice interactif (choix unique/multiple, associations ou classement) ou par une grille de critères pour les livrables. Les exercices proposent des indices progressifs et ne révèlent les explications qu'après correction ; les erreurs deviennent des cartes de révision personnelles. Les bilans de quiz, d'examen et d'exercices détaillent les notions évaluées à partir de leurs `tags`. La séance du jour priorise les cartes dues, la reprise du chapitre et les notions fragiles. Après chaque étape terminée, l'apprenant peut enregistrer un bref débrief privé. Dans **Gestion des comptes**, les administrateurs voient l'activité, la progression par cours, la prochaine étape des TP en cours et les lacunes collectives récurrentes, sans classement.

#### Format du contenu

| Fichier | Contenu |
| --- | --- |
| `content/courses/<slug>/course.json` | Titre, description, catégorie, icône, couleur, ordre, prérequis, liste des chapitres |
| `content/courses/<slug>/NN-titre.md` | Texte du chapitre (Markdown/MDX) |
| `content/courses/<slug>/presentation.md` | Présentation du cours (facultative) : pour qui, objectifs, prérequis, parcours, méthode de travail |
| `content/courses/<slug>/quizzes.json` | Quiz par numéro de chapitre |
| `content/courses/<slug>/exam.json` | Examen final du cours |
| `content/courses/<slug>/flashcards.json` | Cartes (`id` stable : ne jamais le réutiliser pour une autre carte) |
| `content/courses/<slug>/resources.json` · `tps.json` | Ressources et TP par chapitre ; exercices sans terminal (`single`, `multiple`, `matching`, `ordering`), indices progressifs, tags de notions sur les exercices/étapes, et `rubric` de critères pour les livrables |
| `content/labs/<slug>.json` + `<slug>.md` | Métadonnées/flags du lab et son énoncé |
| `content/cheatsheet.json` | Mémo des commandes |
| `content/speech-lexicon.json` | Corrections de prononciation de la lecture audio (`"terme": "écriture phonétique"`) |

Chaque fichier est validé (zod) avant toute écriture : un fichier invalide fait échouer l'import sans rien modifier. Réutilisez les mêmes tags de notion dans les quiz, examens et étapes de TP liées pour que les bilans et recommandations restent cohérents.

Pour vérifier du contenu sans toucher à la base : `npm run content:check` (tous les cours) ou `npm run content:check -- web-security linux` — chaque chapitre est compilé en MDX et chaque JSON validé.

### 5. Démarrer l'application

```bash
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000). Le script démarre le serveur Node personnalisé avec rechargement en développement ; le terminal WebSocket est disponible sous `/ws/terminal`.

### Lancer Nyx entièrement dans Compose

Le service `app` de [docker-compose.yml](./docker-compose.yml) lit `.env.local` mais remplace automatiquement `DATABASE_URL`, `DIRECT_URL` et `REDIS_URL` par les noms de service Compose (`postgres`, `redis`) : le même `.env.local` fonctionne donc sur l'hôte et dans Docker.

```bash
docker compose up -d --build
```

## Commandes utiles

| Commande | Description |
| --- | --- |
| `npm run dev` | Serveur de développement avec rechargement |
| `npm run lint` | Vérification ESLint |
| `npm run build` | Build Next.js de production |
| `npm run start` | Démarre le serveur Node en mode production |
| `npm run db:push` | Synchronise le schéma Prisma avec la base |
| `npm run db:seed` | Importe/met à jour le contenu de `content/` sans toucher à la progression |
| `npm run content:check` | Vérifie le contenu (MDX compilable, JSON conformes) sans écrire en base |
| `npm run db:studio` | Ouvre Prisma Studio |
| `npm run docker:build-kali` | Construit l'image `nyx/kali-tools:latest` |
| `npm run docker:build-labs` | Construit les images de labs personnalisées déclarées dans les scripts |
| `npm run docker:cleanup-tp -- <email>` | Arrête et supprime uniquement les sessions TP Docker du compte indiqué |

`db:push` convient au développement, mais ne remplace pas un processus de migrations contrôlé pour une base de production.

## Préproduction Docker

La configuration préproduction utilise l'image construite par le [Dockerfile](./Dockerfile), expose Nginx sur le port `8080` et suppose que les dépendances partagent le réseau Compose `nyx_default`. Elle est prévue pour un essai local ou un environnement de préproduction, **pas pour exposer directement Nyx sur Internet**.

1. Créez et remplissez `.env.local` avec les secrets et les paramètres nécessaires. Ne réutilisez pas les secrets ou identifiants de démonstration en production.
2. Démarrez d'abord les services dépendants et créez le réseau Compose :

   ```bash
   docker compose up -d postgres redis piper
   ```

3. Initialisez la base depuis l'hôte si nécessaire (avec les URL `localhost` du fichier `.env.local`) :

   ```bash
   npm ci
   npx prisma generate
   npm run db:push
   ```

   Puis `npm run db:seed` pour importer le contenu (sans risque pour la progression existante).

4. Construisez et démarrez l'application préproduction et Nginx :

   ```bash
   docker compose -f docker-compose.preprod.yml up -d --build
   docker compose -f docker-compose.preprod.yml logs -f app nginx
   ```

5. Accédez à [http://localhost:8080](http://localhost:8080).

Le Compose préproduction remplace les URL internes de PostgreSQL et Redis par leurs noms de conteneur. Les ports des services de données sont publiés sur l'hôte par le Compose principal.

### Avant tout déploiement public

La configuration fournie n'est pas un déploiement de production prêt à l'emploi : Nginx écoute en HTTP, certains services et ports sont publiés sur l'hôte, et le conteneur app reçoit le socket Docker. Avant une exposition publique, il faut notamment configurer TLS et les domaines/URL externes, remplacer tous les secrets et identifiants par défaut, restreindre les ports et l'accès au socket Docker, protéger les services de stockage et de données, et mettre en place sauvegardes, mises à jour et supervision. Ne publiez pas le socket Docker ni les interfaces d'administration sur Internet.

## Vidéos et audios des cours

Un administrateur ajoute les médias depuis la page d'un chapitre (encadré « Médias du chapitre (admin) ») : vidéo MP4 (H.264/AAC) ou WebM jusqu'à 4 Go, audio MP3/M4A/OGG/WebM/WAV jusqu'à 500 Mo. L'upload passe par le service `tusd` du Compose (protocole tus, libre et hors ligne) : il est découpé en morceaux et reprend là où il s'est arrêté après une coupure. Les apprenants voient alors, en haut du chapitre, des onglets Vidéo / Audio avec choix de la vitesse et reprise de la lecture. Aucun transcodage n'est fait : exporter les vidéos dans un format lisible par les navigateurs.

Une vidéo de présentation du cours (2 à 3 minutes conseillées) s'ajoute de la même façon depuis la page du cours (encadré « Médias de présentation du cours (admin) »). Elle reste visible quand le cours est verrouillé par ses prérequis, pour donner envie de le suivre ; les médias de chapitre, eux, suivent le verrou du cours.

## Dépannage

- **Prisma ne se connecte pas** : vérifiez que PostgreSQL est démarré (`docker compose ps`) et que `DATABASE_URL` utilise `localhost` depuis l'hôte ou `postgres` depuis un conteneur.
- **Erreur pendant `db:seed`** : le message indique le fichier de `content/` invalide et le champ fautif ; pour Redis, vérifiez `REDIS_URL` et que Redis est démarré.
- **Dépendance manquante dans le conteneur `app`** : son `node_modules` est un volume séparé ; après un changement de `package.json`, lancez `docker compose exec app npm install`.
- **Upload de vidéo impossible** : vérifiez que le service `tusd` tourne (`docker compose ps tusd`) et que l'app le joint (`TUSD_URL`) ; seuls les admins peuvent téléverser.
- **Upload impossible** : vérifiez que le répertoire `STORAGE_DIR` (défaut `./storage`) est accessible en écriture par le processus Node.
- **Terminal/labs indisponibles** : vérifiez l'accès au moteur Docker, la présence de l'image Kali (`npm run docker:build-kali`) et les images cibles requises par le lab.
- **L'application conteneurisée ne joint pas un service** : dans les URL utilisées par le conteneur, `localhost` désigne le conteneur lui-même ; utilisez le nom du service Compose.

## Utilisation responsable

Les exercices de sécurité doivent être exécutés uniquement dans les laboratoires isolés de Nyx ou sur des systèmes pour lesquels vous avez une autorisation explicite. Les images de labs peuvent contenir volontairement des logiciels vulnérables ; ne les exposez pas à des réseaux non maîtrisés.
