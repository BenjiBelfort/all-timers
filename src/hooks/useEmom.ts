import { useEffect, useMemo, useRef, useState } from "react";

type EmomStatus = "idle" | "running" | "paused" | "finished";
type EmomPhase = "work" | "rest";

type UseEmomParams = {
  workDurationMs: number;
  rounds: number;
  restDurationMs: number;
};

type UseEmomReturn = {
  status: EmomStatus;
  phase: EmomPhase;
  currentRound: number;
  remainingMs: number;
  isRunning: boolean;
  isFinished: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
};

type TimelineStep = {
  phase: EmomPhase;
  round: number;
  durationMs: number;
};

function buildTimeline(
  workDurationMs: number,
  rounds: number,
  restDurationMs: number
): TimelineStep[] {
  const steps: TimelineStep[] = [];

  for (let round = 1; round <= rounds; round += 1) {
    steps.push({
      phase: "work",
      round,
      durationMs: workDurationMs,
    });

    if (round < rounds && restDurationMs > 0) {
      steps.push({
        phase: "rest",
        round,
        durationMs: restDurationMs,
      });
    }
  }

  return steps;
}

export default function useEmom({
  workDurationMs,
  rounds,
  restDurationMs,
}: UseEmomParams): UseEmomReturn {
  const timeline = useMemo(
    () => buildTimeline(workDurationMs, rounds, restDurationMs),
    [workDurationMs, rounds, restDurationMs]
  );

  const [status, setStatus] = useState<EmomStatus>("idle");
  const [stepIndex, setStepIndex] = useState(0);
  const [remainingMs, setRemainingMs] = useState(
    timeline[0]?.durationMs ?? workDurationMs
  );

  const deadlineRef = useRef<number | null>(null);
  const pausedRemainingRef = useRef(timeline[0]?.durationMs ?? workDurationMs);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (status === "idle" || status === "finished") {
      setStepIndex(0);
      setRemainingMs(timeline[0]?.durationMs ?? workDurationMs);
      pausedRemainingRef.current = timeline[0]?.durationMs ?? workDurationMs;
    }
  }, [timeline, status, workDurationMs]);

  useEffect(() => {
    if (status !== "running") {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = () => {
      if (deadlineRef.current === null) return;

      const now = performance.now();
      const nextRemaining = Math.max(0, deadlineRef.current - now);

      setRemainingMs(nextRemaining);

      if (nextRemaining <= 0) {
        const nextStepIndex = stepIndex + 1;

        if (nextStepIndex >= timeline.length) {
          deadlineRef.current = null;
          pausedRemainingRef.current = 0;
          setRemainingMs(0);
          setStatus("finished");
          return;
        }

        const nextDuration = timeline[nextStepIndex].durationMs;
        setStepIndex(nextStepIndex);
        setRemainingMs(nextDuration);
        pausedRemainingRef.current = nextDuration;
        deadlineRef.current = performance.now() + nextDuration;

        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [status, stepIndex, timeline]);

  const start = () => {
    if (status === "running") return;
    if (!timeline.length) return;
    if (pausedRemainingRef.current <= 0) return;

    deadlineRef.current = performance.now() + pausedRemainingRef.current;
    setStatus("running");
  };

  const pause = () => {
    if (status !== "running" || deadlineRef.current === null) return;

    const now = performance.now();
    const nextRemaining = Math.max(0, deadlineRef.current - now);

    pausedRemainingRef.current = nextRemaining;
    deadlineRef.current = null;
    setRemainingMs(nextRemaining);
    setStatus("paused");
  };

  const reset = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    deadlineRef.current = null;
    setStepIndex(0);
    setStatus("idle");

    const firstDuration = timeline[0]?.durationMs ?? workDurationMs;
    pausedRemainingRef.current = firstDuration;
    setRemainingMs(firstDuration);
  };

  const currentStep = timeline[stepIndex] ?? {
    phase: "work" as EmomPhase,
    round: 1,
    durationMs: workDurationMs,
  };

  return {
    status,
    phase: currentStep.phase,
    currentRound: currentStep.round,
    remainingMs,
    isRunning: status === "running",
    isFinished: status === "finished",
    start,
    pause,
    reset,
  };
}