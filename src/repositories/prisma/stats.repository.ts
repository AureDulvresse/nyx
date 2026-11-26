import { prisma } from '@/lib/prisma'
import type { IStatsRepository } from '../interfaces'
import { cacheService, CACHE_KEYS, CACHE_TTL } from '@/infrastructure/cache'

export class PrismaStatsRepository implements IStatsRepository {
  async getActivityDates(userId: string): Promise<Date[]> {
    // Cached as ISO strings (JSON); revive to Date for callers.
    const isoDates = await cacheService.getOrSet(CACHE_KEYS.statsActivityDates(userId), CACHE_TTL.progress, () =>
      this.loadActivityDates(userId).then((dates) => dates.map((d) => d.toISOString()))
    )
    return isoDates.map((d) => new Date(d))
  }

  // Every learning action counts toward the streak — reviewing flashcards included, since daily
  // spaced repetition is exactly the habit the streak is meant to reward.
  private async loadActivityDates(userId: string): Promise<Date[]> {
    const [chapters, quizAttempts, examAttempts, reviews, tps, labSessions, flagCaptures] = await Promise.all([
      prisma.chapterProgress.findMany({ where: { userId, completedAt: { not: null } }, select: { completedAt: true } }),
      prisma.quizAttempt.findMany({ where: { userId }, select: { createdAt: true } }),
      prisma.examAttempt.findMany({ where: { userId }, select: { createdAt: true } }),
      prisma.flashcardReview.findMany({ where: { userId, lastReviewedAt: { not: null } }, select: { lastReviewedAt: true } }),
      prisma.tPProgress.findMany({ where: { userId, completedAt: { not: null } }, select: { completedAt: true } }),
      prisma.labSession.findMany({ where: { userId }, select: { startedAt: true } }),
      prisma.flagCapture.findMany({ where: { session: { userId } }, select: { capturedAt: true } }),
    ])

    return [
      ...chapters.map((c) => c.completedAt!),
      ...quizAttempts.map((a) => a.createdAt),
      ...examAttempts.map((a) => a.createdAt),
      ...reviews.map((r) => r.lastReviewedAt!),
      ...tps.map((t) => t.completedAt!),
      ...labSessions.map((s) => s.startedAt),
      ...flagCaptures.map((f) => f.capturedAt),
    ]
  }
}
