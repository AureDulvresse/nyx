import { Fragment } from 'react'
import Link from 'next/link'

export interface BreadcrumbItem {
  label: string
  /** Omitted for the current page (last item). */
  href?: string
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }): React.JSX.Element {
  return (
    <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1.5 text-sm text-text-muted">
      {items.map((item, i) => (
        <Fragment key={`${item.label}-${i}`}>
          {i > 0 && <span aria-hidden>/</span>}
          {item.href ? (
            <Link href={item.href} className="hover:text-text-primary">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="font-medium text-text-primary">
              {item.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  )
}
