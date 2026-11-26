import type { CompletedLabSession, Lab, LabSession, LabSessionStatus } from '@/domain'

export interface ILabRepository {
  findAll(): Promise<Lab[]>
  findById(id: string): Promise<Lab | null>
  /** Platform-wide count (shared Docker capacity). */
  countActiveSessions(): Promise<number>
  findActiveSessionForUser(userId: string): Promise<LabSession | null>
  findCompletedSessions(userId: string): Promise<CompletedLabSession[]>
  findStaleActiveSessions(olderThan: Date): Promise<LabSession[]>
  findSessionsByLabId(labId: string, userId: string): Promise<LabSession[]>
  createSession(id: string, labId: string, userId: string, kaliId: string, networkId: string): Promise<LabSession>
  findSession(sessionId: string): Promise<LabSession | null>
  updateSessionStatus(sessionId: string, status: LabSessionStatus, score?: number, bonusPoints?: number): Promise<LabSession>
  captureFlag(sessionId: string, flagId: string): Promise<{ alreadyCaptured: boolean }>
  unlockHintRecord(sessionId: string, flagId: string): Promise<{ alreadyUnlocked: boolean }>
}
