import 'server-only'
import { chapterRepo, courseRepo } from '@/repositories'
import { courseAccess, type CourseAccess } from '@/services'
import type { CurrentUser } from '@/domain'

/** Whether this learner may open a course yet (see courseAccess for the rules). */
export async function resolveCourseAccess(user: CurrentUser, courseSlug: string): Promise<CourseAccess> {
  const [courses, progresses] = await Promise.all([courseRepo.findAll(), chapterRepo.getAllCourseProgress(user.id)])
  const course = courses.find((c) => c.slug === courseSlug)
  if (!course) return { locked: false, missing: [] }
  return courseAccess(course, new Map(progresses.map((p) => [p.slug, p])), new Map(courses.map((c) => [c.slug, c])), user)
}
