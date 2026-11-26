export type UserRole = 'admin' | 'learner'

/** The signed-in learner as the app sees it (never carries the password hash). */
export interface CurrentUser {
  id: string
  email: string
  name: string
  role: UserRole
}

export interface UserAccount extends CurrentUser {
  disabledAt: Date | null
  lastLoginAt: Date | null
  createdAt: Date
}
