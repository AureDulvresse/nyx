'use client'

import { useState, useSyncExternalStore } from 'react'
import { Sun03Icon, Moon02Icon, ComputerIcon } from 'hugeicons-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { applyTheme, readThemePreference, type ThemePreference } from '@/lib/theme'

const OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun03Icon }[] = [
  { value: 'light', label: 'Clair', icon: Sun03Icon },
  { value: 'dark', label: 'Sombre', icon: Moon02Icon },
  { value: 'system', label: 'Système', icon: ComputerIcon },
]

const noopSubscribe = (): (() => void) => () => {}

export function ThemeSwitcher(): React.JSX.Element {
  // The stored preference only exists in the browser: read it after hydration, 'system' on the server.
  const stored = useSyncExternalStore(noopSubscribe, readThemePreference, () => 'system' as const)
  const [chosen, setChosen] = useState<ThemePreference | null>(null)
  const preference = chosen ?? stored
  const Current = OPTIONS.find((o) => o.value === preference)?.icon ?? ComputerIcon

  const select = (value: string): void => {
    const next = value as ThemePreference
    applyTheme(next)
    setChosen(next)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Changer de thème"
        className="flex items-center rounded-full p-2 text-frame-muted transition-colors hover:bg-frame-raised hover:text-frame-text"
      >
        <Current size={17} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 rounded-xl">
        <DropdownMenuLabel className="text-xs text-text-muted">Thème</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={preference} onValueChange={select}>
          {OPTIONS.map(({ value, label, icon: Icon }) => (
            <DropdownMenuRadioItem key={value} value={value} className="rounded-lg">
              <Icon size={15} />
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
