import assert from 'node:assert/strict'
import test from 'node:test'
import type { LearningEvidence } from '@/domain'
import {
  findAdminCompetencyGaps,
  findWeakCompetencies,
  summarizeCompetencies,
  taggedQuestionResults,
} from './competency.service'

test('summarizes tagged question outcomes without double-counting duplicate tags', () => {
  const results = taggedQuestionResults(
    [
      { id: 'q1', tags: ['access-control', 'access-control'] },
      { id: 'q2', tags: ['access-control', 'authentication'] },
    ],
    [
      { questionId: 'q1', correct: false },
      { questionId: 'q2', correct: true },
    ]
  )

  assert.deepEqual(summarizeCompetencies(results), [
    { tag: 'access-control', correct: 1, total: 2, percentage: 50 },
    { tag: 'authentication', correct: 1, total: 1, percentage: 100 },
  ])
})

test('finds weak notions from the latest response per question and recommends its context', () => {
  const evidence: LearningEvidence[] = [
    {
      userId: 'learner-1',
      competency: 'permissions',
      assessmentKey: 'quiz:linux-1',
      itemId: 'q1',
      correct: false,
      createdAt: new Date('2026-01-01T10:00:00Z'),
      contextHref: '/old',
    },
    {
      userId: 'learner-1',
      competency: 'permissions',
      assessmentKey: 'quiz:linux-1',
      itemId: 'q1',
      correct: true,
      createdAt: new Date('2026-01-02T10:00:00Z'),
      contextHref: '/courses/linux/2#quiz',
    },
    {
      userId: 'learner-1',
      competency: 'permissions',
      assessmentKey: 'tp:linux-tp:0',
      itemId: 'q2',
      correct: false,
      createdAt: new Date('2026-01-03T10:00:00Z'),
      contextHref: '/tp/linux-tp',
    },
  ]

  assert.deepEqual(findWeakCompetencies(evidence), [
    { tag: 'permissions', correct: 1, total: 2, percentage: 50, href: '/tp/linux-tp' },
  ])
})

test('admin gaps require several answers and more than one learner', () => {
  const evidence: LearningEvidence[] = ['learner-1', 'learner-2'].flatMap((userId) =>
    ['q1', 'q2'].map((itemId, index) => ({
      userId,
      competency: 'networking',
      assessmentKey: 'quiz:networking',
      itemId,
      correct: userId === 'learner-1' && index === 0,
      createdAt: new Date(`2026-01-0${index + 1}T10:00:00Z`),
      contextHref: '/courses/networks/1#quiz',
    }))
  )

  assert.deepEqual(findAdminCompetencyGaps(evidence), [
    { tag: 'networking', correct: 1, total: 4, percentage: 25, affectedLearners: 2 },
  ])
  assert.deepEqual(findAdminCompetencyGaps(evidence.slice(0, 2)), [])
})
