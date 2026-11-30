import { z } from 'zod'

export const DeleteMediaSchema = z.object({ mediaId: z.string().min(1) })
