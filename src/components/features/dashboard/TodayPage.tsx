import Link from 'next/link'
import { Clock01Icon, FireIcon, FlashIcon, SparklesIcon } from 'hugeicons-react'
import { CourseIcon } from '@/components/common/CourseIcon'
import { ProgressRing } from '@/components/common/ProgressRing'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ProgressPill } from '@/components/common/ProgressPill'
import { cn } from '@/lib/utils/cn'
import type { ActivityDay, Course, CourseProgress } from '@/domain'
import type { PracticeTask, PracticeTone, TodayPlan } from '@/services/today.service'

const WEEKDAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']

const TONE: Record<PracticeTone, { band: string; text: string }> = {
  lavender: { band: 'bg-lavender', text: 'text-purple' },
  sky: { band: 'bg-sky', text: 'text-blue' },
  coral: { band: 'bg-coral', text: 'text-red' },
}

const STATUS_STYLE: Record<PracticeTask['status'], string> = {
  'Pas commencé': 'border-red/30 text-red',
  'En cours': 'border-orange/30 text-orange',
  'À revoir': 'border-red/30 text-red',
  Débloqué: 'border-green/30 text-green',
}

function ActivityCard({ streak, week }: { streak: number; week: ActivityDay[] }): React.JSX.Element {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base">Activité</h2>
        <span className="flex items-center gap-1 rounded-full bg-coral px-2.5 py-1 text-xs font-semibold text-red">
          <FireIcon size={13} /> {streak} jour{streak > 1 ? 's' : ''} de suite
        </span>
      </div>
      <div className="mt-5 grid grid-cols-7 gap-1.5">
        {week.map((d) => (
          <div key={d.date} className="flex flex-col items-center gap-1.5">
            <span
              className={cn(
                'flex h-9 w-full items-center justify-center rounded-lg',
                d.count > 0 ? 'bg-violet-nyx text-white' : 'bg-surface-raised text-text-muted'
              )}
            >
              <FlashIcon size={15} />
            </span>
            <span className="text-[10px] text-text-muted">{WEEKDAYS[new Date(d.date).getUTCDay()]}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}

export function TodayPage({
  plan,
  week,
  cards,
  mastery,
  courses,
  practice,
}: {
  plan: TodayPlan
  week: ActivityDay[]
  /** session: cards in today's session; studied: cards already met at least once. */
  cards: { session: number; studied: number; total: number }
  mastery: { chapters: number; totalChapters: number; coursesDone: number }
  courses: { course: Course; progress: CourseProgress }[]
  practice: PracticeTask[]
}): React.JSX.Element {
  const studiedShare = cards.total > 0 ? Math.round((cards.studied / cards.total) * 100) : 0

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0 space-y-6">
        <h1 className="font-display text-3xl md:text-4xl">Bonjour !</h1>

        <div className="grid gap-4 md:grid-cols-3">
          <ActivityCard streak={plan.streak} week={week} />

          <Card className="flex flex-col p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base">Révision</h2>
              <ProgressRing percentage={studiedShare} size={34} strokeWidth={4} label="" />
            </div>
            <p className="mt-auto pt-4 font-display text-4xl tabular-nums">
              {cards.session}
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              {cards.session > 0 ? 'cartes dans ta séance' : 'tout est à jour'} · {cards.studied}/{cards.total} déjà étudiées
            </p>
          </Card>

          <Card className="flex flex-col p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base">Maîtrise</h2>
              <Link href="/courses">
                <Button variant="secondary" size="sm">
                  Mes cours
                </Button>
              </Link>
            </div>
            <p className="mt-auto pt-4 font-display text-4xl tabular-nums">
              {mastery.chapters}
              <span className="text-xl text-text-muted">/{mastery.totalChapters}</span>
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              chapitres validés · {mastery.coursesDone} cours terminé{mastery.coursesDone > 1 ? 's' : ''}
            </p>
          </Card>
        </div>

        <section className="rounded-3xl border border-green/15 bg-lime p-5 md:p-6">
          <h2 className="flex items-center gap-2 font-display text-lg">
            <SparklesIcon size={18} /> Ta séance du jour
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            D’abord une séance d’environ {plan.estimatedMinutes} min.
            {plan.additionalMinutes > 0 && ` En plus si tu le souhaites : ${plan.additionalMinutes} min.`}
          </p>
          <ol className="mt-5 space-y-2.5">
            {plan.tasks.map((task) => (
              <li key={task.kind} className="flex items-center gap-4 rounded-2xl bg-surface/90 px-4 py-3.5 shadow-card">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-semibold text-text-primary">{task.title}</span>
                    {task.optional && (
                      <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[11px] text-text-muted">
                        En plus
                      </span>
                    )}
                    {task.minutes !== undefined && (
                      <span className="flex items-center gap-1 text-xs text-text-muted">
                        <Clock01Icon size={13} /> {task.minutes} min
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-sm text-text-secondary">{task.description}</p>
                </div>
                <Link href={task.href} className="shrink-0">
                  <Button variant="secondary" size="sm">
                    Commencer
                  </Button>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-5">
            <h2 className="font-display text-lg">Mes cours</h2>
            <Link href="/courses" className="text-sm font-medium text-purple hover:underline">
              Tout le catalogue
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="bg-surface-raised text-left text-xs text-text-muted">
                  <th className="px-5 py-2.5 font-medium">Cours</th>
                  <th className="px-3 py-2.5 font-medium">Domaine</th>
                  <th className="px-3 py-2.5 text-right font-medium">Chapitres</th>
                  <th className="px-5 py-2.5 text-right font-medium">Progression</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {courses.map(({ course, progress }) => (
                  <tr key={course.slug} className="transition-colors hover:bg-surface-raised/60">
                    <td className="px-5 py-3.5">
                      <Link href={`/courses/${course.slug}`} className="flex items-center gap-3 font-medium text-text-primary hover:text-purple">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-raised">
                          <CourseIcon name={course.icon} size={16} style={{ color: course.color }} />
                        </span>
                        {course.title}
                      </Link>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="rounded-full border border-blue/25 bg-sky px-2.5 py-0.5 text-xs font-medium text-blue">
                        {course.category}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums text-text-secondary">
                      {progress.completed}/{progress.total}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <ProgressPill percentage={progress.percentage} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <aside className="space-y-4">
        <h2 className="font-display text-2xl md:text-3xl">À pratiquer</h2>
        {practice.length === 0 ? (
          <Card className="p-5 text-sm text-text-secondary">
            Valide un chapitre (en réussissant son quiz) pour débloquer son TP et ses exercices.{' '}
            <Link href="/practice" className="font-medium text-purple hover:underline">
              Voir toute la pratique
            </Link>
          </Card>
        ) : (
          practice.map((task) => (
            <article key={task.key} className={cn('overflow-hidden rounded-3xl', TONE[task.tone].band)}>
              <p className={cn('px-5 py-2.5 text-xs font-semibold', TONE[task.tone].text)}>{task.category}</p>
              <div className="rounded-3xl border border-border bg-surface p-5">
                <h3 className="font-display text-base">{task.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{task.description}</p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className={cn('rounded-full border px-2.5 py-0.5 text-xs font-medium', STATUS_STYLE[task.status])}>
                    {task.status}
                  </span>
                  <Link href={task.href}>
                    <Button variant="secondary" size="sm">
                      {task.action}
                    </Button>
                  </Link>
                </div>
              </div>
            </article>
          ))
        )}
      </aside>
    </div>
  )
}
