'use client'

import {
  HeadphonesIcon,
  PauseIcon,
  PlayIcon,
  StopIcon,
  Loading03Icon,
  NextIcon,
  PreviousIcon,
} from 'hugeicons-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useTextToSpeech } from '@/hooks/useTextToSpeech'
import { useKeydown } from '@/hooks/useKeydown'

function ControlButton({
  label,
  shortcut,
  onClick,
  disabled,
  primary = false,
  children,
}: {
  label: string
  shortcut?: string
  onClick: () => void
  disabled?: boolean
  primary?: boolean
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          aria-label={label}
          aria-keyshortcuts={shortcut}
          className={
            primary
              ? 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-nyx text-white transition-colors hover:bg-purple disabled:opacity-50'
              : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-frame-muted transition-colors hover:bg-frame-raised hover:text-frame-text disabled:opacity-40'
          }
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent>{shortcut ? `${label} (${shortcut === 'Space' ? 'Espace' : 'Échap'})` : label}</TooltipContent>
    </Tooltip>
  )
}

/**
 * "Écouter ce chapitre": the start button sits in the chapter header; once playing, a compact
 * player stays pinned to the bottom of the screen so pause/skip are always one tap away while scrolling.
 */
export function ReadAloudButton({ text }: { text: string }): React.JSX.Element {
  const { status, index, total, currentText, error, speak, pause, resume, stop, previous, next } = useTextToSpeech()
  const active = status !== 'idle'

  useKeydown((e) => {
    // Space on a focused button already clicks it, and Escape belongs to an open dialog first.
    if ((e.target as HTMLElement | null)?.closest('button, a, [role="dialog"]')) return
    if (document.querySelector('[role="dialog"], [aria-modal="true"]')) return
    if (e.key === ' ') {
      e.preventDefault()
      if (status === 'playing') pause()
      else if (status === 'paused') resume()
    } else if (e.key === 'Escape') stop()
  }, active)

  return (
    <TooltipProvider delayDuration={300}>
      {!active ? (
        <Button type="button" variant="secondary" size="sm" onClick={() => speak(text)}>
          <HeadphonesIcon size={15} aria-hidden /> Écouter ce chapitre
        </Button>
      ) : (
        <span className="flex items-center gap-1.5 text-xs font-medium text-purple">
          <HeadphonesIcon size={14} aria-hidden /> Lecture en cours
        </span>
      )}
      {error && <p className="mt-2 text-xs text-red">{error}</p>}

      {active && (
        <div
          role="region"
          aria-label="Lecture audio du chapitre"
          className="fixed inset-x-3 bottom-24 z-40 mx-auto max-w-2xl rounded-3xl bg-frame p-3 shadow-2xl ring-1 ring-frame-raised md:bottom-6 print:hidden"
        >
          <div className="flex items-center gap-2">
            <ControlButton label="Passage précédent" onClick={previous} disabled={index === 0 || status === 'loading'}>
              <PreviousIcon size={17} />
            </ControlButton>
            <ControlButton
              label={status === 'playing' ? 'Pause' : 'Reprendre'}
              shortcut="Space"
              primary
              disabled={status === 'loading'}
              onClick={status === 'playing' ? pause : resume}
            >
              {status === 'loading' ? (
                <Loading03Icon size={18} className="animate-spin" />
              ) : status === 'playing' ? (
                <PauseIcon size={18} />
              ) : (
                <PlayIcon size={18} />
              )}
            </ControlButton>
            <ControlButton label="Passage suivant" onClick={next} disabled={index >= total - 1 || status === 'loading'}>
              <NextIcon size={17} />
            </ControlButton>

            <div className="min-w-0 flex-1 px-2">
              <p className="line-clamp-2 text-xs leading-snug text-frame-text" aria-live="off">
                {status === 'loading' ? 'Préparation de la voix…' : currentText}
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <div
                  className="h-1 flex-1 overflow-hidden rounded-full bg-frame-raised"
                  role="progressbar"
                  aria-label="Progression de la lecture"
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={index + 1}
                >
                  <div className="h-full bg-violet-nyx transition-[width] duration-500" style={{ width: `${((index + 1) / Math.max(1, total)) * 100}%` }} />
                </div>
                <span className="shrink-0 text-[10px] tabular-nums text-frame-muted">
                  {index + 1}/{total}
                </span>
              </div>
            </div>

            <ControlButton label="Arrêter la lecture" shortcut="Escape" onClick={stop}>
              <StopIcon size={17} />
            </ControlButton>
          </div>
        </div>
      )}
    </TooltipProvider>
  )
}
