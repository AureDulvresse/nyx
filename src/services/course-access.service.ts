import type { Course, CourseProgress, CurrentUser } from '@/domain'

export interface CourseAccess {
  locked: boolean
  /** Prerequisite courses not completed yet (empty when unlocked). */
  missing: Pick<Course, 'slug' | 'title'>[]
}

const OPEN: CourseAccess = { locked: false, missing: [] }

/**
 * A course opens once every course in its `dependsOn` is completed (all chapters validated + final
 * exam passed). Two exceptions: a course the learner already started stays open (no one gets locked
 * out of work in progress when prerequisites change), and admins see everything to review content.
 */
export function courseAccess(
  course: Pick<Course, 'slug' | 'dependsOn'>,
  progressBySlug: Map<string, Pick<CourseProgress, 'started' | 'courseCompleted'>>,
  coursesBySlug: Map<string, Pick<Course, 'slug' | 'title'>>,
  user: Pick<CurrentUser, 'role'>
): CourseAccess {
  if (user.role === 'admin' || progressBySlug.get(course.slug)?.started) return OPEN
  const missing = course.dependsOn
    .filter((slug) => !progressBySlug.get(slug)?.courseCompleted)
    .flatMap((slug) => {
      const prerequisite = coursesBySlug.get(slug)
      return prerequisite ? [{ slug: prerequisite.slug, title: prerequisite.title }] : []
    })
  return missing.length > 0 ? { locked: true, missing } : OPEN
}

/** Access for every course at once (catalog, learning paths). */
export function courseAccessMap(
  courses: Pick<Course, 'slug' | 'title' | 'dependsOn'>[],
  progresses: Pick<CourseProgress, 'slug' | 'started' | 'courseCompleted'>[],
  user: Pick<CurrentUser, 'role'>
): Map<string, CourseAccess> {
  const progressBySlug = new Map(progresses.map((p) => [p.slug, p]))
  const coursesBySlug = new Map(courses.map((c) => [c.slug, c]))
  return new Map(courses.map((c) => [c.slug, courseAccess(c, progressBySlug, coursesBySlug, user)]))
}
