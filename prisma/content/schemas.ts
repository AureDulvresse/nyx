import { z } from 'zod'

const QuestionSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  options: z.tuple([z.string(), z.string(), z.string(), z.string()]),
  correct: z.union([z.number().int().min(0).max(3), z.array(z.number().int().min(0).max(3)).min(2)]),
  explanation: z.string(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.array(z.string()),
})

const uniqueIds = (questions: { id: string }[]): boolean => new Set(questions.map((q) => q.id)).size === questions.length

const QuestionsSchema = z.array(QuestionSchema).min(1).refine(uniqueIds, 'Identifiants de questions en double')

export const CourseMetaSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.enum(['Offensif', 'Défensif', 'Fondamentaux', 'Data', 'IA / Cyber', 'Transversal']),
  icon: z.string().min(1),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  order: z.number().int(),
  coverImage: z.string().optional(),
  dependsOn: z.array(z.string()),
  chapters: z.array(z.object({ number: z.number().int().positive(), title: z.string().min(1) })).min(1),
})

// Clés = numéro de chapitre.
const ByChapter = <T extends z.ZodType>(value: T) => z.record(z.string().regex(/^\d+$/), value)

export const QuizzesSchema = ByChapter(z.object({ title: z.string().min(1), questions: QuestionsSchema }))

export const ExamSchema = z.object({
  title: z.string().min(1),
  passingPercentage: z.number().int().min(1).max(100),
  questions: QuestionsSchema,
})

export const ResourcesSchema = ByChapter(
  z.array(
    z.object({
      title: z.string().min(1),
      url: z.string().url(),
      type: z.enum(['link', 'pdf', 'video', 'tool', 'article', 'image']),
    })
  )
)

const TargetSchema = z.object({ name: z.string(), image: z.string(), ip: z.string(), hostname: z.string().optional() })

export const TpsSchema = ByChapter(
  z.object({
    title: z.string().min(1),
    environment: z.string().min(1),
    objectives: z.array(z.string()),
    steps: z.array(z.object({ title: z.string(), description: z.string(), code: z.string().optional() })).min(1),
    targets: z.array(TargetSchema).optional(),
  })
)

export const FlashcardsSchema = z
  .array(z.object({ id: z.string().min(1), chapter: z.number().int().positive().optional(), front: z.string().min(1), back: z.string().min(1) }))
  .refine(uniqueIds, 'Identifiants de flashcards en double')

export const LabSchema = z.object({
  title: z.string().min(1),
  category: z.enum(['web', 'network', 'exploitation', 'dfir', 'ad', 'crypto', 'soc', 'ds', 'osint', 'devops']),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  estimatedTime: z.number().int().positive(),
  totalPoints: z.number().int().nonnegative(),
  description: z.string().min(1),
  kaliImage: z.string().min(1),
  targets: z.array(TargetSchema),
  flags: z.array(z.object({ flagId: z.string(), hint: z.string(), value: z.string(), points: z.number().int() })).min(1),
})

export const CheatsheetSchema = z
  .array(
    z.object({
      id: z.string().min(1),
      category: z.string().min(1),
      subcategory: z.string().optional(),
      title: z.string().min(1),
      command: z.string().min(1),
      description: z.string().min(1),
      example: z.string().optional(),
      tags: z.array(z.string()),
    })
  )
  .refine(uniqueIds, 'Identifiants de cheatsheet en double')

export type CourseMeta = z.infer<typeof CourseMetaSchema>
export type LabContent = z.infer<typeof LabSchema>

export const ChapterFrontmatterSchema = z.object({
  title: z.string().min(1),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  objectives: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  ceh_modules: z.array(z.string()).optional(),
})
