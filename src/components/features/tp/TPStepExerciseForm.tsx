'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { BulbIcon, CancelCircleIcon, CheckmarkCircle02Icon, CheckmarkCircle01Icon, CircleIcon, CheckmarkSquare01Icon, Square01Icon } from 'hugeicons-react'
import { submitTPStepExercise } from '@/actions'
import type { TPStepExercise, TPStepExerciseResult } from '@/domain'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils/cn'
import { CompetencyBreakdown } from '@/components/common/CompetencyBreakdown'

export function TPStepExerciseForm({
  tpId,
  courseSlug,
  stepIndex,
  exercise,
  onPassed,
}: {
  tpId: string
  courseSlug: string
  stepIndex: number
  exercise: TPStepExercise
  onPassed: (tpCompleted: boolean) => void
}): React.JSX.Element {
  const [selectedByQuestion, setSelectedByQuestion] = useState<Record<string, string[]>>({})
  const [confirmedOrders, setConfirmedOrders] = useState<Record<string, boolean>>({})
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({})
  const [result, setResult] = useState<TPStepExerciseResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const ready = exercise.questions.every((question) => {
    const selected = selectedByQuestion[question.id] ?? []
    if (question.selection === 'matching') {
      return Boolean(question.prompts?.length && question.prompts.every((_, index) => Boolean(selected[index])))
    }
    if (question.selection === 'ordering') return confirmedOrders[question.id] === true
    return selected.length > 0
  })

  const selectOption = (questionId: string, optionId: string, selection: 'single' | 'multiple'): void => {
    setResult(null)
    setSelectedByQuestion((current) => {
      const selected = current[questionId] ?? []
      const next = selection === 'single'
        ? [optionId]
        : selected.includes(optionId)
          ? selected.filter((id) => id !== optionId)
          : [...selected, optionId]
      return { ...current, [questionId]: next }
    })
  }

  const selectMatch = (questionId: string, promptCount: number, promptIndex: number, optionId: string): void => {
    setResult(null)
    setSelectedByQuestion((current) => {
      const selected = Array.from({ length: promptCount }, (_, index) => current[questionId]?.[index] ?? '')
      selected[promptIndex] = optionId
      return { ...current, [questionId]: selected }
    })
  }

  const moveOrderingItem = (questionId: string, options: string[], itemIndex: number, direction: -1 | 1): void => {
    const targetIndex = itemIndex + direction
    if (targetIndex < 0 || targetIndex >= options.length) return
    setResult(null)
    setSelectedByQuestion((current) => {
      const selected = [...(current[questionId] ?? options)]
      ;[selected[itemIndex], selected[targetIndex]] = [selected[targetIndex], selected[itemIndex]]
      return { ...current, [questionId]: selected }
    })
    setConfirmedOrders((current) => ({ ...current, [questionId]: false }))
  }

  const submit = (): void => {
    setError(null)
    startTransition(async () => {
      try {
        const response = await submitTPStepExercise({
          tpId,
          stepIndex,
          answers: exercise.questions.map((question) => ({
            questionId: question.id,
            selectedOptionIds: (selectedByQuestion[question.id] ?? []).filter(Boolean),
          })),
        })
        if (!response.success) {
          setError(response.error)
          return
        }

        setResult(response.data)
        if (!response.data.passed) {
          setRevealedHints((current) => {
            const next = { ...current }
            for (const feedback of response.data.feedback) {
              const question = exercise.questions.find((item) => item.id === feedback.questionId)
              if (!feedback.correct && question) {
                next[question.id] = Math.min((next[question.id] ?? 0) + 1, question.hints.length)
              }
            }
            return next
          })
        }
        if (response.data.passed) onPassed(response.data.tpCompleted)
      } catch (caught) {
        console.error('[TP] Failed to verify step exercise:', caught)
        setError(caught instanceof Error ? caught.message : 'Impossible de vérifier les réponses.')
      }
    })
  }

  const reset = (): void => {
    setSelectedByQuestion({})
    setConfirmedOrders({})
    setResult(null)
    setRevealedHints({})
    setError(null)
  }

  return (
    <Card className="mt-5 overflow-hidden border-violet-nyx/20">
      <div className="border-b border-border bg-violet-nyx/5 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display font-semibold text-text-primary">Mise en situation</p>
          <Badge variant="outline">Vérification automatique</Badge>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">{exercise.instructions}</p>
      </div>

      <div className="space-y-5 p-5">
        {exercise.questions.map((question, questionIndex) => {
          const selected = selectedByQuestion[question.id] ?? []
          const orderedOptions = selected.length > 0
            ? selected
            : question.selection === 'ordering'
              ? question.options.map((option) => option.id)
              : []
          return (
            <fieldset key={question.id} className="space-y-2">
              <legend className="mb-3 text-sm font-medium leading-relaxed text-text-primary">
                <span className="mr-2 font-mono text-xs text-text-muted">{String(questionIndex + 1).padStart(2, '0')}</span>
                {question.prompt}
                {question.selection === 'multiple' && (
                  <span className="ml-2 text-xs font-normal text-text-muted">(plusieurs réponses)</span>
                )}
                {question.selection === 'matching' && (
                  <span className="ml-2 text-xs font-normal text-text-muted">(associe chaque élément)</span>
                )}
                {question.selection === 'ordering' && (
                  <span className="ml-2 text-xs font-normal text-text-muted">(classement)</span>
                )}
              </legend>
              {(question.selection === 'single' || question.selection === 'multiple') && (
                <div
                  role={question.selection === 'multiple' ? 'group' : 'radiogroup'}
                  aria-label={question.prompt}
                  className="grid gap-2"
                >
                  {question.options.map((option) => {
                    const isSelected = selected.includes(option.id)
                    const ChoiceIcon = question.selection === 'multiple'
                      ? isSelected ? CheckmarkSquare01Icon : Square01Icon
                      : isSelected ? CheckmarkCircle01Icon : CircleIcon

                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={isPending}
                        role={question.selection === 'multiple' ? 'checkbox' : 'radio'}
                        aria-checked={isSelected}
                        onClick={() => selectOption(
                          question.id,
                          option.id,
                          question.selection === 'multiple' ? 'multiple' : 'single'
                        )}
                        className={cn(
                          'flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors',
                          'border-border bg-background text-text-primary hover:border-violet-nyx/50',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-nyx',
                          'disabled:pointer-events-none disabled:opacity-60',
                          isSelected && 'border-violet-nyx bg-violet-nyx/10'
                        )}
                      >
                        <ChoiceIcon size={18} className={cn('mt-0.5 shrink-0', isSelected ? 'text-purple' : 'text-text-secondary')} aria-hidden />
                        <span className="leading-relaxed">{option.label}</span>
                      </button>
                    )
                  })}
                </div>
              )}
              {question.selection === 'matching' && question.prompts && (
                <div className="space-y-2">
                  {question.prompts.map((prompt, promptIndex) => (
                    <label key={prompt.id} className="grid gap-2 rounded-xl border border-border bg-background p-3 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,1fr)] sm:items-center">
                      <span className="text-sm font-medium text-text-primary">{prompt.label}</span>
                      <select
                        value={selected[promptIndex] ?? ''}
                        disabled={isPending}
                        onChange={(event) => selectMatch(question.id, question.prompts?.length ?? 0, promptIndex, event.target.value)}
                        className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-nyx"
                      >
                        <option value="">Choisir une correspondance</option>
                        {question.options.map((option) => (
                          <option
                            key={option.id}
                            value={option.id}
                            disabled={selected.includes(option.id) && selected[promptIndex] !== option.id}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              )}
              {question.selection === 'ordering' && (
                <div className="space-y-3">
                  <ol className="space-y-2">
                    {orderedOptions.map((optionId, itemIndex) => {
                      const option = question.options.find((item) => item.id === optionId)
                      if (!option) return null
                      return (
                        <li key={optionId} className="flex items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-violet-nyx/10 font-mono text-xs font-semibold text-purple">
                            {itemIndex + 1}
                          </span>
                          <span className="min-w-0 flex-1 text-sm text-text-primary">{option.label}</span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              disabled={isPending || itemIndex === 0}
                              aria-label={`Monter ${option.label}`}
                              onClick={() => moveOrderingItem(question.id, orderedOptions, itemIndex, -1)}
                              className="flex size-8 items-center justify-center rounded-lg border border-border text-text-secondary hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-nyx disabled:opacity-40"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={isPending || itemIndex === orderedOptions.length - 1}
                              aria-label={`Descendre ${option.label}`}
                              onClick={() => moveOrderingItem(question.id, orderedOptions, itemIndex, 1)}
                              className="flex size-8 items-center justify-center rounded-lg border border-border text-text-secondary hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-nyx disabled:opacity-40"
                            >
                              ↓
                            </button>
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                  <Button
                    type="button"
                    size="sm"
                    variant={confirmedOrders[question.id] ? 'success' : 'secondary'}
                    disabled={isPending}
                    onClick={() => setConfirmedOrders((current) => ({ ...current, [question.id]: true }))}
                  >
                    {confirmedOrders[question.id] ? 'Classement confirmé' : 'Confirmer ce classement'}
                  </Button>
                </div>
              )}
            </fieldset>
          )
        })}

        {error && <p className="text-sm text-red" role="alert">{error}</p>}

        <div aria-live="polite">
          {result && (
            <div className={cn('rounded-xl border p-4', result.passed ? 'border-green/30 bg-green/10' : 'border-orange/30 bg-orange/10')}>
              <p className={cn('flex items-center gap-2 font-medium', result.passed ? 'text-green' : 'text-orange')}>
                {result.passed ? <CheckmarkCircle02Icon size={18} aria-hidden /> : <BulbIcon size={18} aria-hidden />}
                {result.passed
                  ? `Étape validée · ${result.score}/${result.total}`
                  : `${result.score}/${result.total} · ${result.requiredScore} bonne(s) réponse(s) requise(s)`}
              </p>
              <div className="mt-3 space-y-3">
                {result.feedback.map((feedback) => {
                  const question = exercise.questions.find((item) => item.id === feedback.questionId)
                  if (!question) return null
                  return (
                    <div key={feedback.questionId} className="space-y-2 text-sm">
                      <div className="flex gap-2">
                        {feedback.correct
                          ? <CheckmarkCircle02Icon size={16} className="mt-0.5 shrink-0 text-green" aria-label="Correct" />
                          : <CancelCircleIcon size={16} className="mt-0.5 shrink-0 text-red" aria-label="À revoir" />}
                        <p className="leading-relaxed text-text-secondary">
                          <span className="font-medium text-text-primary">{question.prompt} </span>
                          {feedback.explanation ?? (feedback.correct ? 'Bonne réponse.' : 'À retravailler.')}
                        </p>
                      </div>
                      {!feedback.correct && (revealedHints[question.id] ?? 0) > 0 && (
                        <ul className="mt-2 space-y-1.5 text-sm text-text-secondary">
                          {question.hints.slice(0, revealedHints[question.id]).map((hint, hintIndex) => (
                            <li key={`${question.id}-hint-${hintIndex}`} className="flex gap-2">
                              <BulbIcon size={15} className="mt-0.5 shrink-0 text-orange" aria-hidden />
                              <span><span className="font-medium">Indice {hintIndex + 1} :</span> {hint}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )
                })}
              </div>
              <div className="mt-4">
                <CompetencyBreakdown scores={result.competencies} title="Notions travaillées" />
              </div>
              {result.feedback.some((feedback) => !feedback.correct) && (
                <p className="mt-4 border-t border-border/70 pt-3 text-sm text-text-secondary">
                  Les questions manquées ont été ajoutées à tes cartes de révision.{' '}
                  <Link
                    href={`/flashcards/review?deck=${encodeURIComponent(courseSlug)}`}
                    className="font-medium text-purple underline underline-offset-4"
                  >
                    Ouvrir les révisions
                  </Link>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-xs text-text-muted">
            Réussite : {Math.ceil((exercise.questions.length * exercise.passingScore) / 100)}/{exercise.questions.length}
          </p>
          <Button
            variant={result?.passed ? 'secondary' : 'default'}
            onClick={result?.passed ? reset : submit}
            disabled={(!ready && !result?.passed) || isPending}
          >
            {isPending ? 'Vérification…' : result?.passed ? 'Refaire l’exercice' : 'Vérifier mes réponses'}
          </Button>
        </div>
      </div>
    </Card>
  )
}
