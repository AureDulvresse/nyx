import type { CurrentUser } from '@/domain'

/** "Aure Kounda" → "AK"; without a name, the first letter of the email. */
export function initials(user: Pick<CurrentUser, 'name' | 'email'>): string {
  const name = user.name.trim()
  if (!name) return (user.email[0] ?? '?').toUpperCase()
  const parts = name.split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')).toUpperCase()
}
