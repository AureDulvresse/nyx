import { requireUser } from '@/lib/auth/current-user'
import { chapterRepo, statsRepo } from '@/repositories'
import { calculateStreak } from '@/services'
import { PageHeader } from '@/components/common/PageHeader'
import { PasswordForm, ProfileForm } from '@/components/features/account/AccountForms'
import { initials } from '@/lib/utils/user.utils'

export default async function Page(): Promise<React.JSX.Element> {
  const user = await requireUser()
  const [progress, activityDates] = await Promise.all([chapterRepo.getGlobalProgress(user.id), statsRepo.getActivityDates(user.id)])

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader eyebrow="Compte" title="Mon compte" />

      <section className="flex flex-wrap items-center gap-5 rounded-3xl bg-lavender p-6">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-nyx font-display text-2xl text-white">{initials(user)}</span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl">{user.name || user.email}</p>
          <p className="text-sm text-text-secondary">
            {user.role === 'admin' ? 'Administrateur' : 'Apprenant'} · {user.email}
          </p>
        </div>
        <dl className="flex gap-6 text-sm">
          <div>
            <dt className="text-text-muted">Chapitres validés</dt>
            <dd className="font-display text-xl tabular-nums">
              {progress.completed}/{progress.total}
            </dd>
          </div>
          <div>
            <dt className="text-text-muted">Série</dt>
            <dd className="font-display text-xl tabular-nums">{calculateStreak(activityDates)} j</dd>
          </div>
        </dl>
      </section>

      <ProfileForm user={user} />
      <PasswordForm />
    </div>
  )
}
