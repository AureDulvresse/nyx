import type { DeckStats, DueCounts, Flashcard, MistakeCard, SM2Result } from '@/domain'

export interface SessionQuery {
  userId: string
  deck?: string
  /** Courses the learner has started: new cards are only introduced from these. */
  newFromDecks: string[]
  maxReviews: number
  maxNew: number
}

export interface IFlashcardRepository {
  getDeckStats(userId: string): Promise<DeckStats[]>
  /** Due reviews, and new cards available from the given decks. */
  countDue(userId: string, newFromDecks: string[]): Promise<DueCounts>
  /** Due reviews (most overdue first) then a ration of new cards — optionally for one deck. */
  findSession(query: SessionQuery): Promise<Flashcard[]>
  /** A card this learner may review (content card or one of their mistake cards), with their SM-2 state. */
  findForUser(userId: string, id: string): Promise<Flashcard | null>
  applyReview(userId: string, flashcardId: string, result: SM2Result): Promise<void>
  upsertMistakes(userId: string, deck: string, chapterId: string | null, cards: MistakeCard[]): Promise<void>
}
