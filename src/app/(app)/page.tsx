import { requireUser } from '@/lib/auth/current-user'
import { chapterRepo, quizRepo, flashcardRepo, statsRepo, courseRepo, tpRepo, competencyInsightsRepo } from '@/repositories'
import {
  buildActivityHeatmap,
  findWeakChapters,
  findWeakCompetencies,
  calculateStreak,
  planSession,
  startedDecks,
} from '@/services'
import { buildPracticeTasks, buildTodayPlan } from '@/services/today.service'
import { TodayPage } from '@/components/features/dashboard/TodayPage'
import { LEARNING_PATHS } from '@/lib/learning-paths'

export default async function Page(): Promise<React.JSX.Element> {
  const user = await requireUser()
  const progresses = await chapterRepo.getAllCourseProgress(user.id)
  const [due, deckStats, activityDates, quizAttempts, resume, courses, tps, competencyEvidence] = await Promise.all([
    flashcardRepo.countDue(user.id, startedDecks(progresses)),
    flashcardRepo.getDeckStats(user.id),
    statsRepo.getActivityDates(user.id),
    quizRepo.getAttemptsWithChapterContext(user.id),
    chapterRepo.findResumePoint(user.id),
    courseRepo.findAll(),
    tpRepo.findAllWithContext(user.id),
    competencyInsightsRepo.getRecentEvidence(user.id, 180),
  ])

  const weakChapters = findWeakChapters(quizAttempts)
  const weakCompetencies = findWeakCompetencies(competencyEvidence)
  const resumeTP = tps
    .filter((tp) => tp.chapterStatus === 'completed' && !tp.completedAt && tp.progressUpdatedAt)
    .sort((a, b) => (b.progressUpdatedAt?.getTime() ?? 0) - (a.progressUpdatedAt?.getTime() ?? 0))
    .flatMap((tp) => {
      const nextStep = tp.steps.find((step) => !step.completed)
      return nextStep
        ? [{
            tpId: tp.id,
            title: tp.title,
            courseTitle: tp.courseTitle,
            chapterNumber: tp.chapterNumber,
            completedSteps: tp.steps.filter((step) => step.completed).length,
            totalSteps: tp.steps.length,
            nextStepTitle: nextStep.title,
          }]
        : []
    })[0] ?? null
  const session = planSession(due)
  const plan = buildTodayPlan({
    session,
    resume,
    resumeTP,
    weakChapters,
    weakCompetencies,
    activityDates,
    streak: calculateStreak(activityDates),
  })

  // Courses in progress first; a fresh account sees the start of the first learning path instead.
  const progressBySlug = new Map(progresses.map((p) => [p.slug, p]))
  const started = courses.filter((c) => (progressBySlug.get(c.slug)?.completed ?? 0) > 0)
  const shown = started.length > 0 ? started : courses.filter((c) => LEARNING_PATHS[0]?.courseSlugs.includes(c.slug))

  return (
    <TodayPage
      plan={plan}
      week={buildActivityHeatmap(activityDates, 1)}
      cards={{ session: session.total, studied: deckStats.reduce((n, d) => n + d.total - d.fresh, 0), total: deckStats.reduce((n, d) => n + d.total, 0) }}
      mastery={{
        chapters: progresses.reduce((n, p) => n + p.completed, 0),
        totalChapters: progresses.reduce((n, p) => n + p.total, 0),
        coursesDone: progresses.filter((p) => p.courseCompleted).length,
      }}
      courses={shown.slice(0, 6).flatMap((c) => {
        const progress = progressBySlug.get(c.slug)
        return progress ? [{ course: c, progress }] : []
      })}
      practice={buildPracticeTasks({
        tps,
        progresses,
        weakChapters: weakChapters.slice(1),
        excludeTPId: resumeTP?.tpId,
      })}
    />
  )
}
