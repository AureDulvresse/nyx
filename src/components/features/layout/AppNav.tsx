'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sun03Icon, BookOpen01Icon, Cards01Icon, ComputerTerminal01Icon } from 'hugeicons-react'
import { cn } from '@/lib/utils/cn'
import { NAV_ITEMS } from '@/lib/constants'

const ICONS: Record<(typeof NAV_ITEMS)[number]['icon'], React.ComponentType<{ size?: number; className?: string }>> = {
  Sun03Icon,
  BookOpen01Icon,
  Cards01Icon,
  ComputerTerminal01Icon,
}

// Detail routes keep their section highlighted (e.g. /tp/… and /labs/… belong to "Pratique").
const SECTION_PREFIXES: Record<string, string[]> = {
  '/courses': ['/courses'],
  '/flashcards': ['/flashcards'],
  '/practice': ['/practice', '/tp', '/labs', '/cheatsheet'],
}

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/'
  return (SECTION_PREFIXES[href] ?? [href]).some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

/** Desktop: pill links in the dark frame; the active one is a white pill. */
export function DesktopNav(): React.JSX.Element {
  const pathname = usePathname()
  return (
    <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              active ? 'bg-frame-active text-frame-active-text' : 'text-frame-muted hover:text-frame-text'
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

/** Mobile: fixed bottom tab bar in the frame color, thumb-reachable. */
export function MobileTabBar(): React.JSX.Element {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-30 bg-frame pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
    >
      <div className="grid grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.icon]
          const active = isActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
                active ? 'text-frame-text' : 'text-frame-muted'
              )}
            >
              <span className={cn('rounded-full px-4 py-1', active && 'bg-frame-raised')}>
                <Icon size={20} />
              </span>
              {item.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
