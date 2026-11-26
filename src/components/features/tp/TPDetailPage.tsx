import { Breadcrumb } from '@/components/common/Breadcrumb'
import { PageHeader } from '@/components/common/PageHeader'
import { StepItem } from '@/components/features/tp/StepItem'
import { TPCompleteButton } from '@/components/features/tp/TPCompleteButton'
import { TPShell } from '@/components/features/tp/TPShell'
import type { Chapter, Course, TP } from '@/domain'

export function TPDetailPage({
  tp,
  chapter,
  course,
}: {
  tp: TP
  chapter: Chapter | null
  course: Course | null
}): React.JSX.Element {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Breadcrumb
        items={[
          { label: 'Pratique', href: '/practice' },
          ...(course && chapter ? [{ label: `${course.title} · ch. ${chapter.number}`, href: `/courses/${course.slug}/${chapter.number}` }] : []),
          { label: tp.title },
        ]}
      />
      <PageHeader
        title={tp.title}
        description={tp.environment}
        actions={<TPCompleteButton tpId={tp.id} initiallyCompleted={Boolean(tp.completedAt)} />}
      />

      <div className="rounded-2xl bg-lavender p-5">
        <h2 className="mb-3 font-display text-base text-purple">Objectifs</h2>
        <ul className="list-inside list-disc space-y-1 text-sm text-text-secondary">
          {tp.objectives.map((o, i) => (
            <li key={i}>{o}</li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="mb-3 font-display text-lg">Terminal</h2>
        <TPShell tpId={tp.id} />
      </div>

      <div>
        <h2 className="mb-3 font-display text-lg">Étapes</h2>
        <div className="space-y-2">
          {tp.steps.map((step, i) => (
            <StepItem key={i} tpId={tp.id} step={step} index={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
