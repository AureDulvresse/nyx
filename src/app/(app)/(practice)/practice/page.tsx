import { requireUser } from '@/lib/auth/current-user'
import Link from 'next/link'
import { ArrowRight01Icon, SourceCodeSquareIcon } from 'hugeicons-react'
import { labRepo, tpRepo } from '@/repositories'
import { bestPointsByLab } from '@/services'
import { PageHeader } from '@/components/common/PageHeader'
import { LabsExplorer } from '@/components/features/labs/LabsExplorer'
import { TPTable } from '@/components/features/tp/TPTable'

export default async function Page(): Promise<React.JSX.Element> {
  const user = await requireUser()
  const [tps, labs, completedSessions] = await Promise.all([
    tpRepo.findAllWithContext(user.id),
    labRepo.findAll(),
    labRepo.findCompletedSessions(user.id),
  ])

  return (
    <div className="space-y-12">
      <PageHeader
        title="Pratique"
        description="Les TP te guident pas à pas sur la notion d’un chapitre ; les labs te placent face à une cible, sans filet. Commence par le TP du chapitre que tu viens de valider."
        actions={
          <Link
            href="/cheatsheet"
            className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-sm shadow-sm transition-colors hover:border-border-strong"
          >
            <SourceCodeSquareIcon size={20} className="text-purple" />
            <span>
              <span className="block font-medium">Mémo des commandes</span>
              <span className="block text-xs text-text-muted">nmap, sqlmap, hashcat…</span>
            </span>
            <ArrowRight01Icon size={16} className="text-text-muted" />
          </Link>
        }
      />

      <section>
        <h2 className="mb-4 font-display text-xl">Travaux pratiques</h2>
        <TPTable tps={tps} />
      </section>

      <section>
        <h2 className="mb-4 font-display text-xl">Labs</h2>
        <LabsExplorer labs={labs} pointsByLab={bestPointsByLab(completedSessions)} />
      </section>
    </div>
  )
}
