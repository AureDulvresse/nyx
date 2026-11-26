'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { cheatRepo } from '@/repositories'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import type { CheatEntry } from '@/domain'
import { SearchCheatSchema, ToggleFavoriteSchema } from '@/lib/schemas'

export async function searchCheat(input: z.infer<typeof SearchCheatSchema>): Promise<ActionResult<CheatEntry[]>> {
  const v = SearchCheatSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(async (user) => ok(await cheatRepo.search(user.id, v.data.query, v.data.category)), {
    message: 'Recherche impossible.',
    code: 'DB_ERROR',
  })
}

export async function toggleCheatFavorite(input: z.infer<typeof ToggleFavoriteSchema>): Promise<ActionResult<{ isFavorite: boolean }>> {
  const v = ToggleFavoriteSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      const isFavorite = await cheatRepo.toggleFavorite(user.id, v.data.cheatId)
      revalidatePath('/cheatsheet')
      return ok({ isFavorite })
    },
    { message: 'Impossible de modifier le favori.', code: 'DB_ERROR' }
  )
}
