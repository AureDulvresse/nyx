import { z } from 'zod'

const email = z.string().trim().toLowerCase().email('Adresse email invalide.').max(254)
const name = z.string().trim().max(80, '80 caractères maximum.')
// Length over complexity rules: a long passphrase is both stronger and easier to remember.
export const PASSWORD_MIN_LENGTH = 10
const password = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Au moins ${PASSWORD_MIN_LENGTH} caractères.`)
  .max(128, '128 caractères maximum.')

export const UpdateProfileSchema = z.object({
  name,
  email,
  /** Required only when the email changes. */
  currentPassword: z.string().max(128).optional(),
})

export const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Mot de passe actuel requis.').max(128),
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { message: 'Les deux mots de passe diffèrent.', path: ['confirmPassword'] })

const role = z.enum(['admin', 'learner'])

export const CreateUserSchema = z.object({
  email,
  name,
  role,
  /** Empty: a temporary password is generated and shown once to the admin. */
  password: z.union([password, z.literal('')]).optional(),
})

export const UpdateUserRoleSchema = z.object({ userId: z.string().min(1), role })
export const SetUserDisabledSchema = z.object({ userId: z.string().min(1), disabled: z.boolean() })
export const ResetUserPasswordSchema = z.object({ userId: z.string().min(1) })
export const DeleteUserSchema = z.object({ userId: z.string().min(1) })
