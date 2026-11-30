import { requireUser } from '@/lib/auth/current-user'
import { notFound } from 'next/navigation'
import { courseRepo, mediaRepo, resourceRepo, quizRepo, tpRepo } from '@/repositories'
import { MDXLoader } from '@/infrastructure/content'
import { resolveCourseAccess } from '@/lib/auth/course-access'
import { LockedCourse } from '@/components/features/courses/LockedCourse'
import { ChapterPage } from '@/components/features/courses/ChapterPage'
import { MDXRenderer } from '@/components/features/mdx/MDXRenderer'
import { stripMarkdownForSpeech } from '@/lib/utils/speech.utils'

export default async function Page({ params }: { params: Promise<{ slug: string; chapter: string }> }): Promise<React.JSX.Element> {
  const user = await requireUser()
  const { slug, chapter } = await params
  const chapterNumber = parseInt(chapter, 10)

  const course = await courseRepo.findWithChapters(slug, user.id)
  if (!course) notFound()

  const currentChapter = course.chapters.find((c) => c.number === chapterNumber)
  if (!currentChapter) notFound()

  const access = await resolveCourseAccess(user, slug)
  if (access.locked) return <LockedCourse courseTitle={course.title} access={access} />

  const [content, lexicon, resources, quiz, tp, media] = await Promise.all([
    MDXLoader.getChapter(slug, chapterNumber),
    MDXLoader.getSpeechLexicon(),
    resourceRepo.findByChapter(currentChapter.id, user.id),
    quizRepo.findByChapter(currentChapter.id),
    tpRepo.findByChapter(currentChapter.id, user.id),
    mediaRepo.findByChapter(currentChapter.id),
  ])
  if (!content) notFound()

  return (
    <ChapterPage
      course={course}
      frontmatter={content.frontmatter}
      mdxContent={<MDXRenderer source={content.source} />}
      rawSource={content.source}
      speechText={stripMarkdownForSpeech(content.source, lexicon)}
      currentChapter={currentChapter}
      resources={resources}
      quiz={quiz}
      tp={tp}
      media={media}
      canManageMedia={user.role === 'admin'}
    />
  )
}
