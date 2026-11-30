// Pure: turns dashboard data into a short, ordered "Aujourd'hui" to-do list.
import type { CourseProgress, ResumePoint, TPWithContext, WeakChapter, WeakCompetency } from '@/domain'
import type { SessionPlan } from './flashcard.service'

export type TodayTaskKind = 'flashcards' | 'resume' | 'competency' | 'tp' | 'weak' | 'explore'

export interface TodayTask {
  kind: TodayTaskKind
  title: string
  description: string
  href: string
  /** Rough time to set aside, when it can be estimated. */
  minutes?: number
  optional?: boolean
}

export interface TodayPlan {
  tasks: TodayTask[]
  estimatedMinutes: number
  additionalMinutes: number
  studiedToday: boolean
  streak: number
}

export interface TPResumePoint {
  tpId: string
  title: string
  courseTitle: string
  chapterNumber: number
  completedSteps: number
  totalSteps: number
  nextStepTitle: string
}

const plural = (n: number, word: string): string => `${n} ${word}${n > 1 ? 's' : ''}`
const FOCUSED_SESSION_LIMIT_MINUTES = 25

export function buildTodayPlan({
  session,
  resume,
  resumeTP,
  weakChapters,
  weakCompetencies,
  activityDates,
  streak,
  now = new Date(),
}: {
  session: SessionPlan
  resume: ResumePoint | null
  resumeTP: TPResumePoint | null
  weakChapters: WeakChapter[]
  weakCompetencies: WeakCompetency[]
  activityDates: Date[]
  streak: number
  now?: Date
}): TodayPlan {
  const tasks: TodayTask[] = []

  // Spaced repetition first: due cards lose value the longer they wait.
  if (session.total > 0) {
    const parts = [
      session.reviews > 0 && plural(session.reviews, 'révision'),
      session.fresh > 0 && `${session.fresh} nouvelle${session.fresh > 1 ? 's' : ''} carte${session.fresh > 1 ? 's' : ''}`,
    ].filter(Boolean)
    tasks.push({
      kind: 'flashcards',
      title: `Réviser ${plural(session.total, 'carte')}`,
      description: `${parts.join(' + ')} — la répétition espacée passe avant le reste.`,
      minutes: session.minutes,
      href: '/flashcards/review',
    })
  }

  if (resume) {
    tasks.push({
      kind: 'resume',
      title: `${resume.kind === 'in_progress' ? 'Terminer' : 'Lire'} « ${resume.chapterTitle} »`,
      description: `${resume.courseTitle} · chapitre ${resume.chapterNumber} — validé par le quiz en fin de lecture.`,
      minutes: 10,
      href: `/courses/${resume.courseSlug}/${resume.chapterNumber}`,
    })
  }

  const weakestCompetency = weakCompetencies[0]
  if (weakestCompetency) {
    tasks.push({
      kind: 'competency',
      title: `Consolider « ${weakestCompetency.tag.replace(/[-_]/g, ' ')} »`,
      description: `${weakestCompetency.percentage} % de réussite sur les dernières questions liées à cette notion.`,
      minutes: 10,
      href: weakestCompetency.href,
    })
  }

  if (resumeTP) {
    const remainingSteps = Math.max(1, resumeTP.totalSteps - resumeTP.completedSteps)
    tasks.push({
      kind: 'tp',
      title: `Continuer « ${resumeTP.title} »`,
      description: `${resumeTP.courseTitle} · ch. ${resumeTP.chapterNumber} · prochaine étape : ${resumeTP.nextStepTitle}`,
      minutes: Math.min(20, remainingSteps * 8),
      href: `/tp/${resumeTP.tpId}`,
    })
  }

  const weakest = weakChapters[0]
  if (weakest) {
    tasks.push({
      kind: 'weak',
      title: `Consolider « ${weakest.chapterTitle} »`,
      description: `Dernier quiz à ${weakest.lastPercentage} % — relis les passages flous puis refais le quiz.`,
      minutes: 10,
      href: `/courses/${weakest.courseSlug}/${weakest.chapterNumber}#quiz`,
    })
  }

  if (tasks.length === 0) {
    tasks.push({
      kind: 'explore',
      title: 'Choisir ton premier cours',
      description: 'Rien en attente — choisis un parcours et lis le premier chapitre',
      href: '/courses',
    })
  }

  const today = now.toISOString().slice(0, 10)
  const studiedToday = activityDates.some((d) => new Date(d).toISOString().slice(0, 10) === today)
  let estimatedMinutes = 0
  const plannedTasks = tasks.map((task) => {
    const optional = task.minutes !== undefined && estimatedMinutes + task.minutes > FOCUSED_SESSION_LIMIT_MINUTES
    if (!optional) estimatedMinutes += task.minutes ?? 0
    return { ...task, optional }
  })

  return {
    tasks: plannedTasks,
    estimatedMinutes,
    additionalMinutes: plannedTasks.reduce(
      (total, task) => total + (task.optional ? task.minutes ?? 0 : 0),
      0
    ),
    studiedToday,
    streak,
  }
}

export type PracticeTone = 'lavender' | 'sky' | 'coral'
export type PracticeStatus = 'Pas commencé' | 'En cours' | 'À revoir' | 'Débloqué'

export interface PracticeTask {
  key: string
  category: string
  tone: PracticeTone
  title: string
  description: string
  status: PracticeStatus
  href: string
  action: string
}

const MAX_PRACTICE_TASKS = 5

/**
 * Hands-on work unlocked by what was just learned: final exams once every chapter is validated,
 * TPs of validated chapters, and quizzes that went badly. Ordered by how close they are to done.
 */
export function buildPracticeTasks({
  tps,
  progresses,
  weakChapters,
  excludeTPId,
}: {
  tps: TPWithContext[]
  progresses: CourseProgress[]
  weakChapters: WeakChapter[]
  excludeTPId?: string
}): PracticeTask[] {
  const exams: PracticeTask[] = progresses
    .filter((p) => p.percentage === 100 && p.hasExam && !p.examPassed)
    .map((p) => ({
      key: `exam-${p.slug}`,
      category: 'Examen final',
      tone: 'lavender',
      title: p.title,
      description: 'Tous les chapitres sont validés : l’examen final confirme la maîtrise du cours.',
      status: 'Débloqué',
      href: `/courses/${p.slug}/exam`,
      action: 'Passer l’examen',
    }))

  const practicals: PracticeTask[] = tps
    .filter((tp) => tp.id !== excludeTPId && tp.chapterStatus === 'completed' && !tp.completedAt)
    .map((tp) => ({
      key: `tp-${tp.id}`,
      category: 'Travaux pratiques',
      tone: 'sky',
      title: tp.title,
      description: `${tp.courseTitle} · chapitre ${tp.chapterNumber} — ${tp.steps.length} étapes guidées.`,
      status: tp.steps.some((s) => s.completed) ? 'En cours' : 'Pas commencé',
      href: `/tp/${tp.id}`,
      action: 'Ouvrir le TP',
    }))

  const retries: PracticeTask[] = weakChapters.map((w) => ({
    key: `quiz-${w.chapterId}`,
    category: 'Quiz à refaire',
    tone: 'coral',
    title: w.chapterTitle,
    description: `${w.courseTitle} — dernier essai à ${w.lastPercentage} %. Relis puis retente.`,
    status: 'À revoir',
    href: `/courses/${w.courseSlug}/${w.chapterNumber}#quiz`,
    action: 'Refaire le quiz',
  }))

  return [...exams, ...practicals, ...retries].slice(0, MAX_PRACTICE_TASKS)
}
