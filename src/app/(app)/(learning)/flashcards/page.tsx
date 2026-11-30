import { requireUser } from '@/lib/auth/current-user'
import Link from 'next/link'
import { flashcardRepo, courseRepo, chapterRepo } from '@/repositories'
import { planSession, startedDecks } from '@/services'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { CourseIcon } from '@/components/common/CourseIcon'

export default async function Page(): Promise<React.JSX.Element> {
  const user = await requireUser()
  const progresses = await chapterRepo.getAllCourseProgress(user.id)
  const decksStarted = startedDecks(progresses)
  const [stats, courses, due] = await Promise.all([flashcardRepo.getDeckStats(user.id), courseRepo.findAll(), flashcardRepo.countDue(user.id, decksStarted)])
  const session = planSession(due)
  const courseBySlug = new Map(courses.map((c) => [c.slug, c]))
  const mistakes = stats.reduce((n, d) => n + d.mistakes, 0)
  const decks = [...stats].sort(
    (a, b) => b.due - a.due || (courseBySlug.get(a.deck)?.order ?? 0) - (courseBySlug.get(b.deck)?.order ?? 0)
  )
  const plural = (n: number, word: string): string => `${n} ${word}${n > 1 ? 's' : ''}`

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Révision"
        title={session.total > 0 ? `${session.total} cartes pour aujourd’hui` : 'Rien à revoir'}
        description={
          session.total > 0
            ? `Environ ${session.minutes} min : ${plural(session.reviews, 'révision')} et ${plural(session.fresh, 'nouvelle carte')}, tous cours mélangés — alterner les sujets ancre mieux que réviser un cours d’un bloc.${session.backlog > 0 ? ` ${session.backlog} révisions en retard sont étalées sur les prochains jours.` : ''}`
            : 'Toutes tes cartes sont à jour. Les nouvelles cartes arrivent au fil des chapitres que tu valides.'
        }
        actions={
          session.total > 0 ? (
            <Link href="/flashcards/review">
              <Button size="lg">Commencer la séance</Button>
            </Link>
          ) : undefined
        }
      />

      {mistakes > 0 && (
        <p className="max-w-2xl rounded-2xl bg-coral px-5 py-3 text-sm text-text-secondary">
          <span className="font-semibold text-red">{plural(mistakes, 'carte')}</span> issue{mistakes > 1 ? 's' : ''} de tes erreurs aux quiz,
          examens et TP : elles reviennent jusqu’à ce que tu les maîtrises.
        </p>
      )}

      <section>
        <h2 className="mb-3 font-display text-lg">Par cours</h2>
        <div className="overflow-x-auto rounded-3xl border border-border bg-surface">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="bg-surface-raised text-left text-xs text-text-muted">
                <th className="px-5 py-2.5 font-medium">Cours</th>
                <th className="px-3 py-2.5 text-right font-medium">Étudiées</th>
                <th className="px-3 py-2.5 text-right font-medium">À revoir</th>
                <th className="px-5 py-2.5">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {decks.map((d) => {
                const course = courseBySlug.get(d.deck)
                const unlocked = decksStarted.includes(d.deck)
                return (
                  <tr key={d.deck}>
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-3 font-medium">
                        {course && <CourseIcon name={course.icon} size={16} style={{ color: course.color }} className="shrink-0" />}
                        {course?.title ?? d.deck}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-text-secondary">
                      {d.total - d.fresh}/{d.total}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {d.due > 0 ? <span className="font-semibold text-purple">{d.due}</span> : <span className="text-text-muted">0</span>}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {d.due > 0 || (unlocked && d.fresh > 0) ? (
                        <Link href={`/flashcards/review?deck=${encodeURIComponent(d.deck)}`} className="font-medium text-purple hover:underline">
                          Réviser ce cours
                        </Link>
                      ) : (
                        <span className="text-xs text-text-muted">{unlocked ? 'À jour' : 'Après un 1er chapitre validé'}</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
