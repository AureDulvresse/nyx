import type { CheatEntry } from '@/domain'

export interface ICheatRepository {
  /** Entries with `isFavorite` for the given learner. */
  search(userId: string, query?: string, category?: string): Promise<CheatEntry[]>
  listCategories(): Promise<string[]>
  /** Returns the new favorite state. */
  toggleFavorite(userId: string, cheatEntryId: string): Promise<boolean>
}
