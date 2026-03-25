import { useCallback, useEffect, useRef } from "react";

type BeepOptions = {
  duration?: number;
  frequency?: number;
  volume?: number;
};

export default function useSoundSignals() {
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  const getAudioContext = useCallback(async () => {
    if (typeof window === "undefined") return null;

    if (!audioContextRef.current) {
      const AudioContextClass =
        window.AudioContext ||
        (window as typeof window & {
          webkitAudioContext?: typeof AudioContext;
        }).webkitAudioContext;

      if (!AudioContextClass) return null;

      audioContextRef.current = new AudioContextClass();
    }

    if (audioContextRef.current.state === "suspended") {
      await audioContextRef.current.resume();
    }

    return audioContextRef.current;
  }, []);

  const playBeep = useCallback(
    async ({ duration = 0.12, frequency = 880, volume = 0.04 }: BeepOptions = {}) => {
      const audioContext = await getAudioContext();
      if (!audioContext) return;

      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;

      gainNode.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        volume,
        audioContext.currentTime + 0.01
      );
      gainNode.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + duration
      );

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration + 0.02);
    },
    [getAudioContext]
  );

  const playShortBeep = useCallback(async () => {
    await playBeep({
      duration: 0.12,
      frequency: 880,
      volume: 0.04,
    });
  }, [playBeep]);

  const playLongBeep = useCallback(async () => {
    await playBeep({
      duration: 0.55,
      frequency: 1100,
      volume: 0.05,
    });
  }, [playBeep]);

  const playCountdownWarning = useCallback(
    async (secondLeft: number) => {
      if (secondLeft === 1) {
        await playLongBeep();
        return;
      }

      await playShortBeep();
    },
    [playShortBeep, playLongBeep]
  );

  return {
    playBeep,
    playShortBeep,
    playLongBeep,
    playCountdownWarning,
  };
}