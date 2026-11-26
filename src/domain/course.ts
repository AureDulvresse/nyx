export type ChapterStatus = 'not_started' | 'in_progress' | 'completed'
export type CourseCategory = 'Offensif' | 'Défensif' | 'Fondamentaux' | 'Data' | 'IA / Cyber' | 'Transversal'

export interface Course {
  id: string
  slug: string
  title: string
  description: string
  category: CourseCategory
  icon: string
  color: string
  order: number
  coverImage?: string | null
  dependsOn: string[]
  chapters?: Chapter[]
  createdAt: Date
}

export interface Chapter {
  id: string
  courseId: string
  number: number
  title: string
  status: ChapterStatus
  completedAt?: Date | null
  notes?: string | null
}

export interface CourseProgress {
  courseId: string
  slug: string
  title: string
  color: string
  total: number
  completed: number
  /** At least one chapter opened (in progress or validated). */
  started: boolean
  percentage: number
  // Whether this course has a final exam at all — most courses will, but content is being
  // rolled out course by course, so callers must not assume every course has one yet.
  hasExam: boolean
  examPassed: boolean
  // percentage === 100 AND (no exam yet OR examPassed) — the actual "done" signal to use in UI,
  // since a course can sit at 100% chapters while its final exam still isn't passed.
  courseCompleted: boolean
}

export type ResourceType = 'link' | 'pdf' | 'video' | 'tool' | 'article' | 'image'

export interface Resource {
  id: string
  chapterId: string
  title: string
  url: string
  type: ResourceType
  note?: string | null
  isCurated: boolean
  createdAt: Date
}

/** Where the learner should pick up: an in-progress chapter, or the next chapter of the last active course. */
export interface ResumePoint {
  kind: 'in_progress' | 'next'
  chapterId: string
  chapterNumber: number
  chapterTitle: string
  courseSlug: string
  courseTitle: string
  courseColor: string
  courseIcon: string
  courseCompleted: number
  courseTotal: number
}
