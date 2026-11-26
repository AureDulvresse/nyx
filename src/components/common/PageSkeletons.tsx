import { Skeleton } from '@/components/ui/skeleton'

// Loading states mirror each page's real layout so nothing jumps when content arrives.

function Panel({ className, children }: { className?: string; children?: React.ReactNode }): React.JSX.Element {
  return <div className={`rounded-3xl border border-border bg-surface ${className ?? ''}`}>{children}</div>
}

function HeaderLines({ wide = false }: { wide?: boolean }): React.JSX.Element {
  return (
    <div className="space-y-3">
      <Skeleton className={wide ? 'h-9 w-80 max-w-full' : 'h-9 w-56'} />
      <Skeleton className="h-4 w-[28rem] max-w-full" />
    </div>
  )
}

function Rows({ count }: { count: number }): React.JSX.Element {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-3.5">
          <Skeleton className="h-8 w-8 shrink-0 rounded-lg" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-14" />
        </div>
      ))}
    </div>
  )
}

export function TodaySkeleton(): React.JSX.Element {
  return (
    <div role="status" aria-label="Chargement" className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Panel key={i} className="h-40 p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-10 h-9 w-28" />
            </Panel>
          ))}
        </div>
        <div className="space-y-2.5 rounded-3xl bg-lime p-6">
          <Skeleton className="h-5 w-44" />
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
        <Panel className="overflow-hidden">
          <Rows count={4} />
        </Panel>
      </div>
      <div className="space-y-4">
        <Skeleton className="h-9 w-40" />
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-44 w-full rounded-3xl" />
        ))}
      </div>
    </div>
  )
}

export function CatalogSkeleton(): React.JSX.Element {
  return (
    <div role="status" aria-label="Chargement" className="space-y-12">
      <HeaderLines wide />
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 2 }, (_, i) => (
          <Panel key={i} className="h-52 p-6">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="mt-4 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
          </Panel>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Panel key={i} className="h-48 p-5">
            <Skeleton className="h-6 w-6" />
            <Skeleton className="mt-6 h-5 w-3/4" />
            <Skeleton className="mt-3 h-4 w-full" />
          </Panel>
        ))}
      </div>
    </div>
  )
}

export function CourseSkeleton(): React.JSX.Element {
  return (
    <div role="status" aria-label="Chargement" className="mx-auto max-w-4xl space-y-8">
      <Skeleton className="h-4 w-40" />
      <Panel className="p-8">
        <div className="flex gap-4">
          <Skeleton className="h-14 w-14 rounded-2xl" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-8 w-2/3" />
          </div>
        </div>
        <Skeleton className="mt-6 h-4 w-full" />
      </Panel>
      <Skeleton className="h-28 w-full rounded-3xl" />
      <Panel className="overflow-hidden">
        <Rows count={7} />
      </Panel>
    </div>
  )
}

export function ChapterSkeleton(): React.JSX.Element {
  return (
    <div role="status" aria-label="Chargement" className="space-y-6">
      <div className="space-y-4">
        <Skeleton className="h-4 w-72 max-w-full" />
        <Skeleton className="h-8 w-[32rem] max-w-full" />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Panel className="order-2 hidden space-y-3 p-5 lg:order-1 lg:block">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </Panel>
        <Panel className="order-1 px-6 py-10 md:px-12 lg:order-2">
          <div className="mx-auto max-w-[42rem] space-y-3">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <div className="h-4" />
            {Array.from({ length: 12 }, (_, i) => (
              <Skeleton key={i} className={`h-4 ${i % 4 === 3 ? 'w-2/3' : 'w-full'}`} />
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}

/** Header + one table-like panel: révision, mémo des commandes, TP, labs. */
export function ListSkeleton({ rows = 8 }: { rows?: number }): React.JSX.Element {
  return (
    <div role="status" aria-label="Chargement" className="space-y-10">
      <HeaderLines />
      <Panel className="overflow-hidden">
        <Rows count={rows} />
      </Panel>
    </div>
  )
}
