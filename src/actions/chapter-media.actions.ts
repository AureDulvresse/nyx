'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { mediaRepo } from '@/repositories'
import { mediaStorage } from '@/infrastructure/media'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import { DeleteMediaSchema } from '@/lib/schemas'

// Uploads go through tusd (/media-upload/ + /api/media/hook); only deletion is a server action.
export async function deleteChapterMedia(input: z.infer<typeof DeleteMediaSchema>): Promise<ActionResult> {
  const v = DeleteMediaSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async () => {
      const uploadId = await mediaRepo.delete(v.data.mediaId)
      if (!uploadId) return err('Média introuvable.', 'NOT_FOUND')
      await mediaStorage.remove(uploadId)
      revalidatePath('/courses', 'layout')
      return ok(undefined)
    },
    { message: 'Impossible de supprimer le média.', code: 'DB_ERROR', adminOnly: true }
  )
}
