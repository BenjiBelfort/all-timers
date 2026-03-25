import { useEffect, useMemo, useRef, useState } from "react";

type CountdownStatus = "idle" | "running" | "paused" | "finished";

type UseCountdownParams = {
  initialDurationMs: number;
};

type UseCountdownReturn = {
  remainingMs: number;
  status: CountdownStatus;
  isRunning: boolean;
  isFinished: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
};

export default function useCountdown({
  initialDurationMs,
}: UseCountdownParams): UseCountdownReturn {
  const [remainingMs, setRemainingMs] = useState(initialDurationMs);
  const [status, setStatus] = useState<CountdownStatus>("idle");

  const endTimestampRef = useRef<number | null>(null);
  const pausedRemainingRef = useRef(initialDurationMs);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    pausedRemainingRef.current = initialDurationMs;

    if (status === "idle" || status === "finished") {
      setRemainingMs(initialDurationMs);
    }
  }, [initialDurationMs, status]);

  useEffect(() => {
    if (status !== "running") {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = () => {
      if (endTimestampRef.current === null) return;

      const now = performance.now();
      const nextRemaining = Math.max(0, endTimestampRef.current - now);

      setRemainingMs(nextRemaining);

      if (nextRemaining <= 0) {
        pausedRemainingRef.current = 0;
        endTimestampRef.current = null;
        setStatus("finished");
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
  }, [status]);

  const start = () => {
    if (status === "running") return;
    if (pausedRemainingRef.current <= 0) return;

    endTimestampRef.current = performance.now() + pausedRemainingRef.current;
    setStatus("running");
  };

  const pause = () => {
    if (status !== "running" || endTimestampRef.current === null) return;

    const now = performance.now();
    const nextRemaining = Math.max(0, endTimestampRef.current - now);

    pausedRemainingRef.current = nextRemaining;
    endTimestampRef.current = null;
    setRemainingMs(nextRemaining);
    setStatus("paused");
  };

  const reset = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    endTimestampRef.current = null;
    pausedRemainingRef.current = initialDurationMs;
    setRemainingMs(initialDurationMs);
    setStatus("idle");
  };

  return useMemo(
    () => ({
      remainingMs,
      status,
      isRunning: status === "running",
      isFinished: status === "finished",
      start,
      pause,
      reset,
    }),
    [remainingMs, status]
  );
}