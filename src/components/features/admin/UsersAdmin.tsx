'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { MoreHorizontalIcon, UserAdd01Icon, Copy01Icon } from 'hugeicons-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormField } from '@/components/common/FormField'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { createUser, deleteUser, resetUserPassword, setUserDisabled, updateUserRole } from '@/actions'
import { useToast } from '@/hooks/useToast'
import { DateUtils } from '@/lib/utils/date.utils'
import { initials } from '@/lib/utils/user.utils'
import { PASSWORD_MIN_LENGTH } from '@/lib/schemas'
import { cn } from '@/lib/utils/cn'
import type { UserAccount, UserRole } from '@/domain'

/** Shown once after creating an account or resetting a password: it is never stored in clear. */
function TemporaryPasswordDialog({ email, password, onClose }: { email: string; password: string; onClose: () => void }): React.JSX.Element {
  const toast = useToast()
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display">Mot de passe provisoire</DialogTitle>
          <DialogDescription>
            À transmettre à {email}. Il ne sera plus affiché : la personne pourra le changer depuis « Mon compte ».
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 rounded-xl bg-code-bg px-4 py-3 font-mono text-code-text">
          <span className="flex-1 select-all break-all">{password}</span>
          <button
            type="button"
            aria-label="Copier"
            className="text-code-text/70 hover:text-code-text"
            onClick={() => void navigator.clipboard.writeText(password).then(() => toast.success('Copié.'))}
          >
            <Copy01Icon size={16} />
          </button>
        </div>
        <DialogFooter>
          <Button onClick={onClose}>C’est noté</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function CreateUserDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (email: string, password: string | null) => void }): React.JSX.Element {
  const [form, setForm] = useState({ name: '', email: '', role: 'learner' as UserRole, password: '' })
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const submit = (e: React.FormEvent): void => {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const res = await createUser(form)
      if (!res.success) return setError(res.error)
      onCreated(res.data.user.email, res.data.temporaryPassword)
    })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display">Nouveau compte</DialogTitle>
          <DialogDescription>La personne aura sa propre progression, ses propres révisions et ses propres labs.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <FormField label="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} />
          <FormField label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Rôle</Label>
            <div className="flex gap-2">
              {(['learner', 'admin'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setForm({ ...form, role: r })}
                  aria-pressed={form.role === r}
                  className={cn(
                    'rounded-full border px-4 py-1.5 text-sm transition-colors',
                    form.role === r ? 'border-transparent bg-frame text-frame-text' : 'border-border text-text-secondary hover:text-text-primary'
                  )}
                >
                  {r === 'admin' ? 'Administrateur' : 'Apprenant'}
                </button>
              ))}
            </div>
          </div>
          <FormField
            label="Mot de passe (facultatif)"
            type="text"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            hint={`Laisse vide pour générer un mot de passe provisoire (${PASSWORD_MIN_LENGTH} caractères minimum sinon).`}
            autoComplete="off"
          />
          {error && <p className="rounded-xl bg-coral px-4 py-2 text-sm text-red">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Création…' : 'Créer le compte'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function UsersAdmin({ users, currentUserId }: { users: UserAccount[]; currentUserId: string }): React.JSX.Element {
  const router = useRouter()
  const toast = useToast()
  const [creating, setCreating] = useState(false)
  const [reveal, setReveal] = useState<{ email: string; password: string } | null>(null)
  const [toDelete, setToDelete] = useState<UserAccount | null>(null)
  const [isPending, startTransition] = useTransition()

  const run = (action: () => Promise<{ success: boolean; error?: string }>, success: string): void => {
    startTransition(async () => {
      const res = await action()
      if (!res.success) toast.error(res.error ?? 'Action impossible.')
      else {
        toast.success(success)
        router.refresh()
      }
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setCreating(true)}>
          <UserAdd01Icon size={16} /> Nouveau compte
        </Button>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-border bg-surface">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="bg-surface-raised text-left text-xs text-text-muted">
              <th className="px-5 py-2.5 font-medium">Compte</th>
              <th className="px-3 py-2.5 font-medium">Rôle</th>
              <th className="px-3 py-2.5 font-medium">Statut</th>
              <th className="px-3 py-2.5 font-medium">Dernière connexion</th>
              <th className="px-5 py-2.5">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((u) => {
              const self = u.id === currentUserId
              return (
                <tr key={u.id} className={cn(u.disabledAt && 'opacity-60')}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lavender text-xs font-semibold text-purple">
                        {initials(u)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {u.name || '—'} {self && <span className="text-xs font-normal text-text-muted">(toi)</span>}
                        </p>
                        <p className="truncate text-xs text-text-muted">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span className={cn('rounded-md px-2 py-0.5 text-xs font-semibold', u.role === 'admin' ? 'bg-lavender text-purple' : 'bg-sky text-blue')}>
                      {u.role === 'admin' ? 'Admin' : 'Apprenant'}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className={cn('rounded-md px-2 py-0.5 text-xs font-semibold', u.disabledAt ? 'bg-coral text-red' : 'bg-lime text-green')}>
                      {u.disabledAt ? 'Désactivé' : 'Actif'}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-text-secondary">{u.lastLoginAt ? DateUtils.relative(u.lastLoginAt) : 'Jamais'}</td>
                  <td className="px-5 py-3 text-right">
                    {!self && (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          aria-label={`Actions pour ${u.email}`}
                          disabled={isPending}
                          className="rounded-full p-1.5 text-text-muted hover:bg-surface-raised hover:text-text-primary"
                        >
                          <MoreHorizontalIcon size={18} />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 rounded-xl">
                          <DropdownMenuItem
                            className="rounded-lg"
                            onSelect={() =>
                              run(
                                () => updateUserRole({ userId: u.id, role: u.role === 'admin' ? 'learner' : 'admin' }),
                                u.role === 'admin' ? 'Rôle : apprenant.' : 'Rôle : administrateur.'
                              )
                            }
                          >
                            {u.role === 'admin' ? 'Passer en apprenant' : 'Passer administrateur'}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="rounded-lg"
                            onSelect={() =>
                              startTransition(async () => {
                                const res = await resetUserPassword({ userId: u.id })
                                if (res.success) setReveal({ email: u.email, password: res.data.temporaryPassword })
                                else toast.error(res.error)
                              })
                            }
                          >
                            Réinitialiser le mot de passe
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="rounded-lg"
                            onSelect={() =>
                              run(() => setUserDisabled({ userId: u.id, disabled: !u.disabledAt }), u.disabledAt ? 'Compte réactivé.' : 'Compte désactivé.')
                            }
                          >
                            {u.disabledAt ? 'Réactiver' : 'Désactiver'}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="rounded-lg" variant="destructive" onSelect={() => setToDelete(u)}>
                            Supprimer…
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {creating && (
        <CreateUserDialog
          onClose={() => setCreating(false)}
          onCreated={(email, password) => {
            setCreating(false)
            toast.success('Compte créé.')
            if (password) setReveal({ email, password })
            router.refresh()
          }}
        />
      )}
      {reveal && <TemporaryPasswordDialog email={reveal.email} password={reveal.password} onClose={() => setReveal(null)} />}
      {toDelete && (
        <Dialog open onOpenChange={(open) => !open && setToDelete(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-display">Supprimer {toDelete.name || toDelete.email} ?</DialogTitle>
              <DialogDescription>
                Toute sa progression (chapitres, quiz, examens, révisions, notes, TP, labs) sera définitivement effacée. Pour bloquer
                l’accès sans rien perdre, préfère « Désactiver ».
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setToDelete(null)}>
                Annuler
              </Button>
              <Button
                variant="destructive"
                disabled={isPending}
                onClick={() => {
                  const target = toDelete
                  setToDelete(null)
                  run(() => deleteUser({ userId: target.id }), 'Compte supprimé.')
                }}
              >
                Supprimer définitivement
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
