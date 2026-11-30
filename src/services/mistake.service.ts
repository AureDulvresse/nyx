import type { MistakeCard, QuizQuestion } from '@/domain'
import type { TPStepExerciseDefinition } from '@/lib/schemas/tp-exercise.schemas'

function correctIndices(question: QuizQuestion): number[] {
  return Array.isArray(question.correct) ? question.correct : [question.correct]
}

/**
 * Turns every wrongly answered question into a flashcard so the error comes back in spaced
 * repetition instead of being forgotten once the quiz/exam screen is closed. The key is stable per
 * question: failing the same question again resets that card rather than creating a duplicate.
 */
export function mistakesToCards(
  userId: string,
  source: { kind: 'quiz' | 'exam'; id: string },
  questions: QuizQuestion[],
  answers: { questionId: string; correct: boolean }[]
): MistakeCard[] {
  const byId = new Map(questions.map((q) => [q.id, q]))
  return answers.flatMap((a) => {
    const q = byId.get(a.questionId)
    if (!q || a.correct) return []
    const answer = correctIndices(q)
      .map((i) => q.options[i])
      .join(' · ')
    return [
      {
        contentKey: `mistake:${userId}:${source.kind}:${source.id}:${q.id}`,
        front: q.question,
        back: q.explanation ? `${answer}\n\n${q.explanation}` : answer,
      },
    ]
  })
}

export function tpExerciseMistakesToCards(
  userId: string,
  tpId: string,
  stepIndex: number,
  exercise: TPStepExerciseDefinition,
  incorrectQuestionIds: string[]
): MistakeCard[] {
  const incorrect = new Set(incorrectQuestionIds)
  return exercise.questions.flatMap((question) => {
    if (!incorrect.has(question.id)) return []
    const answers = question.correctOptionIds
      .map((id) => question.options.find((option) => option.id === id)?.label)
      .filter((label): label is string => label !== undefined)
      .join(' · ')

    return [{
      contentKey: `mistake:${userId}:tp:${tpId}:${stepIndex}:${question.id}`,
      front: question.prompt,
      back: `${answers}\n\n${question.explanation}`,
    }]
  })
}
