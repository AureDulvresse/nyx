import Link from 'next/link'
import { cn } from '@/lib/utils/cn'
import type { TPWithContext } from '@/domain'

function status(tp: TPWithContext): { label: string; className: string } {
  if (tp.completedAt) return { label: 'Terminé', className: 'bg-lime text-green' }
  if (tp.steps.some((s) => s.completed)) return { label: 'En cours', className: 'bg-sand text-orange' }
  if (tp.chapterStatus === 'completed') return { label: 'Débloqué', className: 'bg-lavender text-purple' }
  return { label: 'Après le chapitre', className: 'bg-surface-raised text-text-muted' }
}

/** Every TP next to the chapter it practices, so the reading → practice link stays visible. */
export function TPTable({ tps }: { tps: TPWithContext[] }): React.JSX.Element {
  return (
    <div className="overflow-x-auto rounded-3xl border border-border bg-surface">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="bg-surface-raised text-left text-xs text-text-muted">
            <th className="px-5 py-2.5 font-medium">TP</th>
            <th className="px-3 py-2.5 font-medium">Chapitre</th>
            <th className="px-3 py-2.5 text-right font-medium">Étapes</th>
            <th className="px-5 py-2.5 text-right font-medium">Statut</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {tps.map((tp) => {
            const s = status(tp)
            const done = tp.steps.filter((step) => step.completed).length
            return (
              <tr key={tp.id} className="transition-colors hover:bg-surface-raised/60">
                <td className="px-5 py-3.5">
                  <Link href={`/tp/${tp.id}`} className="font-medium text-text-primary hover:text-purple">
                    {tp.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-text-muted">{tp.environment}</p>
                </td>
                <td className="px-3 py-3.5 text-text-secondary">
                  <Link href={`/courses/${tp.courseSlug}/${tp.chapterNumber}`} className="hover:text-purple">
                    <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: tp.courseColor }} />
                    {tp.courseTitle} · ch. {tp.chapterNumber}
                  </Link>
                </td>
                <td className="px-3 py-3.5 text-right tabular-nums text-text-secondary">
                  {done}/{tp.steps.length}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <span className={cn('rounded-md px-2 py-0.5 text-xs font-semibold', s.className)}>{s.label}</span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
