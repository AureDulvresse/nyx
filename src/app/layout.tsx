import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { THEME_INIT_SCRIPT } from '@/lib/theme'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' })

export const metadata: Metadata = {
  title: 'Nyx — Master the night, own the light.',
  description: "Nyx — plateforme d'apprentissage de la cybersécurité et de l'IA.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>): React.JSX.Element {
  return (
    // suppressHydrationWarning: the init script sets data-theme before React hydrates.
    <html lang="fr" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable} ${jakarta.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full text-text-primary">{children}</body>
    </html>
  )
}
