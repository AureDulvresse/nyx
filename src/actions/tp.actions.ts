'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { commandLogRepo, flashcardRepo, tpRepo } from '@/repositories'
import { dockerLabService } from '@/infrastructure/docker/docker.service'
import { TPService } from '@/services'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import { checkRateLimit } from '@/lib/utils/rate-limit'
import { terminalWsUrl } from '@/lib/constants'
import type { CommandLogEntry, TP, TPStepExerciseResult } from '@/domain'
import {
  UpdateTPNotesSchema,
  StartTPSessionSchema,
  StopTPSessionSchema,
  UpdateTPStepSchema,
  UpdateTPStepRubricSchema,
  UpdateTPStepReflectionSchema,
  SubmitTPStepExerciseSchema,
  VerifyTPStepCommandsSchema,
} from '@/lib/schemas'

const tpService = new TPService(tpRepo, dockerLabService, flashcardRepo, commandLogRepo)

export async function updateTPNotes(input: z.infer<typeof UpdateTPNotesSchema>): Promise<ActionResult> {
  const v = UpdateTPNotesSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      await tpRepo.updateNotes(user.id, v.data.tpId, v.data.notes)
      return ok(undefined)
    },
    { message: 'Impossible d’enregistrer les notes du TP.', code: 'DB_ERROR' }
  )
}

export async function updateTPStep(input: z.infer<typeof UpdateTPStepSchema>): Promise<ActionResult<TP>> {
  const v = UpdateTPStepSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      const tp = await tpRepo.findById(v.data.tpId, user.id)
      if (!tp) return err('TP introuvable.', 'NOT_FOUND')
      if (tp.steps[v.data.stepIndex]?.rubric?.length) {
        return err('Cette étape doit être évaluée avec sa grille de critères.', 'RUBRIC_REQUIRED')
      }
      if (v.data.completed && tp.steps[v.data.stepIndex]?.exercise) {
        return err('Cette étape doit être validée par son exercice interactif.', 'EXERCISE_REQUIRED')
      }
      if (v.data.completed && tp.steps[v.data.stepIndex]?.validation) {
        return err('Cette étape est validée automatiquement à partir du journal.', 'COMMAND_VALIDATION_REQUIRED')
      }

      const updated = await tpRepo.setStepCompleted(user.id, v.data.tpId, v.data.stepIndex, v.data.completed)
      if (!updated) return err('TP introuvable', 'NOT_FOUND')
      revalidatePath(`/tp/${v.data.tpId}`)
      revalidatePath('/practice')
      revalidatePath('/')
      return ok(updated)
    },
    { message: 'Impossible de mettre à jour l’étape.', code: 'DB_ERROR' }
  )
}

export async function updateTPStepRubric(
  input: z.infer<typeof UpdateTPStepRubricSchema>
): Promise<ActionResult<TP>> {
  const v = UpdateTPStepRubricSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      const updated = await tpRepo.setRubricCriterionCompleted(
        user.id,
        v.data.tpId,
        v.data.stepIndex,
        v.data.criterionId,
        v.data.completed
      )
      if (!updated) return err('Critère introuvable ou étape précédente non validée.', 'RUBRIC_CRITERION_ERROR')
      revalidatePath(`/tp/${v.data.tpId}`)
      revalidatePath('/practice')
      revalidatePath('/')
      return ok(updated)
    },
    { message: 'Impossible d’enregistrer le critère du TP.', code: 'TP_RUBRIC_ERROR', exposeError: true }
  )
}

export async function saveTPStepReflection(
  input: z.infer<typeof UpdateTPStepReflectionSchema>
): Promise<ActionResult<TP>> {
  const v = UpdateTPStepReflectionSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      const updated = await tpRepo.saveStepReflection(
        user.id,
        v.data.tpId,
        v.data.stepIndex,
        v.data.reflection
      )
      if (!updated) return err('Valide cette étape avant d’enregistrer ton débrief.', 'STEP_NOT_COMPLETED')
      revalidatePath(`/tp/${v.data.tpId}`)
      return ok(updated)
    },
    { message: 'Impossible d’enregistrer le débrief de cette étape.', code: 'TP_REFLECTION_ERROR', exposeError: true }
  )
}

export async function verifyTPStepCommands(
  input: z.infer<typeof VerifyTPStepCommandsSchema>
): Promise<ActionResult<{ entries: CommandLogEntry[]; completedStepIndexes: number[] }>> {
  const v = VerifyTPStepCommandsSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      if (!(await checkRateLimit(`tp-verify:${user.id}:${v.data.sessionId}`, 30, 60))) {
        return err('Vérifications trop fréquentes. Réessaie dans une minute.', 'RATE_LIMIT')
      }
      const result = await tpService.verifyLoggedSteps(user.id, v.data.tpId, v.data.sessionId)
      if (result.completedStepIndexes.length > 0) {
        revalidatePath(`/tp/${v.data.tpId}`)
        revalidatePath('/practice')
        revalidatePath('/')
      }
      return ok(result)
    },
    { message: 'Impossible de vérifier le journal du TP.', code: 'TP_VERIFY_ERROR', exposeError: true }
  )
}

export async function submitTPStepExercise(
  input: z.infer<typeof SubmitTPStepExerciseSchema>
): Promise<ActionResult<TPStepExerciseResult>> {
  const v = SubmitTPStepExerciseSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      if (!(await checkRateLimit(`tp-exercise:${user.id}:${v.data.tpId}:${v.data.stepIndex}`, 10, 60))) {
        return err('Trop de tentatives sur cette étape. Réessaie dans une minute.', 'RATE_LIMIT')
      }
      const result = await tpService.submitStepExercise(user.id, v.data.tpId, v.data.stepIndex, v.data.answers)
      if (result.passed) {
        revalidatePath(`/tp/${v.data.tpId}`)
        revalidatePath('/practice')
        revalidatePath('/')
      }
      return ok(result)
    },
    { message: 'Impossible de vérifier l’exercice.', code: 'TP_EXERCISE_ERROR', exposeError: true }
  )
}

export async function startTPSession(
  input: z.infer<typeof StartTPSessionSchema>
): Promise<ActionResult<{ sessionId: string; wsUrl: string }>> {
  const v = StartTPSessionSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      if (!(await checkRateLimit(`tp-start:${user.id}`, 5, 60))) return err('Trop de démarrages, patiente un instant.', 'RATE_LIMIT')
      const { sessionId } = await tpService.startSession(user.id, v.data.tpId)
      return ok({ sessionId, wsUrl: terminalWsUrl(sessionId) })
    },
    { message: 'Impossible de démarrer le terminal du TP.', exposeError: true }
  )
}

export async function resumeTPSession(
  input: z.infer<typeof StartTPSessionSchema>
): Promise<ActionResult<{ sessionId: string; wsUrl: string } | null>> {
  const v = StartTPSessionSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      const sessionId = await tpService.resumeSession(user.id, v.data.tpId)
      return ok(sessionId ? { sessionId, wsUrl: terminalWsUrl(sessionId) } : null)
    },
    { message: 'Impossible de restaurer la session du TP.', exposeError: true }
  )
}

export async function stopTPSession(input: z.infer<typeof StopTPSessionSchema>): Promise<ActionResult> {
  const v = StopTPSessionSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      await tpService.stopSession(user.id, v.data.sessionId)
      return ok(undefined)
    },
    { message: 'Impossible d’arrêter le terminal.', exposeError: true }
  )
}
