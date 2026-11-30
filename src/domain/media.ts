export type MediaKind = 'video' | 'audio'

/** A video or audio track attached to a chapter (uploaded by an admin, shared by all learners). */
export interface ChapterMedia {
  id: string
  chapterId: string
  kind: MediaKind
  title: string
  mimeType: string
  /** Bytes. */
  size: number
  position: number
  createdAt: Date
}
