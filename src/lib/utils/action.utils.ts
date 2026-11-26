import { err, type ActionResult } from './result'
import { getCurrentUser } from '@/lib/auth/current-user'
import type { CurrentUser } from '@/domain'

interface ActionErrorOptions {
  /** Message returned when the handler throws (or when the thrown value isn't an Error). */
  message: string
  code?: string
  /** Return the thrown Error's own message instead of `message` (for user-facing service errors). */
  exposeError?: boolean
}

// Shared try/catch for server actions: any exception thrown by `handler` becomes an err() result
// instead of propagating to the client as an opaque server error.
export async function runAction<T>(
  handler: () => Promise<ActionResult<T>>,
  { message, code, exposeError = false }: ActionErrorOptions
): Promise<ActionResult<T>> {
  try {
    return await handler()
  } catch (e) {
    return err(exposeError && e instanceof Error ? e.message : message, code)
  }
}

/**
 * Server actions are public HTTP endpoints: every one that touches learner data goes through this,
 * which resolves the signed-in user (or refuses) before running the handler.
 */
export async function runUserAction<T>(
  handler: (user: CurrentUser) => Promise<ActionResult<T>>,
  options: ActionErrorOptions & { adminOnly?: boolean }
): Promise<ActionResult<T>> {
  const user = await getCurrentUser()
  if (!user) return err('Session expirée — reconnecte-toi.', 'UNAUTHENTICATED')
  if (options.adminOnly && user.role !== 'admin') return err('Action réservée aux administrateurs.', 'FORBIDDEN')
  return runAction(() => handler(user), options)
}
