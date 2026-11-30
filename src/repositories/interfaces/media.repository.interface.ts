import type { Media, MediaKind, MediaTarget } from '@/domain'

export interface IMediaRepository {
  findByChapter(chapterId: string): Promise<Media[]>
  /** Course-level media (presentation), not the chapters' ones. */
  findByCourse(courseId: string): Promise<Media[]>
  findById(id: string): Promise<(Media & { uploadId: string; courseSlug: string }) | null>
  /** Media kinds present per chapter of a course (for the chapter list). */
  kindsByChapter(courseId: string): Promise<Record<string, MediaKind[]>>
  /** Idempotent on uploadId: tusd may retry its post-finish hook. */
  createFromUpload(
    target: MediaTarget,
    input: { kind: MediaKind; title: string; uploadId: string; mimeType: string; size: number; uploadedById: string }
  ): Promise<Media>
  /** Deletes the record and returns its uploadId (for the file cleanup), or null if unknown. */
  delete(id: string): Promise<string | null>
}
