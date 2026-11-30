'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { chapterRepo, flashcardRepo, quizRepo } from '@/repositories'
import { QuizService, mistakesToCards } from '@/services'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import type { QuizOutcome } from '@/domain'
import { SubmitQuizSchema } from '@/lib/schemas'
import { resolveCourseAccess } from '@/lib/auth/course-access'
import { summarizeCompetencies, taggedQuestionResults } from '@/services/competency.service'

// The chapter quiz is the learning checkpoint: passing it validates the chapter, and every wrong
// answer becomes a flashcard so it comes back in spaced repetition.
export async function submitQuiz(input: z.infer<typeof SubmitQuizSchema>): Promise<ActionResult<QuizOutcome>> {
  const v = SubmitQuizSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      const quiz = await quizRepo.findWithContext(v.data.quizId)
      if (!quiz) return err('Quiz introuvable', 'NOT_FOUND')
      if ((await resolveCourseAccess(user, quiz.courseSlug)).locked) return err('Ce cours est encore verrouillé.', 'LOCKED')

      const result = QuizService.grade(quiz.questions, v.data.answers, v.data.duration * 1000)
      const competencies = summarizeCompetencies(taggedQuestionResults(quiz.questions, result.answers))
      const mistakes = mistakesToCards(user.id, { kind: 'quiz', id: quiz.id }, quiz.questions, result.answers)

      await quizRepo.recordAttempt(user.id, quiz.id, result)
      await flashcardRepo.upsertMistakes(user.id, quiz.courseSlug, quiz.chapterId, mistakes)
      const chapterCompleted = result.passed && (await chapterRepo.markCompleted(user.id, quiz.chapterId))

      revalidatePath('/')
      revalidatePath('/flashcards')
      if (chapterCompleted) revalidatePath('/courses', 'layout')
      return ok({ ...result, mistakesAdded: mistakes.length, chapterCompleted, competencies })
    },
    { message: 'Échec de l’envoi du quiz.', code: 'DB_ERROR' }
  )
}
