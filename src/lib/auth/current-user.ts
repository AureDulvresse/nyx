import 'server-only'
import { cache } from 'react'
import { forbidden, redirect } from 'next/navigation'
import { auth } from '@/auth'
import { userRepo } from '@/repositories'
import type { CurrentUser } from '@/domain'

/**
 * The signed-in, active user — re-read from the DB once per request (React cache), so disabling an
 * account or changing a role takes effect immediately rather than when the JWT expires.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth()
  if (!session?.user) return null
  // Tokens issued before accounts existed carry the email as subject: fall back to it once.
  const user =
    (session.user.id ? await userRepo.findById(session.user.id) : null) ??
    (session.user.email ? await userRepo.findByEmail(session.user.email) : null)
  if (!user || user.disabledAt) return null
  return { id: user.id, email: user.email, name: user.name, role: user.role }
})

/** For pages and layouts: the current user, or a redirect to the login page. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}

/** For admin pages: non-admins get the 403 page. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser()
  if (user.role !== 'admin') forbidden()
  return user
}
