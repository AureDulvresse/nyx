import type { DockerTarget } from './lab'
import type { CompetencyScore } from './competency'

export interface TPStepExerciseOption {
  id: string
  label: string
}

export interface TPStepExercisePrompt {
  id: string
  label: string
}

export interface TPStepExerciseQuestion {
  id: string
  prompt: string
  selection: 'single' | 'multiple' | 'matching' | 'ordering'
  options: TPStepExerciseOption[]
  prompts?: TPStepExercisePrompt[]
  hints: string[]
  tags: string[]
}

export interface TPStepExercise {
  instructions: string
  passingScore: number
  questions: TPStepExerciseQuestion[]
}

export interface TPStepExerciseAnswer {
  questionId: string
  selectedOptionIds: string[]
}

export interface TPStepExerciseFeedback {
  questionId: string
  correct: boolean
  explanation: string | null
}

export interface TPStepExerciseResult {
  score: number
  total: number
  requiredScore: number
  passed: boolean
  stepCompleted: boolean
  tpCompleted: boolean
  feedback: TPStepExerciseFeedback[]
  competencies: CompetencyScore[]
}

export interface TPStep {
  title: string
  description: string
  code?: string
  exercise?: TPStepExercise
  rubric?: TPStepRubricCriterion[]
  validation?: {
    command: string
    exitCode?: number
    outputIncludes?: string[]
  }
  tags?: string[]
  reflection?: string
  completed?: boolean
}

export interface TPStepRubricCriterion {
  id: string
  label: string
  completed?: boolean
}

export interface TP {
  id: string
  chapterId: string
  courseSlug: string
  title: string
  environment: string
  requiresTerminal: boolean
  objectives: string[]
  steps: TPStep[]
  // Network machine(s) to boot alongside the attacker Kali box, same shape as a Lab's targets —
  // empty for TPs that are local-only (no network target, e.g. openssl, pandas, systemd).
  targets: DockerTarget[]
  notes?: string | null
  completedAt?: Date | null
  progressUpdatedAt?: Date | null
}

/** A TP with the chapter it practices — for listings that group or recommend TPs. */
export interface TPWithContext extends TP {
  chapterNumber: number
  chapterTitle: string
  chapterStatus: 'not_started' | 'in_progress' | 'completed'
  courseSlug: string
  courseTitle: string
  courseColor: string
  courseOrder: number
}
