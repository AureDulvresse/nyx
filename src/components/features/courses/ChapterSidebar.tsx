import Link from 'next/link'
import { CheckmarkCircle02Icon, LockIcon, Award01Icon } from 'hugeicons-react'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils/cn'
import type { Chapter, ChapterStatus } from '@/domain'

function StatusDot({ status }: { status: ChapterStatus }): React.JSX.Element {
  if (status === 'completed') return <CheckmarkCircle02Icon size={18} className="shrink-0 text-green" aria-label="Validé" />
  return (
    <span
      aria-label={status === 'in_progress' ? 'En cours' : 'À lire'}
      className={cn(
        'h-4 w-4 shrink-0 rounded-full border-2',
        status === 'in_progress' ? 'border-violet-nyx border-r-transparent' : 'border-border-strong'
      )}
    />
  )
}

/** Course outline next to the reading pane: where you are, what's validated, what's left. */
export function ChapterSidebar({
  courseSlug,
  courseColor,
  chapters,
  currentNumber,
  examUnlocked,
}: {
  courseSlug: string
  courseColor: string
  chapters: Chapter[]
  currentNumber: number
  examUnlocked: boolean
}): React.JSX.Element {
  const done = chapters.filter((c) => c.status === 'completed').length
  const percentage = chapters.length > 0 ? Math.round((done / chapters.length) * 100) : 0

  return (
    <nav aria-label="Chapitres du cours" className="rounded-3xl border border-border bg-surface p-4 lg:sticky lg:top-24">
      <div className="px-2 pb-4">
        <p className="flex justify-between text-sm">
          <span className="font-display">Chapitres</span>
          <span className="tabular-nums text-text-muted">
            {done}/{chapters.length}
          </span>
        </p>
        <Progress value={percentage} color={courseColor} className="mt-2.5" />
      </div>
      <ol className="space-y-1">
        {chapters.map((c) => {
          const current = c.number === currentNumber
          return (
            <li key={c.id}>
              <Link
                href={`/courses/${courseSlug}/${c.number}`}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm leading-snug transition-colors',
                  current ? 'bg-lavender font-medium text-purple' : 'text-text-secondary hover:bg-surface-raised hover:text-text-primary'
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="text-text-muted">{c.number}. </span>
                  {c.title}
                </span>
                <StatusDot status={c.status} />
              </Link>
            </li>
          )
        })}
        <li className="pt-2">
          {examUnlocked ? (
            <Link
              href={`/courses/${courseSlug}/exam`}
              className="flex items-center gap-3 rounded-xl bg-sand px-3 py-2.5 text-sm font-medium text-orange"
            >
              <Award01Icon size={17} /> Examen final
            </Link>
          ) : (
            <p className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-text-muted">
              <LockIcon size={16} /> Examen final
            </p>
          )}
        </li>
      </ol>
    </nav>
  )
}
