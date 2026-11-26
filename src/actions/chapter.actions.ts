'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { chapterRepo, courseRepo } from '@/repositories'
import { resolveCourseAccess } from '@/lib/auth/course-access'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import { UpdateChapterNotesSchema, MarkChapterStartedSchema } from '@/lib/schemas'

// A chapter is completed only by passing its quiz (see submitQuiz); there is no manual toggle.

export async function updateChapterNotes(input: z.infer<typeof UpdateChapterNotesSchema>): Promise<ActionResult> {
  const v = UpdateChapterNotesSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      await chapterRepo.updateNotes(user.id, v.data.chapterId, v.data.notes)
      return ok(undefined)
    },
    { message: 'Impossible d’enregistrer la note.', code: 'DB_ERROR' }
  )
}

// Called when a chapter is opened: flags it "in_progress" so "Aujourd'hui" can offer to resume it.
// Only revalidates list pages (not the chapter route itself) so the open page isn't re-rendered.
export async function markChapterStarted(
  input: z.infer<typeof MarkChapterStartedSchema>
): Promise<ActionResult<{ changed: boolean }>> {
  const v = MarkChapterStartedSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      // Opening a locked course's chapter must not count as "started" (which would unlock it).
      const chapter = await chapterRepo.findById(v.data.chapterId)
      const course = chapter ? await courseRepo.findById(chapter.courseId) : null
      if (!course || (await resolveCourseAccess(user, course.slug)).locked) return ok({ changed: false })
      const changed = await chapterRepo.markStarted(user.id, v.data.chapterId)
      if (changed) {
        revalidatePath('/')
        revalidatePath('/courses')
      }
      return ok({ changed })
    },
    { message: 'Impossible de marquer le chapitre comme commencé.', code: 'DB_ERROR' }
  )
}
