import { Header } from '@/components/features/layout/Header'
import { MobileTabBar } from '@/components/features/layout/AppNav'
import { Toaster } from '@/components/ui/sonner'
import { MotionProvider } from '@/components/common/MotionProvider'
import { statsRepo } from '@/repositories'
import { calculateStreak } from '@/services'
import { requireUser } from '@/lib/auth/current-user'

export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>): Promise<React.JSX.Element> {
  const user = await requireUser()
  const streak = calculateStreak(await statsRepo.getActivityDates(user.id))

  return (
    <MotionProvider>
      <Header streak={streak} user={user} />
      {/* The light canvas sits inside the dark frame, like a sheet on a desk. */}
      <div className="px-0 pb-20 md:px-3 md:pb-3">
        {/* overflow-x-clip: a last guard against horizontal page scroll; unlike hidden it keeps sticky children working. */}
        <main className="canvas mx-auto min-h-[calc(100vh-4.75rem)] max-w-[1440px] overflow-x-clip px-4 py-8 md:rounded-[28px] md:px-8 md:py-10">
          {children}
        </main>
      </div>
      <MobileTabBar />
      {/* Top-right, under the header: bottom-anchored toasts would cover the floating audio player
          and the mobile tab bar. */}
      <Toaster position="top-right" offset={{ top: 76, right: 20 }} mobileOffset={{ top: 72 }} closeButton richColors={false} />
    </MotionProvider>
  )
}
