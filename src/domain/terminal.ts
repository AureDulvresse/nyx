export interface CommandLogEntry {
  id: string
  sessionId: string
  command: string
  output: string | null
  exitCode: number | null
  executedAt: Date
}
