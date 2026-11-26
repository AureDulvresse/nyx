import { requireAdmin } from '@/lib/auth/current-user'
import { userRepo } from '@/repositories'
import { PageHeader } from '@/components/common/PageHeader'
import { UsersAdmin } from '@/components/features/admin/UsersAdmin'

export default async function Page(): Promise<React.JSX.Element> {
  const admin = await requireAdmin()
  const users = await userRepo.list()
  const active = users.filter((u) => !u.disabledAt).length

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <PageHeader
        eyebrow="Administration"
        title="Comptes"
        description={`${users.length} compte${users.length > 1 ? 's' : ''}, dont ${active} actif${active > 1 ? 's' : ''}. Pas d’inscription publique : les comptes se créent ici, et chacun a sa propre progression.`}
      />
      <UsersAdmin users={users} currentUserId={admin.id} />
    </div>
  )
}
