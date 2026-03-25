import { useEffect, useMemo, useRef, useState } from "react";

type StopwatchStatus = "idle" | "running" | "paused";

type UseStopwatchReturn = {
  elapsedMs: number;
  status: StopwatchStatus;
  isRunning: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
};

export default function useStopwatch(): UseStopwatchReturn {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [status, setStatus] = useState<StopwatchStatus>("idle");

  const startTimestampRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (status !== "running") {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = () => {
      if (startTimestampRef.current === null) return;

      const now = performance.now();
      const nextElapsed = accumulatedMsRef.current + (now - startTimestampRef.current);
      setElapsedMs(nextElapsed);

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

    startTimestampRef.current = performance.now();
    setStatus("running");
  };

  const pause = () => {
    if (status !== "running" || startTimestampRef.current === null) return;

    const now = performance.now();
    accumulatedMsRef.current += now - startTimestampRef.current;
    startTimestampRef.current = null;
    setElapsedMs(accumulatedMsRef.current);
    setStatus("paused");
  };

  const reset = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    startTimestampRef.current = null;
    accumulatedMsRef.current = 0;
    setElapsedMs(0);
    setStatus("idle");
  };

  return useMemo(
    () => ({
      elapsedMs,
      status,
      isRunning: status === "running",
      start,
      pause,
      reset,
    }),
    [elapsedMs, status]
  );
}