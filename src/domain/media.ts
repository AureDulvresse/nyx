export type MediaKind = 'video' | 'audio'

/** Where a media belongs: one chapter, or the whole course (its presentation). */
export type MediaTarget = { chapterId: string } | { courseId: string }

/** A video or audio track (uploaded by an admin, shared by all learners). */
export interface Media {
  id: string
  /** Set for a chapter media, null for a course presentation. */
  chapterId: string | null
  /** Set for a course presentation, null for a chapter media. */
  courseId: string | null
  kind: MediaKind
  title: string
  mimeType: string
  /** Bytes. */
  size: number
  position: number
  createdAt: Date
}
