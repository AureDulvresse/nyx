import type { ILabRepository } from '@/repositories'
import type { IDockerService } from '@/infrastructure/docker/docker.service'
import type { CompletedLabSession, FlagSubmitResult, HintUnlockResult, LabSession } from '@/domain'
import { labConfig } from '@/config/lab.config'

// Deducted once per flag the first time its hint is unlocked — steep enough that solving without
// help still matters for the score, light enough that a genuinely stuck user isn't punished out
// of finishing the lab.
const HINT_PENALTY_RATIO = 0.15

// Best score (incl. bonus) reached per lab across all completed sessions, keyed by lab id.
export function bestPointsByLab(sessions: Pick<CompletedLabSession, 'labId' | 'score' | 'bonusPoints'>[]): Record<string, number> {
  const points: Record<string, number> = {}
  for (const s of sessions) {
    points[s.labId] = Math.max(points[s.labId] ?? 0, s.score + s.bonusPoints)
  }
  return points
}

export class LabService {
  constructor(
    private labRepo: ILabRepository,
    private dockerService: IDockerService
  ) {}

  private async reapStaleSessions(): Promise<void> {
    const cutoff = new Date(Date.now() - labConfig.sessionTimeoutHours * 3600 * 1000)
    const stale = await this.labRepo.findStaleActiveSessions(cutoff)
    await Promise.allSettled(
      stale.map(async (session) => {
        await this.dockerService.stopLabEnvironment(session.id)
        await this.labRepo.updateSessionStatus(session.id, 'expired')
      })
    )
  }

  /** The session, if it belongs to this learner and is still running. */
  private async ownedActiveSession(userId: string, sessionId: string): Promise<LabSession | null> {
    const session = await this.labRepo.findSession(sessionId)
    return session && session.userId === userId && session.status === 'active' ? session : null
  }

  async startSession(userId: string, labId: string): Promise<LabSession> {
    // A session whose Docker containers were torn down without going through stopSession (browser
    // closed, process killed, host rebooted) stays "active" in the DB forever otherwise, silently
    // eating one of the few concurrent slots until nobody can start a lab at all.
    await this.reapStaleSessions()

    // One lab at a time per learner, so one account can't hold every shared slot.
    if (await this.labRepo.findActiveSessionForUser(userId)) {
      throw new Error('Tu as déjà un lab en cours : termine-le ou arrête-le avant d’en lancer un autre.')
    }

    const { maxConcurrentSessions } = labConfig
    const activeCount = await this.labRepo.countActiveSessions()
    if (activeCount >= maxConcurrentSessions) {
      throw new Error(`Maximum ${maxConcurrentSessions} sessions concurrentes atteint`)
    }

    const lab = await this.labRepo.findById(labId)
    if (!lab || !lab.published) throw new Error('Lab introuvable ou non publié')

    const sessionId = crypto.randomUUID()
    const { kaliId, networkId } = await this.dockerService.startLabEnvironment(lab, sessionId, userId)

    return this.labRepo.createSession(sessionId, labId, userId, kaliId, networkId)
  }

  async submitFlag(userId: string, sessionId: string, flagValue: string, activeElapsedSeconds?: number): Promise<FlagSubmitResult> {
    const session = await this.ownedActiveSession(userId, sessionId)
    if (!session) return { success: false }

    const lab = await this.labRepo.findById(session.labId)
    const flag = lab?.flags?.find((f) => f.value === flagValue)
    if (!flag) return { success: false }

    const { alreadyCaptured } = await this.labRepo.captureFlag(sessionId, flag.id)
    if (alreadyCaptured) return { success: false }

    const newScore = session.score + flag.points
    const totalPoints = lab?.totalPoints ?? 0
    const labCompleted = newScore >= totalPoints

    // Bonus for finishing under the estimated time — up to 20% of the lab's total points,
    // tapering linearly to 0 as the active time (terminal provisioning excluded) approaches the
    // estimate, and 0 beyond it. Only computed on the flag that actually completes the lab.
    let bonusPoints = 0
    if (labCompleted && lab && activeElapsedSeconds !== undefined) {
      const estimatedSeconds = lab.estimatedTime * 60
      if (activeElapsedSeconds < estimatedSeconds) {
        bonusPoints = Math.round(lab.totalPoints * 0.2 * (1 - activeElapsedSeconds / estimatedSeconds))
      }
    }

    await this.labRepo.updateSessionStatus(sessionId, labCompleted ? 'completed' : 'active', newScore, bonusPoints)
    if (labCompleted) await this.dockerService.stopLabEnvironment(sessionId)

    return {
      success: true,
      flagId: flag.flagId,
      points: flag.points,
      labCompleted,
      totalScore: newScore + bonusPoints,
      bonusPoints: labCompleted ? bonusPoints : undefined,
    }
  }

  async stopSession(userId: string, sessionId: string): Promise<void> {
    if (!(await this.ownedActiveSession(userId, sessionId))) throw new Error('Session introuvable ou déjà terminée.')
    await this.dockerService.stopLabEnvironment(sessionId)
    await this.labRepo.updateSessionStatus(sessionId, 'expired')
  }

  async unlockHint(userId: string, sessionId: string, flagId: string): Promise<HintUnlockResult> {
    const session = await this.ownedActiveSession(userId, sessionId)
    if (!session) throw new Error('Session introuvable ou inactive')

    const lab = await this.labRepo.findById(session.labId)
    const flag = lab?.flags?.find((f) => f.id === flagId)
    if (!flag) throw new Error('Flag introuvable')

    const { alreadyUnlocked } = await this.labRepo.unlockHintRecord(sessionId, flagId)

    let penalty = 0
    if (!alreadyUnlocked) {
      penalty = Math.round(flag.points * HINT_PENALTY_RATIO)
      if (penalty > 0) {
        await this.labRepo.updateSessionStatus(sessionId, 'active', Math.max(0, session.score - penalty))
      }
    }

    return { hint: flag.hint, penalty, alreadyUnlocked }
  }
}
