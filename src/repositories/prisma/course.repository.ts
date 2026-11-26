import { prisma } from '@/lib/prisma'
import { cacheService, CACHE_KEYS, CACHE_TTL, progressCacheKeys, statsCacheKeys } from '@/infrastructure/cache'
import type { ICourseRepository, IChapterRepository, GlobalProgress } from '../interfaces'
import type { Chapter, ChapterStatus, Course, CourseProgress, ResumePoint } from '@/domain'
import { toPercentage } from '@/lib/utils/math.utils'

type ChapterRow = { id: string; courseId: string; number: number; title: string }
type ProgressRow = { status: string; completedAt: Date | null; notes: string | null }

/** Content chapter + this learner's progress on it (defaults when never opened). */
function withProgress(chapter: ChapterRow, progress: ProgressRow | undefined): Chapter {
  return {
    id: chapter.id,
    courseId: chapter.courseId,
    number: chapter.number,
    title: chapter.title,
    status: (progress?.status ?? 'not_started') as ChapterStatus,
    completedAt: progress?.completedAt ?? null,
    notes: progress?.notes ?? null,
  }
}

export class PrismaCourseRepository implements ICourseRepository {
  async findAll(): Promise<Course[]> {
    return cacheService.getOrSet(CACHE_KEYS.courses, CACHE_TTL.courses, async () => {
      const courses = await prisma.course.findMany({ orderBy: { order: 'asc' } })
      return courses as unknown as Course[]
    })
  }

  async findById(id: string): Promise<Course | null> {
    return prisma.course.findUnique({ where: { id } }) as unknown as Promise<Course | null>
  }

  async findBySlug(slug: string): Promise<Course | null> {
    return cacheService.getOrSet(CACHE_KEYS.course(slug), CACHE_TTL.courses, async () => {
      const course = await prisma.course.findUnique({ where: { slug } })
      return course as unknown as Course | null
    })
  }

  async findWithChapters(slug: string, userId: string): Promise<(Course & { chapters: Chapter[] }) | null> {
    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        chapters: {
          orderBy: { number: 'asc' },
          include: { progress: { where: { userId }, select: { status: true, completedAt: true, notes: true } } },
        },
      },
    })
    if (!course) return null
    const { chapters, ...rest } = course
    return {
      ...(rest as unknown as Course),
      chapters: chapters.map(({ progress, ...c }) => withProgress(c, progress[0])),
    }
  }
}

export class PrismaChapterRepository implements IChapterRepository {
  async findById(id: string): Promise<Chapter | null> {
    const chapter = await prisma.chapter.findUnique({ where: { id }, select: { id: true, courseId: true, number: true, title: true } })
    return chapter ? withProgress(chapter, undefined) : null
  }

  // Only the chapter quiz validates a chapter; re-passing it later keeps the original completion date.
  async markCompleted(userId: string, chapterId: string): Promise<boolean> {
    const chapter = await prisma.chapter.findUnique({ where: { id: chapterId }, select: { courseId: true } })
    if (!chapter) return false
    const existing = await prisma.chapterProgress.findUnique({ where: { userId_chapterId: { userId, chapterId } } })
    if (existing?.status === 'completed') return false
    await prisma.chapterProgress.upsert({
      where: { userId_chapterId: { userId, chapterId } },
      create: { userId, chapterId, status: 'completed', completedAt: new Date() },
      update: { status: 'completed', completedAt: new Date() },
    })
    await cacheService.del(...progressCacheKeys(userId, chapter.courseId))
    return true
  }

  async markStarted(userId: string, chapterId: string): Promise<boolean> {
    const existing = await prisma.chapterProgress.findUnique({ where: { userId_chapterId: { userId, chapterId } } })
    if (existing && existing.status !== 'not_started') {
      // Touch it so "Aujourd'hui" resumes the chapter opened most recently.
      await prisma.chapterProgress.update({ where: { id: existing.id }, data: { updatedAt: new Date() } })
      await cacheService.del(CACHE_KEYS.resumePoint(userId))
      return false
    }
    await prisma.chapterProgress.upsert({
      where: { userId_chapterId: { userId, chapterId } },
      create: { userId, chapterId, status: 'in_progress' },
      update: { status: 'in_progress' },
    })
    await cacheService.del(CACHE_KEYS.resumePoint(userId))
    return true
  }

  async updateNotes(userId: string, chapterId: string, notes: string): Promise<void> {
    await prisma.chapterProgress.upsert({
      where: { userId_chapterId: { userId, chapterId } },
      create: { userId, chapterId, notes },
      update: { notes },
    })
  }

  async getGlobalProgress(userId: string): Promise<GlobalProgress> {
    return cacheService.getOrSet(CACHE_KEYS.globalProgress(userId), CACHE_TTL.progress, async () => {
      const [total, completed] = await Promise.all([
        prisma.chapter.count(),
        prisma.chapterProgress.count({ where: { userId, status: 'completed' } }),
      ])
      return { total, completed, percentage: toPercentage(completed, total) }
    })
  }

  async getProgressByCourse(userId: string, courseId: string): Promise<CourseProgress> {
    return cacheService.getOrSet(CACHE_KEYS.courseProgress(userId, courseId), CACHE_TTL.progress, async () => {
      const [course, total, completed, opened, exam] = await Promise.all([
        prisma.course.findUniqueOrThrow({ where: { id: courseId } }),
        prisma.chapter.count({ where: { courseId } }),
        prisma.chapterProgress.count({ where: { userId, status: 'completed', chapter: { courseId } } }),
        prisma.chapterProgress.count({ where: { userId, status: { not: 'not_started' }, chapter: { courseId } } }),
        prisma.courseExam.findUnique({
          where: { courseId },
          include: { attempts: { where: { userId, passed: true }, take: 1 } },
        }),
      ])

      const percentage = toPercentage(completed, total)
      const hasExam = exam !== null
      const examPassed = (exam?.attempts.length ?? 0) > 0

      return {
        courseId,
        slug: course.slug,
        title: course.title,
        color: course.color,
        total,
        completed,
        started: opened > 0,
        percentage,
        hasExam,
        examPassed,
        courseCompleted: percentage === 100 && (!hasExam || examPassed),
      }
    })
  }

  // Reuses the per-course cache entries (and their existing invalidation) rather than caching the
  // aggregate under its own key, which every chapter/exam mutation would then also have to clear.
  async getAllCourseProgress(userId: string): Promise<CourseProgress[]> {
    const courses = await prisma.course.findMany({ select: { id: true }, orderBy: { order: 'asc' } })
    return Promise.all(courses.map((c) => this.getProgressByCourse(userId, c.id)))
  }

  // Most recently opened in-progress chapter; otherwise the first unfinished chapter after the most
  // recently completed one (same course). Wrapped in an object so a "nothing to resume" answer is cached too.
  async findResumePoint(userId: string): Promise<ResumePoint | null> {
    const { point } = await cacheService.getOrSet(CACHE_KEYS.resumePoint(userId), CACHE_TTL.progress, async () => {
      const inProgress = await prisma.chapterProgress.findFirst({
        where: { userId, status: 'in_progress' },
        orderBy: { updatedAt: 'desc' },
        select: { chapter: { select: RESUME_SELECT } },
      })
      if (inProgress) return { point: await toResumePoint(userId, inProgress.chapter, 'in_progress') }

      const lastCompleted = await prisma.chapterProgress.findFirst({
        where: { userId, status: 'completed' },
        orderBy: { completedAt: 'desc' },
        select: { chapter: { select: { courseId: true, number: true } } },
      })
      if (!lastCompleted) return { point: null }

      const { courseId, number } = lastCompleted.chapter
      const notDone = { progress: { none: { userId, status: 'completed' } } }
      const next =
        (await prisma.chapter.findFirst({
          where: { courseId, number: { gt: number }, ...notDone },
          orderBy: { number: 'asc' },
          select: RESUME_SELECT,
        })) ??
        (await prisma.chapter.findFirst({ where: { courseId, ...notDone }, orderBy: { number: 'asc' }, select: RESUME_SELECT }))
      return { point: next ? await toResumePoint(userId, next, 'next') : null }
    })
    return point
  }

  /** For changes outside chapter progress (a passed exam) that still change a course's state. */
  invalidateCourse(userId: string, courseId: string): Promise<void> {
    return cacheService.del(CACHE_KEYS.courseProgress(userId, courseId), ...statsCacheKeys(userId))
  }
}

const RESUME_SELECT = {
  id: true,
  number: true,
  title: true,
  courseId: true,
  course: { select: { slug: true, title: true, color: true, icon: true } },
} as const

async function toResumePoint(
  userId: string,
  chapter: {
    id: string
    number: number
    title: string
    courseId: string
    course: { slug: string; title: string; color: string; icon: string }
  },
  kind: ResumePoint['kind']
): Promise<ResumePoint> {
  const [courseTotal, courseCompleted] = await Promise.all([
    prisma.chapter.count({ where: { courseId: chapter.courseId } }),
    prisma.chapterProgress.count({ where: { userId, status: 'completed', chapter: { courseId: chapter.courseId } } }),
  ])
  return {
    kind,
    chapterId: chapter.id,
    chapterNumber: chapter.number,
    chapterTitle: chapter.title,
    courseSlug: chapter.course.slug,
    courseTitle: chapter.course.title,
    courseColor: chapter.course.color,
    courseIcon: chapter.course.icon,
    courseCompleted,
    courseTotal,
  }
}
