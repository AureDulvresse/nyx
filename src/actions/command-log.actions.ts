'use server'

import { z } from 'zod'
import { commandLogRepo } from '@/repositories'
import { dockerLabService } from '@/infrastructure/docker/docker.service'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import type { CommandLogEntry } from '@/domain'
import { GetCommandLogSchema } from '@/lib/schemas'

export async function getCommandLog(input: z.infer<typeof GetCommandLogSchema>): Promise<ActionResult<CommandLogEntry[]>> {
  const v = GetCommandLogSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      // A journal is only readable by the learner who owns the running session.
      if ((await dockerLabService.getSessionOwner(v.data.sessionId)) !== user.id) return err('Session introuvable.', 'NOT_FOUND')
      return ok(await commandLogRepo.findBySession(v.data.sessionId))
    },
    { message: 'Impossible de charger le journal des commandes.', code: 'DB_ERROR' }
  )
}
