import Link from 'next/link'
import { requireUser } from '@/lib/auth/current-user'
import { courseRepo, chapterRepo } from '@/repositories'
import { courseAccessMap } from '@/services'
import { ProgressRing } from '@/components/common/ProgressRing'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { CourseCatalog } from '@/components/features/courses/CourseCatalog'
import { CourseIconTile } from '@/components/features/courses/CourseCard'
import { LearningPaths } from '@/components/features/courses/LearningPaths'
import { LEARNING_PATHS } from '@/lib/learning-paths'

export default async function Page(): Promise<React.JSX.Element> {
  const user = await requireUser()
  const [courses, progresses, globalProgress, resume] = await Promise.all([
    courseRepo.findAll(),
    chapterRepo.getAllCourseProgress(user.id),
    chapterRepo.getGlobalProgress(user.id),
    chapterRepo.findResumePoint(user.id),
  ])
  const access = Object.fromEntries(courseAccessMap(courses, progresses, user))
  const progressBySlug = new Map(progresses.map((p) => [p.slug, p]))
  const inProgress = courses.filter((c) => {
    const p = progressBySlug.get(c.slug)
    return p?.started && !p.courseCompleted
  })
  const coursesDone = progresses.filter((p) => p.courseCompleted).length
  const unlocked = courses.filter((c) => !access[c.slug]?.locked).length

  return (
    <div className="space-y-12">
      <header className="flex flex-col gap-6 rounded-3xl border border-border bg-surface p-6 md:flex-row md:items-center md:p-8">
        <ProgressRing percentage={globalProgress.percentage} size={96} strokeWidth={8} />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-3xl md:text-4xl">Cours</h1>
          <p className="mt-2 max-w-2xl text-text-secondary">
            Un chapitre est validé quand tu réussis son quiz ; un cours est terminé avec son examen final, et ouvre les cours qui
            en dépendent.
          </p>
          <dl className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
            <div className="rounded-full bg-surface-raised px-3 py-1">
              <dt className="sr-only">Chapitres validés</dt>
              <dd>
                {globalProgress.completed}/{globalProgress.total} chapitres validés
              </dd>
            </div>
            <div className="rounded-full bg-lime px-3 py-1 text-green">
              <dt className="sr-only">Cours terminés</dt>
              <dd>
                {coursesDone} cours terminé{coursesDone > 1 ? 's' : ''}
              </dd>
            </div>
            <div className="rounded-full bg-sky px-3 py-1 text-blue">
              <dt className="sr-only">Cours ouverts</dt>
              <dd>
                {unlocked}/{courses.length} cours ouverts
              </dd>
            </div>
          </dl>
        </div>
        {resume && (
          <Link href={`/courses/${resume.courseSlug}/${resume.chapterNumber}`} className="shrink-0">
            <Button size="lg">Reprendre</Button>
          </Link>
        )}
      </header>

      {inProgress.length > 0 && (
        <section>
          <h2 className="font-display text-2xl">Continuer</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {inProgress.slice(0, 3).map((course) => {
              const p = progressBySlug.get(course.slug)!
              return (
                <Link
                  key={course.slug}
                  href={`/courses/${course.slug}`}
                  className="group flex items-center gap-4 rounded-3xl border border-violet-nyx/25 bg-lavender/40 p-4 transition-colors hover:border-violet-nyx/50"
                >
                  <CourseIconTile course={course} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium group-hover:text-purple">{course.title}</p>
                    <Progress value={p.percentage} color={course.color} className="mt-2" />
                    <p className="mt-1.5 text-xs tabular-nums text-text-muted">
                      {p.completed}/{p.total} chapitres
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <LearningPaths paths={LEARNING_PATHS} courses={courses} progresses={progresses} access={access} />
      <CourseCatalog courses={courses} progresses={progresses} access={access} />
    </div>
  )
}
