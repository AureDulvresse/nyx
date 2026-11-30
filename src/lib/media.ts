import type { MediaKind } from '@/domain'

// Shared by the browser uploader, the tusd hook and server.ts: no Node APIs here.

/** Path the browser uploads to; server.ts proxies it to tusd so cookies stay same-origin. */
export const MEDIA_UPLOAD_PATH = '/media-upload/'

// Browser-playable formats only: no server-side transcoding, so what is uploaded is what plays.
export const MEDIA_RULES: Record<MediaKind, { types: string[]; maxBytes: number; label: string }> = {
  video: { types: ['video/mp4', 'video/webm'], maxBytes: 4 * 1024 ** 3, label: 'MP4 (H.264/AAC) ou WebM, 4 Go max' },
  audio: {
    types: ['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/ogg', 'audio/webm', 'audio/wav'],
    maxBytes: 500 * 1024 ** 2,
    label: 'MP3, M4A, OGG, WebM ou WAV, 500 Mo max',
  },
}

export function mediaKindOf(mimeType: string): MediaKind | null {
  return (Object.keys(MEDIA_RULES) as MediaKind[]).find((k) => MEDIA_RULES[k].types.includes(mimeType)) ?? null
}
