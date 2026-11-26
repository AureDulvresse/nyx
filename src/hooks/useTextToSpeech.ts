'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { splitTextForSpeech } from '@/lib/utils/speech.utils'

export type SpeechStatus = 'idle' | 'loading' | 'playing' | 'paused'

export interface TextToSpeechState {
  status: SpeechStatus
  /** Index of the passage being read, and the passage count. */
  index: number
  total: number
  /** The passage being read, to show it on screen. */
  currentText: string | null
  error: string | null
  speak: (text: string) => void
  pause: () => void
  resume: () => void
  stop: () => void
  previous: () => void
  next: () => void
}

// Audio d'avance maximum avant de demander le morceau suivant : assez pour ne jamais créer de blanc,
// sans charger tout un chapitre décodé en mémoire.
const BUFFER_AHEAD_SECONDS = 25
// Au-delà, Piper est probablement indisponible : on arrête plutôt que de sauter tout le chapitre.
const MAX_CONSECUTIVE_FAILURES = 3

async function synthesize(text: string, signal: AbortSignal): Promise<ArrayBuffer> {
  const response = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
    signal,
  })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? 'Synthèse vocale indisponible.')
  }
  return response.arrayBuffer()
}

async function synthesizeWithRetry(text: string, signal: AbortSignal): Promise<ArrayBuffer> {
  try {
    return await synthesize(text, signal)
  } catch (e) {
    if (signal.aborted) throw e
    return synthesize(text, signal)
  }
}

// Lecture via Piper (voix neuronale locale) + Web Audio API : chaque morceau est programmé pour
// démarrer exactement à la fin du précédent (lecture continue, sans blanc), et le morceau suivant
// est synthétisé pendant que le précédent est lu. Un morceau en échec est sauté, pas la lecture.
export function useTextToSpeech(): TextToSpeechState {
  const [status, setStatus] = useState<SpeechStatus>('idle')
  const [index, setIndex] = useState(0)
  const [chunks, setChunks] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const ctxRef = useRef<AudioContext | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const chunksRef = useRef<string[]>([])
  const indexRef = useRef(0)

  const halt = useCallback((): void => {
    abortRef.current?.abort()
    abortRef.current = null
    void ctxRef.current?.close().catch(() => undefined)
    ctxRef.current = null
  }, [])

  const stop = useCallback((): void => {
    halt()
    setStatus('idle')
    setIndex(0)
    indexRef.current = 0
  }, [halt])

  useEffect(() => halt, [halt])

  const playFrom = useCallback(
    (from: number): void => {
      halt()
      setError(null)
      const all = chunksRef.current
      if (from < 0 || from >= all.length) {
        stop()
        return
      }

      // Créé dans le clic : le navigateur autorise alors la lecture audio sans autre geste.
      const ctx = new AudioContext()
      const controller = new AbortController()
      ctxRef.current = ctx
      abortRef.current = controller
      indexRef.current = from
      setIndex(from)
      setStatus('loading')

      const run = async (): Promise<void> => {
        let nextStart = 0
        let failures = 0
        let started = false
        const prefetch = (i: number): Promise<ArrayBuffer | null> =>
          synthesizeWithRetry(all[i], controller.signal).catch(() => null)
        let pending = prefetch(from)

        for (let i = from; i < all.length; i++) {
          const bytes = await pending
          if (controller.signal.aborted) return
          if (i + 1 < all.length) pending = prefetch(i + 1)

          const buffer = bytes ? await ctx.decodeAudioData(bytes).catch(() => null) : null
          if (controller.signal.aborted) return
          if (!buffer) {
            failures++
            if (failures >= MAX_CONSECUTIVE_FAILURES) throw new Error('La synthèse vocale (Piper) ne répond plus.')
            continue
          }
          failures = 0

          const source = ctx.createBufferSource()
          source.buffer = buffer
          source.connect(ctx.destination)
          const startAt = Math.max(nextStart, ctx.currentTime + 0.05)
          source.start(startAt)
          nextStart = startAt + buffer.duration
          const position = i
          // Le passage affiché suit l'audio réellement entendu, pas la synthèse en avance.
          window.setTimeout(
            () => {
              if (controller.signal.aborted) return
              indexRef.current = position
              setIndex(position)
            },
            Math.max(0, (startAt - ctx.currentTime) * 1000)
          )
          source.onended = () => {
            if (controller.signal.aborted) return
            if (position === all.length - 1) stop()
          }
          if (!started) {
            started = true
            setStatus((s) => (s === 'loading' ? 'playing' : s))
          }

          // N'avance pas trop : attend que le tampon audio redescende sous le seuil.
          while (nextStart - ctx.currentTime > BUFFER_AHEAD_SECONDS) {
            await new Promise((resolve) => setTimeout(resolve, 1000))
            if (controller.signal.aborted) return
          }
        }
      }

      run().catch((e: unknown) => {
        if (controller.signal.aborted) return
        setError(e instanceof Error ? e.message : 'Lecture audio impossible.')
        stop()
      })
    },
    [halt, stop]
  )

  const speak = useCallback(
    (text: string): void => {
      const all = splitTextForSpeech(text)
      chunksRef.current = all
      setChunks(all)
      if (all.length > 0) playFrom(0)
    },
    [playFrom]
  )

  const pause = useCallback((): void => {
    const ctx = ctxRef.current
    if (!ctx) return
    void ctx.suspend().then(() => setStatus('paused'))
  }, [])

  const resume = useCallback((): void => {
    const ctx = ctxRef.current
    if (!ctx) return
    void ctx.resume().then(() => setStatus('playing'))
  }, [])

  const previous = useCallback((): void => playFrom(Math.max(0, indexRef.current - 1)), [playFrom])
  const next = useCallback((): void => playFrom(indexRef.current + 1), [playFrom])

  return {
    status,
    index,
    total: chunks.length,
    currentText: status === 'idle' ? null : (chunks[index] ?? null),
    error,
    speak,
    pause,
    resume,
    stop,
    previous,
    next,
  }
}
