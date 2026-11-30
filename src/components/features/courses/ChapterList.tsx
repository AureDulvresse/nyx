import Link from 'next/link'
import { CheckmarkCircle02Icon, LockIcon, Award01Icon } from 'hugeicons-react'
import { HeadphonesIcon, Video01Icon } from 'hugeicons-react'
import { cn } from '@/lib/utils/cn'
import type { Chapter, MediaKind } from '@/domain'

const STATUS_LABEL: Record<Chapter['status'], string> = {
  completed: 'Validé',
  in_progress: 'En cours',
  not_started: '',
}

export function ChapterList({
  courseSlug,
  chapters,
  exam,
  mediaKinds = {},
}: {
  courseSlug: string
  chapters: Chapter[]
  exam: { unlocked: boolean; passed: boolean } | null
  /** Per chapter id: which media (video/audio) it offers besides the text. */
  mediaKinds?: Record<string, MediaKind[]>
}): React.JSX.Element {
  return (
    <section>
      <h2 className="mb-2 font-display text-lg text-text-primary">Chapitres</h2>
      <ol className="divide-y divide-border rounded-3xl border border-border bg-surface px-5">
        {chapters.map((chapter) => {
          const done = chapter.status === 'completed'
          return (
            <li key={chapter.id}>
              <Link href={`/courses/${courseSlug}/${chapter.number}`} className="group flex items-center gap-5 py-4">
                <span className={cn('w-8 shrink-0 font-display text-2xl tabular-nums', done ? 'text-green' : 'text-text-muted')}>
                  {done ? <CheckmarkCircle02Icon size={22} aria-label="Validé" /> : chapter.number}
                </span>
                <span className="min-w-0 flex-1 text-text-primary transition-colors group-hover:text-purple">{chapter.title}</span>
                {mediaKinds[chapter.id]?.includes('video') && <Video01Icon size={16} className="shrink-0 text-blue" aria-label="Vidéo disponible" />}
                {mediaKinds[chapter.id]?.includes('audio') && <HeadphonesIcon size={16} className="shrink-0 text-teal" aria-label="Audio disponible" />}
                <span className={cn('shrink-0 text-xs', chapter.status === 'in_progress' ? 'text-blue' : 'text-text-muted')}>
                  {STATUS_LABEL[chapter.status]}
                </span>
              </Link>
            </li>
          )
        })}

        {exam && (
          <li>
            {exam.unlocked ? (
              <Link href={`/courses/${courseSlug}/exam`} className="group flex items-center gap-5 py-4">
                <Award01Icon size={22} className={cn('w-8 shrink-0', exam.passed ? 'text-green' : 'text-orange')} />
                <span className="flex-1 text-text-primary group-hover:text-purple">Examen final</span>
                <span className="text-xs text-text-muted">{exam.passed ? 'Réussi' : 'Disponible'}</span>
              </Link>
            ) : (
              <div className="flex items-center gap-5 py-4 text-text-muted">
                <LockIcon size={20} className="w-8 shrink-0" />
                <span className="flex-1">Examen final</span>
                <span className="text-xs">Valide tous les chapitres pour le débloquer</span>
              </div>
            )}
          </li>
        )}
      </ol>
    </section>
  )
}
