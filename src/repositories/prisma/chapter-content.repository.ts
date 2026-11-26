import { prisma } from '@/lib/prisma'
import type { IResourceRepository } from '../interfaces'
import type { Resource, ResourceType } from '@/domain'

export class PrismaResourceRepository implements IResourceRepository {
  /** Curated resources + the ones this learner added. */
  async findByChapter(chapterId: string, userId: string): Promise<Resource[]> {
    const resources = await prisma.resource.findMany({
      where: { chapterId, OR: [{ isCurated: true }, { userId }] },
      orderBy: { createdAt: 'asc' },
    })
    return resources as unknown as Resource[]
  }

  async create(
    userId: string,
    input: { chapterId: string; title: string; url: string; type: ResourceType; note?: string }
  ): Promise<Resource> {
    const resource = await prisma.resource.create({ data: { ...input, userId } })
    return resource as unknown as Resource
  }

  /** Only the learner's own, non-curated resources can be deleted. Returns false otherwise. */
  async delete(userId: string, id: string): Promise<boolean> {
    const { count } = await prisma.resource.deleteMany({ where: { id, userId, isCurated: false } })
    return count > 0
  }
}
