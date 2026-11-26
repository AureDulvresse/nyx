import Link from 'next/link'
import { CheckmarkCircle02Icon, LockIcon } from 'hugeicons-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ProgressPill } from '@/components/common/ProgressPill'
import { CourseIconTile, STATE_PILL, courseState } from './CourseCard'
import { cn } from '@/lib/utils/cn'
import type { Course, CourseProgress } from '@/domain'
import type { CourseAccess } from '@/services'
import type { LearningPath } from '@/lib/learning-paths'

/** The recommended reading orders: one tab per path, the courses as a numbered stepper. */
export function LearningPaths({
  paths,
  courses,
  progresses,
  access,
}: {
  paths: LearningPath[]
  courses: Course[]
  progresses: CourseProgress[]
  access: Record<string, CourseAccess>
}): React.JSX.Element {
  const courseBySlug = new Map(courses.map((c) => [c.slug, c]))
  const progressBySlug = new Map(progresses.map((p) => [p.slug, p]))

  const pathStats = (path: LearningPath): { pathCourses: Course[]; percentage: number } => {
    const pathCourses = path.courseSlugs.map((s) => courseBySlug.get(s)).filter((c): c is Course => !!c)
    const total = pathCourses.reduce((n, c) => n + (progressBySlug.get(c.slug)?.total ?? 0), 0)
    const done = pathCourses.reduce((n, c) => n + (progressBySlug.get(c.slug)?.completed ?? 0), 0)
    return { pathCourses, percentage: total > 0 ? Math.round((done / total) * 100) : 0 }
  }

  return (
    <section>
      <h2 className="font-display text-2xl">Parcours</h2>
      <p className="mt-1 text-sm text-text-secondary">Les cours dans l’ordre où ils se construisent les uns sur les autres.</p>

      <Tabs defaultValue={paths[0]?.slug} className="mt-5 gap-4">
        <TabsList className="h-auto flex-wrap justify-start gap-1 rounded-2xl bg-surface-raised p-1">
          {paths.map((path) => (
            <TabsTrigger
              key={path.slug}
              value={path.slug}
              className="rounded-xl px-3.5 py-2 text-sm data-[state=active]:bg-surface data-[state=active]:text-text-primary data-[state=active]:shadow-card"
            >
              {path.title}
            </TabsTrigger>
          ))}
        </TabsList>

        {paths.map((path) => {
          const { pathCourses, percentage } = pathStats(path)
          return (
            <TabsContent key={path.slug} value={path.slug}>
              <div className="rounded-3xl border border-border bg-surface p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">{path.description}</p>
                  <ProgressPill percentage={percentage} />
                </div>

                <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {pathCourses.map((course, i) => {
                    const progress = progressBySlug.get(course.slug)
                    const state = courseState(progress, access[course.slug])
                    return (
                      <li key={course.slug}>
                        <Link
                          href={`/courses/${course.slug}`}
                          className={cn(
                            'flex h-full flex-col gap-3 rounded-2xl border p-4 transition-colors',
                            state === 'in_progress' ? 'border-violet-nyx/40 bg-lavender/40' : 'border-border hover:border-border-strong',
                            state === 'locked' && 'opacity-70'
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={cn(
                                'flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                                state === 'done'
                                  ? 'bg-green text-white'
                                  : state === 'locked'
                                    ? 'bg-surface-raised text-text-muted'
                                    : 'bg-violet-nyx text-white'
                              )}
                            >
                              {state === 'done' ? <CheckmarkCircle02Icon size={14} /> : state === 'locked' ? <LockIcon size={13} /> : i + 1}
                            </span>
                            <CourseIconTile course={course} size="sm" />
                          </div>
                          <span className="font-medium leading-snug">{course.title}</span>
                          <span className={cn('mt-auto w-fit rounded-md px-2 py-0.5 text-xs font-semibold', STATE_PILL[state].className)}>
                            {STATE_PILL[state].label}
                            {progress && state === 'in_progress' && ` · ${progress.completed}/${progress.total}`}
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ol>
              </div>
            </TabsContent>
          )
        })}
      </Tabs>
    </section>
  )
}
