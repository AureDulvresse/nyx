'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { resourceRepo } from '@/repositories'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import { checkRateLimit } from '@/lib/utils/rate-limit'
import type { Resource } from '@/domain'
import { AddResourceSchema, DeleteResourceSchema } from '@/lib/schemas'

export async function addResource(input: z.infer<typeof AddResourceSchema>): Promise<ActionResult<Resource>> {
  const v = AddResourceSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      if (!(await checkRateLimit(`resource:${user.id}`, 20, 60))) return err('Trop de ressources ajoutées, réessaie dans un instant.', 'RATE_LIMIT')
      const resource = await resourceRepo.create(user.id, v.data)
      revalidatePath('/courses')
      return ok(resource)
    },
    { message: 'Impossible d’ajouter la ressource.', code: 'DB_ERROR' }
  )
}

export async function deleteResource(input: z.infer<typeof DeleteResourceSchema>): Promise<ActionResult> {
  const v = DeleteResourceSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      if (!(await resourceRepo.delete(user.id, v.data.resourceId))) return err('Ressource introuvable.', 'NOT_FOUND')
      revalidatePath('/courses')
      return ok(undefined)
    },
    { message: 'Impossible de supprimer la ressource.', code: 'DB_ERROR' }
  )
}
