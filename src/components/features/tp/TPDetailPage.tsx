import { Breadcrumb } from '@/components/common/Breadcrumb'
import { StepItem } from '@/components/features/tp/StepItem'
import { TPShell } from '@/components/features/tp/TPShell'
import { CheckmarkCircle02Icon, ComputerTerminal01Icon } from 'hugeicons-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { Chapter, Course, TP } from '@/domain'
import { cn } from '@/lib/utils/cn'

export function TPDetailPage({
  tp,
  chapter,
  course,
}: {
  tp: TP
  chapter: Chapter | null
  course: Course | null
}): React.JSX.Element {
  const completedSteps = tp.steps.filter((step) => step.completed).length
  const allStepsCompleted = tp.steps.length > 0 && completedSteps === tp.steps.length
  const nextStepIndex = tp.steps.findIndex((step) => !step.completed)
  const visibleStepCount = nextStepIndex === -1 ? tp.steps.length : nextStepIndex + 1

  const progressPercentage = tp.steps.length ? (completedSteps / tp.steps.length) * 100 : 0

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <Breadcrumb
        items={[
          { label: 'Pratique', href: '/practice' },
          ...(course && chapter ? [{ label: `${course.title} · ch. ${chapter.number}`, href: `/courses/${course.slug}/${chapter.number}` }] : []),
          { label: tp.title },
        ]}
      />
      <Card className="overflow-hidden border-violet-nyx/20">
        <div className="bg-gradient-to-br from-violet-nyx/10 via-surface to-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge variant={tp.requiresTerminal ? 'blue' : 'teal'}>
              {tp.requiresTerminal ? (
                <span className="flex items-center gap-1.5"><ComputerTerminal01Icon size={14} aria-hidden /> TP pratique</span>
              ) : 'Atelier interactif · sans terminal'}
            </Badge>
            {allStepsCompleted && (
              <Badge variant="green" className="gap-1.5 px-3 py-1">
                <CheckmarkCircle02Icon size={15} aria-hidden /> TP terminé
              </Badge>
            )}
          </div>

          <h1 className="mt-5 max-w-3xl font-display text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
            {tp.title}
          </h1>
          <p className="mt-2 text-sm text-text-secondary">{tp.environment}</p>

          <div className="mt-7 max-w-2xl">
            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
              <span className="font-medium text-text-primary">Ta progression</span>
              <span className="tabular-nums text-text-secondary">
                {completedSteps} / {tp.steps.length} étapes
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Progression du TP"
              aria-valuemin={0}
              aria-valuemax={tp.steps.length}
              aria-valuenow={completedSteps}
            >
              <Progress value={progressPercentage} className="h-2" />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-6">
          {tp.requiresTerminal && (
            <section aria-labelledby="tp-terminal-title">
              <div className="mb-3 flex items-center gap-2">
                <ComputerTerminal01Icon size={19} className="text-purple" aria-hidden />
                <h2 id="tp-terminal-title" className="font-display text-lg font-semibold text-text-primary">Environnement de pratique</h2>
              </div>
              <TPShell key={tp.id} tpId={tp.id} />
            </section>
          )}

          <section aria-labelledby="tp-steps-title">
            <div className="mb-4">
              <h2 id="tp-steps-title" className="font-display text-xl font-semibold text-text-primary">
                {tp.requiresTerminal ? 'Parcours du TP' : 'Atelier guidé'}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                {tp.requiresTerminal
                  ? 'Avance étape par étape. Les commandes vérifiées dans le journal se valident automatiquement ; les autres demandent ta vérification.'
                  : 'Réponds aux mises en situation. Chaque réponse est vérifiée et accompagnée d’une explication avant de débloquer la suite.'}
              </p>
            </div>
            <div className="space-y-3">
              {tp.steps.slice(0, visibleStepCount).map((step, i) => (
                <StepItem
                  key={`${step.title}-${i}-${step.completed ? 'done' : 'todo'}`}
                  tpId={tp.id}
                  courseSlug={tp.courseSlug}
                  step={step}
                  index={i}
                  isCurrent={i === nextStepIndex}
                />
              ))}
            </div>
            {visibleStepCount < tp.steps.length && (
              <p className="mt-3 pl-1 text-xs text-text-muted">Valide l’étape {visibleStepCount} pour débloquer la suivante.</p>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card className="p-5">
            <h2 className="font-display font-semibold text-text-primary">Objectifs</h2>
            <ul className="mt-4 space-y-3">
              {tp.objectives.map((objective) => (
                <li key={objective} className="flex gap-2.5 text-sm leading-relaxed text-text-secondary">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-nyx" aria-hidden />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Étapes du parcours</p>
            <ol className="mt-4 space-y-3">
              {tp.steps.map((step, index) => (
                <li key={`${step.title}-${index}`} className="flex items-start gap-2.5 text-sm">
                  <span
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold',
                      step.completed ? 'bg-green/15 text-green' : index === nextStepIndex ? 'bg-violet-nyx/15 text-purple' : 'bg-surface-raised text-text-muted'
                    )}
                  >
                    {step.completed ? <CheckmarkCircle02Icon size={13} aria-hidden /> : index + 1}
                  </span>
                  <span className={cn('leading-snug', step.completed ? 'text-text-secondary' : index === nextStepIndex ? 'font-medium text-text-primary' : 'text-text-muted')}>
                    {step.title}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </aside>
      </div>
    </div>
  )
}
