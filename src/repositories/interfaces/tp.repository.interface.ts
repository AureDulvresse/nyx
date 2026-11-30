import type { TP, TPWithContext } from '@/domain'
import type { TPStepExerciseDefinition } from '@/lib/schemas/tp-exercise.schemas'
import type { TaggedQuestionResult } from '@/domain'

// TPs are shared content; every read merges in the given learner's progress.
export interface ITPRepository {
  findById(id: string, userId: string): Promise<TP | null>
  findByChapter(chapterId: string, userId: string): Promise<TP | null>
  findAllWithContext(userId: string): Promise<TPWithContext[]>
  updateNotes(userId: string, tpId: string, notes: string): Promise<void>
  recordStepAssessment(userId: string, tpId: string, stepIndex: number, results: TaggedQuestionResult[]): Promise<void>
  saveStepReflection(userId: string, tpId: string, stepIndex: number, reflection: string): Promise<TP | null>
  getStepExerciseDefinition(tpId: string, stepIndex: number): Promise<TPStepExerciseDefinition | null>
  /** Returns the updated TP, or null when the TP or step doesn't exist. */
  setStepCompleted(userId: string, tpId: string, stepIndex: number, completed: boolean): Promise<TP | null>
  /** Marks an exercise step complete after its answers have been graded on the server. */
  completeExerciseStep(userId: string, tpId: string, stepIndex: number): Promise<TP | null>
  /** Marks a command-validated step complete after its journal has been checked on the server. */
  completeValidatedStep(userId: string, tpId: string, stepIndex: number): Promise<TP | null>
  /** Saves a learner's verification of one criterion in a step rubric. */
  setRubricCriterionCompleted(userId: string, tpId: string, stepIndex: number, criterionId: string, completed: boolean): Promise<TP | null>
}
