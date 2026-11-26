'use client'

import { useState, useTransition } from 'react'
import { Delete02Icon, Add01Icon, Upload01Icon } from 'hugeicons-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils/cn'
import { addResource, deleteResource, uploadChapterMedia } from '@/actions'
import type { Resource, ResourceType } from '@/domain'

const TYPE_LABELS: Record<ResourceType, string> = {
  link: 'Lien',
  pdf: 'PDF',
  video: 'Vidéo',
  tool: 'Outil',
  article: 'Article',
  image: 'Image',
}

export function ResourceSection({ chapterId, initialResources }: { chapterId: string; initialResources: Resource[] }): React.JSX.Element {
  const [resources, setResources] = useState(initialResources)
  const [showForm, setShowForm] = useState(false)
  const [mode, setMode] = useState<'link' | 'file'>('link')
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [type, setType] = useState<ResourceType>('link')
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const resetForm = () => {
    setTitle('')
    setUrl('')
    setFile(null)
    setShowForm(false)
  }

  const handleSubmitLink = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const res = await addResource({ chapterId, title: title.trim(), url: url.trim(), type })
      if (res.success) {
        setResources((r) => [...r, res.data])
        resetForm()
      } else {
        setError(res.error)
      }
    })
  }

  const handleSubmitFile = (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    setError(null)
    startTransition(async () => {
      const formData = new FormData()
      formData.set('chapterId', chapterId)
      formData.set('title', title.trim())
      formData.set('file', file)
      const res = await uploadChapterMedia(formData)
      if (res.success) {
        setResources((r) => [...r, res.data])
        resetForm()
      } else {
        setError(res.error)
      }
    })
  }

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteResource({ resourceId: id })
      if (res.success) setResources((r) => r.filter((res) => res.id !== id))
    })
  }

  const curated = resources.filter((r) => r.isCurated)
  const userResources = resources.filter((r) => !r.isCurated)

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg text-text-primary">Pour aller plus loin</h2>
        <Button variant="ghost" size="sm" onClick={() => setShowForm((s) => !s)}>
          <Add01Icon size={16} /> Ajouter
        </Button>
      </div>

      {curated.length > 0 && (
        <div className="space-y-2">
          {curated.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 border-b border-border py-2.5">
              <a href={r.url} target="_blank" rel="noopener noreferrer nofollow" className="min-w-0 truncate text-sm text-text-secondary hover:text-purple">
                {r.title} ↗
              </a>
              <span className="shrink-0 text-xs text-text-muted">{TYPE_LABELS[r.type]}</span>
            </div>
          ))}
        </div>
      )}

      {userResources.length === 0 && !showForm && curated.length === 0 && (
        <p className="text-sm text-text-muted">Aucune ressource liée à ce chapitre.</p>
      )}

      <div className="space-y-2">
        {userResources.length > 0 && curated.length > 0 && (
          <p className="pt-2 text-xs text-text-muted">Ajoutées par toi</p>
        )}
        {userResources.map((r) => (
          <div key={r.id} className="flex items-center justify-between gap-3 border-b border-border py-2.5">
            <a href={r.url} target="_blank" rel="noopener noreferrer nofollow" className="min-w-0 truncate text-sm text-text-secondary hover:text-purple">
              {r.title} ↗
            </a>
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-xs text-text-muted">{TYPE_LABELS[r.type]}</span>
              <button onClick={() => handleDelete(r.id)} className="text-text-muted transition-colors hover:text-red" aria-label="Supprimer">
                <Delete02Icon size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
          <div className="flex gap-1 rounded-full bg-background p-1 w-fit">
            <button
              type="button"
              onClick={() => setMode('link')}
              className={cn('rounded-full px-3 py-1 text-xs font-medium transition-colors', mode === 'link' ? 'bg-frame text-frame-text' : 'text-text-secondary')}
            >
              Lien
            </button>
            <button
              type="button"
              onClick={() => setMode('file')}
              className={cn('rounded-full px-3 py-1 text-xs font-medium transition-colors', mode === 'file' ? 'bg-frame text-frame-text' : 'text-text-secondary')}
            >
              Fichier (image/vidéo)
            </button>
          </div>

          {mode === 'link' ? (
            <form onSubmit={handleSubmitLink} className="space-y-2">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre de la ressource" required />
              <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." type="url" required />
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ResourceType)}
                className="w-full rounded-full border border-border bg-background px-4 py-2 text-sm text-text-primary"
              >
                {Object.entries(TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              {error && <p className="text-sm text-red">{error}</p>}
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={resetForm}>
                  Annuler
                </Button>
                <Button type="submit" size="sm" disabled={isPending}>
                  Ajouter
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmitFile} className="space-y-2">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre du média" required />
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border-strong px-4 py-5 text-sm text-text-secondary hover:border-violet-nyx/50">
                <Upload01Icon size={16} />
                {file ? file.name : 'Choisir une image ou une vidéo (max 25 Mo)'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/ogg"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </label>
              {error && <p className="text-sm text-red">{error}</p>}
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={resetForm}>
                  Annuler
                </Button>
                <Button type="submit" size="sm" disabled={isPending || !file || !title.trim()}>
                  {isPending ? 'Envoi...' : 'Envoyer'}
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  )
}
