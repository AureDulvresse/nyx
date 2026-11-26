import { cn } from '@/lib/utils/cn'

/** shadcn/ui Skeleton, with Nyx's soft sweep (`.skeleton` in globals.css) instead of a pulse. */
export function Skeleton({ className, ...props }: React.ComponentProps<'div'>): React.JSX.Element {
  return <div data-slot="skeleton" aria-hidden className={cn('skeleton rounded-lg', className)} {...props} />
}
