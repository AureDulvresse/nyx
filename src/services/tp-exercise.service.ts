import type { TPStepExerciseAnswer } from '@/domain'
import type { TPStepExerciseDefinition } from '@/lib/schemas/tp-exercise.schemas'
import type { CompetencyScore } from '@/domain'
import { summarizeCompetencies, taggedQuestionResults } from './competency.service'

export interface TPStepExerciseGrade {
  score: number
  total: number
  requiredScore: number
  passed: boolean
  feedback: Array<{ questionId: string; correct: boolean; explanation: string | null }>
  competencies: CompetencyScore[]
}

export function gradeTPStepExercise(
  exercise: TPStepExerciseDefinition,
  answers: TPStepExerciseAnswer[]
): TPStepExerciseGrade {
  const answerByQuestion = new Map(answers.map((answer) => [answer.questionId, answer.selectedOptionIds]))
  const hasUnknownQuestion = answers.some((answer) => !exercise.questions.some((question) => question.id === answer.questionId))
  const questionResults = exercise.questions.map((question) => {
    const selected = answerByQuestion.get(question.id) ?? []
    const correct = !hasUnknownQuestion && (
      question.selection === 'matching' || question.selection === 'ordering'
        ? selected.length === question.correctOptionIds.length &&
          selected.every((optionId, index) => optionId === question.correctOptionIds[index])
        : new Set(selected).size === question.correctOptionIds.length &&
          question.correctOptionIds.every((optionId) => selected.includes(optionId)) &&
          selected.every((optionId) => question.options.some((option) => option.id === optionId))
    )

    return { questionId: question.id, correct, explanation: question.explanation }
  })
  const score = questionResults.filter((answer) => answer.correct).length
  const requiredScore = Math.ceil((exercise.questions.length * exercise.passingScore) / 100)
  const passed = score >= requiredScore
  const feedback = questionResults.map(({ questionId, correct, explanation }) => ({
    questionId,
    correct,
    explanation: passed ? explanation : null,
  }))
  const competencies = summarizeCompetencies(taggedQuestionResults(exercise.questions, questionResults))

  return {
    score,
    total: exercise.questions.length,
    requiredScore,
    passed,
    feedback,
    competencies,
  }
}
