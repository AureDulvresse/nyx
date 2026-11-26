'use client'

import Link from 'next/link'
import { CheckmarkCircle02Icon } from 'hugeicons-react'
import { FlashCard } from './FlashCard'
import { Button, buttonVariants } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useFlashcardReview } from '@/hooks/useFlashcardReview'
import { useKeydown } from '@/hooks/useKeydown'
import type { Flashcard, SM2Quality } from '@/domain'

// Anki-style 4-point scale mapped onto SM-2 qualities; keys 1–4.
const QUALITY_BUTTONS: {
  key: string
  quality: SM2Quality
  label: string
  hint: string
  tone: string
}[] = [
  { key: '1', quality: 0, label: 'Oublié', hint: 'revient tout de suite', tone: 'text-red' },
  { key: '2', quality: 3, label: 'Difficile', hint: 'avec effort', tone: 'text-orange' },
  { key: '3', quality: 4, label: 'Bien', hint: 'après réflexion', tone: 'text-text-primary' },
  { key: '4', quality: 5, label: 'Facile', hint: 'immédiat', tone: 'text-green' },
]

function Kbd({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <kbd className="rounded border border-border px-1.5 font-mono text-[11px]">{children}</kbd>
}

export function ReviewSession({ cards, deckTitles }: { cards: Flashcard[]; deckTitles: Record<string, string> }): React.JSX.Element {
  const { current, total, reviewed, flipped, flip, grade, isPending, error } = useFlashcardReview(cards)

  useKeydown((e) => {
    if (!current || isPending) return

    if (e.key === ' ' || e.key === 'Enter') {
      // Let Enter/Space activate another focused control (e.g. a rating button) natively.
      const target = e.target as HTMLElement | null
      if (target?.closest('button, a') && !target.closest('[data-flashcard]')) return
      e.preventDefault()
      flip()
      return
    }

    if (!flipped) return
    const button = QUALITY_BUTTONS.find((b) => b.key === e.key)
    if (button) {
      e.preventDefault()
      grade(button.quality)
    }
  }, total > 0)

  if (!current) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-surface p-12 text-center">
        <CheckmarkCircle02Icon size={32} className="text-green" aria-hidden />
        <p className="font-display text-3xl text-text-primary" role="status">
          {total > 0 ? 'Session terminée !' : 'Aucune carte à réviser'}
        </p>
        <p className="text-text-secondary">
          {total > 0
            ? 'Les prochaines cartes reviendront juste avant que tu ne les oublies.'
            : 'Toutes les cartes sont à jour.'}
        </p>
        <Link href="/" className={buttonVariants({ variant: 'secondary', className: 'mt-4' })}>
          Retour à Aujourd&apos;hui
        </Link>
      </div>
    )
  }

  const percentage = total > 0 ? Math.round((reviewed / total) * 100) : 0

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="w-full">
        <div className="mb-2 flex justify-between text-sm text-text-muted">
          <span>
            Carte <span className="font-medium text-text-primary">{reviewed + 1}</span> / {total}
          </span>
          <span>{percentage}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Progression de la session"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={reviewed}
        >
          <Progress value={percentage} className="h-1.5" />
        </div>
      </div>

      <FlashCard card={current} deckTitle={deckTitles[current.deck] ?? current.deck} flipped={flipped} onFlip={flip} />

      {flipped ? (
        <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Évalue ta réponse">
          {QUALITY_BUTTONS.map((b) => (
            <button
              key={b.quality}
              type="button"
              disabled={isPending}
              onClick={() => grade(b.quality)}
              aria-keyshortcuts={b.key}
              className="flex flex-col items-center gap-1 rounded-2xl border border-border bg-surface px-3 py-3 transition-colors hover:border-border-strong disabled:opacity-50"
            >
              <span className={`text-sm font-medium ${b.tone}`}>{b.label}</span>
              <span className="text-[11px] text-text-muted">
                <Kbd>{b.key}</Kbd> {b.hint}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <Button size="lg" onClick={flip} aria-keyshortcuts="Space Enter">
          Voir la réponse
        </Button>
      )}

      {error && (
        <p role="alert" className="text-sm text-red">
          {error}
        </p>
      )}

      <p className="hidden items-center gap-2 text-xs text-text-muted sm:flex">
        <Kbd>Espace</Kbd> / <Kbd>Entrée</Kbd> retourner · <Kbd>1</Kbd>–<Kbd>4</Kbd> noter
      </p>
    </div>
  )
}
