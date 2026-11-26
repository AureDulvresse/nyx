'use client'

import { useEffect, useRef, useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { updateChapterNotes } from '@/actions'

const SAVE_DELAY_MS = 800

type SaveState = 'idle' | 'saving' | 'saved' | 'error'

const STATE_LABEL: Record<SaveState, string> = {
  idle: '',
  saving: 'Enregistrement…',
  saved: 'Enregistré',
  error: 'Échec de l’enregistrement',
}

/** One personal note per chapter, saved automatically — writing in your own words is part of learning. */
export function ChapterNote({ chapterId, initialNote }: { chapterId: string; initialNote: string }): React.JSX.Element {
  const [note, setNote] = useState(initialNote)
  const [state, setState] = useState<SaveState>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const onChange = (value: string): void => {
    setNote(value)
    setState('saving')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      const res = await updateChapterNotes({ chapterId, notes: value })
      setState(res.success ? 'saved' : 'error')
    }, SAVE_DELAY_MS)
  }

  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="font-display text-lg text-text-primary">Ma note</h2>
        <span className={state === 'error' ? 'text-xs text-red' : 'text-xs text-text-muted'} aria-live="polite">
          {STATE_LABEL[state]}
        </span>
      </div>
      <Textarea
        value={note}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        maxLength={10_000}
        placeholder="Résume le chapitre avec tes mots, note ce qui reste flou…"
      />
    </section>
  )
}
