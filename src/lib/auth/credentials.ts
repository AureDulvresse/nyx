import 'server-only'
import bcrypt from 'bcryptjs'
import { userRepo } from '@/repositories'
import type { CurrentUser } from '@/domain'

// Compared against when the email is unknown, so a wrong email takes as long as a wrong password.
const DUMMY_HASH = bcrypt.hashSync('nyx-timing-equalizer', 10)

/** Returns the user when the credentials match an active account, null otherwise. */
export async function verifyCredentials(email: string, password: string): Promise<CurrentUser | null> {
  const user = await userRepo.findByEmail(email)
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH)
  if (!user || !valid || user.disabledAt) return null
  await userRepo.touchLogin(user.id)
  return { id: user.id, email: user.email, name: user.name, role: user.role }
}
