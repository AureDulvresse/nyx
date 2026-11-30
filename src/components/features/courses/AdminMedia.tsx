'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Upload } from 'tus-js-client'
import { Delete02Icon, HeadphonesIcon, PauseIcon, PlayIcon, Upload01Icon, Video01Icon } from 'hugeicons-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { deleteMedia } from '@/actions'
import { useToast } from '@/hooks/useToast'
import { MEDIA_RULES, MEDIA_UPLOAD_PATH, mediaKindOf } from '@/lib/media'
import type { Media, MediaTarget } from '@/domain'

// 32 MB chunks: small enough for the nginx body limit and to lose little on a flaky connection.
const CHUNK_SIZE = 32 * 1024 * 1024

function formatSize(bytes: number): string {
  return bytes >= 1024 ** 3 ? `${(bytes / 1024 ** 3).toFixed(1)} Go` : `${Math.max(1, Math.round(bytes / 1024 ** 2))} Mo`
}

type UploadState = { status: 'idle' } | { status: 'uploading' | 'paused'; percent: number } | { status: 'error'; message: string }

/** Admin-only: upload (resumable, via tusd) and delete the videos/audios of a chapter or a course. */
export function AdminMedia({ target, media }: { target: MediaTarget; media: Media[] }): React.JSX.Element {
  const router = useRouter()
  const toast = useToast()
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [state, setState] = useState<UploadState>({ status: 'idle' })
  const [toDelete, setToDelete] = useState<Media | null>(null)
  const [isDeleting, startDelete] = useTransition()
  const uploadRef = useRef<Upload | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const targetId = 'chapterId' in target ? target.chapterId : target.courseId
  const scope = 'chapterId' in target ? 'du chapitre' : 'de présentation du cours'
  const kind = file ? mediaKindOf(file.type) : null
  const tooBig = file && kind ? file.size > MEDIA_RULES[kind].maxBytes : false

  const pick = (f: File | null): void => {
    setFile(f)
    setState({ status: 'idle' })
    if (f) setTitle(f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '))
  }

  const start = (): void => {
    if (!file || !kind || tooBig || !title.trim()) return
    const upload = new Upload(file, {
      endpoint: MEDIA_UPLOAD_PATH,
      chunkSize: CHUNK_SIZE,
      retryDelays: [0, 2000, 5000, 10000, 20000],
      // Same file + same chapter or course → resume where the previous attempt stopped.
      fingerprint: async (f) => `nyx-media:${targetId}:${f.name}:${f.size}:${f.lastModified}`,
      removeFingerprintOnSuccess: true,
      metadata: { ...target, kind, title: title.trim(), filename: file.name, filetype: file.type },
      onProgress: (sent, total) => setState({ status: 'uploading', percent: Math.round((sent / total) * 100) }),
      onError: (error) => {
        const body = (error as { originalResponse?: { getBody: () => string } }).originalResponse?.getBody()
        let message = 'Upload interrompu. Réessaie : il reprendra où il s’est arrêté.'
        try {
          message = (JSON.parse(body ?? '') as { message?: string }).message ?? message
        } catch {
          // Non-JSON body (network error): keep the generic message.
        }
        setState({ status: 'error', message })
      },
      onSuccess: () => {
        setState({ status: 'idle' })
        setFile(null)
        setTitle('')
        if (inputRef.current) inputRef.current.value = ''
        toast.success('Média ajouté.')
        router.refresh()
      },
    })
    uploadRef.current = upload
    setState({ status: 'uploading', percent: 0 })
    void upload.findPreviousUploads().then((previous) => {
      if (previous[0]) upload.resumeFromPreviousUpload(previous[0])
      upload.start()
    })
  }

  const pause = (): void => {
    void uploadRef.current?.abort()
    setState((s) => (s.status === 'uploading' ? { status: 'paused', percent: s.percent } : s))
  }

  const resume = (): void => {
    uploadRef.current?.start()
    setState((s) => (s.status === 'paused' ? { status: 'uploading', percent: s.percent } : s))
  }

  const busy = state.status === 'uploading' || state.status === 'paused'

  return (
    <section className="rounded-2xl border border-dashed border-border-strong p-4 md:p-5" aria-label={`Gestion des médias ${scope}`}>
      <p className="font-display text-sm">Médias {scope} (admin)</p>
      <p className="mt-1 text-xs text-text-muted">
        Vidéo : {MEDIA_RULES.video.label}. Audio : {MEDIA_RULES.audio.label}. Upload reprenable en cas de coupure.
      </p>

      {media.length > 0 && (
        <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-surface">
          {media.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
              {m.kind === 'video' ? <Video01Icon size={16} className="shrink-0 text-blue" /> : <HeadphonesIcon size={16} className="shrink-0 text-teal" />}
              <span className="min-w-0 flex-1 truncate">{m.title}</span>
              <span className="shrink-0 text-xs tabular-nums text-text-muted">{formatSize(m.size)}</span>
              <button type="button" aria-label={`Supprimer ${m.title}`} onClick={() => setToDelete(m)} className="text-text-muted hover:text-red">
                <Delete02Icon size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 space-y-3">
        <input
          ref={inputRef}
          type="file"
          accept={[...MEDIA_RULES.video.types, ...MEDIA_RULES.audio.types].join(',')}
          disabled={busy}
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-text-secondary file:mr-3 file:rounded-full file:border-0 file:bg-surface-raised file:px-4 file:py-2 file:text-sm file:text-text-primary"
        />
        {file && (
          <>
            {!kind && <p className="text-xs text-red">Format non pris en charge ({file.type || 'inconnu'}).</p>}
            {tooBig && kind && <p className="text-xs text-red">Fichier trop volumineux : {MEDIA_RULES[kind].label}.</p>}
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre affiché aux apprenants" maxLength={150} disabled={busy} />
          </>
        )}

        {busy && (
          <div className="space-y-1.5">
            <Progress value={state.percent} />
            <p className="text-xs tabular-nums text-text-muted">
              {state.status === 'paused' ? 'En pause' : 'Envoi'} — {state.percent} % de {file ? formatSize(file.size) : ''}
            </p>
          </div>
        )}
        {state.status === 'error' && <p className="rounded-xl bg-coral px-3 py-2 text-xs text-red">{state.message}</p>}

        <div className="flex flex-wrap gap-2">
          {state.status === 'uploading' ? (
            <Button size="sm" variant="secondary" onClick={pause}>
              <PauseIcon size={14} /> Pause
            </Button>
          ) : state.status === 'paused' ? (
            <Button size="sm" onClick={resume}>
              <PlayIcon size={14} /> Reprendre
            </Button>
          ) : (
            <Button size="sm" onClick={start} disabled={!file || !kind || tooBig || !title.trim()}>
              <Upload01Icon size={14} /> {state.status === 'error' ? 'Réessayer' : 'Envoyer'}
            </Button>
          )}
        </div>
      </div>

      {toDelete && (
        <Dialog open onOpenChange={(open) => !open && setToDelete(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-display">Supprimer « {toDelete.title} » ?</DialogTitle>
              <DialogDescription>Le fichier est effacé du serveur ; les apprenants ne pourront plus le lire.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setToDelete(null)}>
                Annuler
              </Button>
              <Button
                variant="destructive"
                disabled={isDeleting}
                onClick={() =>
                  startDelete(async () => {
                    const res = await deleteMedia({ mediaId: toDelete.id })
                    setToDelete(null)
                    if (!res.success) toast.error(res.error)
                    else {
                      toast.success('Média supprimé.')
                      router.refresh()
                    }
                  })
                }
              >
                Supprimer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}
