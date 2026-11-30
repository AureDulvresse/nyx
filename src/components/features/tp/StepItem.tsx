'use client'

import { useState, useTransition } from 'react'
import { CheckmarkCircle02Icon, CheckmarkSquare02Icon, SquareIcon } from 'hugeicons-react'
import { saveTPStepReflection, updateTPStep, updateTPStepRubric } from '@/actions'
import { cn } from '@/lib/utils/cn'
import { useToast } from '@/hooks/useToast'
import type { TPStep } from '@/domain'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { TPStepExerciseForm } from '@/components/features/tp/TPStepExerciseForm'

export function StepItem({
  tpId,
  courseSlug,
  step,
  index,
  isCurrent,
}: {
  tpId: string
  courseSlug: string
  step: TPStep
  index: number
  isCurrent: boolean
}): React.JSX.Element {
  const [completed, setCompleted] = useState(Boolean(step.completed))
  const [rubric, setRubric] = useState(step.rubric ?? [])
  const [reflection, setReflection] = useState(step.reflection ?? '')
  const [savedReflection, setSavedReflection] = useState(step.reflection ?? '')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const toast = useToast()

  const handleToggle = (): void => {
    const nextCompleted = !completed
    setError(null)
    startTransition(async () => {
      const result = await updateTPStep({ tpId, stepIndex: index, completed: nextCompleted })
      if (!result.success) {
        setError(result.error)
        return
      }

      setCompleted(result.data.steps[index]?.completed ?? nextCompleted)
      if (result.data.completedAt && !completed) {
        toast.success('Toutes les étapes sont validées. Le TP est terminé !')
      }
    })
  }

  const handleRubricToggle = (criterionId: string, criterionCompleted: boolean): void => {
    const wasCompleted = completed
    setError(null)
    startTransition(async () => {
      const result = await updateTPStepRubric({
        tpId,
        stepIndex: index,
        criterionId,
        completed: criterionCompleted,
      })
      if (!result.success) {
        setError(result.error)
        return
      }

      const updatedStep = result.data.steps[index]
      if (!updatedStep) {
        setError('Impossible de relire la progression de cette étape.')
        return
      }
      setRubric(updatedStep.rubric ?? [])
      setCompleted(Boolean(updatedStep.completed))
      if (result.data.completedAt && !wasCompleted) {
        toast.success('Toutes les étapes sont validées. Le TP est terminé !')
      }
    })
  }

  const handleSaveReflection = (): void => {
    setError(null)
    startTransition(async () => {
      const result = await saveTPStepReflection({ tpId, stepIndex: index, reflection })
      if (!result.success) {
        setError(result.error)
        return
      }

      const updatedStep = result.data.steps[index]
      if (!updatedStep) {
        setError('Impossible de relire le débrief de cette étape.')
        return
      }
      const saved = updatedStep.reflection ?? ''
      setReflection(saved)
      setSavedReflection(saved)
      toast.success(saved ? 'Débrief enregistré.' : 'Débrief supprimé.')
    })
  }

  return (
    <Card
      className={cn(
        'overflow-hidden transition-all duration-300',
        isCurrent && 'border-violet-nyx/40 shadow-md shadow-violet-nyx/5',
        completed && 'border-green/20'
      )}
    >
      <div className="flex gap-4 p-5 sm:p-6">
        <div
          role="img"
          aria-label={completed ? `Étape ${index + 1} validée` : `Étape ${index + 1}`}
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold',
            completed ? 'bg-green/15 text-green' : isCurrent ? 'bg-violet-nyx text-background' : 'bg-surface-raised text-text-secondary'
          )}
        >
          {completed ? <CheckmarkCircle02Icon size={18} aria-hidden /> : String(index + 1).padStart(2, '0')}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={cn('font-display font-semibold text-text-primary', completed && 'text-text-secondary')}>
              {step.title}
            </h3>
            <Badge variant={completed ? 'green' : isCurrent ? 'default' : 'muted'}>
              {completed ? 'Validée' : isCurrent ? 'En cours' : 'À venir'}
            </Badge>
          </div>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-text-secondary">{step.description}</p>
          {step.code && (
            <pre className="mt-4 overflow-x-auto rounded-xl bg-code-bg p-4 font-mono text-sm text-code-text">
              <code>{step.code}</code>
            </pre>
          )}
          {step.validation && !completed && (
            <p className="mt-3 rounded-lg bg-sky/50 px-3 py-2 text-sm leading-relaxed text-text-secondary">
              Validation automatique : exécute <code className="font-mono text-text-primary">{step.validation.command}</code> dans le terminal.
              L’étape sera validée si le code de sortie et la sortie attendue correspondent.
            </p>
          )}
          {error && <p className="mt-3 text-sm text-red" role="alert">{error}</p>}

          {step.rubric?.length ? (
            <div className="mt-5 space-y-3 rounded-xl border border-violet-nyx/15 bg-violet-nyx/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-text-primary">Grille de critères</h4>
                <Badge variant={completed ? 'green' : 'outline'}>
                  {rubric.filter((criterion) => criterion.completed).length}/{rubric.length} vérifiés
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-text-secondary">
                Vérifie chaque point dans ton livrable. L’étape est validée automatiquement quand toute la grille est complète.
              </p>
              <div className="space-y-2">
                {rubric.map((criterion) => (
                  <button
                    key={criterion.id}
                    type="button"
                    role="checkbox"
                    aria-checked={Boolean(criterion.completed)}
                    disabled={isPending}
                    onClick={() => handleRubricToggle(criterion.id, !criterion.completed)}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors',
                      'border-border bg-background text-text-primary hover:border-violet-nyx/40',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-nyx',
                      'disabled:pointer-events-none disabled:opacity-60',
                      criterion.completed && 'border-green/30 bg-green/5'
                    )}
                  >
                    {criterion.completed
                      ? <CheckmarkSquare02Icon size={17} className="mt-0.5 shrink-0 text-green" aria-hidden />
                      : <SquareIcon size={17} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />}
                    <span className="leading-relaxed">{criterion.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : step.exercise ? (
            <TPStepExerciseForm
              tpId={tpId}
              courseSlug={courseSlug}
              stepIndex={index}
              exercise={step.exercise}
              onPassed={(tpCompleted) => {
                const wasCompleted = completed
                setCompleted(true)
                if (tpCompleted && !wasCompleted) toast.success('Toutes les étapes sont validées. Le TP est terminé !')
              }}
            />
          ) : (!step.validation || completed) ? (
            <Button
              variant={completed ? 'ghost' : 'secondary'}
              size="sm"
              disabled={isPending}
              onClick={handleToggle}
              className="mt-4"
            >
              {completed ? <CheckmarkSquare02Icon size={15} /> : <SquareIcon size={15} />}
              {completed ? 'Annuler la validation' : 'Valider cette étape'}
            </Button>
          ) : null}
          {completed && (
            <section className="mt-5 space-y-3 rounded-xl border border-border bg-surface-raised/50 p-4">
              <div>
                <h4 className="text-sm font-semibold text-text-primary">Débrief de l’étape</h4>
                <p id={`reflection-help-${index}`} className="mt-1 text-xs leading-relaxed text-text-secondary">
                  Quelle preuve as-tu observée, et que t’apprend-elle ? Ce retour est privé et facultatif.
                </p>
              </div>
              <Textarea
                id={`reflection-${index}`}
                value={reflection}
                maxLength={1200}
                aria-describedby={`reflection-help-${index}`}
                onChange={(event) => setReflection(event.target.value)}
                placeholder="Note en quelques phrases ce que tu as compris ou ce que tu vérifierais ensuite…"
                disabled={isPending}
                className="min-h-24 bg-background"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-text-muted">{reflection.length}/1200 caractères</span>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={handleSaveReflection}
                  disabled={isPending || reflection === savedReflection}
                >
                  {isPending ? 'Enregistrement…' : 'Enregistrer mon retour'}
                </Button>
              </div>
            </section>
          )}
        </div>
      </div>
    </Card>
  )
}
