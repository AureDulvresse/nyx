import type { CourseProgress, DueCounts, Flashcard, SM2Quality, SM2Result } from '@/domain'
import { addDays } from 'date-fns'

export function calculateSM2(
  card: Pick<Flashcard, 'interval' | 'easeFactor' | 'reviewCount'>,
  quality: SM2Quality
): SM2Result {
  let { interval, easeFactor, reviewCount } = card

  if (quality < 3) {
    interval = 1
    reviewCount = 0
  } else {
    interval = reviewCount === 0 ? 1 : reviewCount === 1 ? 6 : Math.round(interval * easeFactor)
    reviewCount++
  }

  easeFactor = Math.max(1.3, easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))

  return { interval, easeFactor, nextReview: addDays(new Date(), interval), reviewCount }
}

// One sitting stays around a quarter of an hour: a backlog is spread over several days instead of
// turning into a discouraging wall of cards. New cards are rationed like in Anki.
export const SESSION_MAX_REVIEWS = 60
export const SESSION_MAX_NEW = 15
const SECONDS_PER_CARD = 15

export interface SessionPlan {
  reviews: number
  fresh: number
  total: number
  minutes: number
  /** Due reviews left for a later session. */
  backlog: number
}

export function planSession(due: DueCounts): SessionPlan {
  const reviews = Math.min(due.reviews, SESSION_MAX_REVIEWS)
  const fresh = Math.min(due.fresh, SESSION_MAX_NEW)
  const total = reviews + fresh
  return { reviews, fresh, total, minutes: Math.max(1, Math.round((total * SECONDS_PER_CARD) / 60)), backlog: due.reviews - reviews }
}

/** New cards only come from courses where at least one chapter is validated — no memorizing unread material. */
export function startedDecks(progresses: Pick<CourseProgress, 'slug' | 'completed'>[]): string[] {
  return progresses.filter((p) => p.completed > 0).map((p) => p.slug)
}

export const FlashcardService = {
  calculateSM2,
}
