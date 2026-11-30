'use client'

import Link from 'next/link'
import { CancelCircleIcon, CheckmarkCircle02Icon } from 'hugeicons-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ProgressRing } from '@/components/common/ProgressRing'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils/cn'
import type { ExamQuestionPublic, ExamSubmission } from '@/domain'
import { CompetencyBreakdown } from '@/components/common/CompetencyBreakdown'

// Weak-topic breakdown for a failed attempt: which tags had wrong answers, and how many. No
// question-by-question reveal on failure — see QuestionReview below.
function WeakTopics({ weakTags }: { weakTags: ExamSubmission['weakTags'] }): React.JSX.Element | null {
  if (weakTags.length === 0) return null
  return (
    <div className="w-full text-left">
      <p className="mb-2 text-sm font-medium text-text-primary">Thèmes à retravailler</p>
      <div className="flex flex-wrap gap-2">
        {weakTags.map(({ tag, count }) => (
          <Badge key={tag} variant="outline">
            {tag} ({count})
          </Badge>
        ))}
      </div>
    </div>
  )
}

// Full per-question correction — the server only sends it for a PASSED attempt, so failing
// repeatedly can't be used as a free answer-key lookup instead of re-studying the material.
function QuestionReview({
  review,
  questions,
}: {
  review: NonNullable<ExamSubmission['review']>
  questions: ExamQuestionPublic[]
}): React.JSX.Element {
  const byId = new Map(questions.map((q) => [q.id, q]))

  return (
    <div className="w-full space-y-3 text-left">
      <p className="text-sm font-medium text-text-primary">Revue des questions</p>
      {review.map((item, i) => {
        const question = byId.get(item.questionId)
        if (!question) return null
        return (
          <Card key={item.questionId} className="p-4">
            <p className="mb-2 text-sm font-medium text-text-primary">
              {i + 1}. {question.question}
            </p>
            <div className="space-y-1.5">
              {question.options.map((option, idx) => {
                const wasChosen = item.chosen.includes(idx)
                const isCorrect = item.correctOptions.includes(idx)
                return (
                  <div
                    key={idx}
                    className={cn(
                      'rounded-md border px-3 py-1.5 text-sm',
                      isCorrect
                        ? 'border-green/40 bg-green/10 text-green'
                        : wasChosen
                          ? 'border-red/40 bg-red/10 text-red'
                          : 'border-border text-text-secondary'
                    )}
                  >
                    {option}
                  </div>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-text-secondary">{item.explanation}</p>
          </Card>
        )
      })}
    </div>
  )
}

export function ExamResult({
  result,
  questions,
  passingPercentage,
  courseSlug,
  onRetry,
  onReplay,
}: {
  result: ExamSubmission
  questions: ExamQuestionPublic[]
  passingPercentage: number
  courseSlug: string
  onRetry: () => void
  /** Reopens the result announcement. */
  onReplay: () => void
}): React.JSX.Element {
  const StatusIcon = result.passed ? CheckmarkCircle02Icon : CancelCircleIcon

  return (
    <Card className="overflow-hidden">
      <div
        className={cn(
          'flex flex-col items-center gap-3 px-6 py-7 text-center',
          result.passed ? 'bg-green/10' : 'bg-red/10'
        )}
        aria-live="polite"
      >
        <span
          className={cn(
            'flex size-14 items-center justify-center rounded-full bg-surface',
            result.passed ? 'text-green' : 'text-red'
          )}
        >
          <StatusIcon size={30} aria-hidden />
        </span>
        <Badge variant={result.passed ? 'green' : 'red'}>{result.passed ? 'Examen validé' : 'À retenter'}</Badge>
        <h3 className="font-display text-2xl font-bold text-text-primary">
          {result.passed ? 'Bravo, examen réussi !' : 'Tu peux encore y arriver'}
        </h3>
        <p className="max-w-md text-sm text-text-secondary">
          {result.passed
            ? 'Tu as atteint le seuil de réussite. Voici le détail de ton résultat.'
            : `Il fallait obtenir ${passingPercentage}% pour valider l’examen. Consulte les thèmes à revoir avant de retenter.`}
        </p>
      </div>

      <div className="flex flex-col items-center gap-6 p-5 sm:p-8">
        <ProgressRing
          percentage={result.percentage}
          size={124}
          strokeWidth={8}
          color={result.passed ? 'var(--green)' : 'var(--red)'}
          label={`${result.percentage}%`}
        />

        <dl className="grid w-full gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-surface-raised p-4 text-center">
            <dt className="text-xs font-medium text-text-secondary">Bonnes réponses</dt>
            <dd className="mt-1 font-display text-lg font-bold tabular-nums text-text-primary">
              {result.score} <span className="text-sm font-normal text-text-muted">/ {result.total}</span>
            </dd>
          </div>
          <div className="rounded-xl bg-surface-raised p-4 text-center">
            <dt className="text-xs font-medium text-text-secondary">Durée</dt>
            <dd className="mt-1 font-display text-lg font-bold tabular-nums text-text-primary">
              {Math.floor(result.duration / 60)} min {String(result.duration % 60).padStart(2, '0')} s
            </dd>
          </div>
          <div className="rounded-xl bg-surface-raised p-4 text-center">
            <dt className="text-xs font-medium text-text-secondary">Seuil de réussite</dt>
            <dd className="mt-1 font-display text-lg font-bold tabular-nums text-text-primary">{passingPercentage}%</dd>
          </div>
        </dl>

        {result.review ? (
          <QuestionReview review={result.review} questions={questions} />
        ) : (
          <WeakTopics weakTags={result.weakTags} />
        )}
        <CompetencyBreakdown scores={result.competencies} />

        <div className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:justify-center">
          <Button variant="ghost" onClick={onReplay}>
            Revoir l&apos;annonce
          </Button>
          {!result.passed && (
            <Button variant="secondary" onClick={onRetry}>
              Repasser l&apos;examen
            </Button>
          )}
          <Link href={`/courses/${courseSlug}`} className="w-full sm:w-auto">
            <Button className="w-full">Retour au cours</Button>
          </Link>
        </div>
      </div>
    </Card>
  )
}
