// Score minimum pour réussir un quiz de chapitre (et donc le valider) — même seuil que les examens et que la détection des chapitres faibles.
export const QUIZ_PASS_RATIO = 0.7

// WebSocket endpoint served by server.ts that bridges xterm.js to `docker exec` in a session's Kali box.
export const TERMINAL_WS_PATH = '/ws/terminal'

export function terminalWsUrl(sessionId: string): string {
  return `${TERMINAL_WS_PATH}?sessionId=${sessionId}`
}

export const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: 'Débutant',
  intermediate: 'Intermédiaire',
  advanced: 'Avancé',
}

// Navigation principale : la boucle d'apprentissage, rien d'autre.
export const NAV_ITEMS = [
  { label: "Aujourd'hui", href: '/', icon: 'Sun03Icon' },
  { label: 'Cours', href: '/courses', icon: 'BookOpen01Icon' },
  { label: 'Révision', href: '/flashcards', icon: 'Cards01Icon' },
  { label: 'Pratique', href: '/practice', icon: 'ComputerTerminal01Icon' },
] as const
