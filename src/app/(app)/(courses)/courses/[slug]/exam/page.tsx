import { requireUser } from '@/lib/auth/current-user'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { chapterRepo, courseRepo, examRepo } from '@/repositories'
import { Button } from '@/components/ui/button'
import { ExamService } from '@/services'
import { resolveCourseAccess } from '@/lib/auth/course-access'
import { LockedCourse } from '@/components/features/courses/LockedCourse'
import { Breadcrumb } from '@/components/common/Breadcrumb'
import { PageHeader } from '@/components/common/PageHeader'
import { ExamCooldownCard } from '@/components/features/quiz/ExamCooldownCard'
import { ExamSession } from '@/components/features/quiz/ExamSession'

export default async function Page({ params }: { params: Promise<{ slug: string }> }): Promise<React.JSX.Element> {
  const user = await requireUser()
  const { slug } = await params
  const course = await courseRepo.findBySlug(slug)
  if (!course) notFound()

  const exam = await examRepo.findByCourse(course.id)
  if (!exam) notFound()

  const access = await resolveCourseAccess(user, slug)
  if (access.locked) return <LockedCourse courseTitle={course.title} access={access} />

  const [latestAttempt, progress] = await Promise.all([examRepo.findLatestAttempt(user.id, exam.id), chapterRepo.getProgressByCourse(user.id, course.id)])
  // Only metadata reaches the browser: questions are drawn server-side when the attempt starts.
  const summary = ExamService.summarize(exam)

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <Breadcrumb
        items={[
          { label: 'Cours', href: '/courses' },
          { label: course.title, href: `/courses/${course.slug}` },
          { label: 'Examen final' },
        ]}
      />
      <PageHeader
        title={exam.title}
        description={`${summary.questionCount} questions · ${Math.round(summary.durationSeconds / 60)} min · ${summary.passingPercentage}% requis pour réussir`}
      />

      {progress.percentage < 100 ? (
        // The exam certifies the whole course: it unlocks once every chapter quiz is passed.
        <div className="rounded-3xl border border-border bg-surface p-6 text-text-secondary">
          <p>
            Valide d’abord tous les chapitres ({progress.completed}/{progress.total}) en réussissant leur quiz — l’examen
            se débloque ensuite.
          </p>
          <Link href={`/courses/${course.slug}`} className="mt-5 inline-block">
            <Button variant="secondary">Retour au cours</Button>
          </Link>
        </div>
      ) : ExamService.isRetakeBlocked(latestAttempt) ? (
        <ExamCooldownCard courseSlug={course.slug} />
      ) : (
        <ExamSession exam={summary} courseSlug={course.slug} />
      )}
    </div>
  )
}
