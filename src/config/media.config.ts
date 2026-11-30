import path from 'node:path'

// Server-only. Getters (not plain values): server.ts imports config before Next loads the .env files.
export const mediaConfig = {
  /** Directory shared with the tusd container (its -upload-dir). */
  get dir(): string {
    return process.env.MEDIA_DIR ?? path.join(process.cwd(), 'storage', 'media')
  },
  /** Where server.ts forwards /media-upload/* (tus protocol). */
  get tusdUrl(): string {
    return process.env.TUSD_URL ?? 'http://localhost:1080'
  },
}
