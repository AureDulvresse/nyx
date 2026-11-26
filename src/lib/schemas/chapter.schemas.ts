import { z } from 'zod'

export const UpdateChapterNotesSchema = z.object({
  chapterId: z.string().min(1),
  notes: z.string().max(10_000),
})

export const MarkChapterStartedSchema = z.object({
  chapterId: z.string().min(1),
})
