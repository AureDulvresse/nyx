import { CourseCard } from './CourseCard'
import type { Course, CourseProgress } from '@/domain'
import type { CourseAccess } from '@/services'

export function CourseGrid({
  courses,
  progresses,
  access,
}: {
  courses: Course[]
  progresses?: CourseProgress[]
  access?: Record<string, CourseAccess>
}): React.JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <CourseCard
          key={course.id}
          course={course}
          progress={progresses?.find((p) => p.courseId === course.id)}
          access={access?.[course.slug]}
        />
      ))}
    </div>
  )
}
