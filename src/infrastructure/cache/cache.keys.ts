export const CACHE_KEYS = {
  courses: 'courses:all',
  course: (slug: string) => `course:${slug}`,
  // Learner state is cached per user: keys always start with the user id.
  courseProgress: (userId: string, courseId: string) => `u:${userId}:progress:course:${courseId}`,
  globalProgress: (userId: string) => `u:${userId}:progress:global`,
  resumePoint: (userId: string) => `u:${userId}:progress:resume`,
  labSession: (sessionId: string) => `lab:session:${sessionId}`,
  tpSession: (sessionId: string) => `tp:session:${sessionId}`,
  tpUserSession: (userId: string, tpId: string) => `tp:user:${userId}:session:${tpId}`,
  tpActiveSessions: 'tp:sessions:active:count',
  rateLimit: (key: string) => `ratelimit:${key}`,
  examSession: (token: string) => `exam:session:${token}`,
  statsActivityDates: (userId: string) => `u:${userId}:stats:activity-dates`,
} as const

/**
 * Streak data computed on every navigation by the app layout. Any repository mutation that records
 * learning activity (chapter completion, quiz/exam attempt, flashcard review, TP, lab) must
 * `cacheService.del(...statsCacheKeys(userId))`.
 */
export function statsCacheKeys(userId: string): string[] {
  return [CACHE_KEYS.statsActivityDates(userId)]
}

/** Every cached progress key of a user that depends on chapter completion. */
export function progressCacheKeys(userId: string, courseId: string): string[] {
  return [CACHE_KEYS.courseProgress(userId, courseId), CACHE_KEYS.globalProgress(userId), CACHE_KEYS.resumePoint(userId), ...statsCacheKeys(userId)]
}

// Seconds.
export const CACHE_TTL = {
  courses: 3600,
  progress: 300,
  labSession: 7200,
  tpSession: 7200,
} as const
