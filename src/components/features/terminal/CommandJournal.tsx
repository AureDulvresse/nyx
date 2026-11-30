'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CommandLineIcon } from 'hugeicons-react'
import { getCommandLog, verifyTPStepCommands } from '@/actions'
import type { CommandLogEntry } from '@/domain'

export function CommandJournal({
  sessionId,
  tpId,
}: {
  sessionId: string
  tpId?: string
}): React.JSX.Element | null {
  const router = useRouter()
  const [entries, setEntries] = useState<CommandLogEntry[]>([])
  const isLoading = useRef(false)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      if (isLoading.current) return
      isLoading.current = true
      try {
        if (tpId) {
          const result = await verifyTPStepCommands({ sessionId, tpId })
          if (cancelled) return
          if (!result.success) {
            console.error('[CommandJournal] Failed to verify TP commands:', result.error)
            return
          }
          setEntries(result.data.entries)
          if (result.data.completedStepIndexes.length > 0) router.refresh()
        } else {
          const result = await getCommandLog({ sessionId })
          if (cancelled) return
          if (!result.success) {
            console.error('[CommandJournal] Failed to load commands:', result.error)
            return
          }
          setEntries(result.data)
        }
      } catch (error) {
        if (!cancelled) console.error('[CommandJournal] Failed to load commands:', error)
      } finally {
        isLoading.current = false
      }
    }

    load()
    const interval = setInterval(load, 4000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [router, sessionId, tpId])

  if (entries.length === 0) return null

  return (
    <details className="rounded-lg border border-border bg-surface">
      <summary className="flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm font-medium text-text-primary">
        <CommandLineIcon size={16} className="text-text-secondary" />
        Journal des commandes ({entries.length})
      </summary>
      <div className="max-h-96 space-y-3 overflow-y-auto border-t border-border px-4 py-3 font-mono text-xs">
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            <div className="flex flex-wrap gap-x-2">
              <span className="shrink-0 text-text-secondary">{new Date(entry.executedAt).toLocaleTimeString('fr-FR')}</span>
              <span className="text-green">$</span>
              <span className="break-all text-text-primary">{entry.command}</span>
              {entry.exitCode !== null && (
                <span className={entry.exitCode === 0 ? 'text-green' : 'text-red'}>
                  code {entry.exitCode}
                </span>
              )}
            </div>
            {entry.output && (
              <pre className="max-h-40 overflow-auto whitespace-pre-wrap wrap-break-word rounded-lg bg-code-bg p-2 text-code-text">
                {entry.output}
              </pre>
            )}
          </div>
        ))}
      </div>
    </details>
  )
}
