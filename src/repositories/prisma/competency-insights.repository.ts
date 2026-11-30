import type { Prisma } from '@prisma/client'
import type { LearningEvidence, TaggedQuestionResult } from '@/domain'
import { prisma } from '@/lib/prisma'
import type { ICompetencyInsightsRepository } from '../interfaces'

interface TaggedQuestion {
  id: string
  tags: string[]
}

function jsonObject(value: Prisma.JsonValue): Prisma.JsonObject | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value : null
}

function jsonString(value: Prisma.JsonValue | undefined): string | null {
  return typeof value === 'string' ? value : null
}

function taggedQuestions(value: Prisma.JsonValue): TaggedQuestion[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    const question = jsonObject(item)
    if (!question) return []
    const id = jsonString(question.id)
    const tags = Array.isArray(question.tags)
      ? question.tags.filter((tag): tag is string => typeof tag === 'string' && tag.trim().length > 0)
      : []
    return id ? [{ id, tags: [...new Set(tags.map((tag) => tag.trim()))] }] : []
  })
}

function questionResults(value: Prisma.JsonValue): Map<string, boolean> {
  if (!Array.isArray(value)) return new Map()
  return new Map(
    value.flatMap((item) => {
      const answer = jsonObject(item)
      if (!answer || typeof answer.correct !== 'boolean') return []
      const questionId = jsonString(answer.questionId)
      return questionId ? [[questionId, answer.correct] as const] : []
    })
  )
}

function storedTPResults(value: Prisma.JsonValue): TaggedQuestionResult[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    const result = jsonObject(item)
    if (!result || typeof result.correct !== 'boolean') return []
    const questionId = jsonString(result.questionId)
    const tags = Array.isArray(result.tags)
      ? result.tags.filter((tag): tag is string => typeof tag === 'string' && tag.trim().length > 0)
      : []
    return questionId ? [{ questionId, tags: [...new Set(tags.map((tag) => tag.trim()))], correct: result.correct }] : []
  })
}

function toEvidence(
  userId: string,
  assessmentKey: string,
  itemResults: TaggedQuestionResult[],
  createdAt: Date,
  contextHref: string
): LearningEvidence[] {
  return itemResults.flatMap((result) =>
    result.tags.map((competency) => ({
      userId,
      competency,
      assessmentKey,
      itemId: result.questionId,
      correct: result.correct,
      createdAt,
      contextHref,
    }))
  )
}

function contentResults(questions: Prisma.JsonValue, answers: Prisma.JsonValue): TaggedQuestionResult[] {
  const answersById = questionResults(answers)
  return taggedQuestions(questions).flatMap((question) => {
    const correct = answersById.get(question.id)
    return correct === undefined ? [] : [{ questionId: question.id, tags: question.tags, correct }]
  })
}

export class PrismaCompetencyInsightsRepository implements ICompetencyInsightsRepository {
  async getRecentEvidence(userId: string, lookbackDays: number): Promise<LearningEvidence[]> {
    return this.loadEvidence([userId], this.getCutoff(lookbackDays))
  }

  async getAdminEvidence(lookbackDays: number): Promise<LearningEvidence[]> {
    const learners = await prisma.user.findMany({
      where: { role: 'learner', disabledAt: null },
      select: { id: true },
    })
    return this.loadEvidence(learners.map((learner) => learner.id), this.getCutoff(lookbackDays))
  }

  private getCutoff(lookbackDays: number): Date {
    return new Date(Date.now() - lookbackDays * 24 * 60 * 60 * 1000)
  }

  private async loadEvidence(userIds: string[], since: Date): Promise<LearningEvidence[]> {
    if (userIds.length === 0) return []

    const [quizAttempts, examAttempts, tpAssessments] = await Promise.all([
      prisma.quizAttempt.findMany({
        where: { userId: { in: userIds }, createdAt: { gte: since } },
        select: {
          userId: true,
          answers: true,
          createdAt: true,
          quiz: {
            select: {
              id: true,
              questions: true,
              chapter: { select: { number: true, course: { select: { slug: true } } } },
            },
          },
        },
      }),
      prisma.examAttempt.findMany({
        where: { userId: { in: userIds }, createdAt: { gte: since } },
        select: {
          userId: true,
          answers: true,
          createdAt: true,
          exam: { select: { id: true, questions: true, course: { select: { slug: true } } } },
        },
      }),
      prisma.tPStepAssessment.findMany({
        where: { userId: { in: userIds }, createdAt: { gte: since } },
        select: {
          userId: true,
          tpId: true,
          stepIndex: true,
          results: true,
          createdAt: true,
          tp: { select: { chapter: { select: { course: { select: { slug: true } } } } } },
        },
      }),
    ])

    return [
      ...quizAttempts.flatMap((attempt) =>
        toEvidence(
          attempt.userId,
          `quiz:${attempt.quiz.id}`,
          contentResults(attempt.quiz.questions, attempt.answers),
          attempt.createdAt,
          `/courses/${attempt.quiz.chapter.course.slug}/${attempt.quiz.chapter.number}#quiz`
        )
      ),
      ...examAttempts.flatMap((attempt) =>
        toEvidence(
          attempt.userId,
          `exam:${attempt.exam.id}`,
          contentResults(attempt.exam.questions, attempt.answers),
          attempt.createdAt,
          `/courses/${attempt.exam.course.slug}/exam`
        )
      ),
      ...tpAssessments.flatMap((attempt) =>
        toEvidence(
          attempt.userId,
          `tp:${attempt.tpId}:${attempt.stepIndex}`,
          storedTPResults(attempt.results),
          attempt.createdAt,
          `/tp/${attempt.tpId}`
        )
      ),
    ]
  }
}
