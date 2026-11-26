import Link from 'next/link'
import { FireIcon } from 'hugeicons-react'
import { NyxLogo } from '@/components/common/NyxLogo'
import { CommandPalette } from '@/components/features/search/CommandPalette'
import { DesktopNav } from './AppNav'
import { ThemeSwitcher } from './ThemeSwitcher'
import { UserMenu } from './UserMenu'
import type { CurrentUser } from '@/domain'

export function Header({ streak, user }: { streak: number; user: CurrentUser }): React.JSX.Element {
  return (
    <header className="sticky top-0 z-30 bg-frame print:hidden">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 md:px-6">
        <Link href="/" aria-label="Nyx — Aujourd'hui" className="rounded-xl">
          <NyxLogo wordmarkClassName="text-frame-text" />
        </Link>

        <DesktopNav />

        <div className="flex items-center gap-1.5">
          <CommandPalette />
          <ThemeSwitcher />
          <span
            className="flex items-center gap-1 rounded-full bg-frame-raised px-3 py-1.5 text-sm font-medium tabular-nums text-orange"
            title={streak > 0 ? `${streak} jour${streak > 1 ? 's' : ''} d'affilée` : 'Aucune série en cours'}
          >
            <FireIcon size={15} aria-hidden />
            {streak}
          </span>
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  )
}
