export interface Flashcard {
  id: string
  deck: string
  /** "content:…" for authored cards, "mistake:…" for cards generated from a wrong answer. */
  contentKey?: string | null
  chapterId?: string | null
  front: string
  back: string
  interval: number
  easeFactor: number
  nextReview: Date
  reviewCount: number
}

export type SM2Quality = 0 | 1 | 2 | 3 | 4 | 5

export interface SM2Result {
  interval: number
  easeFactor: number
  nextReview: Date
  reviewCount: number
}

/** A flashcard generated from a wrongly answered quiz, exam, or guided TP exercise. */
export interface MistakeCard {
  contentKey: string
  front: string
  back: string
}

export interface DeckStats {
  /** Course slug. */
  deck: string
  total: number
  /** Reviews due now (new cards excluded). */
  due: number
  /** Authored cards never studied yet. */
  fresh: number
  /** Cards generated from quiz/exam mistakes. */
  mistakes: number
}

export interface DueCounts {
  reviews: number
  fresh: number
}
