import 'server-only'
import { userRepo } from '@/repositories'
import type { CurrentUser } from '@/domain'

/**
 * The active account behind a session's claims, re-read from the DB. Tokens issued before accounts
 * existed carry the email as subject: fall back to it. Shared by pages (auth()) and by routes that
 * read the JWT directly (tusd hook), so both recognize the same sessions.
 */
export async function findSessionUser(claims: { id?: string | null; email?: string | null }): Promise<CurrentUser | null> {
  const user =
    (claims.id ? await userRepo.findById(claims.id) : null) ?? (claims.email ? await userRepo.findByEmail(claims.email) : null)
  if (!user || user.disabledAt) return null
  return { id: user.id, email: user.email, name: user.name, role: user.role }
}
