'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search01Icon,
  BookOpen01Icon,
  DocumentValidationIcon as ChapterIcon,
  SourceCodeSquareIcon as CheatIcon,
  IncognitoIcon as LabIcon,
} from 'hugeicons-react'
import { globalSearch } from '@/actions'
import type { SearchResultItem, SearchResultType } from '@/domain'

const MIN_QUERY_LENGTH = 2

const TYPE_ICON: Record<SearchResultType, React.ComponentType<{ size?: number; className?: string }>> = {
  course: BookOpen01Icon,
  chapter: ChapterIcon,
  cheat: CheatIcon,
  lab: LabIcon,
}

const TYPE_LABEL: Record<SearchResultType, string> = {
  course: 'Cours',
  chapter: 'Chapitre',
  cheat: 'Cheatsheet',
  lab: 'Lab',
}

export function CommandPalette(): React.JSX.Element {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const close = useCallback(() => setOpen(false), [])

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Rechercher (Ctrl K)"
        className="flex items-center gap-2 rounded-full px-2.5 py-1.5 text-sm text-frame-muted transition-colors hover:bg-frame-raised hover:text-frame-text"
      >
        <Search01Icon size={17} />
        <kbd className="hidden rounded border border-frame-raised px-1.5 py-0.5 font-sans text-[10px] lg:inline">Ctrl K</kbd>
      </button>

      {/* Mounted only while open, so query/results/selection start fresh on every opening. */}
      {open && <CommandPaletteDialog onClose={close} />}
    </>
  )
}

function CommandPaletteDialog({ onClose }: { onClose: () => void }): React.JSX.Element {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResultItem[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (query.trim().length < MIN_QUERY_LENGTH) return
    const timeout = setTimeout(async () => {
      const result = await globalSearch({ query })
      if (result.success) {
        setResults(result.data)
        setActiveIndex(0)
      }
    }, 200)
    return () => clearTimeout(timeout)
  }, [query])

  const handleQueryChange = (value: string): void => {
    setQuery(value)
    if (value.trim().length < MIN_QUERY_LENGTH) setResults([])
  }

  const navigateTo = (href: string): void => {
    onClose()
    router.push(href)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault()
      navigateTo(results[activeIndex].href)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24">
      <div className="absolute inset-0 bg-frame/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative mx-4 w-full max-w-xl rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <Search01Icon size={18} className="text-text-secondary" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Rechercher un cours, un chapitre, une commande, un lab..."
            className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-secondary focus:outline-none"
          />
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {query.trim().length >= MIN_QUERY_LENGTH && results.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-text-secondary">Aucun résultat pour « {query} ».</p>
          )}
          {results.map((r, i) => {
            const Icon = TYPE_ICON[r.type]
            return (
              <button
                key={`${r.type}-${r.href}-${i}`}
                onClick={() => navigateTo(r.href)}
                onMouseEnter={() => setActiveIndex(i)}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm ${
                  i === activeIndex ? 'bg-lavender text-purple' : 'text-text-primary hover:bg-surface-raised'
                }`}
              >
                <Icon size={16} className="shrink-0 text-text-secondary" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{r.title}</span>
                  {r.subtitle && <span className="block truncate text-xs text-text-secondary">{r.subtitle}</span>}
                </span>
                <span className="shrink-0 text-[10px] uppercase tracking-wide text-text-secondary">
                  {TYPE_LABEL[r.type]}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
