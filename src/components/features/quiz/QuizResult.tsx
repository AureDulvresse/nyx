import Link from 'next/link'
import { CheckmarkCircle02Icon, Cards01Icon } from 'hugeicons-react'
import { Button } from '@/components/ui/button'
import { QUIZ_PASS_RATIO } from '@/lib/constants'
import { cn } from '@/lib/utils/cn'
import type { QuizOutcome } from '@/domain'
import { CompetencyBreakdown } from '@/components/common/CompetencyBreakdown'

export function QuizResult({
  result,
  nextHref,
  onRetry,
}: {
  result: QuizOutcome
  /** Next chapter (or the course page after the last one). */
  nextHref: string
  onRetry: () => void
}): React.JSX.Element {
  const needed = Math.round(QUIZ_PASS_RATIO * 100)

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 md:p-8">
      <p className={cn('font-display text-6xl tabular-nums', result.passed ? 'text-green' : 'text-text-primary')}>
        {result.percentage}
        <span className="text-3xl text-text-muted">%</span>
      </p>
      <p className="mt-2 text-text-secondary">
        {result.score} bonne{result.score > 1 ? 's' : ''} réponse{result.score > 1 ? 's' : ''} sur {result.total}
      </p>

      <ul className="mt-6 space-y-3 text-sm">
        {result.passed ? (
          <li className="flex gap-3 text-text-primary">
            <CheckmarkCircle02Icon size={18} className="mt-0.5 shrink-0 text-green" />
            {result.chapterCompleted ? 'Chapitre validé.' : 'Quiz réussi — ce chapitre était déjà validé.'}
          </li>
        ) : (
          <li className="text-text-secondary">
            Il faut {needed} % pour valider le chapitre. Relis les passages concernés, puis retente le quiz.
          </li>
        )}
        {result.mistakesAdded > 0 && (
          <li className="flex gap-3 text-text-secondary">
            <Cards01Icon size={18} className="mt-0.5 shrink-0 text-purple" />
            <span>
              {result.mistakesAdded} erreur{result.mistakesAdded > 1 ? 's' : ''} ajoutée{result.mistakesAdded > 1 ? 's' : ''} à ta{' '}
              <Link href="/flashcards" className="text-purple hover:underline">
                révision
              </Link>{' '}
              — tu les reverras jusqu&apos;à les connaître.
            </span>
          </li>
        )}
      </ul>

      <div className="mt-6">
        <CompetencyBreakdown scores={result.competencies} title="Bilan par notion" />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        {result.passed ? (
          <>
            <Link href={nextHref}>
              <Button>Continuer</Button>
            </Link>
            <Button variant="ghost" onClick={onRetry}>
              Refaire le quiz
            </Button>
          </>
        ) : (
          <Button onClick={onRetry}>Retenter le quiz</Button>
        )}
      </div>
    </div>
  )
}
