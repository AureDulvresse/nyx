'use client'

import { useState } from 'react'
import { CheckmarkCircle02Icon } from 'hugeicons-react'
import { Button } from '@/components/ui/button'
import { QuizSession } from '@/components/features/quiz/QuizSession'
import { QUIZ_PASS_RATIO } from '@/lib/constants'
import type { Quiz } from '@/domain'

/**
 * End-of-chapter checkpoint. Collapsed until the learner starts it, so the quiz's keyboard
 * shortcuts (1–4, Entrée) are only active once they've chosen to take it.
 */
export function ChapterQuiz({ quiz, completed, nextHref }: { quiz: Quiz; completed: boolean; nextHref: string }): React.JSX.Element {
  const [started, setStarted] = useState(false)

  return (
    <section id="quiz" className="scroll-mt-24">
      <h2 className="font-display text-2xl">Valide le chapitre</h2>
      <p className="mt-1 text-sm text-text-secondary">Le quiz vérifie ce que tu as retenu — c’est lui qui fait avancer ta maîtrise.</p>

      {started ? (
        <div className="mt-6">
          <QuizSession quiz={quiz} nextHref={nextHref} />
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-green/15 bg-lime p-6">
          {completed ? (
            <p className="flex items-center gap-2 text-text-primary">
              <CheckmarkCircle02Icon size={18} className="text-green" /> Chapitre déjà validé.
            </p>
          ) : (
            <p className="text-text-secondary">
              {quiz.questions.length} questions, sans chrono. Atteins {Math.round(QUIZ_PASS_RATIO * 100)} % pour valider le chapitre —
              chaque erreur devient une flashcard dans ta révision.
            </p>
          )}
          <Button className="mt-5" variant={completed ? 'secondary' : 'default'} onClick={() => setStarted(true)}>
            {completed ? 'Refaire le quiz' : 'Commencer le quiz'}
          </Button>
        </div>
      )}
    </section>
  )
}
