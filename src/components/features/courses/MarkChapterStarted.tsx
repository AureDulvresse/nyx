'use client'

import { useEffect } from 'react'
import { markChapterStarted } from '@/actions'
import type { ChapterStatus } from '@/domain'

/** Flags a fresh chapter as "en cours" when it is opened, so "Aujourd'hui" can offer to resume it. */
export function MarkChapterStarted({ chapterId, status }: { chapterId: string; status: ChapterStatus }): null {
  useEffect(() => {
    if (status === 'not_started') void markChapterStarted({ chapterId })
    // Only on opening a given chapter — not when its status later changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId])
  return null
}
