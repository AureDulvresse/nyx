'use client'

import { ComputerTerminal01Icon, Loading03Icon } from 'hugeicons-react'
import { Button } from '@/components/ui/button'
import { Terminal } from '@/components/features/terminal/Terminal'
import { CommandJournal } from '@/components/features/terminal/CommandJournal'
import { useTPSession } from '@/hooks/useTPSession'

export function TPShell({ tpId }: { tpId: string }): React.JSX.Element {
  const { state, sessionId, wsUrl, error, isPending, startShell, stopShell } = useTPSession(tpId)

  if (state === 'restoring' || state === 'loading') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface p-8 text-center text-text-secondary"
      >
        <Loading03Icon
          size={28}
          className="animate-[spin_1.5s_linear_infinite] text-violet-nyx motion-reduce:animate-none"
          aria-hidden="true"
        />
        <p>{state === 'restoring' ? 'Recherche d’une session TP existante…' : 'Provisionnement du terminal Kali…'}</p>
        <div className="h-1 w-full max-w-48 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-violet-nyx motion-reduce:animate-none" />
        </div>
      </div>
    )
  }

  if (state === 'idle') {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface p-8 text-center">
        <ComputerTerminal01Icon size={28} className="text-text-secondary" />
        <p className="text-text-secondary">Lance un terminal Kali pour exécuter les étapes directement.</p>
        {error && (
          <p className="text-sm text-red" role="alert">
            {error}
          </p>
        )}
        <Button disabled={isPending} onClick={startShell}>
          Lancer le terminal
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {error && (
        <p className="text-sm text-red" role="alert">
          {error}
        </p>
      )}
      <div className="h-95">
        <Terminal wsUrl={wsUrl} />
      </div>
      {sessionId && <CommandJournal sessionId={sessionId} tpId={tpId} />}
      <div className="flex justify-end">
        <Button variant="secondary" size="sm" disabled={isPending} onClick={stopShell}>
          Arrêter le terminal
        </Button>
      </div>
    </div>
  )
}
