import { NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { z } from 'zod'
import { chapterRepo, courseRepo, mediaRepo } from '@/repositories'
import { findSessionUser } from '@/lib/auth/session-user'
import { mediaStorage } from '@/infrastructure/media'
import { MEDIA_RULES } from '@/lib/media'
import type { MediaKind, MediaTarget } from '@/domain'

// tusd HTTP hooks (pre-create, post-finish). tusd forwards the browser's Cookie header, so the
// caller is authenticated exactly like the page that started the upload. /api routes bypass the
// proxy: authorization happens here.
const HookSchema = z.object({
  Type: z.string(),
  Event: z.object({
    Upload: z.object({
      ID: z.string().nullable().optional(),
      Size: z.number().nullable().optional(),
      SizeIsDeferred: z.boolean().optional(),
      MetaData: z.record(z.string(), z.string()).default({}),
    }),
  }),
})

const reject = (status: number, message: string): NextResponse =>
  NextResponse.json({
    RejectUpload: true,
    HTTPResponse: { StatusCode: status, Body: JSON.stringify({ message }), Header: { 'Content-Type': 'application/json' } },
  })

async function adminFromCookie(request: Request): Promise<string | null> {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET
  if (!secret) return null
  const token = await getToken({ req: request, secret, secureCookie: process.env.NEXTAUTH_URL?.startsWith('https://') ?? false })
  if (!token) return null
  const user = await findSessionUser({ id: token.sub, email: token.email })
  return user?.role === 'admin' ? user.id : null
}

// A media belongs to one chapter or to the whole course, never both.
function targetOf(meta: Record<string, string>): MediaTarget | null {
  if (meta.chapterId && !meta.courseId) return { chapterId: meta.chapterId }
  if (meta.courseId && !meta.chapterId) return { courseId: meta.courseId }
  return null
}

async function targetExists(target: MediaTarget): Promise<boolean> {
  return 'chapterId' in target ? (await chapterRepo.findById(target.chapterId)) !== null : (await courseRepo.findById(target.courseId)) !== null
}

function checkMetadata(meta: Record<string, string>, size: number | null | undefined): string | null {
  const kind = meta.kind as MediaKind
  const rules = MEDIA_RULES[kind]
  if (!rules) return 'Type de média inconnu.'
  if (!rules.types.includes(meta.filetype ?? '')) return `Format non pris en charge : ${rules.label}.`
  if (!size || size > rules.maxBytes) return `Fichier trop volumineux : ${rules.label}.`
  if (!targetOf(meta)) return 'Indique soit un chapitre, soit un cours.'
  if (!meta.title?.trim() || meta.title.length > 150) return 'Titre manquant ou trop long.'
  return null
}

export async function POST(request: Request): Promise<Response> {
  const parsed = HookSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({}, { status: 400 })
  const { Type, Event } = parsed.data
  const userId = await adminFromCookie(request)

  if (Type === 'pre-create') {
    if (!userId) return reject(403, 'Upload réservé aux administrateurs.')
    if (Event.Upload.SizeIsDeferred) return reject(400, 'Taille du fichier inconnue.')
    const problem = checkMetadata(Event.Upload.MetaData, Event.Upload.Size)
    if (problem) return reject(400, problem)
    const target = targetOf(Event.Upload.MetaData)
    if (!target || !(await targetExists(target))) return reject(404, 'Chapitre ou cours introuvable.')
    return NextResponse.json({})
  }

  if (Type === 'post-finish') {
    const uploadId = Event.Upload.ID
    if (!userId || !uploadId) return NextResponse.json({})
    // Trust what tusd wrote to disk, not the hook body: complete upload, metadata re-checked.
    // tusd's filestore doesn't update Offset in the .info file: completeness is the data file's
    // actual size on disk matching the declared size.
    const [info, sizeOnDisk] = await Promise.all([mediaStorage.readInfo(uploadId), mediaStorage.size(uploadId)])
    if (!info || sizeOnDisk !== info.Size || checkMetadata(info.MetaData, info.Size)) return NextResponse.json({})
    const target = targetOf(info.MetaData)
    if (!target || !(await targetExists(target))) return NextResponse.json({})
    await mediaRepo.createFromUpload(target, {
      kind: info.MetaData.kind as MediaKind,
      title: info.MetaData.title.trim(),
      uploadId,
      mimeType: info.MetaData.filetype,
      size: info.Size,
      uploadedById: userId,
    })
    return NextResponse.json({})
  }

  return NextResponse.json({})
}
