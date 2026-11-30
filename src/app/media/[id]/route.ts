import { getCurrentUser } from '@/lib/auth/current-user'
import { resolveCourseAccess } from '@/lib/auth/course-access'
import { mediaRepo } from '@/repositories'
import { mediaStorage } from '@/infrastructure/media'

// Streams a chapter video/audio with HTTP Range support, which browsers need to seek without
// downloading the whole file. A chapter media follows the course lock; a course presentation stays
// playable while the course is locked: it exists to show what the course is about.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const user = await getCurrentUser()
  if (!user) return new Response('Non authentifié', { status: 401 })

  const media = await mediaRepo.findById((await params).id)
  if (!media) return new Response('Introuvable', { status: 404 })
  if (media.chapterId && (await resolveCourseAccess(user, media.courseSlug)).locked) return new Response('Cours verrouillé', { status: 403 })

  const size = await mediaStorage.size(media.uploadId)
  if (size === null) return new Response('Fichier manquant', { status: 404 })

  const headers = new Headers({
    'Content-Type': media.mimeType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  })

  const match = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') ?? '')
  if (!match || (match[1] === '' && match[2] === '')) {
    headers.set('Content-Length', String(size))
    return new Response(mediaStorage.stream(media.uploadId), { headers })
  }

  // "bytes=start-", "bytes=start-end" or a suffix "bytes=-n" (last n bytes).
  let start = match[1] === '' ? Math.max(0, size - Number(match[2])) : Number(match[1])
  let end = match[1] === '' || match[2] === '' ? size - 1 : Number(match[2])
  end = Math.min(end, size - 1)
  if (start > end || start >= size) {
    headers.set('Content-Range', `bytes */${size}`)
    return new Response(null, { status: 416, headers })
  }
  start = Math.max(0, start)
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`)
  headers.set('Content-Length', String(end - start + 1))
  return new Response(mediaStorage.stream(media.uploadId, { start, end }), { status: 206, headers })
}
