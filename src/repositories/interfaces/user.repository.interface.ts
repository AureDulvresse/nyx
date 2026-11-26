import type { UserAccount, UserRole } from '@/domain'

export interface AppUser extends UserAccount {
  passwordHash: string
}

export interface IUserRepository {
  findByEmail(email: string): Promise<AppUser | null>
  findById(id: string): Promise<AppUser | null>
  list(): Promise<UserAccount[]>
  countActiveAdmins(): Promise<number>
  create(input: { email: string; name: string; role: UserRole; passwordHash: string }): Promise<UserAccount>
  update(
    id: string,
    data: Partial<{ email: string; name: string; role: UserRole; passwordHash: string; disabledAt: Date | null }>
  ): Promise<UserAccount>
  touchLogin(id: string): Promise<void>
  delete(id: string): Promise<void>
}
