'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { tpRepo } from '@/repositories'
import { dockerLabService } from '@/infrastructure/docker/docker.service'
import { TPService } from '@/services'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import { checkRateLimit } from '@/lib/utils/rate-limit'
import { terminalWsUrl } from '@/lib/constants'
import type { TP } from '@/domain'
import { UpdateTPNotesSchema, CompleteTPSchema, StartTPSessionSchema, StopTPSessionSchema, UpdateTPStepSchema } from '@/lib/schemas'

const tpService = new TPService(tpRepo, dockerLabService)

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

export async function completeTP(input: z.infer<typeof CompleteTPSchema>): Promise<ActionResult<TP>> {
  const v = CompleteTPSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      const tp = await tpRepo.complete(user.id, v.data.tpId)
      if (!tp) return err('TP introuvable', 'NOT_FOUND')
      revalidatePath('/practice')
      revalidatePath('/')
      return ok(tp)
    },
    { message: 'Impossible de terminer le TP.', code: 'DB_ERROR' }
  )
}

export async function updateTPStep(input: z.infer<typeof UpdateTPStepSchema>): Promise<ActionResult<TP>> {
  const v = UpdateTPStepSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      const updated = await tpRepo.setStepCompleted(user.id, v.data.tpId, v.data.stepIndex, v.data.completed)
      if (!updated) return err('TP introuvable', 'NOT_FOUND')
      return ok(updated)
    },
    { message: 'Impossible de mettre à jour l’étape.', code: 'DB_ERROR' }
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
