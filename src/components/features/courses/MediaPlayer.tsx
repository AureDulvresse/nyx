'use client'

import { useEffect, useRef, useState } from 'react'
import { HeadphonesIcon, Video01Icon } from 'hugeicons-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils/cn'
import type { Media, MediaKind } from '@/domain'

const SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const
const positionKey = (id: string): string => `nyx-media-position:${id}`

function readPosition(id: string): number {
  try {
    return Number(localStorage.getItem(positionKey(id))) || 0
  } catch {
    return 0
  }
}

function savePosition(id: string, seconds: number): void {
  try {
    localStorage.setItem(positionKey(id), String(Math.floor(seconds)))
  } catch {
    // Storage blocked (private mode): resuming is a convenience, not a requirement.
  }
}

/** One <video>/<audio> element that resumes where the learner stopped and remembers its speed. */
function Player({ media }: { media: Media }): React.JSX.Element {
  const ref = useRef<HTMLVideoElement & HTMLAudioElement>(null)
  const [speed, setSpeed] = useState<number>(1)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let lastSave = 0
    const restore = (): void => {
      const at = readPosition(media.id)
      // Don't resume into the last seconds: starting on the end card is confusing.
      if (at > 5 && at < el.duration - 10) el.currentTime = at
    }
    const track = (): void => {
      if (el.currentTime - lastSave >= 5 || el.currentTime < lastSave) {
        lastSave = el.currentTime
        savePosition(media.id, el.currentTime)
      }
    }
    const ended = (): void => savePosition(media.id, 0)
    el.addEventListener('loadedmetadata', restore)
    el.addEventListener('timeupdate', track)
    el.addEventListener('pause', track)
    el.addEventListener('ended', ended)
    return () => {
      el.removeEventListener('loadedmetadata', restore)
      el.removeEventListener('timeupdate', track)
      el.removeEventListener('pause', track)
      el.removeEventListener('ended', ended)
    }
  }, [media.id])

  const changeSpeed = (value: number): void => {
    setSpeed(value)
    if (ref.current) ref.current.playbackRate = value
  }

  const src = `/media/${media.id}`
  return (
    <div className="space-y-3">
      {media.kind === 'video' ? (
        <video ref={ref} src={src} controls preload="metadata" playsInline className="aspect-video w-full rounded-2xl bg-code-bg">
          Ton navigateur ne peut pas lire cette vidéo.
        </video>
      ) : (
        <audio ref={ref} src={src} controls preload="metadata" className="w-full">
          Ton navigateur ne peut pas lire cet audio.
        </audio>
      )}
      <div className="flex flex-wrap items-center gap-1.5 text-xs" role="group" aria-label="Vitesse de lecture">
        <span className="mr-1 text-text-muted">Vitesse</span>
        {SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => changeSpeed(s)}
            aria-pressed={speed === s}
            className={cn(
              'rounded-full px-2.5 py-1 tabular-nums transition-colors',
              speed === s ? 'bg-frame text-frame-text' : 'bg-surface-raised text-text-secondary hover:text-text-primary'
            )}
          >
            {s}×
          </button>
        ))}
      </div>
    </div>
  )
}

function TrackList({ items }: { items: Media[] }): React.JSX.Element {
  const [current, setCurrent] = useState(items[0].id)
  const selected = items.find((m) => m.id === current) ?? items[0]
  return (
    <div className="space-y-3">
      {items.length > 1 && (
        <ol className="flex flex-wrap gap-2">
          {items.map((m, i) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => setCurrent(m.id)}
                aria-current={m.id === selected.id}
                className={cn(
                  'rounded-xl border px-3 py-1.5 text-left text-sm transition-colors',
                  m.id === selected.id ? 'border-violet-nyx/50 bg-lavender text-purple' : 'border-border text-text-secondary hover:border-border-strong'
                )}
              >
                <span className="text-text-muted">{i + 1}. </span>
                {m.title}
              </button>
            </li>
          ))}
        </ol>
      )}
      {items.length === 1 && <p className="text-sm font-medium">{selected.title}</p>}
      {/* key: a new element per track, so position tracking never mixes two files. */}
      <Player key={selected.id} media={selected} />
    </div>
  )
}

const TAB: Record<MediaKind, { label: string; icon: typeof Video01Icon }> = {
  video: { label: 'Vidéo', icon: Video01Icon },
  audio: { label: 'Audio', icon: HeadphonesIcon },
}

/**
 * Video/audio tracks grouped in tabs. On a chapter: another way through it, above the text. On a
 * course: its presentation, before starting.
 */
export function MediaPlayer({ media, variant = 'chapter' }: { media: Media[]; variant?: 'chapter' | 'course' }): React.JSX.Element | null {
  const kinds = (['video', 'audio'] as const).filter((k) => media.some((m) => m.kind === k))
  if (kinds.length === 0) return null
  const formats = kinds.map((k) => TAB[k].label.toLowerCase()).join(' et en ')
  const heading = variant === 'course' ? `Présentation du cours en ${formats}` : `Ce chapitre existe aussi en ${formats}`

  return (
    <section className="rounded-2xl border border-border bg-surface-raised/50 p-4 md:p-5" aria-label={heading}>
      <Tabs defaultValue={kinds[0]} className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-sm">{heading}</p>
          {kinds.length > 1 && (
            <TabsList className="rounded-xl bg-surface p-1">
              {kinds.map((k) => {
                const Icon = TAB[k].icon
                return (
                  <TabsTrigger key={k} value={k} className="gap-1.5 rounded-lg px-3 data-[state=active]:bg-lavender data-[state=active]:text-purple">
                    <Icon size={15} /> {TAB[k].label}
                  </TabsTrigger>
                )
              })}
            </TabsList>
          )}
        </div>
        {kinds.map((k) => (
          <TabsContent key={k} value={k}>
            <TrackList items={media.filter((m) => m.kind === k)} />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}
