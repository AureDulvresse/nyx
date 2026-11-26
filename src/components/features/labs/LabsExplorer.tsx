'use client'

import { useMemo, useState } from 'react'
import { m } from 'framer-motion'
import { SearchInput } from '@/components/common/SearchInput'
import { FilterChip } from '@/components/common/FilterChip'
import { NoResults } from '@/components/common/NoResults'
import { LabCard } from './LabCard'
import { LAB_CATEGORY_CONFIG } from '@/lib/lab-category'
import { DIFFICULTY_LABELS } from '@/lib/constants'
import type { Lab, LabCategory, LabDifficulty } from '@/domain'

export function LabsExplorer({ labs, pointsByLab = {} }: { labs: Lab[]; pointsByLab?: Record<string, number> }): React.JSX.Element {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<LabCategory | null>(null)
  const [difficulty, setDifficulty] = useState<LabDifficulty | null>(null)

  const categoriesPresent = useMemo(
    () => Array.from(new Set(labs.map((l) => l.category))) as LabCategory[],
    [labs]
  )


  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return labs.filter(
      (lab) =>
        (!category || lab.category === category) &&
        (!difficulty || lab.difficulty === difficulty) &&
        (!q || lab.title.toLowerCase().includes(q) || lab.description.toLowerCase().includes(q))
    )
  }, [labs, category, difficulty, query])

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput value={query} onChange={setQuery} placeholder="Rechercher un lab..." className="max-w-md flex-1" />
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterChip active={!category} onClick={() => setCategory(null)}>
            Toutes
          </FilterChip>
          {categoriesPresent.map((c) => {
            const config = LAB_CATEGORY_CONFIG[c]
            return (
              <FilterChip key={c} active={category === c} onClick={() => setCategory(c)} className="flex items-center gap-1.5">
                <config.icon size={13} />
                {config.label}
              </FilterChip>
            )
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <FilterChip active={!difficulty} onClick={() => setDifficulty(null)} variant="outline">
            Tous niveaux
          </FilterChip>
          {(Object.keys(DIFFICULTY_LABELS) as LabDifficulty[]).map((d) => (
            <FilterChip key={d} active={difficulty === d} onClick={() => setDifficulty(d)} variant="outline">
              {DIFFICULTY_LABELS[d]}
            </FilterChip>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <m.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((lab) => (
            <m.div
              key={lab.id}
              variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
            >
              <LabCard lab={lab} pointsEarned={pointsByLab[lab.id]} />
            </m.div>
          ))}
        </m.div>
      ) : (
        <NoResults>Aucun lab ne correspond à ces filtres.</NoResults>
      )}
    </div>
  )
}
