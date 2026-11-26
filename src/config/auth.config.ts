import type { NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { verifyCredentials } from '@/lib/auth/credentials'

export const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mot de passe', type: 'password' },
      },
      authorize: async (credentials) => {
        const email = credentials?.email
        const password = credentials?.password
        if (typeof email !== 'string' || typeof password !== 'string') return null

        const user = await verifyCredentials(email, password)
        return user ? { id: user.id, email: user.email, name: user.name, role: user.role } : null
      },
    }),
  ],
  callbacks: {
    // The JWT only carries identity; role and "disabled" are re-checked from the DB on each request
    // (see getCurrentUser), so an admin's change applies without waiting for the token to expire.
    jwt({ token, user }) {
      if (user?.id) token.sub = user.id
      if (user?.email) token.email = user.email
      return token
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub
        if (token.email) session.user.email = token.email
      }
      return session
    },
  },
}
