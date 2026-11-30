import type { CommandLogEntry } from '@/domain'

export interface ICommandLogRepository {
  create(sessionId: string, command: string): Promise<CommandLogEntry>
  saveResult(id: string, output: string, exitCode: number): Promise<void>
  findBySession(sessionId: string): Promise<CommandLogEntry[]>
}
