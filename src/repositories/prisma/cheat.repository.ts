import { prisma } from '@/lib/prisma'
import type { ICheatRepository } from '../interfaces'
import type { CheatEntry } from '@/domain'

const ENTRY_SELECT = {
  id: true,
  category: true,
  subcategory: true,
  title: true,
  command: true,
  description: true,
  example: true,
  tags: true,
} as const

export class PrismaCheatRepository implements ICheatRepository {
  async search(userId: string, query?: string, category?: string): Promise<CheatEntry[]> {
    const entries = await prisma.cheatEntry.findMany({
      where: {
        ...(category ? { category } : {}),
        ...(query
          ? {
              OR: [
                { title: { contains: query, mode: 'insensitive' } },
                { command: { contains: query, mode: 'insensitive' } },
                { description: { contains: query, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      select: { ...ENTRY_SELECT, favorites: { where: { userId }, select: { userId: true } } },
      orderBy: { title: 'asc' },
    })
    return entries.map(({ favorites, ...e }) => ({ ...(e as unknown as Omit<CheatEntry, 'isFavorite'>), isFavorite: favorites.length > 0 }))
  }

  async listCategories(): Promise<string[]> {
    const rows = await prisma.cheatEntry.findMany({ distinct: ['category'], select: { category: true } })
    return rows.map((r) => r.category)
  }

  /** Returns the new favorite state. */
  async toggleFavorite(userId: string, cheatEntryId: string): Promise<boolean> {
    const key = { userId_cheatEntryId: { userId, cheatEntryId } }
    const existing = await prisma.cheatFavorite.findUnique({ where: key })
    if (existing) {
      await prisma.cheatFavorite.delete({ where: key })
      return false
    }
    await prisma.cheatFavorite.create({ data: { userId, cheatEntryId } })
    return true
  }
}
