import { useEffect, useMemo, useRef, useState } from "react";

type PreStartStatus = "idle" | "running" | "finished";

type UsePreStartCountdownParams = {
  durationSeconds?: number;
  onComplete?: () => void;
};

type UsePreStartCountdownReturn = {
  status: PreStartStatus;
  isRunning: boolean;
  remainingSeconds: number;
  start: () => void;
  reset: () => void;
};

export default function usePreStartCountdown({
  durationSeconds = 10,
  onComplete,
}: UsePreStartCountdownParams = {}): UsePreStartCountdownReturn {
  const [status, setStatus] = useState<PreStartStatus>("idle");
  const [remainingSeconds, setRemainingSeconds] = useState(durationSeconds);

  const intervalRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, []);

  const start = () => {
    if (status === "running") return;

    setStatus("running");
    setRemainingSeconds(durationSeconds);

    let current = durationSeconds;

    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
    }

    intervalRef.current = window.setInterval(() => {
      current -= 1;

      if (current <= 0) {
        if (intervalRef.current !== null) {
          window.clearInterval(intervalRef.current);
          intervalRef.current = null;
        }

        setRemainingSeconds(0);
        setStatus("finished");
        onCompleteRef.current?.();
        return;
      }

      setRemainingSeconds(current);
    }, 1000);
  };

  const reset = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setStatus("idle");
    setRemainingSeconds(durationSeconds);
  };

  return useMemo(
    () => ({
      status,
      isRunning: status === "running",
      remainingSeconds,
      start,
      reset,
    }),
    [status, remainingSeconds]
  );
}