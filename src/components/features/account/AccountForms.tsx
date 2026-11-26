'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/common/FormField'
import { changePassword, updateProfile } from '@/actions'
import { useToast } from '@/hooks/useToast'
import { PASSWORD_MIN_LENGTH } from '@/lib/schemas'
import type { CurrentUser } from '@/domain'

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <section className="grid gap-6 rounded-3xl border border-border bg-surface p-6 md:grid-cols-[240px_1fr] md:p-8">
      <div>
        <h2 className="font-display text-lg">{title}</h2>
        <p className="mt-1 text-sm text-text-secondary">{description}</p>
      </div>
      <div className="max-w-md">{children}</div>
    </section>
  )
}

export function ProfileForm({ user }: { user: CurrentUser }): React.JSX.Element {
  const router = useRouter()
  const toast = useToast()
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [currentPassword, setCurrentPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const emailChanged = email.trim().toLowerCase() !== user.email

  const submit = (e: React.FormEvent): void => {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const res = await updateProfile({ name, email, currentPassword: emailChanged ? currentPassword : undefined })
      if (!res.success) return setError(res.error)
      setCurrentPassword('')
      toast.success('Profil mis à jour.')
      router.refresh()
    })
  }

  return (
    <Section title="Profil" description="Ton nom apparaît dans l’interface ; l’email sert à te connecter.">
      <form onSubmit={submit} className="space-y-4">
        <FormField label="Nom" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" />
        <FormField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        {emailChanged && (
          <FormField
            label="Mot de passe actuel"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            hint="Requis pour changer l’adresse de connexion."
            required
            autoComplete="current-password"
          />
        )}
        {error && <p className="rounded-xl bg-coral px-4 py-2 text-sm text-red">{error}</p>}
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </form>
    </Section>
  )
}

export function PasswordForm(): React.JSX.Element {
  const toast = useToast()
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [key]: e.target.value }))

  const submit = (e: React.FormEvent): void => {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const res = await changePassword(values)
      if (!res.success) return setError(res.error)
      setValues({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('Mot de passe modifié.')
    })
  }

  return (
    <Section title="Mot de passe" description={`Au moins ${PASSWORD_MIN_LENGTH} caractères : une phrase courte est plus sûre et plus facile à retenir qu’un mot compliqué.`}>
      <form onSubmit={submit} className="space-y-4">
        <FormField label="Mot de passe actuel" type="password" value={values.currentPassword} onChange={set('currentPassword')} required autoComplete="current-password" />
        <FormField
          label="Nouveau mot de passe"
          type="password"
          value={values.newPassword}
          onChange={set('newPassword')}
          required
          minLength={PASSWORD_MIN_LENGTH}
          autoComplete="new-password"
        />
        <FormField label="Confirmation" type="password" value={values.confirmPassword} onChange={set('confirmPassword')} required autoComplete="new-password" />
        {error && <p className="rounded-xl bg-coral px-4 py-2 text-sm text-red">{error}</p>}
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Modification…' : 'Changer le mot de passe'}
        </Button>
      </form>
    </Section>
  )
}
