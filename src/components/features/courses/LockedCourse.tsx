import Link from 'next/link'
import { LockIcon, ArrowRight01Icon } from 'hugeicons-react'
import type { CourseAccess } from '@/services'

/** Shown instead of a chapter (or the exam) while the course's prerequisites aren't completed. */
export function LockedCourse({ courseTitle, access }: { courseTitle: string; access: CourseAccess }): React.JSX.Element {
  return (
    <div className="mx-auto max-w-xl py-12 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sand text-orange">
        <LockIcon size={26} />
      </span>
      <h1 className="mt-6 font-display text-3xl">{courseTitle} est verrouillé</h1>
      <p className="mt-3 text-text-secondary">
        Ce cours s’appuie sur des notions vues ailleurs. Termine d’abord {access.missing.length > 1 ? 'ces cours' : 'ce cours'} — tous les
        chapitres validés et l’examen final réussi — et il s’ouvrira automatiquement.
      </p>
      <ul className="mt-8 space-y-2 text-left">
        {access.missing.map((m) => (
          <li key={m.slug}>
            <Link
              href={`/courses/${m.slug}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-5 py-4 transition-colors hover:border-border-strong"
            >
              <span className="font-medium">{m.title}</span>
              <ArrowRight01Icon size={16} className="text-text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
