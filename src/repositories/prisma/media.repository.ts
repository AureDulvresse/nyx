import { prisma } from '@/lib/prisma'
import type { IMediaRepository } from '../interfaces'
import type { ChapterMedia, MediaKind } from '@/domain'

type Row = { id: string; chapterId: string; kind: string; title: string; mimeType: string; size: bigint; position: number; createdAt: Date }

// BigInt can't cross the server/client boundary: sizes become plain numbers (safe up to 9 Po).
function toMedia(row: Row): ChapterMedia {
  return { ...row, kind: row.kind as MediaKind, size: Number(row.size) }
}

export class PrismaMediaRepository implements IMediaRepository {
  async findByChapter(chapterId: string): Promise<ChapterMedia[]> {
    const rows = await prisma.chapterMedia.findMany({ where: { chapterId }, orderBy: [{ position: 'asc' }, { createdAt: 'asc' }] })
    return rows.map(toMedia)
  }

  async findById(id: string): Promise<(ChapterMedia & { uploadId: string; courseSlug: string }) | null> {
    const row = await prisma.chapterMedia.findUnique({ where: { id }, include: { chapter: { select: { course: { select: { slug: true } } } } } })
    if (!row) return null
    const { chapter, ...rest } = row
    return { ...toMedia(rest), uploadId: row.uploadId, courseSlug: chapter.course.slug }
  }

  async kindsByChapter(courseId: string): Promise<Record<string, MediaKind[]>> {
    const rows = await prisma.chapterMedia.findMany({ where: { chapter: { courseId } }, select: { chapterId: true, kind: true }, distinct: ['chapterId', 'kind'] })
    const out: Record<string, MediaKind[]> = {}
    for (const r of rows) (out[r.chapterId] ??= []).push(r.kind as MediaKind)
    return out
  }

  async createFromUpload(input: {
    chapterId: string
    kind: MediaKind
    title: string
    uploadId: string
    mimeType: string
    size: number
    uploadedById: string
  }): Promise<ChapterMedia> {
    const position = await prisma.chapterMedia.count({ where: { chapterId: input.chapterId, kind: input.kind } })
    const row = await prisma.chapterMedia.upsert({
      where: { uploadId: input.uploadId },
      create: { ...input, size: BigInt(input.size), position },
      update: {},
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
