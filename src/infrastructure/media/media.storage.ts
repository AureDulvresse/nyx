import { createReadStream } from 'node:fs'
import { readFile, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { mediaConfig } from '@/config/media.config'

/** tusd's filestore metadata file (`<id>.info`), as far as we rely on it (its Offset stays stale). */
export interface TusUploadInfo {
  ID: string
  Size: number
  MetaData: Record<string, string>
}

// tusd IDs are hex; refusing anything else keeps every path inside the media directory.
const SAFE_ID = /^[A-Za-z0-9_-]{8,128}$/

function fileOf(uploadId: string): string | null {
  return SAFE_ID.test(uploadId) ? path.join(mediaConfig.dir, uploadId) : null
}

export const mediaStorage = {
  /** Reads what tusd recorded on disk — the source of truth, rather than a hook payload. */
  async readInfo(uploadId: string): Promise<TusUploadInfo | null> {
    const file = fileOf(uploadId)
    if (!file) return null
    try {
      return JSON.parse(await readFile(`${file}.info`, 'utf-8')) as TusUploadInfo
    } catch {
      return null
    }
  },

  async size(uploadId: string): Promise<number | null> {
    const file = fileOf(uploadId)
    if (!file) return null
    return stat(file).then((s) => s.size).catch(() => null)
  },

  /** A web stream of the whole file, or of the inclusive byte range [start, end]. */
  stream(uploadId: string, range?: { start: number; end: number }): ReadableStream<Uint8Array> | null {
    const file = fileOf(uploadId)
    if (!file) return null
    return Readable.toWeb(createReadStream(file, range)) as ReadableStream<Uint8Array>
  },

  async remove(uploadId: string): Promise<void> {
    const file = fileOf(uploadId)
    if (!file) return
    await Promise.all([rm(file, { force: true }), rm(`${file}.info`, { force: true })])
  },
}
