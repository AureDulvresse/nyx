import type { ReactNode } from 'react'

/** Editorial page title: small eyebrow, large serif heading, one sentence of context. */
export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
}: {
  title: string
  eyebrow?: string
  description?: ReactNode
  actions?: ReactNode
}): React.JSX.Element {
  return (
    <div className="flex flex-col gap-5 pb-2 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-sm font-medium text-text-muted">{eyebrow}</p>}
        <h1 className="font-display text-3xl text-text-primary md:text-4xl">{title}</h1>
        {description && <p className="mt-3 text-base leading-relaxed text-text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}
