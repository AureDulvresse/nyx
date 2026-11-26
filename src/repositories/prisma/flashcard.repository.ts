import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { cacheService, statsCacheKeys } from '@/infrastructure/cache'
import type { IFlashcardRepository, SessionQuery } from '../interfaces'
import type { DeckStats, DueCounts, Flashcard, MistakeCard, SM2Result } from '@/domain'

// Cards a learner can see: shared content cards + their own mistake cards.
const visibleTo = (userId: string): Prisma.FlashcardWhereInput => ({ OR: [{ ownerId: null }, { ownerId: userId }] })
// "New" = a content card this learner has never reviewed. Everything with a review row is a review.
const newFor = (userId: string): Prisma.FlashcardWhereInput => ({ ownerId: null, reviews: { none: { userId } } })

const CARD_SELECT = { id: true, deck: true, contentKey: true, chapterId: true, front: true, back: true } as const
type CardRow = Prisma.FlashcardGetPayload<{ select: typeof CARD_SELECT }>
type ReviewRow = { interval: number; easeFactor: number; nextReview: Date; reviewCount: number }

/** Content card + this learner's SM-2 state (fresh defaults for a card never studied). */
function toFlashcard(card: CardRow, review: ReviewRow | null | undefined): Flashcard {
  return {
    ...card,
    interval: review?.interval ?? 1,
    easeFactor: review?.easeFactor ?? 2.5,
    nextReview: review?.nextReview ?? new Date(),
    reviewCount: review?.reviewCount ?? 0,
  }
}

export class PrismaFlashcardRepository implements IFlashcardRepository {
  async countDue(userId: string, newFromDecks: string[]): Promise<DueCounts> {
    const [reviews, fresh] = await Promise.all([
      prisma.flashcardReview.count({ where: { userId, nextReview: { lte: new Date() } } }),
      prisma.flashcard.count({ where: { ...newFor(userId), deck: { in: newFromDecks } } }),
    ])
    return { reviews, fresh }
  }

  async findSession({ userId, deck, newFromDecks, maxReviews, maxNew }: SessionQuery): Promise<Flashcard[]> {
    const [reviews, fresh] = await Promise.all([
      prisma.flashcardReview.findMany({
        where: { userId, nextReview: { lte: new Date() }, ...(deck ? { flashcard: { deck } } : {}) },
        orderBy: { nextReview: 'asc' },
        take: maxReviews,
        include: { flashcard: { select: CARD_SELECT } },
      }),
      prisma.flashcard.findMany({
        where: { ...newFor(userId), deck: deck ? (newFromDecks.includes(deck) ? deck : { in: [] }) : { in: newFromDecks } },
        orderBy: [{ deck: 'asc' }, { createdAt: 'asc' }],
        take: maxNew,
        select: CARD_SELECT,
      }),
    ])
    return [...reviews.map(({ flashcard, ...r }) => toFlashcard(flashcard, r)), ...fresh.map((c) => toFlashcard(c, null))]
  }

  async getDeckStats(userId: string): Promise<DeckStats[]> {
    const visible = visibleTo(userId)
    const [total, due, studied, mistakes] = await Promise.all([
      prisma.flashcard.groupBy({ by: ['deck'], where: visible, _count: { _all: true } }),
      prisma.flashcard.groupBy({
        by: ['deck'],
        where: { ...visible, reviews: { some: { userId, nextReview: { lte: new Date() } } } },
        _count: { _all: true },
      }),
      prisma.flashcard.groupBy({ by: ['deck'], where: { ...visible, reviews: { some: { userId } } }, _count: { _all: true } }),
      prisma.flashcard.groupBy({ by: ['deck'], where: { ownerId: userId }, _count: { _all: true } }),
    ])
    const count = (rows: { deck: string; _count: { _all: number } }[], deck: string): number =>
      rows.find((r) => r.deck === deck)?._count._all ?? 0
    return total.map((t) => ({
      deck: t.deck,
      total: t._count._all,
      due: count(due, t.deck),
      fresh: t._count._all - count(studied, t.deck),
      mistakes: count(mistakes, t.deck),
    }))
  }

  async findForUser(userId: string, id: string): Promise<Flashcard | null> {
    const card = await prisma.flashcard.findFirst({
      where: { id, ...visibleTo(userId) },
      select: { ...CARD_SELECT, reviews: { where: { userId }, take: 1 } },
    })
    if (!card) return null
    const { reviews, ...rest } = card
    return toFlashcard(rest, reviews[0])
  }

  async applyReview(userId: string, flashcardId: string, result: SM2Result): Promise<void> {
    const data = {
      interval: result.interval,
      easeFactor: result.easeFactor,
      nextReview: result.nextReview,
      reviewCount: result.reviewCount,
      lastReviewedAt: new Date(),
    }
    await prisma.flashcardReview.upsert({
      where: { userId_flashcardId: { userId, flashcardId } },
      create: { userId, flashcardId, ...data },
      update: data,
    })
    await cacheService.del(...statsCacheKeys(userId))
  }

  async upsertMistakes(userId: string, deck: string, chapterId: string | null, cards: MistakeCard[]): Promise<void> {
    if (cards.length === 0) return
    // Re-failing a question puts its card back at the start of the SM-2 schedule.
    const reset = { interval: 1, easeFactor: 2.5, reviewCount: 0, nextReview: new Date() }
    await prisma.$transaction(async (tx) => {
      for (const { contentKey, front, back } of cards) {
        const card = await tx.flashcard.upsert({
          where: { contentKey },
          create: { contentKey, deck, chapterId, ownerId: userId, front, back },
          update: { front, back },
        })
        await tx.flashcardReview.upsert({
          where: { userId_flashcardId: { userId, flashcardId: card.id } },
          create: { userId, flashcardId: card.id, ...reset },
          update: reset,
        })
      }
    })
  }
}
