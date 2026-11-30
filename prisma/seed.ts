// Synchronise la base avec content/ — idempotent et sans perte de progression.
//
// Règle : le contenu (titres, questions, cartes, TP, labs…) est écrasé à chaque import ; l'état des
// apprenants vit dans ses propres tables (ChapterProgress, FlashcardReview, TPProgress,
// CheatFavorite, tentatives, sessions de lab) et n'est jamais touché. Rien n'est supprimé sauf ce qui n'a pas d'état utilisateur (ressources
// curées) ; un élément retiré de content/ est seulement signalé.
import { config } from 'dotenv'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import Redis from 'ioredis'
import bcrypt from 'bcryptjs'
import { loadCheatsheet, loadCourses, loadLabs, type LoadedCourse } from './content/load'

config({ path: '.env.local' })

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) })

const warnings: string[] = []

async function syncCourse(c: LoadedCourse): Promise<void> {
  const { chapters, ...meta } = c.meta
  const data = { ...meta, coverImage: meta.coverImage ?? null }
  const course = await prisma.course.upsert({ where: { slug: c.slug }, create: { slug: c.slug, ...data }, update: data })

  const chapterIds = new Map<number, string>()
  for (const ch of chapters) {
    const row = await prisma.chapter.upsert({
      where: { courseId_number: { courseId: course.id, number: ch.number } },
      create: { courseId: course.id, number: ch.number, title: ch.title },
      update: { title: ch.title },
    })
    chapterIds.set(ch.number, row.id)
  }
  const orphans = await prisma.chapter.findMany({ where: { courseId: course.id, number: { notIn: [...chapterIds.keys()] } } })
  for (const o of orphans) warnings.push(`${c.slug} : chapitre ${o.number} présent en base mais absent de course.json (conservé)`)

  const chapterId = (n: string | number): string => chapterIds.get(Number(n))!

  for (const [n, quiz] of Object.entries(c.quizzes)) {
    await prisma.quiz.upsert({
      where: { chapterId: chapterId(n) },
      create: { chapterId: chapterId(n), title: quiz.title, questions: quiz.questions },
      update: { title: quiz.title, questions: quiz.questions },
    })
  }

  if (c.exam) {
    const exam = { title: c.exam.title, questions: c.exam.questions, passingPercentage: c.exam.passingPercentage }
    await prisma.courseExam.upsert({ where: { courseId: course.id }, create: { courseId: course.id, ...exam }, update: exam })
  }

  // Les ressources curées n'ont pas d'état : on les remplace. Celles ajoutées à la main restent.
  await prisma.resource.deleteMany({ where: { chapterId: { in: [...chapterIds.values()] }, isCurated: true } })
  await prisma.resource.createMany({
    data: Object.entries(c.resources).flatMap(([n, list]) => list.map((r) => ({ ...r, chapterId: chapterId(n), isCurated: true }))),
  })

  for (const [n, tp] of Object.entries(c.tps)) {
    // Les étapes cochées vivent dans TPProgress (par apprenant, repérées par titre) : rien à préserver ici.
    const data = {
      title: tp.title,
      environment: tp.environment,
      requiresTerminal: tp.requiresTerminal,
      objectives: tp.objectives,
      targets: tp.targets ?? [],
      steps: tp.steps,
    }
    await prisma.tP.upsert({ where: { chapterId: chapterId(n) }, create: { chapterId: chapterId(n), ...data }, update: data })
  }

  for (const card of c.flashcards) {
    const contentKey = `content:${card.id}`
    const data = { deck: c.slug, front: card.front, back: card.back, chapterId: card.chapter ? chapterId(card.chapter) : null }
    // Cartes créées par l'ancien seed (sans clé) : on les adopte pour garder leur historique SM-2.
    const legacy = await prisma.flashcard.findFirst({ where: { contentKey: null, ownerId: null, deck: c.slug, front: card.front } })
    if (legacy) {
      await prisma.flashcard.update({ where: { id: legacy.id }, data: { ...data, contentKey } })
    } else {
      await prisma.flashcard.upsert({ where: { contentKey }, create: { ...data, contentKey }, update: data })
    }
  }
}

async function syncLabs(): Promise<void> {
  for (const { flags, slug, ...lab } of loadLabs()) {
    const data = { ...lab, mdPath: `content/labs/${slug}.md`, published: true }
    const row = await prisma.lab.upsert({ where: { slug }, create: { slug, prerequisites: [], ...data }, update: data })
    for (const flag of flags) {
      // Les captures pointent vers le flag : on le met à jour en place plutôt que de le recréer.
      const existing = await prisma.labFlag.findFirst({ where: { labId: row.id, flagId: flag.flagId } })
      if (existing) await prisma.labFlag.update({ where: { id: existing.id }, data: flag })
      else await prisma.labFlag.create({ data: { labId: row.id, ...flag } })
    }
  }
}

async function syncCheatsheet(): Promise<void> {
  for (const { id, ...entry } of loadCheatsheet()) {
    const contentKey = `content:${id}`
    const data = { ...entry, subcategory: entry.subcategory ?? null, example: entry.example ?? null }
    const legacy = await prisma.cheatEntry.findFirst({ where: { contentKey: null, title: entry.title, command: entry.command } })
    if (legacy) await prisma.cheatEntry.update({ where: { id: legacy.id }, data: { ...data, contentKey } })
    else await prisma.cheatEntry.upsert({ where: { contentKey }, create: { ...data, contentKey }, update: data })
  }
}

// Crée le compte seulement si aucun n'existe : l'import ne réinitialise jamais un mot de passe.
async function ensureUser(): Promise<void> {
  if ((await prisma.user.count()) > 0) return
  const email = process.env.NYX_ADMIN_EMAIL
  const password = process.env.NYX_ADMIN_PASSWORD
  if (!email || !password) {
    warnings.push('Aucun utilisateur : définis NYX_ADMIN_EMAIL et NYX_ADMIN_PASSWORD dans .env.local puis relance.')
    return
  }
  await prisma.user.create({
    data: { email: email.trim().toLowerCase(), name: process.env.NYX_ADMIN_NAME ?? '', role: 'admin', passwordHash: await bcrypt.hash(password, 10) },
  })
  console.log(`👤 Compte administrateur créé : ${email}`)
}

// Vide uniquement les caches de lecture : les sessions de lab/TP/examen en cours restent valides.
async function clearContentCache(): Promise<void> {
  const prefix = process.env.REDIS_PREFIX ?? 'nyx:'
  const redis = new Redis(process.env.REDIS_URL!, { lazyConnect: true })
  await redis.connect()
  const keep = /^(lab:session|tp:session|tp:sessions|exam:session|ratelimit):/
  let cursor = '0'
  do {
    const [next, keys] = await redis.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 500)
    cursor = next
    const stale = keys.filter((k) => !keep.test(k.slice(prefix.length)))
    if (stale.length) await redis.del(...stale)
  } while (cursor !== '0')
  await redis.quit()
}

async function main(): Promise<void> {
  // Tout charger et valider avant la première écriture : un fichier invalide n'importe rien.
  const courses = loadCourses()
  console.log(`📚 ${courses.length} cours validés`)

  await ensureUser()
  for (const c of courses) await syncCourse(c)
  await syncLabs()
  await syncCheatsheet()
  await clearContentCache()

  for (const w of warnings) console.warn(`⚠️  ${w}`)
  console.log('✅ Contenu synchronisé.')
}

main()
  .catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
