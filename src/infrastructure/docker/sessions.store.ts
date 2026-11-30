export interface SessionData {
  kaliId: string
  /** User who started the session: only they may attach a terminal to it. */
  ownerId: string
  kind: 'lab' | 'tp'
  tpId?: string
}

declare global {
  var labSessionsGlobal: Map<string, SessionData> | undefined
}

export const sessions: Map<string, SessionData> = globalThis.labSessionsGlobal ?? new Map()

// The custom WebSocket server and Next server actions can load this module from separate bundles.
// Keep their session registry shared in production as well as during development.
globalThis.labSessionsGlobal = sessions
