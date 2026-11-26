import { requireUser } from '@/lib/auth/current-user'
import Link from 'next/link'
import { ArrowLeft01Icon } from 'hugeicons-react'
import { flashcardRepo, courseRepo, chapterRepo } from '@/repositories'
import { ReviewSession } from '@/components/features/flashcards/ReviewSession'
import { QuizService, SESSION_MAX_NEW, SESSION_MAX_REVIEWS, startedDecks } from '@/services'

export default async function Page({ searchParams }: { searchParams: Promise<{ deck?: string }> }): Promise<React.JSX.Element> {
  const user = await requireUser()
  const { deck } = await searchParams
  const [progresses, courses] = await Promise.all([chapterRepo.getAllCourseProgress(user.id), courseRepo.findAll()])
  const cards = await flashcardRepo.findSession({
    userId: user.id,
    deck,
    newFromDecks: startedDecks(progresses),
    maxReviews: SESSION_MAX_REVIEWS,
    maxNew: SESSION_MAX_NEW,
  })
  const deckTitles = Object.fromEntries(courses.map((c) => [c.slug, c.title]))

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <Link href="/flashcards" className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-primary">
        <ArrowLeft01Icon size={14} /> {deck ? (deckTitles[deck] ?? deck) : 'Tous les cours'}
      </Link>
      {/* Shuffled so consecutive cards come from different courses (interleaving). */}
      <ReviewSession cards={deck ? cards : QuizService.shuffle(cards)} deckTitles={deckTitles} />
    </div>
  )
}
