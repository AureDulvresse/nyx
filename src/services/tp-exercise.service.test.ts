import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TPStepExerciseDefinitionSchema } from '@/lib/schemas/tp-exercise.schemas'
import { tpExerciseMistakesToCards } from './mistake.service'
import { gradeTPStepExercise } from './tp-exercise.service'

const exercise = TPStepExerciseDefinitionSchema.parse({
  instructions: 'Choisis les deux contrôles.',
  passingScore: 100,
  questions: [
    {
      id: 'controls',
      prompt: 'Quels contrôles ?',
      selection: 'multiple',
      options: [
        { id: 'gateway', label: 'Filtrage de messagerie' },
        { id: 'endpoint', label: 'Protection du poste' },
        { id: 'none', label: 'Aucun contrôle' },
      ],
      correctOptionIds: ['gateway', 'endpoint'],
      explanation: 'Ils couvrent deux couches différentes.',
    },
    {
      id: 'why',
      prompt: 'Pourquoi ?',
      selection: 'single',
      options: [
        { id: 'layers', label: 'Ils sont complémentaires.' },
        { id: 'perfect', label: 'Ils sont infaillibles.' },
      ],
      correctOptionIds: ['layers'],
      explanation: 'Aucun contrôle n’est infaillible.',
    },
  ],
})

test('grades multi-select answers without depending on their order', () => {
  const result = gradeTPStepExercise(exercise, [
    { questionId: 'controls', selectedOptionIds: ['endpoint', 'gateway'] },
    { questionId: 'why', selectedOptionIds: ['layers'] },
  ])

  assert.deepEqual(
    { score: result.score, total: result.total, passed: result.passed },
    { score: 2, total: 2, passed: true }
  )
})

test('does not pass when an answer is missing, extra, or incorrect', () => {
  const result = gradeTPStepExercise(exercise, [
    { questionId: 'controls', selectedOptionIds: ['gateway'] },
    { questionId: 'why', selectedOptionIds: ['perfect'] },
    { questionId: 'unknown', selectedOptionIds: ['layers'] },
  ])

  assert.equal(result.score, 0)
  assert.equal(result.requiredScore, 2)
  assert.equal(result.passed, false)
  assert.ok(result.feedback.every((answer) => answer.explanation === null))
})

test('only reveals explanations after the whole exercise passes', () => {
  const result = gradeTPStepExercise(exercise, [
    { questionId: 'controls', selectedOptionIds: ['gateway', 'endpoint'] },
    { questionId: 'why', selectedOptionIds: ['layers'] },
  ])

  assert.ok(result.feedback.every((answer) => answer.explanation !== null))
})

test('turns missed TP questions into stable personal review cards', () => {
  const cards = tpExerciseMistakesToCards('learner-1', 'tp-1', 2, exercise, ['controls'])

  assert.equal(cards.length, 1)
  assert.equal(cards[0].contentKey, 'mistake:learner-1:tp:tp-1:2:controls')
  assert.equal(cards[0].front, 'Quels contrôles ?')
  assert.match(cards[0].back, /Filtrage de messagerie · Protection du poste/)
  assert.match(cards[0].back, /deux couches différentes/)
})

test('grades matching pairs and ordered sequences in their declared order', () => {
  const structuredExercise = TPStepExerciseDefinitionSchema.parse({
    instructions: 'Relie les contrôles et classe les phases.',
    passingScore: 100,
    questions: [
      {
        id: 'matching',
        prompt: 'Associe les contrôles.',
        selection: 'matching',
        prompts: [
          { id: 'gateway', label: 'Passerelle' },
          { id: 'endpoint', label: 'Poste' },
        ],
        options: [
          { id: 'before', label: 'Avant livraison' },
          { id: 'host', label: 'Sur le poste' },
        ],
        correctOptionIds: ['before', 'host'],
        explanation: 'Chaque contrôle agit à un point différent.',
      },
      {
        id: 'ordering',
        prompt: 'Classe les phases.',
        selection: 'ordering',
        options: [
          { id: 'access', label: 'Accès initial' },
          { id: 'recon', label: 'Reconnaissance' },
          { id: 'scan', label: 'Scanning' },
        ],
        correctOptionIds: ['recon', 'scan', 'access'],
        explanation: 'La découverte précède la validation d’accès.',
      },
    ],
  })

  const passed = gradeTPStepExercise(structuredExercise, [
    { questionId: 'matching', selectedOptionIds: ['before', 'host'] },
    { questionId: 'ordering', selectedOptionIds: ['recon', 'scan', 'access'] },
  ])
  const wrongOrder = gradeTPStepExercise(structuredExercise, [
    { questionId: 'matching', selectedOptionIds: ['before', 'host'] },
    { questionId: 'ordering', selectedOptionIds: ['scan', 'recon', 'access'] },
  ])

  assert.equal(passed.passed, true)
  assert.equal(wrongOrder.passed, false)
  assert.equal(wrongOrder.score, 1)
})
