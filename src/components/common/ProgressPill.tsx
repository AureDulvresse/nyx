import { cn } from '@/lib/utils/cn'

/** Compact "%"-pill whose pastel tint follows progress: low → coral, mid → sand, high → lime. */
export function ProgressPill({ percentage }: { percentage: number }): React.JSX.Element {
  const tone =
    percentage >= 60 ? 'bg-lime text-green' : percentage >= 25 ? 'bg-sand text-orange' : percentage > 0 ? 'bg-coral text-red' : 'bg-surface-raised text-text-muted'
  return <span className={cn('inline-block min-w-12 rounded-md px-2 py-0.5 text-center text-xs font-semibold tabular-nums', tone)}>{percentage}%</span>
}
