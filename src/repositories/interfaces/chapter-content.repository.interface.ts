import type { Resource, ResourceType } from '@/domain'

export interface IResourceRepository {
  /** Curated resources + the ones this learner added. */
  findByChapter(chapterId: string, userId: string): Promise<Resource[]>
  create(userId: string, input: { chapterId: string; title: string; url: string; type: ResourceType; note?: string }): Promise<Resource>
  /** Only the learner's own resources can be deleted; returns false otherwise. */
  delete(userId: string, id: string): Promise<boolean>
}
