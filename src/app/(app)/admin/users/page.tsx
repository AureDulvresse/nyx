import { requireAdmin } from '@/lib/auth/current-user'
import { adminProgressRepo, competencyInsightsRepo, userRepo } from '@/repositories'
import { PageHeader } from '@/components/common/PageHeader'
import { UsersAdmin } from '@/components/features/admin/UsersAdmin'
import { AdminLearningOverview } from '@/components/features/admin/AdminLearningOverview'
import { findAdminCompetencyGaps } from '@/services'

export default async function Page(): Promise<React.JSX.Element> {
  const admin = await requireAdmin()
  const [users, overview, evidence] = await Promise.all([
    userRepo.list(),
    adminProgressRepo.getOverview(),
    competencyInsightsRepo.getAdminEvidence(30),
  ])
  const overviewWithCompetencies = { ...overview, competencyGaps: findAdminCompetencyGaps(evidence) }
  const active = users.filter((u) => !u.disabledAt).length

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <PageHeader
        eyebrow="Administration"
        title="Comptes"
        description={`${users.length} compte${users.length > 1 ? 's' : ''}, dont ${active} actif${active > 1 ? 's' : ''}. Pas d’inscription publique : les comptes se créent ici, et chacun a sa propre progression.`}
      />
      <AdminLearningOverview overview={overviewWithCompetencies} />
      <UsersAdmin users={users} currentUserId={admin.id} />
    </div>
  )
}
