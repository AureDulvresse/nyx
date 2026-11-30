import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import matter from 'gray-matter'
import { z } from 'zod'
import type { SpeechLexicon } from '@/lib/utils/speech.utils'
import type { ChapterContent, ChapterFrontmatter, LabContent, LabFrontmatter } from '@/domain'

const CONTENT_ROOT = path.join(process.cwd(), 'content')

async function findChapterFile(slug: string, chapterNumber: number): Promise<string | null> {
  const dir = path.join(CONTENT_ROOT, 'courses', slug)
  const prefix = String(chapterNumber).padStart(2, '0')
  const files = await readdir(dir).catch(() => [] as string[])
  const match = files.find((f) => f.startsWith(`${prefix}-`) && f.endsWith('.md'))
  return match ? path.join(dir, match) : null
}

// YAML reads an unquoted "- texte : suite" list item as a { texte: suite } object. Flatten such items
// back to text so one badly quoted line can't crash the chapter page (db:seed also rejects them).
function toTextList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.map((item) =>
    typeof item === 'string'
      ? item
      : item && typeof item === 'object'
        ? Object.entries(item).map(([k, v]) => `${k} : ${String(v)}`).join(' ')
        : String(item)
  )
}

let lexiconCache: SpeechLexicon | null = null

export const MDXLoader = {
  /** content/speech-lexicon.json — pronunciation fixes for the read-aloud voice (cached per process in prod). */
  async getSpeechLexicon(): Promise<SpeechLexicon> {
    if (lexiconCache && process.env.NODE_ENV === 'production') return lexiconCache
    const raw = await readFile(path.join(CONTENT_ROOT, 'speech-lexicon.json'), 'utf-8').catch(() => '{}')
    const parsed = z.record(z.string(), z.string()).safeParse(JSON.parse(raw))
    lexiconCache = parsed.success ? parsed.data : {}
    return lexiconCache
  },

  /** content/courses/<slug>/presentation.md — optional overview shown on the course page. */
  async getCoursePresentation(slug: string): Promise<string | null> {
    return readFile(path.join(CONTENT_ROOT, 'courses', slug, 'presentation.md'), 'utf-8').catch(() => null)
  },

  async getChapter(slug: string, chapterNumber: number): Promise<ChapterContent | null> {
    const filePath = await findChapterFile(slug, chapterNumber)
    if (!filePath) return null

    const raw = await readFile(filePath, 'utf-8')
    const { data, content } = matter(raw)
    const frontmatter = {
      ...data,
      objectives: toTextList(data.objectives),
      tags: toTextList(data.tags),
      ceh_modules: toTextList(data.ceh_modules),
    } as ChapterFrontmatter
    return { frontmatter, source: content }
  },

  async getLab(slug: string): Promise<LabContent | null> {
    const filePath = path.join(CONTENT_ROOT, 'labs', `${slug}.md`)
    const raw = await readFile(filePath, 'utf-8').catch(() => null)
    if (!raw) return null

    const { data, content } = matter(raw)
    return { frontmatter: data as LabFrontmatter, source: content }
  },
}
