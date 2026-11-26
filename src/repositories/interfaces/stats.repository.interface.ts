export interface IStatsRepository {
  getActivityDates(userId: string): Promise<Date[]>
}
