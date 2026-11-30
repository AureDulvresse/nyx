import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { cacheService, statsCacheKeys } from '@/infrastructure/cache'
import type { ITPRepository } from '../interfaces'
import type { DockerTarget, TP, TPStep, TPWithContext, TaggedQuestionResult } from '@/domain'
import { TPStepExerciseDefinitionSchema, type TPStepExerciseDefinition } from '@/lib/schemas/tp-exercise.schemas'

type TPRow = Prisma.TPGetPayload<{ include: { chapter: { select: { course: { select: { slug: true } } } } } }>
type ProgressRow = {
  completedSteps: Prisma.JsonValue
  reflections: Prisma.JsonValue
  notes: string | null
  completedAt: Date | null
  updatedAt: Date
}

const progressOf = (userId: string) => ({ progress: { where: { userId }, take: 1 } }) as const
const rubricKey = (stepTitle: string, criterionId: string): string => `__rubric__${JSON.stringify([stepTitle, criterionId])}`
const reflectionKey = (stepTitle: string): string => JSON.stringify([stepTitle])

function storedReflections(value: Prisma.JsonValue | undefined): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === 'string')
  )
}

function isStepCompleted(step: TPStep, done: Set<string>): boolean {
  return step.rubric?.length
    ? step.rubric.every((criterion) => done.has(rubricKey(step.title, criterion.id)))
    : done.has(step.title)
}

function completedKeys(steps: TPStep[]): Set<string> {
  const done = new Set<string>()
  for (const step of steps) {
    if (step.completed && !step.rubric?.length) done.add(step.title)
    for (const criterion of step.rubric ?? []) {
      if (criterion.completed) done.add(rubricKey(step.title, criterion.id))
    }
  }
  return done
}

/** Content TP + this learner's checked steps / notes / completion. */
function withProgress(tp: TPRow, progress: ProgressRow | undefined): TP {
  const done = new Set((progress?.completedSteps ?? []) as string[])
  const reflections = storedReflections(progress?.reflections)
  return {
    id: tp.id,
    chapterId: tp.chapterId,
    courseSlug: tp.chapter.course.slug,
    title: tp.title,
    environment: tp.environment,
    requiresTerminal: tp.requiresTerminal,
    objectives: tp.objectives as string[],
    targets: tp.targets as unknown as DockerTarget[],
    steps: (tp.steps as unknown as TPStep[]).map((s) => ({
      title: s.title,
      description: s.description,
      code: s.code,
      tags: s.tags ?? [],
      reflection: reflections[reflectionKey(s.title)],
      validation: s.validation,
      exercise: s.exercise
        ? {
            instructions: s.exercise.instructions,
            passingScore: s.exercise.passingScore,
            questions: s.exercise.questions.map((question) => ({
              id: question.id,
              prompt: question.prompt,
              selection: question.selection,
              options: question.options.map((option) => ({ id: option.id, label: option.label })),
              prompts: question.prompts,
              hints: question.hints ?? [],
              tags: question.tags ?? [],
            })),
          }
        : undefined,
      rubric: s.rubric?.map((criterion) => ({
        ...criterion,
        completed: done.has(rubricKey(s.title, criterion.id)),
      })),
      completed: s.rubric?.length
        ? s.rubric.every((criterion) => done.has(rubricKey(s.title, criterion.id)))
        : done.has(s.title),
    })),
    notes: progress?.notes ?? null,
    completedAt: progress?.completedAt ?? null,
    progressUpdatedAt: progress?.updatedAt ?? null,
  }
}

export class PrismaTPRepository implements ITPRepository {
  async findById(id: string, userId: string): Promise<TP | null> {
    const tp = await prisma.tP.findUnique({
      where: { id },
      include: { ...progressOf(userId), chapter: { select: { course: { select: { slug: true } } } } },
    })
    if (!tp) return null
    const { progress, ...rest } = tp
    return withProgress(rest, progress[0])
  }

  async findByChapter(chapterId: string, userId: string): Promise<TP | null> {
    const tp = await prisma.tP.findUnique({
      where: { chapterId },
      include: { ...progressOf(userId), chapter: { select: { course: { select: { slug: true } } } } },
    })
    if (!tp) return null
    const { progress, ...rest } = tp
    return withProgress(rest, progress[0])
  }

  async findAllWithContext(userId: string): Promise<TPWithContext[]> {
    const tps = await prisma.tP.findMany({
      include: {
        ...progressOf(userId),
        chapter: {
          include: { course: true, progress: { where: { userId }, select: { status: true }, take: 1 } },
        },
      },
    })
    return tps
      .map(({ chapter, progress, ...tp }) => ({
        ...withProgress({ ...tp, chapter }, progress[0]),
        chapterNumber: chapter.number,
        chapterTitle: chapter.title,
        chapterStatus: (chapter.progress[0]?.status ?? 'not_started') as TPWithContext['chapterStatus'],
        courseSlug: chapter.course.slug,
        courseTitle: chapter.course.title,
        courseColor: chapter.course.color,
        courseOrder: chapter.course.order,
      }))
      .sort((a, b) => a.courseOrder - b.courseOrder || a.chapterNumber - b.chapterNumber)
  }

  async updateNotes(userId: string, tpId: string, notes: string): Promise<void> {
    await prisma.tPProgress.upsert({ where: { userId_tpId: { userId, tpId } }, create: { userId, tpId, notes }, update: { notes } })
  }

  async recordStepAssessment(
    userId: string,
    tpId: string,
    stepIndex: number,
    results: TaggedQuestionResult[]
  ): Promise<void> {
    const taggedResults = results.filter((result) => result.tags.length > 0)
    await prisma.$transaction(async (transaction) => {
      await transaction.tPProgress.upsert({
        where: { userId_tpId: { userId, tpId } },
        create: { userId, tpId },
        update: { updatedAt: new Date() },
      })
      if (taggedResults.length > 0) {
        await transaction.tPStepAssessment.create({
          data: {
            userId,
            tpId,
            stepIndex,
            results: taggedResults.map((result): Prisma.InputJsonObject => ({
              questionId: result.questionId,
              tags: result.tags,
              correct: result.correct,
            })),
          },
        })
      }
    })
  }

  async saveStepReflection(
    userId: string,
    tpId: string,
    stepIndex: number,
    reflection: string
  ): Promise<TP | null> {
    const tp = await this.findById(tpId, userId)
    const step = tp?.steps[stepIndex]
    if (!tp || !step?.completed) return null

    const reflections = Object.fromEntries(
      tp.steps.flatMap((currentStep) =>
        currentStep.reflection ? [[reflectionKey(currentStep.title), currentStep.reflection]] : []
      )
    )
    const key = reflectionKey(step.title)
    if (reflection.trim()) reflections[key] = reflection.trim()
    else delete reflections[key]

    await prisma.tPProgress.upsert({
      where: { userId_tpId: { userId, tpId } },
      create: { userId, tpId, reflections, completedAt: tp.completedAt },
      update: { reflections },
    })
    return this.findById(tpId, userId)
  }

  async getStepExerciseDefinition(tpId: string, stepIndex: number): Promise<TPStepExerciseDefinition | null> {
    const tp = await prisma.tP.findUnique({ where: { id: tpId }, select: { steps: true } })
    if (!tp || !Array.isArray(tp.steps)) return null

    const step = tp.steps[stepIndex]
    if (typeof step !== 'object' || step === null || Array.isArray(step) || !('exercise' in step) || !step.exercise) return null

    const parsed = TPStepExerciseDefinitionSchema.safeParse(step.exercise)
    if (!parsed.success) throw new Error('La configuration de vérification de cette étape est invalide.')
    return parsed.data
  }

  async setStepCompleted(userId: string, tpId: string, stepIndex: number, completed: boolean): Promise<TP | null> {
    return this.updateStepCompletion(userId, tpId, stepIndex, completed, 'manual')
  }

  async completeExerciseStep(userId: string, tpId: string, stepIndex: number): Promise<TP | null> {
    return this.updateStepCompletion(userId, tpId, stepIndex, true, 'exercise')
  }

  async completeValidatedStep(userId: string, tpId: string, stepIndex: number): Promise<TP | null> {
    return this.updateStepCompletion(userId, tpId, stepIndex, true, 'command')
  }

  async setRubricCriterionCompleted(
    userId: string,
    tpId: string,
    stepIndex: number,
    criterionId: string,
    completed: boolean
  ): Promise<TP | null> {
    const tp = await this.findById(tpId, userId)
    const step = tp?.steps[stepIndex]
    if (!tp || !step?.rubric?.some((criterion) => criterion.id === criterionId)) return null
    if (tp.steps.slice(0, stepIndex).some((previousStep) => !previousStep.completed)) return null

    const done = completedKeys(tp.steps)
    const key = rubricKey(step.title, criterionId)
    if (completed) done.add(key)
    else done.delete(key)
    const allCriteriaCompleted = step.rubric.every((criterion) =>
      criterion.id === criterionId ? completed : Boolean(criterion.completed)
    )
    if (allCriteriaCompleted) done.add(step.title)
    else done.delete(step.title)
    const allStepsCompleted = tp.steps.length > 0 && tp.steps.every((currentStep) => isStepCompleted(currentStep, done))
    const completedAt = allStepsCompleted ? (tp.completedAt ?? new Date()) : null
    await prisma.tPProgress.upsert({
      where: { userId_tpId: { userId, tpId } },
      create: { userId, tpId, completedSteps: [...done], completedAt },
      update: { completedSteps: [...done], completedAt },
    })
    if (Boolean(tp.completedAt) !== Boolean(completedAt)) await cacheService.del(...statsCacheKeys(userId))
    return this.findById(tpId, userId)
  }

  private async updateStepCompletion(
    userId: string,
    tpId: string,
    stepIndex: number,
    completed: boolean,
    method: 'manual' | 'exercise' | 'command'
  ): Promise<TP | null> {
    const tp = await this.findById(tpId, userId)
    const step = tp?.steps[stepIndex]
    if (!tp || !step) return null
    if (method === 'exercise' && !step.exercise) return null
    if (method === 'command' && !step.validation) return null
    if (method === 'manual' && step.rubric?.length) return null
    if (completed && method === 'manual' && (step.exercise || step.validation)) return null
    const done = completedKeys(tp.steps)
    if (completed) done.add(step.title)
    else done.delete(step.title)
    const allStepsCompleted = tp.steps.length > 0 && tp.steps.every((currentStep) => isStepCompleted(currentStep, done))
    const completedAt = allStepsCompleted ? (tp.completedAt ?? new Date()) : null
    await prisma.tPProgress.upsert({
      where: { userId_tpId: { userId, tpId } },
      create: { userId, tpId, completedSteps: [...done], completedAt },
      update: { completedSteps: [...done], completedAt },
    })
    if (Boolean(tp.completedAt) !== Boolean(completedAt)) await cacheService.del(...statsCacheKeys(userId))
    return this.findById(tpId, userId)
  }
}
