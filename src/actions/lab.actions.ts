'use server'

import { z } from 'zod'
import { labRepo } from '@/repositories'
import { dockerLabService } from '@/infrastructure/docker/docker.service'
import { LabService } from '@/services'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import { checkRateLimit } from '@/lib/utils/rate-limit'
import { terminalWsUrl } from '@/lib/constants'
import type { LabSession, FlagSubmitResult, HintUnlockResult } from '@/domain'
import { StartLabSchema, SubmitFlagSchema, UnlockHintSchema, StopLabSchema } from '@/lib/schemas'

const labService = new LabService(labRepo, dockerLabService)

export async function startLabSession(
  input: z.infer<typeof StartLabSchema>
): Promise<ActionResult<{ session: LabSession; wsUrl: string }>> {
  const v = StartLabSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      if (!(await checkRateLimit(`lab-start:${user.id}`, 5, 60))) return err('Trop de démarrages de lab, patiente un instant.', 'RATE_LIMIT')
      const session = await labService.startSession(user.id, v.data.labId)
      return ok({ session, wsUrl: terminalWsUrl(session.id) })
    },
    { message: 'Impossible de démarrer le lab.', exposeError: true }
  )
}

export async function submitFlag(input: z.infer<typeof SubmitFlagSchema>): Promise<ActionResult<FlagSubmitResult>> {
  const v = SubmitFlagSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      if (!(await checkRateLimit(`flag-submit:${user.id}`, 10, 30))) return err('Trop de tentatives, patiente quelques secondes.', 'RATE_LIMIT')
      return ok(await labService.submitFlag(user.id, v.data.sessionId, v.data.flagValue, v.data.activeElapsedSeconds))
    },
    { message: 'Impossible de vérifier le flag.', exposeError: true }
  )
}

export async function unlockHint(input: z.infer<typeof UnlockHintSchema>): Promise<ActionResult<HintUnlockResult>> {
  const v = UnlockHintSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      if (!(await checkRateLimit(`hint-unlock:${user.id}`, 10, 30))) return err('Trop de tentatives, patiente quelques secondes.', 'RATE_LIMIT')
      return ok(await labService.unlockHint(user.id, v.data.sessionId, v.data.flagId))
    },
    { message: 'Impossible de débloquer l’indice.', exposeError: true }
  )
}

export async function stopLabSession(input: z.infer<typeof StopLabSchema>): Promise<ActionResult> {
  const v = StopLabSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      await labService.stopSession(user.id, v.data.sessionId)
      return ok(undefined)
    },
    { message: 'Impossible d’arrêter le lab.', exposeError: true }
  )
}
