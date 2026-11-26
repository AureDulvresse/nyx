'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { chapterRepo, examRepo, flashcardRepo } from '@/repositories'
import { ExamService, mistakesToCards } from '@/services'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import { checkRateLimit } from '@/lib/utils/rate-limit'
import type { ExamPaper, ExamSubmission } from '@/domain'
import { StartExamSchema, SubmitExamSchema } from '@/lib/schemas'

const COOLDOWN_MESSAGE = 'Tu as déjà réussi cet examen aujourd’hui — reviens demain pour le repasser.'

// Draws the questions server-side: the browser only ever receives shuffled options without answers.
export async function startExam(input: z.infer<typeof StartExamSchema>): Promise<ActionResult<ExamPaper>> {
  const v = StartExamSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      if (!(await checkRateLimit(`exam-start:${user.id}`, 10, 60))) return err('Trop de tentatives, patiente un instant.', 'RATE_LIMIT')
      const exam = await examRepo.findById(v.data.examId)
      if (!exam) return err('Examen introuvable', 'NOT_FOUND')
      // The exam certifies the whole course: locked until every chapter quiz is passed.
      const progress = await chapterRepo.getProgressByCourse(user.id, exam.courseId)
      if (progress.percentage < 100) return err('Valide d’abord tous les chapitres du cours.', 'LOCKED')
      if (ExamService.isRetakeBlocked(await examRepo.findLatestAttempt(user.id, exam.id))) return err(COOLDOWN_MESSAGE, 'COOLDOWN')

      const session = ExamService.drawSession(exam, user.id)
      const token = await examRepo.createSession(session, ExamService.sessionTtlSeconds(session))
      return ok({ token, questions: ExamService.toPublicQuestions(exam, session), durationSeconds: session.durationSeconds })
    },
    { message: 'Impossible de démarrer l’examen.', code: 'DB_ERROR' }
  )
}

export async function submitExam(input: z.infer<typeof SubmitExamSchema>): Promise<ActionResult<ExamSubmission>> {
  const v = SubmitExamSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (user) => {
      const session = await examRepo.consumeSession(v.data.token)
      if (!session || session.userId !== user.id) return err('Session d’examen expirée ou déjà soumise — relance l’examen.', 'EXPIRED')

      const exam = await examRepo.findById(session.examId)
      if (!exam) return err('Examen introuvable', 'NOT_FOUND')

      const { result, submission } = ExamService.grade(exam, session, v.data.answers, exam.passingPercentage)
      await examRepo.recordAttempt(user.id, exam.id, result)
      const deck = await examRepo.findCourseSlug(exam.id)
      if (deck) await flashcardRepo.upsertMistakes(user.id, deck, null, mistakesToCards(user.id, { kind: 'exam', id: exam.id }, exam.questions, result.answers))
      revalidatePath('/courses', 'layout')
      revalidatePath('/flashcards')
      return ok(submission)
    },
    { message: 'Échec de l’envoi de l’examen.', code: 'DB_ERROR' }
  )
}
