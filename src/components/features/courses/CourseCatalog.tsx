'use client'

import { useMemo, useState } from 'react'
import { SearchInput } from '@/components/common/SearchInput'
import { FilterChip } from '@/components/common/FilterChip'
import { NoResults } from '@/components/common/NoResults'
import { CourseGrid } from './CourseGrid'
import type { Course, CourseCategory, CourseProgress } from '@/domain'
import type { CourseAccess } from '@/services'

const CATEGORY_ORDER: CourseCategory[] = ['Fondamentaux', 'Offensif', 'Défensif', 'Data', 'IA / Cyber', 'Transversal']

export function CourseCatalog({
  courses,
  progresses,
  access,
}: {
  courses: Course[]
  progresses: CourseProgress[]
  access: Record<string, CourseAccess>
}): React.JSX.Element {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CourseCategory | null>(null)

  const categoriesPresent = useMemo(
    () => CATEGORY_ORDER.filter((c) => courses.some((course) => course.category === c)),
    [courses]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return courses
      .filter((c) => !category || c.category === category)
      .filter((c) => !q || c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q))
      .sort((a, b) => a.order - b.order)
  }, [courses, category, query])

  const byCategory = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    courses: filtered.filter((c) => c.category === cat),
  })).filter((group) => group.courses.length > 0)

  const isFiltering = query.trim().length > 0 || category !== null

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl">Catalogue</h2>
          <p className="mt-1 text-sm text-text-secondary">Un cours verrouillé s’ouvre dès que ses prérequis sont terminés.</p>
        </div>
      </div>
      <div className="space-y-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Rechercher un cours..." className="max-w-md" />
        <div className="flex flex-wrap gap-2">
          <FilterChip active={!category} onClick={() => setCategory(null)}>
            Tout <span className="ml-1 opacity-60">{courses.length}</span>
          </FilterChip>
          {categoriesPresent.map((c) => (
            <FilterChip key={c} active={category === c} onClick={() => setCategory(c)}>
              {c} <span className="ml-1 opacity-60">{courses.filter((course) => course.category === c).length}</span>
            </FilterChip>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <NoResults>Aucun cours ne correspond à ta recherche.</NoResults>
      ) : isFiltering ? (
        <CourseGrid courses={filtered} progresses={progresses} access={access} />
      ) : (
        <div className="space-y-12">
          {byCategory.map(({ category: cat, courses: categoryCourses }) => (
            <section key={cat}>
              <div className="mb-4 flex items-baseline gap-3">
                <h3 className="font-display text-lg">{cat}</h3>
                <span className="text-sm text-text-muted">{categoryCourses.length} cours</span>
              </div>
              <CourseGrid courses={categoryCourses} progresses={progresses} access={access} />
            </section>
          ))}
        </div>
      )}
    </section>
  )
}
