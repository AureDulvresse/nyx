import type { Chapter, Course, CourseProgress, ResumePoint } from '@/domain'

export interface ICourseRepository {
  findAll(): Promise<Course[]>
  findById(id: string): Promise<Course | null>
  findBySlug(slug: string): Promise<Course | null>
  /** The course with its chapters, each carrying this learner's progress. */
  findWithChapters(slug: string, userId: string): Promise<(Course & { chapters: Chapter[] }) | null>
}

export interface GlobalProgress {
  total: number
  completed: number
  percentage: number
}

export interface IChapterRepository {
  /** Content only (status = not_started): for titles/numbers, not progress. */
  findById(id: string): Promise<Chapter | null>
  /** Marks a chapter completed (quiz passed). Returns true if it was not already completed. */
  markCompleted(userId: string, chapterId: string): Promise<boolean>
  /** Moves a chapter from not_started to in_progress; no-op otherwise. Returns true if it changed. */
  markStarted(userId: string, chapterId: string): Promise<boolean>
  updateNotes(userId: string, chapterId: string, notes: string): Promise<void>
  getGlobalProgress(userId: string): Promise<GlobalProgress>
  getProgressByCourse(userId: string, courseId: string): Promise<CourseProgress>
  getAllCourseProgress(userId: string): Promise<CourseProgress[]>
  findResumePoint(userId: string): Promise<ResumePoint | null>
  invalidateCourse(userId: string, courseId: string): Promise<void>
}
