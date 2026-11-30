import type { AdminLearningOverviewData } from '@/domain'

export interface IAdminProgressRepository {
  getOverview(): Promise<AdminLearningOverviewData>
}
