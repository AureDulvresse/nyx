import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import type { AdminLearningOverviewData, LearnerLearningSummary, LearnerTPProgress } from '@/domain'
import type { IAdminProgressRepository } from '../interfaces'

function stepTitles(value: Prisma.JsonValue): string[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((step) => {
    if (typeof step !== 'object' || step === null || Array.isArray(step) || !('title' in step)) return []
    return typeof step.title === 'string' ? [step.title] : []
  })
}

function storedStepTitles(value: Prisma.JsonValue): Set<string> {
  if (!Array.isArray(value)) return new Set()
  return new Set(value.filter((entry): entry is string => typeof entry === 'string'))
}

export class PrismaAdminProgressRepository implements IAdminProgressRepository {
  async getOverview(): Promise<AdminLearningOverviewData> {
    const generatedAt = new Date()
    const [courses, users] = await Promise.all([
      prisma.course.findMany({
        orderBy: { order: 'asc' },
        select: { id: true, slug: true, title: true, chapters: { select: { id: true } } },
      }),
      prisma.user.findMany({
        where: { role: 'learner' },
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          email: true,
          disabledAt: true,
          _count: {
            select: {
              chapterProgress: { where: { status: 'completed' } },
              tpProgress: { where: { completedAt: { not: null } } },
              examAttempts: { where: { passed: true } },
            },
          },
          chapterProgress: { select: { updatedAt: true }, orderBy: { updatedAt: 'desc' }, take: 1 },
          quizAttempts: { select: { createdAt: true }, orderBy: { createdAt: 'desc' }, take: 1 },
          examAttempts: { select: { createdAt: true }, orderBy: { createdAt: 'desc' }, take: 1 },
          flashcardReviews: {
            where: { lastReviewedAt: { not: null } },
            select: { lastReviewedAt: true },
            orderBy: { lastReviewedAt: 'desc' },
            take: 1,
          },
          tpProgress: { select: { updatedAt: true }, orderBy: { updatedAt: 'desc' }, take: 1 },
          labSessions: { select: { startedAt: true }, orderBy: { startedAt: 'desc' }, take: 1 },
        },
      }),
    ])

    const learnerIds = users.map((user) => user.id)
    const [chapterProgressRows, tpProgressRows] = await Promise.all([
      prisma.chapterProgress.findMany({
        where: { userId: { in: learnerIds }, status: { in: ['in_progress', 'completed'] } },
        select: { userId: true, status: true, chapter: { select: { courseId: true } } },
      }),
      prisma.tPProgress.findMany({
        where: { userId: { in: learnerIds }, completedAt: null },
        select: {
          userId: true,
          completedSteps: true,
          updatedAt: true,
          tp: {
            select: {
              title: true,
              steps: true,
              chapter: {
                select: {
                  number: true,
                  course: { select: { slug: true, title: true } },
                },
              },
            },
          },
        },
      }),
    ])

    const startedCourses = new Set<string>()
    const completedByCourse = new Map<string, number>()
    for (const progress of chapterProgressRows) {
      const key = `${progress.userId}\u0000${progress.chapter.courseId}`
      startedCourses.add(key)
      if (progress.status === 'completed') completedByCourse.set(key, (completedByCourse.get(key) ?? 0) + 1)
    }

    const blockedTPsByLearner = new Map<string, LearnerTPProgress[]>()
    for (const progress of tpProgressRows) {
      const titles = stepTitles(progress.tp.steps)
      const completed = storedStepTitles(progress.completedSteps)
      const nextStepIndex = titles.findIndex((title) => !completed.has(title))
      if (nextStepIndex < 0) continue

      const blockedTP: LearnerTPProgress = {
        tpTitle: progress.tp.title,
        courseSlug: progress.tp.chapter.course.slug,
        courseTitle: progress.tp.chapter.course.title,
        chapterNumber: progress.tp.chapter.number,
        completedSteps: titles.filter((title) => completed.has(title)).length,
        totalSteps: titles.length,
        nextStepTitle: titles[nextStepIndex],
        updatedAt: progress.updatedAt,
      }
      const learnerTPs = blockedTPsByLearner.get(progress.userId) ?? []
      learnerTPs.push(blockedTP)
      blockedTPsByLearner.set(progress.userId, learnerTPs)
    }

    const learners: LearnerLearningSummary[] = users.map((user) => {
      const activityDates = [
        user.chapterProgress[0]?.updatedAt,
        user.quizAttempts[0]?.createdAt,
        user.examAttempts[0]?.createdAt,
        user.flashcardReviews[0]?.lastReviewedAt,
        user.tpProgress[0]?.updatedAt,
        user.labSessions[0]?.startedAt,
      ].filter((date): date is Date => date instanceof Date)
      const courseProgress = courses.flatMap((course) => {
        const key = `${user.id}\u0000${course.id}`
        if (!startedCourses.has(key)) return []
        return [{
          courseSlug: course.slug,
          courseTitle: course.title,
          completedChapters: completedByCourse.get(key) ?? 0,
          totalChapters: course.chapters.length,
        }]
      })

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        disabledAt: user.disabledAt,
        chaptersCompleted: user._count.chapterProgress,
        tpsCompleted: user._count.tpProgress,
        examsPassed: user._count.examAttempts,
        lastActivityAt: activityDates.reduce<Date | null>(
          (latest, date) => (latest === null || date > latest ? date : latest),
          null
        ),
        courseProgress,
        blockedTPs: blockedTPsByLearner.get(user.id) ?? [],
      }
    })

    return {
      generatedAt,
      totalChapters: courses.reduce((total, course) => total + course.chapters.length, 0),
      learners,
      competencyGaps: [],
    }
  }
}
