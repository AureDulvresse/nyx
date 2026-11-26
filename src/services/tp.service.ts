import type { ITPRepository } from '@/repositories'
import type { IDockerService } from '@/infrastructure/docker/docker.service'
import { labConfig } from '@/config/lab.config'

const DEFAULT_TP_IMAGE = 'nyx/kali-tools'

export class TPService {
  constructor(
    private tpRepo: ITPRepository,
    private dockerService: IDockerService
  ) {}

  async startSession(userId: string, tpId: string): Promise<{ sessionId: string }> {
    const tp = await this.tpRepo.findById(tpId, userId)
    if (!tp) throw new Error('TP introuvable')

    const { maxConcurrentSessions } = labConfig
    const activeCount = await this.dockerService.countActiveTPSessions()
    if (activeCount >= maxConcurrentSessions) {
      throw new Error(`Maximum ${maxConcurrentSessions} sessions concurrentes atteint`)
    }

    const sessionId = crypto.randomUUID()
    await this.dockerService.startTPEnvironment(sessionId, DEFAULT_TP_IMAGE, tp.targets, userId)
    return { sessionId }
  }

  async stopSession(userId: string, sessionId: string): Promise<void> {
    if ((await this.dockerService.getSessionOwner(sessionId)) !== userId) throw new Error('Session introuvable.')
    await this.dockerService.stopTPEnvironment(sessionId)
  }
}
