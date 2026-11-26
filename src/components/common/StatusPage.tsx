import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { NyxMark } from '@/components/common/NyxLogo'

/** 404 / 403 / … : the status code big, one clear sentence, and where to go next. */
export function StatusPage({
  code,
  title,
  description,
  actions,
}: {
  code: string
  title: string
  description: React.ReactNode
  actions: { href: string; label: string; primary?: boolean }[]
}): React.JSX.Element {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center md:py-24">
      <NyxMark size={48} />
      <p className="mt-8 font-display text-8xl leading-none tracking-tighter text-violet-nyx/25 md:text-9xl" aria-hidden>
        {code}
      </p>
      <h1 className="mt-4 font-display text-3xl md:text-4xl">{title}</h1>
      <p className="mt-3 text-base leading-relaxed text-text-secondary">{description}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {actions.map((a) => (
          <Link key={a.href} href={a.href} className={buttonVariants({ variant: a.primary ? 'default' : 'secondary' })}>
            {a.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
