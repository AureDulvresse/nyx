export interface CompetencyScore {
  tag: string
  correct: number
  total: number
  percentage: number
}

export interface TaggedQuestionResult {
  questionId: string
  tags: string[]
  correct: boolean
}

export interface LearningEvidence {
  userId: string
  competency: string
  assessmentKey: string
  itemId: string
  correct: boolean
  createdAt: Date
  contextHref: string
}

export interface WeakCompetency extends CompetencyScore {
  href: string
}

export interface AdminCompetencyGap extends CompetencyScore {
  affectedLearners: number
}
