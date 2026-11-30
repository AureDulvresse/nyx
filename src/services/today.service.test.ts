import assert from 'node:assert/strict'
import test from 'node:test'
import { buildTodayPlan } from './today.service'

test('orders the daily plan from due reviews to resumed work and a weak competency', () => {
  const plan = buildTodayPlan({
    session: { reviews: 2, fresh: 1, total: 3, minutes: 1, backlog: 0 },
    resume: {
      kind: 'in_progress',
      chapterId: 'chapter-1',
      chapterNumber: 1,
      chapterTitle: 'Introduction',
      courseSlug: 'linux',
      courseTitle: 'Linux',
      courseColor: 'violet',
      courseIcon: 'linux',
      courseCompleted: 0,
      courseTotal: 4,
    },
    resumeTP: {
      tpId: 'tp-1',
      title: 'Permissions Linux',
      courseTitle: 'Linux',
      chapterNumber: 1,
      completedSteps: 1,
      totalSteps: 3,
      nextStepTitle: 'Vérifier les droits',
    },
    weakChapters: [],
    weakCompetencies: [
      {
        tag: 'permissions',
        correct: 1,
        total: 3,
        percentage: 33,
        href: '/courses/linux/1#quiz',
      },
    ],
    activityDates: [],
    streak: 0,
    now: new Date('2026-01-02T12:00:00Z'),
  })

  assert.deepEqual(plan.tasks.map((task) => task.kind), ['flashcards', 'resume', 'competency', 'tp'])
  assert.equal(plan.tasks[2]?.href, '/courses/linux/1#quiz')
  assert.equal(plan.tasks[3]?.minutes, 16)
  assert.equal(plan.estimatedMinutes, 21)
  assert.equal(plan.additionalMinutes, 16)
  assert.equal(plan.tasks[3]?.optional, true)
})
