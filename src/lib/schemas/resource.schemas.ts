import { z } from 'zod'

const HTTP_URL = z
  .string()
  .trim()
  .max(2000)
  .url()
  .refine((url) => /^https?:\/\//i.test(url), { message: 'Seuls les liens http(s) sont autorisés' })

export const AddResourceSchema = z.object({
  chapterId: z.string().min(1),
  title: z.string().trim().min(1).max(150),
  url: HTTP_URL,
  type: z.enum(['link', 'pdf', 'video', 'tool', 'article', 'image']).default('link'),
  note: z.string().trim().max(500).optional(),
})

export const DeleteResourceSchema = z.object({
  resourceId: z.string().min(1),
})
