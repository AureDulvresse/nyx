import { prisma } from '@/lib/prisma'
import type { IUserRepository, AppUser } from '../interfaces'
import type { UserAccount, UserRole } from '@/domain'

const normalizeEmail = (email: string): string => email.trim().toLowerCase()

function toAccount<T extends { role: string; passwordHash?: string }>(user: T): Omit<T, 'role' | 'passwordHash'> & { role: UserRole } {
  const rest: Record<string, unknown> = { ...user }
  delete rest.passwordHash
  delete rest.role
  const safeRole: UserRole = user.role === 'admin' ? 'admin' : 'learner'
  return { ...(rest as Omit<T, 'role' | 'passwordHash'>), role: safeRole }
}

const ACCOUNT_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  disabledAt: true,
  lastLoginAt: true,
  createdAt: true,
} as const

export class PrismaUserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<AppUser | null> {
    const user = await prisma.user.findUnique({ where: { email: normalizeEmail(email) } })
    return user ? { ...toAccount(user), passwordHash: user.passwordHash } : null
  }

  async findById(id: string): Promise<AppUser | null> {
    const user = await prisma.user.findUnique({ where: { id } })
    return user ? { ...toAccount(user), passwordHash: user.passwordHash } : null
  }

  async list(): Promise<UserAccount[]> {
    const users = await prisma.user.findMany({ select: ACCOUNT_SELECT, orderBy: { createdAt: 'asc' } })
    return users.map(toAccount)
  }

  async countActiveAdmins(): Promise<number> {
    return prisma.user.count({ where: { role: 'admin', disabledAt: null } })
  }

  async create(input: { email: string; name: string; role: UserRole; passwordHash: string }): Promise<UserAccount> {
    const user = await prisma.user.create({ data: { ...input, email: normalizeEmail(input.email) }, select: ACCOUNT_SELECT })
    return toAccount(user)
  }

  async update(
    id: string,
    data: Partial<{ email: string; name: string; role: UserRole; passwordHash: string; disabledAt: Date | null }>
  ): Promise<UserAccount> {
    const user = await prisma.user.update({
      where: { id },
      data: { ...data, ...(data.email ? { email: normalizeEmail(data.email) } : {}) },
      select: ACCOUNT_SELECT,
    })
    return toAccount(user)
  }

  async touchLogin(id: string): Promise<void> {
    await prisma.user.update({ where: { id }, data: { lastLoginAt: new Date() } })
  }

  async delete(id: string): Promise<void> {
    await prisma.user.delete({ where: { id } })
  }
}
