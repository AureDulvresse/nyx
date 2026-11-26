import type { TP, TPWithContext } from '@/domain'

// TPs are shared content; every read merges in the given learner's progress.
export interface ITPRepository {
  findById(id: string, userId: string): Promise<TP | null>
  findByChapter(chapterId: string, userId: string): Promise<TP | null>
  findAllWithContext(userId: string): Promise<TPWithContext[]>
  updateNotes(userId: string, tpId: string, notes: string): Promise<void>
  /** Returns the updated TP, or null when the TP or step doesn't exist. */
  setStepCompleted(userId: string, tpId: string, stepIndex: number, completed: boolean): Promise<TP | null>
  complete(userId: string, tpId: string): Promise<TP | null>
}
