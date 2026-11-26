import { prisma } from '@/lib/prisma'
import { cacheService, statsCacheKeys } from '@/infrastructure/cache'
import type { IQuizRepository } from '../interfaces'
import type { Quiz, QuizAttempt, QuizAttemptResult, QuizAttemptWithContext } from '@/domain'

export class PrismaQuizRepository implements IQuizRepository {
  async findByChapter(chapterId: string): Promise<Quiz | null> {
    return prisma.quiz.findUnique({ where: { chapterId } }) as unknown as Promise<Quiz | null>
  }

  async findById(id: string): Promise<Quiz | null> {
    return prisma.quiz.findUnique({ where: { id } }) as unknown as Promise<Quiz | null>
  }

  async findWithContext(id: string): Promise<(Quiz & { courseSlug: string }) | null> {
    const quiz = await prisma.quiz.findUnique({ where: { id }, include: { chapter: { select: { course: { select: { slug: true } } } } } })
    if (!quiz) return null
    const { chapter, ...rest } = quiz
    return { ...(rest as unknown as Quiz), courseSlug: chapter.course.slug }
  }

  async recordAttempt(userId: string, quizId: string, result: QuizAttemptResult): Promise<QuizAttempt> {
    const attempt = await prisma.quizAttempt.create({
      data: { userId, quizId, score: result.score, total: result.total, answers: result.answers, duration: result.duration },
    })
    await cacheService.del(...statsCacheKeys(userId))
    return attempt as unknown as QuizAttempt
  }

  async getAttemptsWithChapterContext(userId: string): Promise<QuizAttemptWithContext[]> {
    const attempts = await prisma.quizAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      include: { quiz: { include: { chapter: { include: { course: true } } } } },
    })
    return attempts.map((a) => ({
      chapterId: a.quiz.chapter.id,
      chapterNumber: a.quiz.chapter.number,
      chapterTitle: a.quiz.chapter.title,
      courseSlug: a.quiz.chapter.course.slug,
      courseTitle: a.quiz.chapter.course.title,
      score: a.score,
      total: a.total,
      createdAt: a.createdAt,
    }))
  }
}
