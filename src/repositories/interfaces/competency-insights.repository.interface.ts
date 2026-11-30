import type { LearningEvidence } from '@/domain'

export interface ICompetencyInsightsRepository {
  getRecentEvidence(userId: string, lookbackDays: number): Promise<LearningEvidence[]>
  getAdminEvidence(lookbackDays: number): Promise<LearningEvidence[]>
}
