// Turns a chapter's raw MDX into text Piper can read naturally. Nothing the learner sees as course
// content is silently dropped: step lists and comparison tables are read as sentences, callouts are
// announced ("Astuce.", "Attention."), and only code is replaced by a short spoken cue.

/** Pronunciation fixes: term → how to write it so the French voice says it right. */
export type SpeechLexicon = Record<string, string>

function withFinalPunctuation(text: string): string {
  const trimmed = text.trim()
  if (!trimmed) return ''
  return /[.!?:;,…]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

const CALLOUT_LABELS: Record<string, string> = {
  CehCallout: 'Note CEH et OSCP.',
  AuditCallout: 'Audit et conformité.',
  TipCallout: 'Astuce.',
  WarningCallout: 'Attention.',
  LegalCallout: 'Cadre légal.',
}

// Only our own MDX components are parsed as tags: placeholders like <USER> or <PID> in the prose
// stay plain text instead of swallowing everything up to the next "/>".
const SELF_CLOSING = ['Steps', 'CompareTable', 'AttackDefenseTable', 'Figure'] as const

type Props = Record<string, string>

const STRING = String.raw`"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'`

function unescape(value: string): string {
  return value.replace(/\\(.)/g, '$1')
}

/** `{ key: "value", … }` object literals inside a JSX prop (no nesting needed for our components). */
function objectLiterals(source: string): Props[] {
  const objects: Props[] = []
  for (const [, body] of source.matchAll(/\{([^{}]*)\}/g)) {
    const props: Props = {}
    for (const m of body.matchAll(new RegExp(String.raw`(\w+)\s*:\s*(?:${STRING})`, 'g'))) {
      props[m[1]] = unescape(m[2] ?? m[3] ?? '')
    }
    if (Object.keys(props).length > 0) objects.push(props)
  }
  return objects
}

function attributes(source: string): Props {
  const props: Props = {}
  for (const m of source.matchAll(new RegExp(String.raw`(\w+)=(?:${STRING})`, 'g'))) props[m[1]] = unescape(m[2] ?? m[3] ?? '')
  return props
}

function speakComponent(name: (typeof SELF_CLOSING)[number], source: string): string {
  const s = withFinalPunctuation
  switch (name) {
    case 'Steps':
      return objectLiterals(source)
        .map((step, i) => `Étape ${i + 1} : ${s(step.title ?? '')} ${s(step.description ?? '')}`)
        .join('\n')
    case 'CompareTable': {
      const { titleA = 'Premier cas', titleB = 'Second cas' } = attributes(source)
      return objectLiterals(source)
        .map((row) => `${titleA} : ${row.a ?? ''} ; ${titleB} : ${s(row.b ?? '')}`)
        .join('\n')
    }
    case 'AttackDefenseTable':
      return objectLiterals(source)
        .map((row) => `${row.phase ?? ''}. Attaque : ${row.attack ?? ''} ; défense : ${s(row.defense ?? '')}`)
        .join('\n')
    case 'Figure': {
      const { caption, alt } = attributes(source)
      return caption || alt ? `Figure : ${s(caption || alt)}` : ''
    }
  }
}

/** Finds the end of a JSX tag starting at `start`, skipping over quoted strings (which may contain "/>"). */
function tagEnd(text: string, start: number): number {
  let quote: string | null = null
  for (let i = start; i < text.length; i++) {
    const c = text[i]
    if (quote) {
      if (c === '\\') i++
      else if (c === quote) quote = null
    } else if (c === '"' || c === "'") quote = c
    else if (c === '/' && text[i + 1] === '>') return i + 2
  }
  return -1
}

function replaceComponents(markdown: string): string {
  let out = ''
  let i = 0
  const opener = new RegExp(`<(${SELF_CLOSING.join('|')})\\b`, 'g')
  for (let m = opener.exec(markdown); m; m = opener.exec(markdown)) {
    const end = tagEnd(markdown, m.index)
    if (end === -1) break
    out += markdown.slice(i, m.index) + `\n\n${speakComponent(m[1] as (typeof SELF_CLOSING)[number], markdown.slice(m.index, end))}\n\n`
    i = end
    opener.lastIndex = end
  }
  out += markdown.slice(i)

  const callouts = Object.keys(CALLOUT_LABELS).join('|')
  return out
    .replace(new RegExp(`<(${callouts})\\b[^>]*>`, 'g'), (_m, name: string) => `\n\n${CALLOUT_LABELS[name]} `)
    .replace(new RegExp(`</(?:${callouts})>`, 'g'), '\n\n')
}

/** Markdown tables: one sentence per row, the separator row dropped. */
function speakTables(markdown: string): string {
  return markdown
    .split('\n')
    .map((line) => {
      if (!/^\s*\|.*\|\s*$/.test(line)) return line
      if (/^\s*\|[\s:|-]+\|\s*$/.test(line)) return ''
      const cells = line
        .trim()
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean)
      return withFinalPunctuation(cells.join(', '))
    })
    .join('\n')
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Whole-word replacements; entries with capitals are case-sensitive (acronyms), others are not. */
export function applyLexicon(text: string, lexicon: SpeechLexicon): string {
  // Longest first, so "reverse shell" wins over "shell".
  const entries = Object.entries(lexicon).sort((a, b) => b[0].length - a[0].length)
  let result = text
  for (const [term, spoken] of entries) {
    const flags = term === term.toLowerCase() ? 'giu' : 'gu'
    result = result.replace(new RegExp(`(?<![\\p{L}\\p{N}_])${escapeRegExp(term)}(?![\\p{L}\\p{N}_])`, flags), spoken)
  }
  return result
}

export function stripMarkdownForSpeech(markdown: string, lexicon: SpeechLexicon = {}): string {
  const text = replaceComponents(markdown)
    .replace(/```(\w*)[\s\S]*?```/g, (_m, lang: string) => (lang === 'mermaid' ? '\n\nUn schéma est affiché à l’écran.\n\n' : '\n\nVoir le code à l’écran.\n\n'))
  const prose = speakTables(text)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<\/?(?:br|hr|details|summary|sup|sub|kbd|span|div)[^>]*>/gi, ' ')
    // Headings and list items rarely end with punctuation: without one, the voice runs them into
    // the next sentence with no pause.
    .replace(/^#{1,6}\s+(.+)$/gm, (_m, title: string) => `\n${withFinalPunctuation(title)}\n`)
    .replace(/^\s*(?:[-*+]|\d+\.)\s+(.+)$/gm, (_m, item: string) => withFinalPunctuation(item))
    .replace(/^>\s?/gm, '')
    .replace(/\s*(?:->|=>|→)\s*/g, ', ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(?<![\w*])\*([^*\n]+)\*(?![\w*])/g, '$1')
    .replace(/(?<![\w_])_([^_\n]+)_(?![\w_])/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  // After the lexicon (which knows "CI/CD"): a slash between two words is an alternative, read as a
  // pause — not "barre oblique". Paths (/etc/passwd) start with a slash and are left alone.
  return applyLexicon(prose, lexicon).replace(/\S+/g, (token) =>
    /^[~.]?\//.test(token) || token.includes('://') ? token : token.replace(/(?<=\p{L})\/(?=\p{L})/gu, ', ')
  )
}

// Chunks are synthesized one by one by Piper while the previous one plays: a short first chunk
// makes playback start almost immediately, later chunks stay bounded so each request is fast.
const FIRST_SPEECH_CHUNK_LENGTH = 200
const MAX_SPEECH_CHUNK_LENGTH = 700

export function splitTextForSpeech(
  text: string,
  maxLength = MAX_SPEECH_CHUNK_LENGTH,
  firstMaxLength = FIRST_SPEECH_CHUNK_LENGTH
): string[] {
  const sentences = text
    .split(/\n{1,}/)
    // A sentence ends on punctuation FOLLOWED BY WHITESPACE: "192.168.1.1", "3.5" or "e.g." stay whole.
    .flatMap((paragraph) => paragraph.replace(/\s+/g, ' ').split(/(?<=[.!?…][»")]?)\s+/))
    .map((sentence) => sentence.trim())
    // A chunk made only of punctuation would make Piper return no audio.
    .filter((sentence) => /[\p{L}\p{N}]/u.test(sentence))

  const chunks: string[] = []
  let current = ''
  const limit = (): number => (chunks.length === 0 ? firstMaxLength : maxLength)

  for (const sentence of sentences) {
    for (const piece of splitLongSentence(withFinalPunctuation(sentence), maxLength)) {
      const candidate = current ? `${current} ${piece}` : piece
      if (current && candidate.length > limit()) {
        chunks.push(current)
        current = piece
      } else {
        current = candidate
      }
    }
  }
  if (current) chunks.push(current)
  return chunks
}

// Last resort for a single sentence longer than a chunk: cut on commas, then on spaces — never
// mid-word, which would make the voice stumble.
function splitLongSentence(sentence: string, maxLength: number): string[] {
  if (sentence.length <= maxLength) return [sentence]
  const parts: string[] = []
  let current = ''
  for (const word of sentence.split(/(?<=,)\s+|\s+/)) {
    const candidate = current ? `${current} ${word}` : word
    if (current && candidate.length > maxLength) {
      parts.push(current)
      current = word
    } else {
      current = candidate
    }
  }
  if (current) parts.push(current)
  return parts
}
