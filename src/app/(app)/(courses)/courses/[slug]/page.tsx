import { requireUser } from '@/lib/auth/current-user'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumb } from '@/components/common/Breadcrumb'
import { LockIcon } from 'hugeicons-react'
import { resolveCourseAccess } from '@/lib/auth/course-access'
import { courseRepo, chapterRepo, examRepo, mediaRepo } from '@/repositories'
import { CourseIcon } from '@/components/common/CourseIcon'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ChapterList } from '@/components/features/courses/ChapterList'
import { ProgressService } from '@/services'

export default async function Page({ params }: { params: Promise<{ slug: string }> }): Promise<React.JSX.Element> {
  const user = await requireUser()
  const { slug } = await params
  const course = await courseRepo.findWithChapters(slug, user.id)
  if (!course) notFound()

  const [progress, exam, allCourses, mediaKinds] = await Promise.all([
    chapterRepo.getProgressByCourse(user.id, course.id),
    examRepo.findByCourse(course.id),
    courseRepo.findAll(),
    mediaRepo.kindsByChapter(course.id),
  ])
  const prerequisites = allCourses.filter((c) => course.dependsOn.includes(c.slug))
  const access = await resolveCourseAccess(user, slug)
  const { nextChapter, hasStarted, examPending } = ProgressService.courseNavigation(course.chapters, progress)

  const cta = access.locked
    ? null
    : examPending
    ? { href: `/courses/${slug}/exam`, label: 'Passer l’examen final' }
    : nextChapter
      ? {
          href: `/courses/${slug}/${nextChapter.number}`,
          label: progress.courseCompleted
            ? 'Relire le cours'
            : hasStarted
              ? `Continuer — chapitre ${nextChapter.number}`
              : 'Commencer le chapitre 1',
        }
      : null

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Breadcrumb items={[{ label: 'Cours', href: '/courses' }, { label: course.title }]} />

      <header className="rounded-3xl border border-border bg-surface p-6 md:p-8">
        <div className="flex items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-surface-raised">
            <CourseIcon name={course.icon} size={28} style={{ color: course.color }} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2 text-xs font-medium">
              <span className="rounded-full bg-sky px-2.5 py-1 text-blue">{course.category}</span>
              <span className="rounded-full bg-surface-raised px-2.5 py-1 text-text-secondary">{course.chapters.length} chapitres</span>
            </div>
            <h1 className="mt-3 font-display text-3xl leading-tight md:text-4xl">{course.title}</h1>
          </div>
        </div>
        <p className="mt-5 text-base leading-relaxed text-text-secondary">{course.description}</p>

        {prerequisites.length > 0 && (
          <p className="mt-4 text-sm text-text-muted">
            À lire avant :{' '}
            {prerequisites.map((p, i) => (
              <span key={p.slug}>
                <Link href={`/courses/${p.slug}`} className="text-text-secondary underline-offset-4 hover:text-purple hover:underline">
                  {p.title}
                </Link>
                {i < prerequisites.length - 1 && ', '}
              </span>
            ))}
          </p>
        )}
      </header>

      {access.locked && (
        <section className="flex flex-wrap items-center gap-4 rounded-3xl bg-sand p-6">
          <LockIcon size={22} className="shrink-0 text-orange" />
          <p className="min-w-0 flex-1 text-sm text-text-secondary">
            <span className="font-semibold text-text-primary">Cours verrouillé.</span> Il s’ouvrira quand tu auras terminé :{' '}
            {access.missing.map((m, i) => (
              <span key={m.slug}>
                <Link href={`/courses/${m.slug}`} className="font-medium text-orange underline-offset-4 hover:underline">
                  {m.title}
                </Link>
                {i < access.missing.length - 1 && ', '}
              </span>
            ))}
            .
          </p>
        </section>
      )}

      <section className="rounded-3xl border border-green/15 bg-lime p-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-48 flex-1">
            <p className="font-display text-lg">Maîtrise</p>
            <p className="mt-2 text-sm text-text-secondary">
              <span className="font-display text-3xl text-text-primary">{progress.completed}</span> / {progress.total} chapitres validés
              {exam && (
                <span className={progress.examPassed ? 'text-green' : undefined}>
                  {' · '}examen {progress.examPassed ? 'réussi' : 'à passer'}
                </span>
              )}
            </p>
            <Progress value={progress.percentage} color={course.color} className="mt-4" />
          </div>
          {cta && (
            <Link href={cta.href}>
              <Button size="lg">{cta.label}</Button>
            </Link>
          )}
        </div>
      </section>

      <ChapterList
        courseSlug={slug}
        chapters={course.chapters}
        exam={exam ? { unlocked: progress.percentage === 100, passed: progress.examPassed } : null}
        mediaKinds={mediaKinds}
      />
    </div>
  )
}
