import type { CompetencyScore } from '@/domain'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils/cn'

export function CompetencyBreakdown({
  scores,
  title = 'Résultats par notion',
}: {
  scores: CompetencyScore[]
  title?: string
}): React.JSX.Element | null {
  if (scores.length === 0) return null

  return (
    <Card className="w-full space-y-4 p-4 text-left">
      <h3 className="font-display font-semibold text-text-primary">{title}</h3>
      <ul className="space-y-3">
        {scores.map((score) => (
          <li key={score.tag}>
            <div className="mb-1 flex items-center justify-between gap-3 text-sm">
              <span className="font-medium capitalize text-text-primary">{score.tag.replace(/[-_]/g, ' ')}</span>
              <span className={cn('shrink-0 tabular-nums', score.percentage >= 70 ? 'text-green' : 'text-orange')}>
                {score.correct}/{score.total} · {score.percentage}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`Maîtrise de ${score.tag}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={score.percentage}
              className="h-2 overflow-hidden rounded-full bg-surface-raised"
            >
              <div
                className={cn('h-full rounded-full', score.percentage >= 70 ? 'bg-green' : 'bg-orange')}
                style={{ width: `${score.percentage}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs text-text-muted">70 % ou plus indique une notion bien consolidée.</p>
    </Card>
  )
}
