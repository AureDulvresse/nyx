import { prisma } from '@/lib/prisma'
import type { IMediaRepository } from '../interfaces'
import type { Media, MediaKind, MediaTarget } from '@/domain'

type Row = {
  id: string
  chapterId: string | null
  courseId: string | null
  kind: string
  title: string
  mimeType: string
  size: bigint
  position: number
  createdAt: Date
}

const SELECT = { id: true, chapterId: true, courseId: true, kind: true, title: true, mimeType: true, size: true, position: true, createdAt: true } as const
const ORDER = [{ position: 'asc' as const }, { createdAt: 'asc' as const }]

// BigInt can't cross the server/client boundary: sizes become plain numbers (safe up to 9 Po).
// Fields copied one by one: extra selected columns (uploadId, relations) never reach the client.
function toMedia(row: Row): Media {
  return {
    id: row.id,
    chapterId: row.chapterId,
    courseId: row.courseId,
    kind: row.kind as MediaKind,
    title: row.title,
    mimeType: row.mimeType,
    size: Number(row.size),
    position: row.position,
    createdAt: row.createdAt,
  }
}

export class PrismaMediaRepository implements IMediaRepository {
  async findByChapter(chapterId: string): Promise<Media[]> {
    const rows = await prisma.chapterMedia.findMany({ where: { chapterId }, select: SELECT, orderBy: ORDER })
    return rows.map(toMedia)
  }

  async findByCourse(courseId: string): Promise<Media[]> {
    const rows = await prisma.chapterMedia.findMany({ where: { courseId }, select: SELECT, orderBy: ORDER })
    return rows.map(toMedia)
  }

  async findById(id: string): Promise<(Media & { uploadId: string; courseSlug: string }) | null> {
    const row = await prisma.chapterMedia.findUnique({
      where: { id },
      select: {
        ...SELECT,
        uploadId: true,
        course: { select: { slug: true } },
        chapter: { select: { course: { select: { slug: true } } } },
      },
    })
    const courseSlug = row?.course?.slug ?? row?.chapter?.course.slug
    if (!row || !courseSlug) return null
    return { ...toMedia(row), uploadId: row.uploadId, courseSlug }
  }

  async kindsByChapter(courseId: string): Promise<Record<string, MediaKind[]>> {
    const rows = await prisma.chapterMedia.findMany({ where: { chapter: { courseId } }, select: { chapterId: true, kind: true }, distinct: ['chapterId', 'kind'] })
    const out: Record<string, MediaKind[]> = {}
    for (const r of rows) if (r.chapterId) (out[r.chapterId] ??= []).push(r.kind as MediaKind)
    return out
  }

  async createFromUpload(
    target: MediaTarget,
    input: { kind: MediaKind; title: string; uploadId: string; mimeType: string; size: number; uploadedById: string }
  ): Promise<Media> {
    const position = await prisma.chapterMedia.count({ where: { ...target, kind: input.kind } })
    const row = await prisma.chapterMedia.upsert({
      where: { uploadId: input.uploadId },
      create: { ...target, ...input, size: BigInt(input.size), position },
      update: {},
      select: SELECT,
    })
    return toMedia(row)
  }

  async delete(id: string): Promise<string | null> {
    const row = await prisma.chapterMedia.findUnique({ where: { id }, select: { uploadId: true } })
    if (!row) return null
    await prisma.chapterMedia.delete({ where: { id } })
    return row.uploadId
  }
}
