// npm run content:check [-- <slug> ...]  — sans argument : tous les cours.
// 1) every chapter and presentation compiles as MDX (same plugins as the app); 2) content/ loads with the zod schemas.
import { compile } from '@mdx-js/mdx'
import remarkGfm from 'remark-gfm'
import matter from 'gray-matter'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { loadCourses } from './load'

const slugs = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(path.join(process.cwd(), 'content/courses'))
let failures = 0
for (const slug of slugs) {
  const dir = path.join(process.cwd(), 'content/courses', slug)
  // presentation.md (optional) is the course's overview, rendered on the course page.
  for (const file of readdirSync(dir).filter((f) => /^\d{2}-.*\.md$/.test(f) || f === 'presentation.md')) {
    const { content } = matter(readFileSync(path.join(dir, file), 'utf-8'))
    try {
      await compile(content, { remarkPlugins: [remarkGfm] })
    } catch (e) {
      failures++
      console.log(`MDX ✗ ${slug}/${file}: ${e instanceof Error ? e.message : e}`)
    }
  }
}
try {
  // Only the requested courses: one unfinished course elsewhere must not mask the others' results.
  const courses = loadCourses(slugs)
  for (const slug of slugs) {
    const c = courses.find((x) => x.slug === slug)
    if (!c) { failures++; console.log(`✗ ${slug} introuvable`); continue }
    const q = Object.values(c.quizzes).reduce((n, x) => n + x.questions.length, 0)
    console.log(`✓ ${slug}: ${c.meta.chapters.length} chapitres, ${q} questions de quiz, ${c.exam?.questions.length ?? 0} d'examen, ${c.flashcards.length} flashcards, ${Object.keys(c.tps).length} TP`)
  }
} catch (e) {
  failures++
  console.log(`Schéma ✗ ${e instanceof Error ? e.message : e}`)
}
console.log(failures ? `${failures} erreur(s)` : 'OK')
process.exit(failures ? 1 : 0)
