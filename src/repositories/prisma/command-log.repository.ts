import { prisma } from '@/lib/prisma'
import type { ICommandLogRepository } from '../interfaces'
import type { CommandLogEntry } from '@/domain'

export class PrismaCommandLogRepository implements ICommandLogRepository {
  async create(sessionId: string, command: string): Promise<CommandLogEntry> {
    return prisma.commandLogEntry.create({ data: { sessionId, command } })
  }

  async saveResult(id: string, output: string, exitCode: number): Promise<void> {
    await prisma.commandLogEntry.update({ where: { id }, data: { output, exitCode } })
  }

  async findBySession(sessionId: string): Promise<CommandLogEntry[]> {
    const entries = await prisma.commandLogEntry.findMany({
      where: { sessionId },
      orderBy: { executedAt: 'desc' },
      take: 100,
    })
    return entries.reverse()
  }
}
