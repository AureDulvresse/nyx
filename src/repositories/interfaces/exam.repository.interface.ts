import type { CourseExam, ExamAttempt, ExamAttemptResult, ExamSessionData } from '@/domain'

export interface IExamRepository {
  findByCourse(courseId: string): Promise<CourseExam | null>
  findById(id: string): Promise<CourseExam | null>
  findCourseSlug(examId: string): Promise<string | null>
  recordAttempt(userId: string, examId: string, result: ExamAttemptResult): Promise<ExamAttempt>
  findLatestAttempt(userId: string, examId: string): Promise<ExamAttempt | null>
  /** Stores an in-progress attempt; returns its opaque token. */
  createSession(session: ExamSessionData, ttlSeconds: number): Promise<string>
  /** Reads and deletes an attempt (single use). Null when unknown or expired. */
  consumeSession(token: string): Promise<ExamSessionData | null>
}
