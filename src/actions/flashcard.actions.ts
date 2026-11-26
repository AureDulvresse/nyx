'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { flashcardRepo } from '@/repositories'
import { FlashcardService } from '@/services'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import { ReviewFlashcardSchema } from '@/lib/schemas'

export async function reviewFlashcard(input: z.infer<typeof ReviewFlashcardSchema>): Promise<ActionResult> {
  const v = ReviewFlashcardSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      const card = await flashcardRepo.findForUser(user.id, v.data.flashcardId)
      if (!card) return err('Flashcard introuvable', 'NOT_FOUND')

      await flashcardRepo.applyReview(user.id, card.id, FlashcardService.calculateSM2(card, v.data.quality))
      revalidatePath('/flashcards')
      return ok(undefined)
    },
    { message: 'La note n’a pas pu être enregistrée.', code: 'DB_ERROR' }
  )
}
