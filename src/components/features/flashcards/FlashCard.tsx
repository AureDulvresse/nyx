'use client'

import { cn } from '@/lib/utils/cn'
import type { Flashcard } from '@/domain'

export function FlashCard({
  card,
  deckTitle,
  flipped,
  onFlip,
}: {
  card: Flashcard
  deckTitle: string
  flipped: boolean
  onFlip: () => void
}): React.JSX.Element {
  const fromMistake = card.contentKey?.startsWith('mistake:') ?? false
  return (
    <button
      type="button"
      onClick={onFlip}
      data-flashcard
      aria-label={flipped ? 'Réponse affichée — cliquer pour revoir la question' : 'Retourner la carte pour voir la réponse'}
      className={cn(
        'flex min-h-80 w-full flex-col rounded-3xl border p-8 text-left transition-colors md:p-10',
        flipped ? 'border-violet-nyx/40 bg-surface-raised' : 'border-border bg-surface hover:border-border-strong'
      )}
    >
      <span className="flex items-center justify-between gap-3 text-xs text-text-muted">
        <span className="truncate">{deckTitle}</span>
        {fromMistake && <span className="shrink-0 text-orange">Erreur passée</span>}
      </span>
      <span className="flex flex-1 flex-col justify-center py-8">
        <span className="font-display text-2xl leading-snug text-text-primary md:text-[1.75rem]">{card.front}</span>
        {/* aria-live so screen readers hear the answer when the card flips. */}
        <span aria-live="polite">
          {flipped && (
            <span className="mt-6 block whitespace-pre-line border-t border-border pt-6 text-base leading-relaxed text-text-secondary">
              {card.back}
            </span>
          )}
        </span>
      </span>
      {!flipped && (
        <span className="text-xs text-text-muted">
          Formule ta réponse dans ta tête, puis <kbd className="rounded border border-border px-1.5 font-mono">Espace</kbd> pour vérifier.
        </span>
      )}
    </button>
  )
}
