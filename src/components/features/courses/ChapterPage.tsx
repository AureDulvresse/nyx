import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft01Icon, ArrowRight01Icon, Clock01Icon, ComputerTerminal01Icon, Target02Icon } from 'hugeicons-react'
import { ReadAloudButton } from './ReadAloudButton'
import { ReadingProgressBar } from './ReadingProgressBar'
import { ChapterTocDesktop, ChapterTocMobile } from './ChapterToc'
import { ChapterMediaPlayer } from './ChapterMediaPlayer'
import { AdminChapterMedia } from './AdminChapterMedia'
import { ChapterKeyboardNav } from './ChapterKeyboardNav'
import { ChapterQuiz } from './ChapterQuiz'
import { ChapterNote } from './ChapterNote'
import { ChapterSidebar } from './ChapterSidebar'
import { MarkChapterStarted } from './MarkChapterStarted'
import { ResourceSection } from './ResourceSection'
import { Breadcrumb } from '@/components/common/Breadcrumb'
import { DIFFICULTY_LABELS } from '@/lib/constants'
import { estimateReadingMinutes, extractHeadings } from '@/lib/utils/markdown.utils'
import type { ChapterMedia, Chapter, ChapterFrontmatter, Course, Quiz, Resource, TP } from '@/domain'

// Two panes like a learning hub: the course outline on the left, the chapter on a white sheet that
// ends on the quiz validating it — read → check → note → practice.
export function ChapterPage({
  course,
  frontmatter,
  mdxContent,
  rawSource,
  speechText,
  currentChapter,
  resources,
  quiz,
  tp,
  media,
  canManageMedia,
}: {
  course: Course & { chapters: Chapter[] }
  frontmatter: ChapterFrontmatter
  mdxContent: ReactNode
  rawSource: string
  /** Chapter prepared for the read-aloud voice (see stripMarkdownForSpeech). */
  speechText: string
  currentChapter: Chapter
  resources: Resource[]
  quiz: Quiz | null
  tp: TP | null
  /** Videos/audios of this chapter (watch/listen alternative to reading). */
  media: ChapterMedia[]
  canManageMedia: boolean
}): React.JSX.Element {
  const headings = extractHeadings(rawSource)
  const readingMinutes = estimateReadingMinutes(rawSource)

  const chapters = [...course.chapters].sort((a, b) => a.number - b.number)
  const index = chapters.findIndex((c) => c.number === currentChapter.number)
  const previous = index > 0 ? chapters[index - 1] : null
  const next = index < chapters.length - 1 ? chapters[index + 1] : null
  const hrefFor = (c: Chapter | null): string | null => (c ? `/courses/${course.slug}/${c.number}` : null)
  const afterQuizHref = hrefFor(next) ?? `/courses/${course.slug}`
  const examUnlocked = chapters.every((c) => c.status === 'completed')

  return (
    <div className="space-y-6">
      <ReadingProgressBar />
      <MarkChapterStarted chapterId={currentChapter.id} status={currentChapter.status} />

      <div>
        <Breadcrumb
          items={[
            { label: 'Cours', href: '/courses' },
            { label: course.title, href: `/courses/${course.slug}` },
            { label: `Chapitre ${currentChapter.number}` },
          ]}
        />
        <div className="mt-4 flex items-center gap-3">
          <Link
            href={`/courses/${course.slug}`}
            aria-label={`Retour à ${course.title}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-secondary shadow-sm hover:text-text-primary"
          >
            <ArrowLeft01Icon size={16} />
          </Link>
          <h1 className="font-display text-2xl leading-tight md:text-3xl">{frontmatter.title}</h1>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] 2xl:grid-cols-[280px_minmax(0,1fr)_220px]">
        <div className="order-2 lg:order-1">
          <ChapterSidebar
            courseSlug={course.slug}
            courseColor={course.color}
            chapters={chapters}
            currentNumber={currentChapter.number}
            examUnlocked={examUnlocked}
          />
        </div>

        <article className="order-1 min-w-0 rounded-3xl border border-border bg-surface px-5 py-8 md:px-12 md:py-12 lg:order-2">
          <div className="mx-auto max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="rounded-full bg-sky px-2.5 py-1 text-blue">
                {DIFFICULTY_LABELS[frontmatter.difficulty] ?? frontmatter.difficulty}
              </span>
              <span className="flex items-center gap-1 rounded-full bg-surface-raised px-2.5 py-1 text-text-secondary">
                <Clock01Icon size={12} /> {readingMinutes} min de lecture
              </span>
              {currentChapter.status === 'completed' && <span className="rounded-full bg-lime px-2.5 py-1 text-green">Validé</span>}
              <span className="ml-auto">
                <ReadAloudButton text={speechText} />
              </span>
            </div>

            {frontmatter.objectives?.length > 0 && (
              <div className="mt-8 rounded-2xl bg-lavender p-5">
                <p className="flex items-center gap-2 font-display text-sm text-purple">
                  <Target02Icon size={16} /> À la fin de ce chapitre, tu sauras
                </p>
                <ul className="mt-3 space-y-1.5 text-sm text-text-secondary">
                  {frontmatter.objectives.map((o) => (
                    <li key={o} className="flex gap-2">
                      <span className="text-purple">›</span>
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8">
              {(media.length > 0 || canManageMedia) && (
                <div className="mb-8 space-y-4">
                  <ChapterMediaPlayer media={media} />
                  {canManageMedia && <AdminChapterMedia chapterId={currentChapter.id} media={media} />}
                </div>
              )}
              <ChapterTocMobile headings={headings} />
              {mdxContent}
            </div>

            <div className="mt-16 space-y-14 border-t border-border pt-12">
              {quiz && <ChapterQuiz quiz={quiz} completed={currentChapter.status === 'completed'} nextHref={afterQuizHref} />}

              {tp && (
                <section>
                  <h2 className="mb-3 font-display text-lg">Mettre en pratique</h2>
                  <Link
                    href={`/tp/${tp.id}`}
                    className="group flex items-center gap-4 rounded-2xl bg-sky p-5 transition-colors hover:brightness-[0.98]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface">
                      <ComputerTerminal01Icon size={20} className="text-blue" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-text-primary">{tp.title}</span>
                      <span className="mt-0.5 block text-sm text-text-secondary">TP guidé · {tp.steps.length} étapes</span>
                    </span>
                    <ArrowRight01Icon size={18} className="shrink-0 text-blue transition-transform group-hover:translate-x-1" />
                  </Link>
                </section>
              )}

              <ChapterNote chapterId={currentChapter.id} initialNote={currentChapter.notes ?? ''} />

              <ResourceSection chapterId={currentChapter.id} initialResources={resources} />

              <nav aria-label="Chapitres" className="flex items-stretch justify-between gap-4 border-t border-border pt-8 text-sm">
                {previous ? (
                  <Link href={hrefFor(previous)!} className="group max-w-[45%]">
                    <span className="text-text-muted">← Précédent</span>
                    <span className="mt-1 block font-medium text-text-secondary group-hover:text-text-primary">{previous.title}</span>
                  </Link>
                ) : (
                  <span />
                )}
                {next && (
                  <Link href={hrefFor(next)!} className="group max-w-[45%] text-right">
                    <span className="text-text-muted">Suivant →</span>
                    <span className="mt-1 block font-medium text-text-secondary group-hover:text-text-primary">{next.title}</span>
                  </Link>
                )}
              </nav>
              <ChapterKeyboardNav previousHref={hrefFor(previous)} nextHref={hrefFor(next)} />
            </div>
          </div>
        </article>

        <div className="hidden 2xl:block">
          <ChapterTocDesktop headings={headings} />
        </div>
      </div>
    </div>
  )
}
