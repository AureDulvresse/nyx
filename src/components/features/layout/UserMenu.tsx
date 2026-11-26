'use client'

import Link from 'next/link'
import { Settings02Icon, Logout01Icon, UserGroupIcon } from 'hugeicons-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { logoutAction } from '@/actions'
import { initials } from '@/lib/utils/user.utils'
import type { CurrentUser } from '@/domain'

export function UserMenu({ user }: { user: CurrentUser }): React.JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Menu du compte"
        className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-lavender text-sm font-semibold text-purple ring-offset-2 ring-offset-frame transition-shadow hover:ring-2 hover:ring-violet-nyx"
      >
        {initials(user)}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-xl">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate font-medium text-text-primary">{user.name || 'Mon compte'}</p>
          <p className="truncate text-xs text-text-muted">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="rounded-lg">
          <Link href="/account">
            <Settings02Icon size={15} /> Mon compte
          </Link>
        </DropdownMenuItem>
        {user.role === 'admin' && (
          <DropdownMenuItem asChild className="rounded-lg">
            <Link href="/admin/users">
              <UserGroupIcon size={15} /> Gestion des comptes
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="rounded-lg" variant="destructive" onSelect={() => void logoutAction()}>
          <Logout01Icon size={15} /> Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
