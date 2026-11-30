// npm run content:notebooklm — writes docs/notebooklm/: one file per course with ready-to-paste
// NotebookLM instructions (course presentation + one per chapter), built from content/.
// Rerun after editing a course: the instructions follow its titles, level and objectives.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

const ROOT = process.cwd()
const COURSES = path.join(ROOT, 'content/courses')
const OUT = path.join(ROOT, 'docs/notebooklm')
// NotebookLM's customization box is short: stay under this to paste without trimming.
// `-- --max 1000` raises it if the box accepts more (more objectives fit in each instruction).
const maxArg = process.argv.indexOf('--max')
const MAX_PROMPT = maxArg > 0 ? Number(process.argv[maxArg + 1]) || 500 : 500

const LEVEL: Record<string, string> = { beginner: 'débutant', intermediate: 'intermédiaire', advanced: 'avancé' }

type CourseMeta = { title: string; category: string; order: number; chapters: { number: number; title: string }[] }
type Chapter = { number: number; file: string; title: string; difficulty: string; objectives: string[] }

function audience(category: string): string {
  return category === 'Data' || category === 'IA / Cyber' ? 'en data et IA appliquées à la cybersécurité' : 'en cybersécurité'
}

// "Comprendre X" → "comprendre X": objectives become clauses inside the sentence.
const clause = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1).replace(/\.$/, '')

function chapterPrompt(course: CourseMeta, ch: Chapter): string {
  const head =
    `En français, en tutoyant, pour des apprenants ${audience(course.category)} de niveau ${LEVEL[ch.difficulty] ?? 'intermédiaire'}, ` +
    `explique « ${ch.title} » d'après la source seule, sans inventer de commande, de chiffre ni de date.`
  const tail =
    ' Termine par 3 points à retenir.' + (course.category === 'Offensif' ? ' Rappelle que ces techniques ne se pratiquent que sur des systèmes autorisés.' : '')
  // As many objectives as fit, in the chapter's order (the first ones are the core).
  const focus: string[] = []
  for (const o of ch.objectives) {
    const next = [...focus, clause(o)]
    if ((head + ` Objectifs : ${next.join(' ; ')}.` + tail).length > MAX_PROMPT) continue
    focus.push(clause(o))
  }
  return head + (focus.length ? ` Objectifs : ${focus.join(' ; ')}.` : '') + tail
}

function coursePrompt(course: CourseMeta): string {
  return (
    `Présente en français, en tutoyant et en 2 à 3 minutes, le cours « ${course.title} » à de futurs apprenants ${audience(course.category)} : ` +
    'à qui il s’adresse, ce qu’ils sauront faire et les grandes étapes du parcours. Appuie-toi uniquement sur la source, sans rien promettre ' +
    'qu’elle ne dise. Termine en invitant à commencer le chapitre 1.'
  )
}

function textList(value: unknown): string[] {
  return Array.isArray(value) ? value.map((v) => (typeof v === 'string' ? v : JSON.stringify(v))) : []
}

function loadChapters(slug: string): Chapter[] {
  const dir = path.join(COURSES, slug)
  return readdirSync(dir)
    .filter((f) => /^\d{2}-.*\.md$/.test(f))
    .sort()
    .map((file) => {
      const { data } = matter(readFileSync(path.join(dir, file), 'utf-8'))
      return {
        number: Number(file.slice(0, 2)),
        file,
        title: String(data.title ?? file),
        difficulty: String(data.difficulty ?? 'intermediate'),
        objectives: textList(data.objectives),
      }
    })
}

const block = (text: string): string => ['```text', text, '```'].join('\n')

function courseDoc(slug: string, course: CourseMeta, chapters: Chapter[]): string {
  const lines = [
    `# ${course.title} — consignes NotebookLM`,
    '',
    `Cours \`${slug}\` · ${chapters.length} chapitres · catégorie ${course.category}. Fichier généré par \`npm run content:notebooklm\` : ne pas l’éditer à la main.`,
    '',
    '## Présentation du cours (vidéo de 2 à 3 minutes)',
    '',
    `- **Source** : \`content/courses/${slug}/presentation.md\``,
    '- **Format conseillé** : vidéo, format court',
    '- **Où la publier** : page du cours → « Médias de présentation du cours (admin) »',
    '',
    block(coursePrompt(course)),
    '',
  ]
  for (const ch of chapters) {
    const prompt = chapterPrompt(course, ch)
    lines.push(
      `## Chapitre ${ch.number} — ${ch.title}`,
      '',
      `- **Source** : \`content/courses/${slug}/${ch.file}\` (seule source du notebook pour cette vidéo)`,
      `- **Niveau** : ${LEVEL[ch.difficulty] ?? ch.difficulty} · **Consigne** : ${prompt.length} caractères`,
      `- **Où la publier** : page du chapitre ${ch.number} → « Médias du chapitre (admin) »`,
      '',
      block(prompt),
      ''
    )
    if (ch.objectives.length) {
      lines.push('Avant de publier, vérifie que la vidéo couvre ces objectifs sans erreur :', '', ...ch.objectives.map((o) => `- [ ] ${o}`), '')
    }
  }
  return lines.join('\n')
}

const README = `# Consignes NotebookLM

Fichiers générés par \`npm run content:notebooklm\` à partir de \`content/courses/\` : un fichier par cours,
avec la consigne de la vidéo de présentation et une consigne par chapitre. Relance la commande après
avoir modifié un cours.

## Méthode

1. **Un notebook par vidéo, une seule source** : le fichier \`.md\` du chapitre (ou \`presentation.md\`
   pour la présentation du cours). Une source unique évite que NotebookLM mélange les chapitres.
   Si le \`.md\` n'est pas accepté, colle son texte comme source « Texte copié ».
2. **Aperçu vidéo → Personnaliser** : colle la consigne du bloc \`text\` (500 caractères au plus ; si la case
   en accepte davantage, \`npm run content:notebooklm -- --max 1000\` y fait entrer plus d'objectifs).
   La même consigne marche pour un aperçu audio, à publier dans l'onglet Audio du chapitre.
3. **Regarde la vidéo en entier** et coche les objectifs listés sous la consigne. Refais-la si une
   commande, un chiffre ou un article de loi est faux : la vidéo ne doit jamais contredire le texte.
4. **Télécharge le MP4** et téléverse-le dans Nyx (page du chapitre ou du cours, encadré admin).
   Formats acceptés : MP4 (H.264/AAC) ou WebM jusqu'à 4 Go ; audio MP3/M4A/OGG/WAV jusqu'à 500 Mo.

La vidéo donne une vue d'ensemble ; le texte reste la référence et le quiz valide le chapitre.

## Cours
`

const courses = readdirSync(COURSES)
  .map((slug) => ({ slug, meta: JSON.parse(readFileSync(path.join(COURSES, slug, 'course.json'), 'utf-8')) as CourseMeta }))
  .sort((a, b) => a.meta.order - b.meta.order)

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
let prompts = 0
const index: string[] = []
for (const { slug, meta } of courses) {
  const chapters = loadChapters(slug)
  const name = `${String(meta.order).padStart(2, '0')}-${slug}.md`
  writeFileSync(path.join(OUT, name), courseDoc(slug, meta, chapters))
  index.push(`- [${meta.title}](${name}) — ${chapters.length} chapitres`)
  prompts += chapters.length + 1
}
writeFileSync(path.join(OUT, 'README.md'), README + '\n' + index.join('\n') + '\n')
console.log(`${courses.length} cours, ${prompts} consignes → docs/notebooklm/`)
