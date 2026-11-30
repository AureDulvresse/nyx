import type { AdminCompetencyGap } from './competency'

export interface LearnerCourseProgress {
  courseSlug: string
  courseTitle: string
  completedChapters: number
  totalChapters: number
}

export interface LearnerTPProgress {
  tpTitle: string
  courseSlug: string
  courseTitle: string
  chapterNumber: number
  completedSteps: number
  totalSteps: number
  nextStepTitle: string
  updatedAt: Date
}

export interface LearnerLearningSummary {
  id: string
  name: string
  email: string
  disabledAt: Date | null
  chaptersCompleted: number
  tpsCompleted: number
  examsPassed: number
  lastActivityAt: Date | null
  courseProgress: LearnerCourseProgress[]
  blockedTPs: LearnerTPProgress[]
}

export interface AdminLearningOverviewData {
  generatedAt: Date
  totalChapters: number
  learners: LearnerLearningSummary[]
  competencyGaps: AdminCompetencyGap[]
}

