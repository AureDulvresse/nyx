import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { AdminLearningOverviewData } from '@/domain'
import { DateUtils } from '@/lib/utils/date.utils'

function Metric({ label, value, detail }: { label: string; value: string; detail: string }): React.JSX.Element {
  return (
    <Card className="p-5">
      <p className="text-sm text-text-secondary">{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold text-text-primary">{value}</p>
      <p className="mt-1 text-xs text-text-muted">{detail}</p>
    </Card>
  )
}

export function AdminLearningOverview({ overview }: { overview: AdminLearningOverviewData }): React.JSX.Element {
  const activeLearners = overview.learners.filter((learner) => !learner.disabledAt)
  const recentCutoff = overview.generatedAt.getTime() - 7 * 24 * 60 * 60 * 1000
  const activeThisWeek = activeLearners.filter(
    (learner) => learner.lastActivityAt && learner.lastActivityAt.getTime() >= recentCutoff
  ).length
  const averageProgress = activeLearners.length && overview.totalChapters
    ? Math.round(
        activeLearners.reduce(
          (total, learner) => total + Math.min(learner.chaptersCompleted / overview.totalChapters, 1),
          0
        ) / activeLearners.length * 100
      )
    : 0
  const completedTPs = activeLearners.reduce((total, learner) => total + learner.tpsCompleted, 0)
  const reengagementCutoff = overview.generatedAt.getTime() - 14 * 24 * 60 * 60 * 1000

  return (
    <section className="space-y-5" aria-labelledby="admin-learning-title">
      <div>
        <h2 id="admin-learning-title" className="font-display text-2xl font-semibold text-text-primary">
          Suivi pédagogique
        </h2>
        <p className="mt-1 text-sm text-text-secondary">Progression des apprenants, évaluations et activité récente.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Apprenants actifs" value={String(activeLearners.length)} detail="Comptes non désactivés" />
        <Metric label="Actifs cette semaine" value={String(activeThisWeek)} detail="Au moins une activité pédagogique" />
        <Metric label="Progression moyenne" value={`${averageProgress}%`} detail="Chapitres validés par apprenant actif" />
        <Metric label="TP terminés" value={String(completedTPs)} detail="Cumul des comptes actifs" />
      </div>

      <Card className="p-5">
        <div>
          <h3 className="font-display font-semibold text-text-primary">Notions à retravailler collectivement</h3>
          <p className="mt-1 text-xs text-text-muted">
            Évaluations des 30 derniers jours · tendances agrégées, sans classement individuel.
          </p>
        </div>
        {overview.competencyGaps.length > 0 ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {overview.competencyGaps.map((gap) => (
              <li key={gap.tag} className="rounded-xl border border-border bg-background p-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium capitalize text-text-primary">{gap.tag.replace(/[-_]/g, ' ')}</span>
                  <span className="shrink-0 tabular-nums text-orange">{gap.correct}/{gap.total} · {gap.percentage}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-raised">
                  <div className="h-full rounded-full bg-orange" style={{ width: `${gap.percentage}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-text-muted">
                  À revoir chez {gap.affectedLearners} apprenant{gap.affectedLearners > 1 ? 's' : ''}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-text-secondary">
            Pas encore assez de réponses récentes pour dégager une tendance partagée.
          </p>
        )}
      </Card>

      <div className="overflow-x-auto rounded-3xl border border-border bg-surface">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="bg-surface-raised text-left text-xs text-text-muted">
              <th className="px-5 py-3 font-medium">Apprenant</th>
              <th className="px-3 py-3 font-medium">Chapitres validés</th>
              <th className="px-3 py-3 font-medium">TP terminés</th>
              <th className="px-3 py-3 font-medium">Tentatives d’examen réussies</th>
              <th className="px-3 py-3 font-medium">Dernière activité</th>
              <th className="px-5 py-3 font-medium">Suivi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {overview.learners.map((learner) => {
              const needsFollowUp = !learner.disabledAt &&
                learner.lastActivityAt !== null &&
                learner.lastActivityAt.getTime() < reengagementCutoff &&
                learner.chaptersCompleted < overview.totalChapters
              return (
                <tr key={learner.id} className={learner.disabledAt ? 'opacity-60' : undefined}>
                  <td className="px-5 py-3">
                    <p className="font-medium text-text-primary">{learner.name || '—'}</p>
                    <p className="text-xs text-text-muted">{learner.email}</p>
                    <details className="mt-2 max-w-sm">
                      <summary className="cursor-pointer text-xs font-medium text-purple focus-visible:outline-none focus-visible:underline">
                        Parcours détaillé · {learner.courseProgress.length} cours · {learner.blockedTPs.length} TP en cours
                      </summary>
                      <div className="mt-3 space-y-4 rounded-xl border border-border bg-background p-3">
                        <section>
                          <h4 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Progression par cours</h4>
                          {learner.courseProgress.length > 0 ? (
                            <ul className="mt-2 space-y-3">
                              {learner.courseProgress.map((course) => {
                                const percentage = course.totalChapters
                                  ? Math.round((course.completedChapters / course.totalChapters) * 100)
                                  : 0
                                return (
                                  <li key={course.courseSlug}>
                                    <div className="flex items-center justify-between gap-3 text-xs">
                                      <span className="truncate font-medium text-text-primary">{course.courseTitle}</span>
                                      <span className="shrink-0 tabular-nums text-text-secondary">
                                        {course.completedChapters}/{course.totalChapters}
                                      </span>
                                    </div>
                                    <div
                                      role="progressbar"
                                      aria-label={`Progression de ${course.courseTitle}`}
                                      aria-valuemin={0}
                                      aria-valuemax={course.totalChapters}
                                      aria-valuenow={course.completedChapters}
                                      className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-raised"
                                    >
                                      <div className="h-full rounded-full bg-violet-nyx" style={{ width: `${percentage}%` }} />
                                    </div>
                                  </li>
                                )
                              })}
                            </ul>
                          ) : (
                            <p className="mt-2 text-xs text-text-muted">Aucun cours commencé.</p>
                          )}
                        </section>
                        <section>
                          <h4 className="text-xs font-semibold uppercase tracking-wide text-text-muted">TP et étapes en attente</h4>
                          {learner.blockedTPs.length > 0 ? (
                            <ul className="mt-2 space-y-3">
                              {learner.blockedTPs.map((tp) => (
                                <li key={`${tp.courseSlug}-${tp.chapterNumber}-${tp.tpTitle}`} className="border-t border-border pt-2 first:border-0 first:pt-0">
                                  <p className="text-xs font-medium text-text-primary">
                                    {tp.courseTitle} · ch. {tp.chapterNumber} — {tp.tpTitle}
                                  </p>
                                  <p className="mt-1 text-xs text-text-secondary">
                                    {tp.completedSteps}/{tp.totalSteps} étapes · suivante : {tp.nextStepTitle}
                                  </p>
                                  <p className="mt-1 text-[11px] text-text-muted">Modifié {DateUtils.relative(tp.updatedAt)}</p>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-2 text-xs text-text-muted">Aucun TP en cours.</p>
                          )}
                        </section>
                      </div>
                    </details>
                  </td>
                  <td className="px-3 py-3 tabular-nums text-text-secondary">
                    {learner.chaptersCompleted} / {overview.totalChapters}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-text-secondary">{learner.tpsCompleted}</td>
                  <td className="px-3 py-3 tabular-nums text-text-secondary">{learner.examsPassed}</td>
                  <td className="px-3 py-3 text-text-secondary">
                    {learner.lastActivityAt ? DateUtils.relative(learner.lastActivityAt) : 'Aucune activité'}
                  </td>
                  <td className="px-5 py-3">
                    <Badge variant={learner.disabledAt ? 'muted' : needsFollowUp ? 'orange' : 'green'}>
                      {learner.disabledAt ? 'Désactivé' : !learner.lastActivityAt ? 'À démarrer' : needsFollowUp ? 'À relancer' : 'En cours'}
                    </Badge>
                  </td>
                </tr>
              )
            })}
            {overview.learners.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-text-muted">Aucun compte apprenant.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
