'use client'

import { CheckmarkCircle02Icon, InformationCircleIcon, Loading03Icon, CancelCircleIcon, Alert02Icon } from 'hugeicons-react'
import { Toaster as Sonner, type ToasterProps } from 'sonner'

// shadcn/ui Sonner, adapted: hugeicons instead of lucide, and colors from the Nyx tokens (which
// already follow the light/dark theme) instead of next-themes.
const Toaster = ({ ...props }: ToasterProps): React.JSX.Element => {
  return (
    <Sonner
      className="toaster group"
      icons={{
        success: <CheckmarkCircle02Icon size={18} className="text-green" />,
        info: <InformationCircleIcon size={18} className="text-blue" />,
        warning: <Alert02Icon size={18} className="text-orange" />,
        error: <CancelCircleIcon size={18} className="text-red" />,
        loading: <Loading03Icon size={18} className="animate-spin" />,
      }}
      style={
        {
          '--normal-bg': 'var(--surface)',
          '--normal-text': 'var(--text-primary)',
          '--normal-border': 'var(--border)',
          '--border-radius': '1rem',
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
