import type { ICommandLogRepository, IFlashcardRepository, ITPRepository } from '@/repositories'
import type { IDockerService } from '@/infrastructure/docker/docker.service'
import { labConfig } from '@/config/lab.config'
import { gradeTPStepExercise } from './tp-exercise.service'
import type { CommandLogEntry, TPStepExerciseAnswer, TPStepExerciseResult } from '@/domain'
import { tpExerciseMistakesToCards } from './mistake.service'
import { taggedQuestionResults } from './competency.service'

const DEFAULT_TP_IMAGE = 'nyx/kali-tools'

export class TPService {
  constructor(
    private tpRepo: ITPRepository,
    private dockerService: IDockerService,
    private flashcardRepo: IFlashcardRepository,
    private commandLogRepo: ICommandLogRepository
  ) {}

  async startSession(userId: string, tpId: string): Promise<{ sessionId: string }> {
    const tp = await this.tpRepo.findById(tpId, userId)
    if (!tp) throw new Error('TP introuvable')

    const existingSessionId = await this.dockerService.findTPSession(userId, tpId)
    if (existingSessionId) return { sessionId: existingSessionId }

    const { maxConcurrentSessions } = labConfig
    const activeCount = await this.dockerService.countActiveTPSessions()
    if (activeCount >= maxConcurrentSessions) {
      throw new Error(`Maximum ${maxConcurrentSessions} sessions concurrentes atteint`)
    }

    const sessionId = crypto.randomUUID()
    await this.dockerService.startTPEnvironment(sessionId, tpId, DEFAULT_TP_IMAGE, tp.targets, userId)
    return { sessionId }
  }

  async resumeSession(userId: string, tpId: string): Promise<string | null> {
    const tp = await this.tpRepo.findById(tpId, userId)
    if (!tp) throw new Error('TP introuvable')
    return this.dockerService.findTPSession(userId, tpId)
  }

  async submitStepExercise(
    userId: string,
    tpId: string,
    stepIndex: number,
    answers: TPStepExerciseAnswer[]
  ): Promise<TPStepExerciseResult> {
    const tp = await this.tpRepo.findById(tpId, userId)
    const step = tp?.steps[stepIndex]
    if (!tp || !step?.exercise) throw new Error('Exercice introuvable.')
    if (tp.steps.slice(0, stepIndex).some((previousStep) => !previousStep.completed)) {
      throw new Error('Valide les étapes précédentes avant de continuer.')
    }

    const exercise = await this.tpRepo.getStepExerciseDefinition(tpId, stepIndex)
    if (!exercise) throw new Error('Exercice introuvable.')

    const grade = gradeTPStepExercise(exercise, answers)
    await this.tpRepo.recordStepAssessment(
      userId,
      tpId,
      stepIndex,
      taggedQuestionResults(exercise.questions, grade.feedback)
    )
    const mistakes = tpExerciseMistakesToCards(
      userId,
      tpId,
      stepIndex,
      exercise,
      grade.feedback.filter((answer) => !answer.correct).map((answer) => answer.questionId)
    )
    await this.flashcardRepo.upsertMistakes(userId, tp.courseSlug, tp.chapterId, mistakes)

    if (!grade.passed) {
      return {
        ...grade,
        stepCompleted: Boolean(step.completed),
        tpCompleted: Boolean(tp.completedAt),
      }
    }

    const updated = await this.tpRepo.completeExerciseStep(userId, tpId, stepIndex)
    if (!updated) throw new Error('Impossible d’enregistrer la validation de l’exercice.')

    return {
      ...grade,
      stepCompleted: Boolean(updated.steps[stepIndex]?.completed),
      tpCompleted: Boolean(updated.completedAt),
    }
  }

  async verifyLoggedSteps(
    userId: string,
    tpId: string,
    sessionId: string
  ): Promise<{ entries: CommandLogEntry[]; completedStepIndexes: number[] }> {
    const tp = await this.tpRepo.findById(tpId, userId)
    if (!tp || !tp.requiresTerminal) throw new Error('TP introuvable.')
    if ((await this.dockerService.findTPSession(userId, tpId)) !== sessionId) {
      throw new Error('Session TP introuvable ou expirée.')
    }

    const entries = await this.commandLogRepo.findBySession(sessionId)
    const completedStepIndexes: number[] = []
    let currentTP = tp

    for (const [stepIndex, step] of tp.steps.entries()) {
      if (!step.validation || step.completed) continue
      if (currentTP.steps.slice(0, stepIndex).some((previousStep) => !previousStep.completed)) break

      const expected = step.validation
      const matched = entries.some(
        (entry) =>
          entry.command.trim().replace(/\s+/g, ' ') === expected.command.trim().replace(/\s+/g, ' ') &&
          entry.exitCode === (expected.exitCode ?? 0) &&
          (expected.outputIncludes ?? []).every((text) => entry.output?.includes(text))
      )
      if (!matched) continue

      const updated = await this.tpRepo.completeValidatedStep(userId, tpId, stepIndex)
      if (!updated) throw new Error('Impossible d’enregistrer la validation automatique.')
      if (step.tags?.length) {
        await this.tpRepo.recordStepAssessment(userId, tpId, stepIndex, [
          { questionId: `step-${stepIndex}`, tags: step.tags, correct: true },
        ])
      }
      currentTP = updated
      if (updated.steps[stepIndex]?.completed) completedStepIndexes.push(stepIndex)
    }

    return { entries, completedStepIndexes }
  }

  async stopSession(userId: string, sessionId: string): Promise<void> {
    if ((await this.dockerService.getSessionOwner(sessionId)) !== userId) throw new Error('Session introuvable.')
    await this.dockerService.stopTPEnvironment(sessionId)
  }
}
