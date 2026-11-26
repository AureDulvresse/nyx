import type { Quiz, QuizAttempt, QuizAttemptResult, QuizAttemptWithContext } from '@/domain'

export interface IQuizRepository {
  findByChapter(chapterId: string): Promise<Quiz | null>
  findById(id: string): Promise<Quiz | null>
  findWithContext(id: string): Promise<(Quiz & { courseSlug: string }) | null>
  recordAttempt(userId: string, quizId: string, result: QuizAttemptResult): Promise<QuizAttempt>
  getAttemptsWithChapterContext(userId: string): Promise<QuizAttemptWithContext[]>
}
