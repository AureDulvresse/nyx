'use client'

import { useState, useCallback, useEffect, useTransition } from 'react'
import { resumeTPSession, startTPSession, stopTPSession } from '@/actions'

export type TPShellState = 'idle' | 'loading' | 'restoring' | 'active'

const MIN_LOADING_DURATION_MS = 1200

async function keepLoadingVisibleSince(startedAt: number): Promise<void> {
  const remaining = MIN_LOADING_DURATION_MS - (Date.now() - startedAt)
  if (remaining > 0) {
    await new Promise<void>((resolve) => setTimeout(resolve, remaining))
  }
}

export interface TPSessionState {
  state: TPShellState
  sessionId: string | null
  wsUrl: string | null
  error: string | null
  isPending: boolean
  startShell: () => void
  stopShell: () => void
}

export function useTPSession(tpId: string): TPSessionState {
  const [state, setState] = useState<TPShellState>('restoring')
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [wsUrl, setWsUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, start] = useTransition()

  useEffect(() => {
    let cancelled = false
    const loadingStartedAt = Date.now()
    start(async () => {
      try {
        const result = await resumeTPSession({ tpId })
        await keepLoadingVisibleSince(loadingStartedAt)
        if (cancelled) return
        if (!result.success) {
          setError(result.error)
          setState('idle')
          return
        }
        if (!result.data) {
          setState('idle')
          return
        }

        setSessionId(result.data.sessionId)
        setWsUrl(result.data.wsUrl)
        setState('active')
      } catch (error) {
        await keepLoadingVisibleSince(loadingStartedAt)
        if (cancelled) return
        console.error('[TP] Failed to restore terminal session:', error)
        setError(
          error instanceof TypeError
            ? 'La connexion au serveur a échoué. Vérifie ta connexion puis réessaie.'
            : error instanceof Error
              ? error.message
              : 'Impossible de restaurer la session du TP.'
        )
        setState('idle')
      }
    })
    return () => {
      cancelled = true
    }
  }, [tpId, start])

  const startShell = useCallback(() => {
    const loadingStartedAt = Date.now()
    setState('loading')
    setError(null)
    start(async () => {
      try {
        const result = await startTPSession({ tpId })
        await keepLoadingVisibleSince(loadingStartedAt)
        if (result.success) {
          setSessionId(result.data.sessionId)
          setWsUrl(result.data.wsUrl)
          setState('active')
        } else {
          setError(result.error)
          setState('idle')
        }
      } catch (error) {
        await keepLoadingVisibleSince(loadingStartedAt)
        console.error('[TP] Failed to start terminal session:', error)
        setError(
          error instanceof TypeError
            ? 'La connexion au serveur a échoué. Vérifie ta connexion puis réessaie.'
            : error instanceof Error
              ? error.message
              : 'Impossible de démarrer le terminal du TP.'
        )
        setState('idle')
      }
    })
  }, [tpId])

  const stopShell = useCallback(() => {
    if (!sessionId) return
    setError(null)
    start(async () => {
      try {
        const result = await stopTPSession({ sessionId })
        if (!result.success) {
          setError(result.error)
          return
        }
        setSessionId(null)
        setWsUrl(null)
        setState('idle')
      } catch (error) {
        console.error('[TP] Failed to stop terminal session:', error)
        setError(
          error instanceof TypeError
            ? 'La connexion au serveur a échoué. Réessaie dans un instant.'
            : error instanceof Error
              ? error.message
              : 'Impossible d’arrêter le terminal du TP.'
        )
      }
    })
  }, [sessionId])

  return { state, sessionId, wsUrl, error, isPending, startShell, stopShell }
}
