'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  BookOpen01Icon,
  Cancel01Icon,
  DocumentValidationIcon as ChapterIcon,
  IncognitoIcon as LabIcon,
  Loading03Icon,
  Search01Icon,
  SourceCodeSquareIcon as CheatIcon,
} from 'hugeicons-react'
import { globalSearch } from '@/actions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils/cn'
import type { SearchResultItem, SearchResultType } from '@/domain'

const MIN_QUERY_LENGTH = 2
const RESULTS_ID = 'nyx-search-results'

const TYPE_ICON: Record<SearchResultType, React.ComponentType<{ size?: number; className?: string }>> = {
  course: BookOpen01Icon,
  chapter: ChapterIcon,
  cheat: CheatIcon,
  lab: LabIcon,
}

const TYPE_LABEL: Record<SearchResultType, string> = {
  course: 'Cours',
  chapter: 'Chapitre',
  cheat: 'Mémo',
  lab: 'Lab',
}

export function CommandPalette(): React.JSX.Element {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (!event.repeat && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((previous) => !previous)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const close = useCallback(() => setOpen(false), [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Rechercher dans Nyx (Ctrl K)"
        aria-haspopup="dialog"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full px-2.5 py-1.5 text-sm text-frame-muted transition-colors hover:bg-frame-raised hover:text-frame-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-nyx"
      >
        <Search01Icon size={17} aria-hidden />
        <kbd className="hidden rounded border border-frame-raised px-1.5 py-0.5 font-sans text-[10px] lg:inline">Ctrl K</kbd>
      </button>
      {open && <CommandPaletteDialog onClose={close} />}
    </Dialog>
  )
}

function CommandPaletteDialog({ onClose }: { onClose: () => void }): React.JSX.Element {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResultItem[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const requestId = useRef(0)
  const router = useRouter()
  const hasQuery = query.trim().length >= MIN_QUERY_LENGTH

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const currentRequestId = ++requestId.current
    if (query.trim().length < MIN_QUERY_LENGTH) return

    const timeout = window.setTimeout(async () => {
      try {
        const result = await globalSearch({ query: query.trim() })
        if (requestId.current !== currentRequestId) return
        if (!result.success) {
          setResults([])
          setSearchError(result.error)
          return
        }
        setResults(result.data)
        setActiveIndex(0)
      } catch (error) {
        if (requestId.current !== currentRequestId) return
        console.error('[CommandPalette] Search failed:', error)
        setResults([])
        setSearchError('La recherche est momentanément indisponible. Réessaie.')
      } finally {
        if (requestId.current === currentRequestId) setIsSearching(false)
      }
    }, 180)

    return () => {
      window.clearTimeout(timeout)
      if (requestId.current === currentRequestId) requestId.current += 1
    }
  }, [query])

  const handleQueryChange = (value: string): void => {
    requestId.current += 1
    setQuery(value)
    setResults([])
    setActiveIndex(0)
    setSearchError(null)
    setIsSearching(value.trim().length >= MIN_QUERY_LENGTH)
  }

  const navigateTo = (href: string): void => {
    onClose()
    router.push(href)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'ArrowDown' && results.length > 0) {
      event.preventDefault()
      setActiveIndex((index) => Math.min(index + 1, results.length - 1))
    } else if (event.key === 'ArrowUp' && results.length > 0) {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault()
      navigateTo(results[activeIndex].href)
    }
  }

  return (
    <DialogContent
      showCloseButton={false}
      className="top-[12vh] max-h-[76vh] translate-y-0 gap-0 overflow-hidden rounded-3xl border-border bg-surface p-0 shadow-2xl sm:top-[14vh] sm:max-w-2xl"
    >
      <DialogTitle className="sr-only">Rechercher dans Nyx</DialogTitle>
      <DialogDescription className="sr-only">
        Recherche parmi les cours, chapitres, commandes et laboratoires. Utilise les flèches pour naviguer dans les résultats.
      </DialogDescription>

      <div className="border-b border-border p-3 sm:p-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 transition-colors focus-within:border-violet-nyx/50 focus-within:ring-2 focus-within:ring-violet-nyx/15">
          <Search01Icon size={19} className="shrink-0 text-purple" aria-hidden />
          <input
            ref={inputRef}
            id="nyx-global-search"
            role="combobox"
            aria-label="Rechercher dans Nyx"
            aria-autocomplete="list"
            aria-expanded={results.length > 0}
            aria-controls={results.length > 0 ? RESULTS_ID : undefined}
            aria-activedescendant={results[activeIndex] ? `${RESULTS_ID}-${activeIndex}` : undefined}
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Cours, chapitres, commandes, labs…"
            className="h-12 min-w-0 flex-1 border-0 bg-transparent text-base text-text-primary shadow-none outline-none placeholder:text-text-muted focus:border-0 focus:outline-none focus:ring-0"
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Effacer la recherche"
              onClick={() => handleQueryChange('')}
              className="h-8 w-8 shrink-0 rounded-full"
            >
              <Cancel01Icon size={16} aria-hidden />
            </Button>
          )}
          <DialogClose asChild>
            <button
              type="button"
              aria-label="Fermer la recherche"
              className="hidden shrink-0 rounded-md border border-border px-2 py-1 font-mono text-[10px] text-text-muted transition-colors hover:bg-surface-raised hover:text-text-primary sm:block"
            >
              Esc
            </button>
          </DialogClose>
        </div>
      </div>

      <div className="min-h-36 max-h-[55vh] overflow-y-auto p-2 sm:p-3">
        {!query.trim() && (
          <div className="flex min-h-48 flex-col items-center justify-center px-5 py-8 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-violet-nyx/10 text-purple">
              <Search01Icon size={22} aria-hidden />
            </span>
            <p className="mt-4 font-display text-lg font-semibold text-text-primary">Que veux-tu apprendre ?</p>
            <p className="mt-1 max-w-sm text-sm leading-relaxed text-text-secondary">
              Recherche dans les cours, les chapitres, le mémo des commandes et les labs.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Badge variant="muted">Cours</Badge>
              <Badge variant="muted">Chapitres</Badge>
              <Badge variant="muted">Commandes</Badge>
              <Badge variant="muted">Labs</Badge>
            </div>
          </div>
        )}

        {query.trim().length === 1 && (
          <p className="px-4 py-8 text-center text-sm text-text-muted">
            Saisis au moins {MIN_QUERY_LENGTH} caractères pour lancer la recherche.
          </p>
        )}

        {hasQuery && isSearching && (
          <div role="status" className="flex min-h-36 items-center justify-center gap-3 text-sm text-text-secondary">
            <Loading03Icon size={18} className="animate-spin text-purple motion-reduce:animate-none" aria-hidden />
            Recherche en cours…
          </div>
        )}

        {hasQuery && searchError && !isSearching && (
          <p role="alert" className="px-4 py-8 text-center text-sm text-red">{searchError}</p>
        )}

        {hasQuery && !isSearching && !searchError && results.length === 0 && (
          <div className="flex min-h-36 flex-col items-center justify-center px-4 py-8 text-center">
            <p className="font-medium text-text-primary">Aucun résultat trouvé</p>
            <p className="mt-1 text-sm text-text-secondary">Essaie avec un autre mot ou une commande plus courte.</p>
          </div>
        )}

        {results.length > 0 && (
          <div id={RESULTS_ID} role="listbox" aria-label="Résultats de recherche">
            {results.map((result, index) => {
              const Icon = TYPE_ICON[result.type]
              const active = index === activeIndex
              return (
                <button
                  key={`${result.type}-${result.href}-${index}`}
                  id={`${RESULTS_ID}-${index}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => navigateTo(result.href)}
                  onMouseMove={() => setActiveIndex(index)}
                  className={cn(
                    'group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors',
                    active ? 'bg-violet-nyx/10 ring-1 ring-inset ring-violet-nyx/20' : 'hover:bg-surface-raised'
                  )}
                >
                  <span className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors',
                    active ? 'bg-violet-nyx/15 text-purple' : 'bg-surface-raised text-text-secondary'
                  )}>
                    <Icon size={18} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-text-primary">{result.title}</span>
                    {result.subtitle && <span className="mt-0.5 block truncate text-xs text-text-secondary">{result.subtitle}</span>}
                  </span>
                  <span className="shrink-0 rounded-full bg-surface-raised px-2.5 py-1 text-[10px] font-medium text-text-muted">
                    {TYPE_LABEL[result.type]}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-border bg-surface-raised/50 px-4 py-2.5 text-[11px] text-text-muted sm:px-5">
        <span><kbd className="font-mono">↑</kbd> <kbd className="font-mono">↓</kbd> naviguer · <kbd className="font-mono">↵</kbd> ouvrir</span>
        <span>{results.length > 0 ? `${results.length} résultat${results.length > 1 ? 's' : ''}` : 'Recherche globale Nyx'}</span>
      </div>
    </DialogContent>
  )
}
