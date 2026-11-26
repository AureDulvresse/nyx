import { useId } from 'react'
import { cn } from '@/lib/utils/cn'

/**
 * Nyx mark: a crescent moon (Nyx, goddess of the night) and a rising star on a violet tile —
 * "master the night, own the light". Colors come from the theme tokens.
 */
export function NyxMark({ size = 32, className }: { size?: number; className?: string }): React.JSX.Element {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className={cn('shrink-0', className)}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--violet-nyx)" />
          <stop offset="1" stopColor="var(--purple)" />
        </linearGradient>
        <mask id={`${id}-moon`}>
          <rect width="32" height="32" fill="black" />
          <circle cx="15" cy="17" r="8.5" fill="white" />
          <circle cx="19.5" cy="13.5" r="7.2" fill="black" />
        </mask>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${id}-bg)`} />
      <rect width="32" height="32" fill="white" mask={`url(#${id}-moon)`} />
      {/* Four-point star: the light rising out of the night. */}
      <path d="M22.5 6.5 L23.6 9.9 L27 11 L23.6 12.1 L22.5 15.5 L21.4 12.1 L18 11 L21.4 9.9 Z" fill="white" opacity="0.92" />
    </svg>
  )
}

export function NyxLogo({
  size = 32,
  className,
  wordmarkClassName,
}: {
  size?: number
  className?: string
  /** Color of the "nyx" wordmark (it sits on the dark frame in the header, on a card at login). */
  wordmarkClassName?: string
}): React.JSX.Element {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <NyxMark size={size} />
      <span className={cn('font-display text-xl lowercase leading-none tracking-tight', wordmarkClassName)}>
        nyx<span className="text-violet-nyx">.</span>
      </span>
    </span>
  )
}
