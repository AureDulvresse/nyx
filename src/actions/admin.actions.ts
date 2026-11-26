'use server'

import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { randomBytes } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { userRepo } from '@/repositories'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import type { CurrentUser, UserAccount } from '@/domain'
import { CreateUserSchema, DeleteUserSchema, ResetUserPasswordSchema, SetUserDisabledSchema, UpdateUserRoleSchema } from '@/lib/schemas'

const ADMIN = { adminOnly: true } as const

// Readable but strong (~95 bits): shown once to the admin, to hand over to the learner.
function temporaryPassword(): string {
  return randomBytes(12).toString('base64url').replace(/[-_]/g, 'x').slice(0, 16)
}

/** An admin can't lock themselves out, and the platform always keeps one active admin. */
async function guardAdminChange(actor: CurrentUser, targetId: string, removesAdmin: boolean): Promise<string | null> {
  if (targetId === actor.id) return 'Tu ne peux pas faire ça sur ton propre compte.'
  const target = await userRepo.findById(targetId)
  if (!target) return 'Compte introuvable.'
  if (removesAdmin && target.role === 'admin' && !target.disabledAt && (await userRepo.countActiveAdmins()) <= 1) {
    return 'Il doit rester au moins un administrateur actif.'
  }
  return null
}

export async function createUser(input: z.infer<typeof CreateUserSchema>): Promise<ActionResult<{ user: UserAccount; temporaryPassword: string | null }>> {
  const v = CreateUserSchema.safeParse(input)
  if (!v.success) return err(v.error.issues[0]?.message ?? 'Données invalides.', 'VALIDATION')

  return runUserAction(
    async () => {
      if (await userRepo.findByEmail(v.data.email)) return err('Un compte existe déjà avec cette adresse.', 'EMAIL_TAKEN')
      const generated = v.data.password ? null : temporaryPassword()
      const user = await userRepo.create({
        email: v.data.email,
        name: v.data.name,
        role: v.data.role,
        passwordHash: await bcrypt.hash(v.data.password || generated!, 12),
      })
      revalidatePath('/admin/users')
      return ok({ user, temporaryPassword: generated })
    },
    { message: 'Impossible de créer le compte.', code: 'DB_ERROR', ...ADMIN }
  )
}

export async function updateUserRole(input: z.infer<typeof UpdateUserRoleSchema>): Promise<ActionResult> {
  const v = UpdateUserRoleSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (actor) => {
      const blocked = await guardAdminChange(actor, v.data.userId, v.data.role !== 'admin')
      if (blocked) return err(blocked, 'FORBIDDEN')
      await userRepo.update(v.data.userId, { role: v.data.role })
      revalidatePath('/admin/users')
      return ok(undefined)
    },
    { message: 'Impossible de changer le rôle.', code: 'DB_ERROR', ...ADMIN }
  )
}

export async function setUserDisabled(input: z.infer<typeof SetUserDisabledSchema>): Promise<ActionResult> {
  const v = SetUserDisabledSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (actor) => {
      const blocked = await guardAdminChange(actor, v.data.userId, v.data.disabled)
      if (blocked) return err(blocked, 'FORBIDDEN')
      // Takes effect on the learner's next request: getCurrentUser re-reads the account each time.
      await userRepo.update(v.data.userId, { disabledAt: v.data.disabled ? new Date() : null })
      revalidatePath('/admin/users')
      return ok(undefined)
    },
    { message: 'Impossible de modifier le compte.', code: 'DB_ERROR', ...ADMIN }
  )
}

export async function resetUserPassword(input: z.infer<typeof ResetUserPasswordSchema>): Promise<ActionResult<{ temporaryPassword: string }>> {
  const v = ResetUserPasswordSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (actor) => {
      const blocked = await guardAdminChange(actor, v.data.userId, false)
      if (blocked) return err(blocked, 'FORBIDDEN')
      const password = temporaryPassword()
      await userRepo.update(v.data.userId, { passwordHash: await bcrypt.hash(password, 12) })
      return ok({ temporaryPassword: password })
    },
    { message: 'Impossible de réinitialiser le mot de passe.', code: 'DB_ERROR', ...ADMIN }
  )
}

export async function deleteUser(input: z.infer<typeof DeleteUserSchema>): Promise<ActionResult> {
  const v = DeleteUserSchema.safeParse(input)
  if (!v.success) return err(v.error.message, 'VALIDATION')

  return runUserAction(
    async (actor) => {
      const blocked = await guardAdminChange(actor, v.data.userId, true)
      if (blocked) return err(blocked, 'FORBIDDEN')
      // Cascades to the learner's progress, attempts, reviews, notes and lab history.
      await userRepo.delete(v.data.userId)
      revalidatePath('/admin/users')
      return ok(undefined)
    },
    { message: 'Impossible de supprimer le compte.', code: 'DB_ERROR', ...ADMIN }
  )
}
