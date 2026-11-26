'use server'

import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { userRepo } from '@/repositories'
import { ok, err, ActionResult } from '@/lib/utils/result'
import { runUserAction } from '@/lib/utils/action.utils'
import { checkRateLimit } from '@/lib/utils/rate-limit'
import { ChangePasswordSchema, UpdateProfileSchema } from '@/lib/schemas'

async function passwordMatches(userId: string, password: string | undefined): Promise<boolean> {
  const user = await userRepo.findById(userId)
  return Boolean(user && password && (await bcrypt.compare(password, user.passwordHash)))
}

export async function updateProfile(input: z.infer<typeof UpdateProfileSchema>): Promise<ActionResult> {
  const v = UpdateProfileSchema.safeParse(input)
  if (!v.success) return err(v.error.issues[0]?.message ?? 'Données invalides.', 'VALIDATION')

  return runUserAction(
    async (user) => {
      const emailChanged = v.data.email !== user.email
      if (emailChanged) {
        // The email is the login: changing it needs the password, like changing the password does.
        if (!(await checkRateLimit(`account-verify:${user.id}`, 5, 300))) return err('Trop de tentatives, réessaie dans quelques minutes.', 'RATE_LIMIT')
        if (!(await passwordMatches(user.id, v.data.currentPassword))) return err('Mot de passe actuel incorrect.', 'INVALID_PASSWORD')
        const taken = await userRepo.findByEmail(v.data.email)
        if (taken && taken.id !== user.id) return err('Cette adresse est déjà utilisée par un autre compte.', 'EMAIL_TAKEN')
      }
      await userRepo.update(user.id, { name: v.data.name, ...(emailChanged ? { email: v.data.email } : {}) })
      revalidatePath('/', 'layout')
      return ok(undefined)
    },
    { message: 'Impossible de mettre à jour le profil.', code: 'DB_ERROR' }
  )
}

export async function changePassword(input: z.infer<typeof ChangePasswordSchema>): Promise<ActionResult> {
  const v = ChangePasswordSchema.safeParse(input)
  if (!v.success) return err(v.error.issues[0]?.message ?? 'Données invalides.', 'VALIDATION')

  return runUserAction(
    async (user) => {
      if (!(await checkRateLimit(`account-verify:${user.id}`, 5, 300))) return err('Trop de tentatives, réessaie dans quelques minutes.', 'RATE_LIMIT')
      if (!(await passwordMatches(user.id, v.data.currentPassword))) return err('Mot de passe actuel incorrect.', 'INVALID_PASSWORD')
      await userRepo.update(user.id, { passwordHash: await bcrypt.hash(v.data.newPassword, 12) })
      return ok(undefined)
    },
    { message: 'Impossible de changer le mot de passe.', code: 'DB_ERROR' }
  )
}
