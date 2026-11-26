import { requireUser } from '@/lib/auth/current-user'
import { cheatRepo } from '@/repositories'
import { PageHeader } from '@/components/common/PageHeader'
import { Breadcrumb } from '@/components/common/Breadcrumb'
import { CheatsheetExplorer } from '@/components/features/cheatsheet/CheatsheetExplorer'

export default async function Page(): Promise<React.JSX.Element> {
  const user = await requireUser()
  const [entries, categories] = await Promise.all([cheatRepo.search(user.id), cheatRepo.listCategories()])

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: 'Pratique', href: '/practice' }, { label: 'Mémo des commandes' }]} />
      <PageHeader title="Mémo des commandes" description={`${entries.length} commandes essentielles, organisées par catégorie.`} />
      <CheatsheetExplorer initialEntries={entries} categories={categories} />
    </div>
  )
}
