"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { m } from "framer-motion";
import {
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  SparklesIcon,
} from "hugeicons-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils/cn";
import type { ExamSubmission } from "@/domain";

type Stage = "grading" | "counting" | "verdict";

// Grading + counting ≈ 4 s: long enough to feel the stakes, short enough not to annoy.
const GRADING_MS = 1600;
const COUNTING_MS = 2200;
const GRADING_LINES = [
  "Lecture de ta copie…",
  "Vérification des réponses…",
  "Calcul du score…",
];

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Drives the reveal: grading → score counting up → verdict. `skip` jumps straight to the verdict. */
function useReveal(
  target: number,
  instant: boolean,
): { stage: Stage; shown: number; skip: () => void } {
  const [stage, setStage] = useState<Stage>(instant ? "verdict" : "grading");
  const [shown, setShown] = useState(instant ? target : 0);

  useEffect(() => {
    if (stage !== "grading") return;
    const t = setTimeout(() => setStage("counting"), GRADING_MS);
    return () => clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    if (stage !== "counting") return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number): void => {
      const p = Math.min(1, (now - start) / COUNTING_MS);
      // Ease-out cubic: fast at first, slowing down near the threshold — that's the suspense.
      setShown(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
      else setStage("verdict");
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stage, target]);

  return {
    stage,
    shown,
    skip: () => {
      setShown(target);
      setStage("verdict");
    },
  };
}

function GradingLines(): React.JSX.Element {
  const [line, setLine] = useState(0);
  useEffect(() => {
    const t = setInterval(
      () => setLine((l) => Math.min(l + 1, GRADING_LINES.length - 1)),
      GRADING_MS / GRADING_LINES.length,
    );
    return () => clearInterval(t);
  }, []);
  return (
    <p className="h-5 text-sm text-text-secondary" aria-live="polite">
      {GRADING_LINES[line]}
    </p>
  );
}

/** Score ring with the passing threshold marked, so the learner watches the score approach the bar. */
function ScoreDial({
  shown,
  threshold,
  tone,
}: {
  shown: number;
  threshold: number;
  tone: "neutral" | "pass" | "fail";
}): React.JSX.Element {
  const size = 168;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color =
    tone === "pass"
      ? "var(--green)"
      : tone === "fail"
        ? "var(--red)"
        : "var(--violet-nyx)";
  const angle = (threshold / 100) * 2 * Math.PI - Math.PI / 2;
  const mark = {
    x: size / 2 + r * Math.cos(angle),
    y: size / 2 + r * Math.sin(angle),
  };
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--border)"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (shown / 100) * c}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke 400ms ease" }}
        />
        <circle
          cx={mark.x}
          cy={mark.y}
          r={5}
          fill="var(--surface)"
          stroke="var(--text-primary)"
          strokeWidth={2}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-5xl tabular-nums">
          {shown}
          <span className="text-2xl text-text-muted">%</span>
        </span>
        <span className="text-xs text-text-muted">seuil {threshold} %</span>
      </div>
    </div>
  );
}

export function ExamResultDialog({
  result,
  passingPercentage,
  courseSlug,
  open,
  animate,
  onOpenChange,
  onRetry,
}: {
  result: ExamSubmission;
  passingPercentage: number;
  courseSlug: string;
  open: boolean;
  /** False when reopening: the suspense only plays the first time. */
  animate: boolean;
  onOpenChange: (open: boolean) => void;
  onRetry: () => void;
}): React.JSX.Element {
  const [instant] = useState(() => !animate || prefersReducedMotion());
  const { stage, shown, skip } = useReveal(result.percentage, instant);
  const verdict = stage === "verdict";
  const Icon = result.passed ? CheckmarkCircle02Icon : CancelCircleIcon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[92vh] overflow-y-auto sm:max-w-lg"
        // Only an explicit gesture closes it (button, ✕, Échap): a stray click must not hide the result.
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogTitle className="sr-only">Résultat de l’examen</DialogTitle>
        <DialogDescription className="sr-only">
          {verdict
            ? `${result.percentage} %, ${result.passed ? "examen réussi" : "examen non validé"}`
            : "Correction en cours"}
        </DialogDescription>

        <div className="flex flex-col items-center gap-5 py-2 text-center">
          {stage === "grading" ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                Examen terminé
              </p>
              <div
                className="relative h-40 w-32 overflow-hidden rounded-2xl border border-border bg-surface-raised"
                aria-hidden
              >
                {Array.from({ length: 7 }, (_, i) => (
                  <div
                    key={i}
                    className="mx-4 mt-4 h-2 rounded-full bg-border"
                    style={{ width: `${55 + ((i * 37) % 40)}%` }}
                  />
                ))}
                <m.div
                  className="absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-violet-nyx/30 to-transparent"
                  initial={{ top: "-20%" }}
                  animate={{ top: "100%" }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              </div>
              <h2 className="font-display text-2xl">Correction en cours</h2>
              <GradingLines />
            </>
          ) : (
            <>
              <m.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <ScoreDial
                  shown={shown}
                  threshold={passingPercentage}
                  tone={verdict ? (result.passed ? "pass" : "fail") : "neutral"}
                />
              </m.div>

              {verdict ? (
                <m.div
                  className="flex flex-col items-center gap-3"
                  initial={instant ? false : { y: 12, opacity: 0, scale: 0.96 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  aria-live="assertive"
                >
                  <span
                    className={cn(
                      "flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold",
                      result.passed
                        ? "bg-lime text-green"
                        : "bg-coral text-red",
                    )}
                  >
                    <Icon size={18} aria-hidden />
                    {result.passed ? "Examen validé" : "Pas encore validé"}
                  </span>
                  <h2 className="flex items-center gap-2 font-display text-3xl">
                    {result.passed
                      ? "Bravo, cours terminé !"
                      : "Tu y es presque"}
                    {result.passed && (
                      <SparklesIcon
                        size={24}
                        className="text-orange"
                        aria-hidden
                      />
                    )}
                  </h2>
                  <p className="max-w-sm text-sm text-text-secondary">
                    {result.score} bonne{result.score > 1 ? "s" : ""} réponse
                    {result.score > 1 ? "s" : ""} sur {result.total}.{" "}
                    {result.passed
                      ? "Les cours qui dépendent de celui-ci sont maintenant ouverts."
                      : `Il fallait ${passingPercentage} %. Tes erreurs sont dans ta révision : retravaille-les, puis retente l’examen.`}
                  </p>
                </m.div>
              ) : (
                <p
                  className="h-24 text-sm text-text-secondary"
                  aria-live="polite"
                >
                  {shown < passingPercentage
                    ? "Le score monte…"
                    : "Seuil atteint…"}
                </p>
              )}
            </>
          )}

          <div className="flex w-full flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-center">
            {!verdict ? (
              <Button variant="ghost" onClick={skip}>
                Passer
              </Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => onOpenChange(false)}>
                  Voir le détail
                </Button>
                {result.passed ? (
                  <Link href={`/courses/${courseSlug}`}>
                    <Button className="w-full">Retour au cours</Button>
                  </Link>
                ) : (
                  <Button
                    onClick={() => {
                      onOpenChange(false);
                      onRetry();
                    }}
                  >
                    Repasser l’examen
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
