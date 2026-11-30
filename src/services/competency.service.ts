import type {
  AdminCompetencyGap,
  CompetencyScore,
  LearningEvidence,
  TaggedQuestionResult,
  WeakCompetency,
} from '@/domain'

export function taggedQuestionResults(
  questions: Array<{ id: string; tags?: string[] }>,
  answers: Array<{ questionId: string; correct: boolean }>
): TaggedQuestionResult[] {
  const answersById = new Map(answers.map((answer) => [answer.questionId, answer.correct]))
  return questions.map((question) => ({
    questionId: question.id,
    tags: [...new Set((question.tags ?? []).map((tag) => tag.trim()).filter(Boolean))],
    correct: answersById.get(question.id) ?? false,
  }))
}

export function summarizeCompetencies(results: TaggedQuestionResult[]): CompetencyScore[] {
  const scores = new Map<string, { correct: number; total: number }>()
  for (const result of results) {
    for (const tag of new Set(result.tags.map((value) => value.trim()).filter(Boolean))) {
      const score = scores.get(tag) ?? { correct: 0, total: 0 }
      score.total += 1
      if (result.correct) score.correct += 1
      scores.set(tag, score)
    }
  }

  return [...scores.entries()]
    .map(([tag, score]) => ({
      tag,
      ...score,
      percentage: Math.round((score.correct / score.total) * 100),
    }))
    .sort((a, b) => a.percentage - b.percentage || b.total - a.total || a.tag.localeCompare(b.tag))
}

function latestEvidenceByQuestion(evidence: LearningEvidence[]): LearningEvidence[] {
  const latest = new Map<string, LearningEvidence>()
  for (const item of [...evidence].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())) {
    latest.set(`${item.userId}\u0000${item.competency}\u0000${item.assessmentKey}\u0000${item.itemId}`, item)
  }
  return [...latest.values()]
}

function scoreEvidence(evidence: LearningEvidence[]): CompetencyScore[] {
  const scores = new Map<string, { correct: number; total: number }>()
  for (const item of evidence) {
    const score = scores.get(item.competency) ?? { correct: 0, total: 0 }
    score.total += 1
    if (item.correct) score.correct += 1
    scores.set(item.competency, score)
  }
  return [...scores.entries()].map(([tag, score]) => ({
    tag,
    ...score,
    percentage: Math.round((score.correct / score.total) * 100),
  }))
}

export function findWeakCompetencies(
  evidence: LearningEvidence[],
  limit = 3,
  minimumEvidence = 2,
  threshold = 70
): WeakCompetency[] {
  const latest = latestEvidenceByQuestion(evidence)
  const byTag = new Map<string, LearningEvidence[]>()
  for (const item of latest) {
    const tagged = byTag.get(item.competency) ?? []
    tagged.push(item)
    byTag.set(item.competency, tagged)
  }

  return scoreEvidence(latest)
    .filter((score) => score.total >= minimumEvidence && score.percentage < threshold)
    .map((score) => {
      const tagged = byTag.get(score.tag) ?? []
      const context = [...tagged].sort((a, b) => {
        if (a.correct !== b.correct) return a.correct ? 1 : -1
        return b.createdAt.getTime() - a.createdAt.getTime()
      })[0]
      return { ...score, href: context?.contextHref ?? '/courses' }
    })
    .sort((a, b) => a.percentage - b.percentage || b.total - a.total || a.tag.localeCompare(b.tag))
    .slice(0, limit)
}

export function findAdminCompetencyGaps(
  evidence: LearningEvidence[],
  minimumEvidence = 4,
  minimumLearners = 2,
  threshold = 70
): AdminCompetencyGap[] {
  const latest = latestEvidenceByQuestion(evidence)
  const byTag = new Map<string, LearningEvidence[]>()
  for (const item of latest) {
    const tagged = byTag.get(item.competency) ?? []
    tagged.push(item)
    byTag.set(item.competency, tagged)
  }

  return scoreEvidence(latest)
    .map((score) => {
      const tagged = byTag.get(score.tag) ?? []
      return {
        ...score,
        affectedLearners: new Set(tagged.filter((item) => !item.correct).map((item) => item.userId)).size,
      }
    })
    .filter(
      (score) =>
        score.total >= minimumEvidence &&
        score.affectedLearners >= minimumLearners &&
        score.percentage < threshold
    )
    .sort((a, b) => a.percentage - b.percentage || b.affectedLearners - a.affectedLearners || a.tag.localeCompare(b.tag))
    .slice(0, 5)
}
