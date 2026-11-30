import { z } from 'zod'

const TPStepExerciseQuestionSchema = z
  .object({
    id: z.string().min(1),
    prompt: z.string().min(1),
    selection: z.enum(['single', 'multiple', 'matching', 'ordering']),
    options: z.array(z.object({ id: z.string().min(1), label: z.string().min(1) })).min(2),
    prompts: z.array(z.object({ id: z.string().min(1), label: z.string().min(1) })).optional(),
    hints: z.array(z.string().min(1)).default([]),
    tags: z.array(z.string().min(1)).default([]),
    correctOptionIds: z.array(z.string().min(1)).min(1),
    explanation: z.string().min(1),
  })
  .superRefine((question, context) => {
    const optionIds = question.options.map((option) => option.id)
    if (new Set(optionIds).size !== optionIds.length) {
      context.addIssue({ code: 'custom', message: 'Identifiants d’options en double' })
    }
    if (new Set(question.correctOptionIds).size !== question.correctOptionIds.length) {
      context.addIssue({ code: 'custom', message: 'Réponses correctes en double' })
    }
    if (question.correctOptionIds.some((id) => !optionIds.includes(id))) {
      context.addIssue({ code: 'custom', message: 'Une réponse correcte ne correspond à aucune option' })
    }
    if (question.selection === 'single' && question.correctOptionIds.length !== 1) {
      context.addIssue({ code: 'custom', message: 'Une question à choix unique doit avoir une seule bonne réponse' })
    }
    if (question.selection === 'matching') {
      const prompts = question.prompts ?? []
      if (prompts.length < 2) {
        context.addIssue({ code: 'custom', message: 'Une association doit contenir au moins deux éléments à relier' })
      }
      if (new Set(prompts.map((prompt) => prompt.id)).size !== prompts.length) {
        context.addIssue({ code: 'custom', message: 'Identifiants d’éléments à relier en double' })
      }
      if (question.correctOptionIds.length !== prompts.length) {
        context.addIssue({ code: 'custom', message: 'Chaque élément à relier doit avoir une correspondance' })
      }
    } else if (question.prompts) {
      context.addIssue({ code: 'custom', message: 'Les éléments à relier sont réservés aux questions d’association' })
    }
    if (question.selection === 'ordering' && question.correctOptionIds.length !== question.options.length) {
      context.addIssue({ code: 'custom', message: 'Un classement doit ordonner chaque élément une seule fois' })
    }
  })

export const TPStepExerciseDefinitionSchema = z
  .object({
    instructions: z.string().min(1),
    passingScore: z.number().int().min(1).max(100),
    questions: z.array(TPStepExerciseQuestionSchema).min(1),
  })
  .superRefine((exercise, context) => {
    const questionIds = exercise.questions.map((question) => question.id)
    if (new Set(questionIds).size !== questionIds.length) {
      context.addIssue({ code: 'custom', message: 'Identifiants de questions en double' })
    }
  })

export const SubmitTPStepExerciseSchema = z.object({
  tpId: z.string().min(1),
  stepIndex: z.number().int().min(0),
  answers: z
    .array(z.object({ questionId: z.string().min(1), selectedOptionIds: z.array(z.string().min(1)).max(20) }))
    .max(30)
    .superRefine((answers, context) => {
      if (new Set(answers.map((answer) => answer.questionId)).size !== answers.length) {
        context.addIssue({ code: 'custom', message: 'Réponses en double' })
      }
      if (answers.some((answer) => new Set(answer.selectedOptionIds).size !== answer.selectedOptionIds.length)) {
        context.addIssue({ code: 'custom', message: 'Options sélectionnées en double' })
      }
    }),
})

export type TPStepExerciseDefinition = z.infer<typeof TPStepExerciseDefinitionSchema>
