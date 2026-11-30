import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import type { z } from 'zod'
import {
  ChapterFrontmatterSchema,
  CheatsheetSchema,
  CourseMetaSchema,
  ExamSchema,
  FlashcardsSchema,
  LabSchema,
  QuizzesSchema,
  ResourcesSchema,
  TpsSchema,
} from './schemas'

const ROOT = path.join(process.cwd(), 'content')

function readJson<T extends z.ZodType>(file: string, schema: T, optional: true): z.infer<T> | null
function readJson<T extends z.ZodType>(file: string, schema: T, optional?: false): z.infer<T>
function readJson<T extends z.ZodType>(file: string, schema: T, optional = false): z.infer<T> | null {
  if (!existsSync(file)) {
    if (optional) return null
    throw new Error(`Fichier manquant : ${path.relative(process.cwd(), file)}`)
  }
  const parsed = schema.safeParse(JSON.parse(readFileSync(file, 'utf-8')))
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')} : ${i.message}`).join('\n')
    throw new Error(`${path.relative(process.cwd(), file)} invalide :\n${issues}`)
  }
  return parsed.data
}

/** All courses (the import needs every one valid), or only `only` when checking a subset. */
export function loadCourses(only?: string[]) {
  const dir = path.join(ROOT, 'courses')
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && (!only || only.includes(d.name)))
    .map(({ name: slug }) => {
      const at = (f: string): string => path.join(dir, slug, f)
      const meta = readJson(at('course.json'), CourseMetaSchema)
      const chapterNumbers = new Set(meta.chapters.map((c) => c.number))
      const course = {
        slug,
        meta,
        quizzes: readJson(at('quizzes.json'), QuizzesSchema, true) ?? {},
        exam: readJson(at('exam.json'), ExamSchema, true),
        resources: readJson(at('resources.json'), ResourcesSchema, true) ?? {},
        tps: readJson(at('tps.json'), TpsSchema, true) ?? {},
        flashcards: readJson(at('flashcards.json'), FlashcardsSchema, true) ?? [],
      }
      // Un quiz/TP/ressource rattaché à un chapitre inexistant est une erreur d'édition, pas un cas à ignorer.
      for (const [kind, record] of [['quizzes', course.quizzes], ['resources', course.resources], ['tps', course.tps]] as const) {
        for (const n of Object.keys(record)) {
          if (!chapterNumbers.has(Number(n))) throw new Error(`${slug}/${kind}.json : chapitre ${n} absent de course.json`)
        }
      }
      // Chapter texts are read by the app at request time: check their frontmatter here so a YAML
      // slip (e.g. an unquoted "texte : suite" objective) fails the import instead of a page.
      const files = readdirSync(path.join(dir, slug)).filter((f) => /^\d{2}-.*\.md$/.test(f))
      for (const n of chapterNumbers) {
        const file = files.find((f) => f.startsWith(`${String(n).padStart(2, '0')}-`))
        if (!file) throw new Error(`${slug} : fichier du chapitre ${n} manquant (NN-titre.md)`)
        const parsed = ChapterFrontmatterSchema.safeParse(matter(readFileSync(path.join(dir, slug, file), 'utf-8')).data)
        if (!parsed.success) {
          const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')} : ${i.message}`).join('\n')
          throw new Error(`content/courses/${slug}/${file} : frontmatter invalide (mettre entre guillemets les lignes contenant « : »)\n${issues}`)
        }
      }
      for (const card of course.flashcards) {
        if (card.chapter && !chapterNumbers.has(card.chapter)) throw new Error(`${slug}/flashcards.json : ${card.id} vise le chapitre ${card.chapter} inexistant`)
      }
      return course
    })
}

export function loadLabs() {
  const dir = path.join(ROOT, 'labs')
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      const slug = f.replace(/\.json$/, '')
      if (!existsSync(path.join(dir, `${slug}.md`))) throw new Error(`content/labs/${slug}.md manquant`)
      return { slug, ...readJson(path.join(dir, f), LabSchema) }
    })
}

export function loadCheatsheet() {
  return readJson(path.join(ROOT, 'cheatsheet.json'), CheatsheetSchema)
}

export type LoadedCourse = ReturnType<typeof loadCourses>[number]
