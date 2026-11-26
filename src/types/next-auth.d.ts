import type { DefaultSession } from 'next-auth'
import type { UserRole } from '@/domain'

declare module 'next-auth' {
  interface Session {
    user: { id: string } & DefaultSession['user']
  }
  interface User {
    role?: UserRole
  }
}
