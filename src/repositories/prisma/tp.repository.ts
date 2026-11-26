import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { cacheService, statsCacheKeys } from '@/infrastructure/cache'
import type { ITPRepository } from '../interfaces'
import type { DockerTarget, TP, TPStep, TPWithContext } from '@/domain'

type TPRow = Prisma.TPGetPayload<object>
type ProgressRow = { completedSteps: Prisma.JsonValue; notes: string | null; completedAt: Date | null }

const progressOf = (userId: string) => ({ progress: { where: { userId }, take: 1 } }) as const

/** Content TP + this learner's checked steps / notes / completion. */
function withProgress(tp: TPRow, progress: ProgressRow | undefined): TP {
  const done = new Set((progress?.completedSteps ?? []) as string[])
  return {
    id: tp.id,
    chapterId: tp.chapterId,
    title: tp.title,
    environment: tp.environment,
    objectives: tp.objectives as string[],
    targets: tp.targets as unknown as DockerTarget[],
    steps: (tp.steps as unknown as TPStep[]).map((s) => ({ title: s.title, description: s.description, code: s.code, completed: done.has(s.title) })),
    notes: progress?.notes ?? null,
    completedAt: progress?.completedAt ?? null,
  }
}

export class PrismaTPRepository implements ITPRepository {
  async findById(id: string, userId: string): Promise<TP | null> {
    const tp = await prisma.tP.findUnique({ where: { id }, include: progressOf(userId) })
    if (!tp) return null
    const { progress, ...rest } = tp
    return withProgress(rest, progress[0])
  }

  async findByChapter(chapterId: string, userId: string): Promise<TP | null> {
    const tp = await prisma.tP.findUnique({ where: { chapterId }, include: progressOf(userId) })
    if (!tp) return null
    const { progress, ...rest } = tp
    return withProgress(rest, progress[0])
  }

  async findAllWithContext(userId: string): Promise<TPWithContext[]> {
    const tps = await prisma.tP.findMany({
      include: {
        ...progressOf(userId),
        chapter: { include: { course: true, progress: { where: { userId }, select: { status: true }, take: 1 } } },
      },
    })
    return tps
      .map(({ chapter, progress, ...tp }) => ({
        ...withProgress(tp, progress[0]),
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

  async setStepCompleted(userId: string, tpId: string, stepIndex: number, completed: boolean): Promise<TP | null> {
    const tp = await this.findById(tpId, userId)
    const step = tp?.steps[stepIndex]
    if (!tp || !step) return null
    const done = new Set(tp.steps.filter((s) => s.completed).map((s) => s.title))
    if (completed) done.add(step.title)
    else done.delete(step.title)
    await prisma.tPProgress.upsert({
      where: { userId_tpId: { userId, tpId } },
      create: { userId, tpId, completedSteps: [...done] },
      update: { completedSteps: [...done] },
    })
    return this.findById(tpId, userId)
  }

  async complete(userId: string, tpId: string): Promise<TP | null> {
    await prisma.tPProgress.upsert({
      where: { userId_tpId: { userId, tpId } },
      create: { userId, tpId, completedAt: new Date() },
      update: { completedAt: new Date() },
    })
    await cacheService.del(...statsCacheKeys(userId))
    return this.findById(tpId, userId)
  }
}
