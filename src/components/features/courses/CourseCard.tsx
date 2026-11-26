import Link from 'next/link'
import { CheckmarkCircle02Icon, LockIcon } from 'hugeicons-react'
import { CourseIcon } from '@/components/common/CourseIcon'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils/cn'
import type { Course, CourseProgress } from '@/domain'
import type { CourseAccess } from '@/services'

export type CourseState = 'done' | 'in_progress' | 'available' | 'locked'

export function courseState(progress: CourseProgress | undefined, access: CourseAccess | undefined): CourseState {
  if (progress?.courseCompleted) return 'done'
  if (access?.locked) return 'locked'
  if (progress?.started) return 'in_progress'
  return 'available'
}

export const STATE_PILL: Record<CourseState, { label: string; className: string }> = {
  done: { label: 'Terminé', className: 'bg-lime text-green' },
  in_progress: { label: 'En cours', className: 'bg-lavender text-purple' },
  available: { label: 'Disponible', className: 'bg-sky text-blue' },
  locked: { label: 'Verrouillé', className: 'bg-surface-raised text-text-muted' },
}

/** Tinted tile behind the course icon, from the course's own color. */
export function CourseIconTile({ course, size = 'md' }: { course: Pick<Course, 'icon' | 'color'>; size?: 'sm' | 'md' }): React.JSX.Element {
  return (
    <span
      className={cn('flex shrink-0 items-center justify-center rounded-xl', size === 'md' ? 'h-11 w-11' : 'h-8 w-8 rounded-lg')}
      style={{ backgroundColor: `color-mix(in srgb, ${course.color} 14%, transparent)` }}
    >
      <CourseIcon name={course.icon} size={size === 'md' ? 22 : 16} style={{ color: course.color }} />
    </span>
  )
}

export function CourseCard({
  course,
  progress,
  access,
}: {
  course: Course
  progress?: CourseProgress
  access?: CourseAccess
}): React.JSX.Element {
  const state = courseState(progress, access)
  const pill = STATE_PILL[state]
  return (
    <Link
      href={`/courses/${course.slug}`}
      className={cn(
        'group flex h-full flex-col rounded-3xl border border-border bg-surface p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-border-strong',
        state === 'locked' && 'bg-surface/70'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={cn(state === 'locked' && 'opacity-50 grayscale')}>
          <CourseIconTile course={course} />
        </span>
        <span className={cn('flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold', pill.className)}>
          {state === 'locked' && <LockIcon size={12} />}
          {state === 'done' && <CheckmarkCircle02Icon size={12} />}
          {pill.label}
        </span>
      </div>
      <h3 className={cn('mt-4 font-display text-lg leading-snug', state === 'locked' ? 'text-text-secondary' : 'text-text-primary group-hover:text-purple')}>
        {course.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-text-secondary">{course.description}</p>

      <div className="mt-5">
        {state === 'locked' && access ? (
          <p className="text-xs text-text-muted">
            Après : <span className="text-text-secondary">{access.missing.map((m) => m.title).join(', ')}</span>
          </p>
        ) : (
          progress && (
            <>
              <Progress value={progress.percentage} color={progress.started ? course.color : undefined} />
              <p className="mt-2 flex justify-between text-xs tabular-nums text-text-muted">
                <span>
                  {progress.completed}/{progress.total} chapitres
                </span>
                {progress.hasExam && <span>{progress.examPassed ? 'Examen réussi' : 'Examen final'}</span>}
              </p>
            </>
          )
        )}
      </div>
    </Link>
  )
}
