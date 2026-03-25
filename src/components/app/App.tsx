import { useEffect, useMemo, useRef, useState } from "react";
import AppHeader from "./AppHeader";
import ModeFooter, { type Mode } from "./ModeFooter";
import CountdownFields from "./CountdownFields";
import MinutesField from "./MinutesField";
import NumberField from "./NumberField";
import TimerControls from "./TimerControls";
import SettingSwitch from "./SettingSwitch";
import useStopwatch from "../../hooks/useStopwatch";
import useCountdown from "../../hooks/useCountdown";
import useEmom from "../../hooks/useEmom";
import usePreStartCountdown from "../../hooks/usePreStartCountdown";
import useSoundSignals from "../../hooks/useSoundSignals";
import {
  formatMillisecondsToClock,
  timePartsToMilliseconds,
} from "../../utils/time";

export default function App() {
  const [activeMode, setActiveMode] = useState<Mode>("Stopwatch");

  const [countdownConfig, setCountdownConfig] = useState({
    hours: 0,
    minutes: 5,
    seconds: 0,
  });

  const [amrapMinutes, setAmrapMinutes] = useState(12);
  const [amrapPreCountdownEnabled, setAmrapPreCountdownEnabled] = useState(true);

  const [forTimeMinutes, setForTimeMinutes] = useState(10);
  const [forTimePreCountdownEnabled, setForTimePreCountdownEnabled] =
    useState(true);

  const [emomConfig, setEmomConfig] = useState({
    minutes: 1,
    rounds: 10,
    rest: 15,
  });
  const [emomPreCountdownEnabled, setEmomPreCountdownEnabled] = useState(true);

  const stopwatch = useStopwatch();
  const audio = useSoundSignals();

  const countdownInitialMs = useMemo(
    () =>
      timePartsToMilliseconds(
        countdownConfig.hours,
        countdownConfig.minutes,
        countdownConfig.seconds
      ),
    [countdownConfig]
  );

  const amrapInitialMs = useMemo(
    () => timePartsToMilliseconds(0, amrapMinutes, 0),
    [amrapMinutes]
  );

  const forTimeInitialMs = useMemo(
    () => timePartsToMilliseconds(0, forTimeMinutes, 0),
    [forTimeMinutes]
  );

  const emomWorkMs = useMemo(
    () => timePartsToMilliseconds(0, emomConfig.minutes, 0),
    [emomConfig.minutes]
  );

  const emomRestMs = useMemo(
    () => timePartsToMilliseconds(0, 0, emomConfig.rest),
    [emomConfig.rest]
  );

  const countdown = useCountdown({
    initialDurationMs: countdownInitialMs,
  });

  const amrap = useCountdown({
    initialDurationMs: amrapInitialMs,
  });

  const forTime = useCountdown({
    initialDurationMs: forTimeInitialMs,
  });

  const emom = useEmom({
    workDurationMs: emomWorkMs,
    rounds: emomConfig.rounds,
    restDurationMs: emomRestMs,
  });

  const amrapPreStart = usePreStartCountdown({
    durationSeconds: 10,
    onComplete: () => {
      amrap.start();
    },
  });

  const forTimePreStart = usePreStartCountdown({
    durationSeconds: 10,
    onComplete: () => {
      forTime.start();
    },
  });

  const emomPreStart = usePreStartCountdown({
    durationSeconds: 10,
    onComplete: () => {
      emom.start();
    },
  });

  const lastCountdownSecondRef = useRef<number | null>(null);
  const lastAmrapWarningSecondRef = useRef<number | null>(null);
  const lastAmrapPreStartSecondRef = useRef<number | null>(null);
  const lastForTimeSecondRef = useRef<number | null>(null);
  const lastForTimePreStartSecondRef = useRef<number | null>(null);
  const lastEmomPreStartSecondRef = useRef<number | null>(null);
  const lastEmomFinalMarkerRef = useRef<string | null>(null);

  const isStopwatchMode = activeMode === "Stopwatch";
  const isCountdownMode = activeMode === "Countdown";
  const isAmrapMode = activeMode === "AMRAP";
  const isForTimeMode = activeMode === "For Time";
  const isEmomMode = activeMode === "EMOM";

  const isAmrapPreStarting = isAmrapMode && amrapPreStart.status === "running";
  const isForTimePreStarting =
    isForTimeMode && forTimePreStart.status === "running";
  const isEmomPreStarting = isEmomMode && emomPreStart.status === "running";

  const isCountdownLocked =
    isCountdownMode &&
    (countdown.status === "running" || countdown.status === "paused");

  const isAmrapLocked =
    isAmrapMode &&
    (amrap.status === "running" ||
      amrap.status === "paused" ||
      amrapPreStart.status === "running");

  const isForTimeLocked =
    isForTimeMode &&
    (forTime.status === "running" ||
      forTime.status === "paused" ||
      forTimePreStart.status === "running");

  const isEmomLocked =
    isEmomMode &&
    (emom.status === "running" ||
      emom.status === "paused" ||
      emomPreStart.status === "running");

  const showCountdownSetup = isCountdownMode && !isCountdownLocked;
  const showAmrapSetup = isAmrapMode && !isAmrapLocked;
  const showForTimeSetup = isForTimeMode && !isForTimeLocked;
  const showEmomSetup = isEmomMode && !isEmomLocked;

  const shouldLockModes =
    (isCountdownMode &&
      (countdown.status === "running" || countdown.status === "paused")) ||
    (isStopwatchMode &&
      (stopwatch.status === "running" || stopwatch.status === "paused")) ||
    (isAmrapMode &&
      (amrap.status === "running" ||
        amrap.status === "paused" ||
        amrapPreStart.status === "running")) ||
    (isForTimeMode &&
      (forTime.status === "running" ||
        forTime.status === "paused" ||
        forTimePreStart.status === "running")) ||
    (isEmomMode &&
      (emom.status === "running" ||
        emom.status === "paused" ||
        emomPreStart.status === "running"));

  const showStopwatchSecondaryControls =
    isStopwatchMode &&
    (stopwatch.status === "running" || stopwatch.status === "paused");

  const showCountdownSecondaryControls =
    isCountdownMode &&
    (countdown.status === "running" || countdown.status === "paused");

  const showAmrapSecondaryControls =
    isAmrapMode &&
    (amrap.status === "running" ||
      amrap.status === "paused" ||
      amrapPreStart.status === "running");

  const showForTimeSecondaryControls =
    isForTimeMode &&
    (forTime.status === "running" ||
      forTime.status === "paused" ||
      forTimePreStart.status === "running");

  const showEmomSecondaryControls =
    isEmomMode &&
    (emom.status === "running" ||
      emom.status === "paused" ||
      emomPreStart.status === "running");

  useEffect(() => {
    if (!isCountdownMode || !countdown.isRunning) {
      lastCountdownSecondRef.current = null;
      return;
    }

    const remainingSeconds = Math.ceil(countdown.remainingMs / 1000);

    if (
      remainingSeconds >= 1 &&
      remainingSeconds <= 5 &&
      lastCountdownSecondRef.current !== remainingSeconds
    ) {
      lastCountdownSecondRef.current = remainingSeconds;
      audio.playCountdownWarning(remainingSeconds);
    }
  }, [isCountdownMode, countdown.isRunning, countdown.remainingMs, audio]);

  useEffect(() => {
    if (!isAmrapMode || !amrap.isRunning) {
      lastAmrapWarningSecondRef.current = null;
      return;
    }

    const remainingSeconds = Math.ceil(amrap.remainingMs / 1000);
    const secondInMinute = remainingSeconds % 60;

    if (
      remainingSeconds > 5 &&
      secondInMinute >= 1 &&
      secondInMinute <= 5 &&
      lastAmrapWarningSecondRef.current !== remainingSeconds
    ) {
      lastAmrapWarningSecondRef.current = remainingSeconds;
      audio.playShortBeep();
    }

    if (remainingSeconds === 0 && lastAmrapWarningSecondRef.current !== 0) {
      lastAmrapWarningSecondRef.current = 0;
      audio.playLongBeep();
    }
  }, [isAmrapMode, amrap.isRunning, amrap.remainingMs, audio]);

  useEffect(() => {
    if (!isAmrapPreStarting) {
      lastAmrapPreStartSecondRef.current = null;
      return;
    }

    const second = amrapPreStart.remainingSeconds;

    if (
      second >= 1 &&
      second <= 10 &&
      lastAmrapPreStartSecondRef.current !== second
    ) {
      lastAmrapPreStartSecondRef.current = second;

      if (second === 1) {
        audio.playLongBeep();
      } else {
        audio.playShortBeep();
      }
    }
  }, [isAmrapPreStarting, amrapPreStart.remainingSeconds, audio]);

  useEffect(() => {
    if (!isForTimePreStarting) {
      lastForTimePreStartSecondRef.current = null;
      return;
    }

    const second = forTimePreStart.remainingSeconds;

    if (
      second >= 1 &&
      second <= 10 &&
      lastForTimePreStartSecondRef.current !== second
    ) {
      lastForTimePreStartSecondRef.current = second;

      if (second === 1) {
        audio.playLongBeep();
      } else {
        audio.playShortBeep();
      }
    }
  }, [isForTimePreStarting, forTimePreStart.remainingSeconds, audio]);

  useEffect(() => {
    if (!isForTimeMode || !forTime.isRunning) {
      lastForTimeSecondRef.current = null;
      return;
    }

    const remainingSeconds = Math.ceil(forTime.remainingMs / 1000);

    if (
      remainingSeconds >= 1 &&
      remainingSeconds <= 5 &&
      lastForTimeSecondRef.current !== remainingSeconds
    ) {
      lastForTimeSecondRef.current = remainingSeconds;

      if (remainingSeconds === 1) {
        audio.playLongBeep();
      } else {
        audio.playShortBeep();
      }
    }
  }, [isForTimeMode, forTime.isRunning, forTime.remainingMs, audio]);

  useEffect(() => {
    if (!isEmomPreStarting) {
      lastEmomPreStartSecondRef.current = null;
      return;
    }

    const second = emomPreStart.remainingSeconds;

    if (
      second >= 1 &&
      second <= 10 &&
      lastEmomPreStartSecondRef.current !== second
    ) {
      lastEmomPreStartSecondRef.current = second;

      if (second === 1) {
        audio.playLongBeep();
      } else {
        audio.playShortBeep();
      }
    }
  }, [isEmomPreStarting, emomPreStart.remainingSeconds, audio]);

  useEffect(() => {
    if (!isEmomMode || !emom.isRunning) {
      lastEmomFinalMarkerRef.current = null;
      return;
    }

    const remainingSeconds = Math.ceil(emom.remainingMs / 1000);
    const marker = `${emom.phase}-${emom.currentRound}-${remainingSeconds}`;

    if (
      emom.phase === "work" &&
      remainingSeconds >= 1 &&
      remainingSeconds <= 5 &&
      lastEmomFinalMarkerRef.current !== marker
    ) {
      lastEmomFinalMarkerRef.current = marker;

      if (remainingSeconds === 1) {
        audio.playLongBeep();
      } else {
        audio.playShortBeep();
      }
    }
  }, [
    isEmomMode,
    emom.isRunning,
    emom.phase,
    emom.currentRound,
    emom.remainingMs,
    audio,
  ]);

  const displayTime = useMemo(() => {
    if (isAmrapPreStarting) {
      return String(amrapPreStart.remainingSeconds);
    }

    if (isForTimePreStarting) {
      return String(forTimePreStart.remainingSeconds);
    }

    if (isEmomPreStarting) {
      return String(emomPreStart.remainingSeconds);
    }

    if (isStopwatchMode) {
      return formatMillisecondsToClock(stopwatch.elapsedMs);
    }

    if (isCountdownMode) {
      return formatMillisecondsToClock(countdown.remainingMs);
    }

    if (isAmrapMode) {
      return formatMillisecondsToClock(amrap.remainingMs);
    }

    if (isForTimeMode) {
      return formatMillisecondsToClock(forTime.remainingMs);
    }

    if (isEmomMode) {
      return formatMillisecondsToClock(emom.remainingMs);
    }

    return "25:00";
  }, [
    isAmrapPreStarting,
    amrapPreStart.remainingSeconds,
    isForTimePreStarting,
    forTimePreStart.remainingSeconds,
    isEmomPreStarting,
    emomPreStart.remainingSeconds,
    isStopwatchMode,
    isCountdownMode,
    isAmrapMode,
    isForTimeMode,
    isEmomMode,
    stopwatch.elapsedMs,
    countdown.remainingMs,
    amrap.remainingMs,
    forTime.remainingMs,
    emom.remainingMs,
  ]);

  const subtitle = useMemo(() => {
    if (isAmrapPreStarting || isForTimePreStarting || isEmomPreStarting) {
      return "Get ready.";
    }

    if (isStopwatchMode) {
      return "Count up with start, pause and reset.";
    }

    if (isCountdownMode) {
      if (showCountdownSetup) {
        return "Set hours, minutes and seconds, then start the countdown.";
      }

      if (countdown.status === "running") {
        return "Countdown in progress.";
      }

      if (countdown.status === "paused") {
        return "Countdown paused.";
      }

      if (countdown.status === "finished") {
        return "Countdown complete.";
      }
    }

    if (isAmrapMode) {
      if (showAmrapSetup) {
        return "Set the total duration in minutes, then start.";
      }

      if (amrap.status === "running") {
        return "AMRAP in progress.";
      }

      if (amrap.status === "paused") {
        return "AMRAP paused.";
      }

      if (amrap.status === "finished") {
        return "AMRAP complete.";
      }
    }

    if (isForTimeMode) {
      if (showForTimeSetup) {
        return "Set the total duration in minutes, then start.";
      }

      if (forTime.status === "running") {
        return "For Time in progress.";
      }

      if (forTime.status === "paused") {
        return "For Time paused.";
      }

      if (forTime.status === "finished") {
        return "For Time complete.";
      }
    }

    if (isEmomMode) {
      if (showEmomSetup) {
        return "Set work minutes, rounds and rest seconds, then start.";
      }

      if (emom.status === "running") {
        return `Round ${emom.currentRound} / ${emomConfig.rounds} · ${
          emom.phase === "work" ? "Work" : "Rest"
        }`;
      }

      if (emom.status === "paused") {
        return `Round ${emom.currentRound} / ${emomConfig.rounds} · Paused`;
      }

      if (emom.status === "finished") {
        return "EMOM complete.";
      }
    }

    return "This mode will be connected next.";
  }, [
    isAmrapPreStarting,
    isForTimePreStarting,
    isEmomPreStarting,
    isStopwatchMode,
    isCountdownMode,
    isAmrapMode,
    isForTimeMode,
    isEmomMode,
    showCountdownSetup,
    showAmrapSetup,
    showForTimeSetup,
    showEmomSetup,
    countdown.status,
    amrap.status,
    forTime.status,
    emom.status,
    emom.phase,
    emom.currentRound,
    emomConfig.rounds,
  ]);

  const handleStart = () => {
    if (isStopwatchMode) {
      stopwatch.start();
      return;
    }

    if (isCountdownMode) {
      countdown.start();
      return;
    }

    if (isAmrapMode) {
      if (amrapPreCountdownEnabled) {
        amrapPreStart.start();
      } else {
        amrap.start();
      }
      return;
    }

    if (isForTimeMode) {
      if (forTimePreCountdownEnabled) {
        forTimePreStart.start();
      } else {
        forTime.start();
      }
      return;
    }

    if (isEmomMode) {
      if (emomPreCountdownEnabled) {
        emomPreStart.start();
      } else {
        emom.start();
      }
    }
  };

  const handlePause = () => {
    if (isStopwatchMode) {
      stopwatch.pause();
      return;
    }

    if (isCountdownMode) {
      countdown.pause();
      return;
    }

    if (isAmrapMode) {
      if (amrapPreStart.isRunning) return;
      amrap.pause();
      return;
    }

    if (isForTimeMode) {
      if (forTimePreStart.isRunning) return;
      forTime.pause();
      return;
    }

    if (isEmomMode) {
      if (emomPreStart.isRunning) return;
      emom.pause();
    }
  };

  const handleReset = () => {
    if (isStopwatchMode) {
      stopwatch.reset();
      return;
    }

    if (isCountdownMode) {
      countdown.reset();
      lastCountdownSecondRef.current = null;
      return;
    }

    if (isAmrapMode) {
      amrap.reset();
      amrapPreStart.reset();
      lastAmrapWarningSecondRef.current = null;
      lastAmrapPreStartSecondRef.current = null;
      return;
    }

    if (isForTimeMode) {
      forTime.reset();
      forTimePreStart.reset();
      lastForTimeSecondRef.current = null;
      lastForTimePreStartSecondRef.current = null;
      return;
    }

    if (isEmomMode) {
      emom.reset();
      emomPreStart.reset();
      lastEmomPreStartSecondRef.current = null;
      lastEmomFinalMarkerRef.current = null;
    }
  };

  const isStartDisabled =
    (activeMode !== "Stopwatch" &&
      activeMode !== "Countdown" &&
      activeMode !== "AMRAP" &&
      activeMode !== "For Time" &&
      activeMode !== "EMOM") ||
    (isCountdownMode && countdownInitialMs <= 0) ||
    (isAmrapMode && amrapInitialMs <= 0) ||
    (isForTimeMode && forTimeInitialMs <= 0) ||
    (isEmomMode && (emomWorkMs <= 0 || emomConfig.rounds <= 0)) ||
    (isStopwatchMode && stopwatch.isRunning) ||
    (isCountdownMode && countdown.isRunning) ||
    (isAmrapMode && (amrap.isRunning || amrapPreStart.isRunning)) ||
    (isForTimeMode && (forTime.isRunning || forTimePreStart.isRunning)) ||
    (isEmomMode && (emom.isRunning || emomPreStart.isRunning));

  const isPauseDisabled =
    (activeMode !== "Stopwatch" &&
      activeMode !== "Countdown" &&
      activeMode !== "AMRAP" &&
      activeMode !== "For Time" &&
      activeMode !== "EMOM") ||
    (isStopwatchMode && !stopwatch.isRunning) ||
    (isCountdownMode && !countdown.isRunning) ||
    (isAmrapMode && (!amrap.isRunning || amrapPreStart.isRunning)) ||
    (isForTimeMode && (!forTime.isRunning || forTimePreStart.isRunning)) ||
    (isEmomMode && (!emom.isRunning || emomPreStart.isRunning));

  const isResetDisabled =
    activeMode !== "Stopwatch" &&
    activeMode !== "Countdown" &&
    activeMode !== "AMRAP" &&
    activeMode !== "For Time" &&
    activeMode !== "EMOM";

  const canEditCountdown =
    isCountdownMode &&
    countdown.status !== "running" &&
    countdown.status !== "paused";

  const canEditAmrap =
    isAmrapMode &&
    amrap.status !== "running" &&
    amrap.status !== "paused" &&
    amrapPreStart.status !== "running";

  const canEditForTime =
    isForTimeMode &&
    forTime.status !== "running" &&
    forTime.status !== "paused" &&
    forTimePreStart.status !== "running";

  const canEditEmom =
    isEmomMode &&
    emom.status !== "running" &&
    emom.status !== "paused" &&
    emomPreStart.status !== "running";

  return (
    <div className="app-shell">
      <AppHeader />

      <main className="mx-auto flex min-h-[calc(100vh-81px-104px)] max-w-7xl items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-5xl">
          <div className="text-center">
            <p className="font-text mb-3 text-sm uppercase tracking-wide text-(--text-soft)">
              {activeMode}
            </p>

            <div className="timer-display">{displayTime}</div>

            <p className="font-text mt-4 text-sm text-(--text-soft) sm:text-base">
              {subtitle}
            </p>
          </div>

          <div className="mt-8">
            {showCountdownSetup && (
              <div className="app-panel rounded-4xl p-6 sm:p-8 md:p-10">
                <div className="flex flex-col items-center gap-4">
                  <p className="font-text text-sm uppercase tracking-wide text-(--text-soft)">
                    Starting time
                  </p>

                  <CountdownFields
                    hours={countdownConfig.hours}
                    minutes={countdownConfig.minutes}
                    seconds={countdownConfig.seconds}
                    onChange={setCountdownConfig}
                    disabled={!canEditCountdown}
                  />
                </div>

                <TimerControls
                  onStart={handleStart}
                  onPause={handlePause}
                  onReset={handleReset}
                  showPauseReset={false}
                  isStartDisabled={isStartDisabled}
                />
              </div>
            )}

            {isCountdownMode && !showCountdownSetup && (
              <TimerControls
                onStart={handleStart}
                onPause={handlePause}
                onReset={handleReset}
                showPauseReset={showCountdownSecondaryControls}
                isStartDisabled={isStartDisabled}
                isPauseDisabled={isPauseDisabled}
                isResetDisabled={isResetDisabled}
              />
            )}

            {showAmrapSetup && (
              <div className="app-panel rounded-4xl p-6 sm:p-8 md:p-10">
                <div className="flex flex-col items-center gap-4">
                  <p className="font-text text-sm uppercase tracking-wide text-(--text-soft)">
                    Duration
                  </p>

                  <MinutesField
                    label="Minutes"
                    value={amrapMinutes}
                    onChange={setAmrapMinutes}
                    disabled={!canEditAmrap}
                    min={1}
                    max={180}
                  />

                  <SettingSwitch
                    label="10s countdown"
                    checked={amrapPreCountdownEnabled}
                    onChange={setAmrapPreCountdownEnabled}
                    disabled={!canEditAmrap}
                  />
                </div>

                <TimerControls
                  onStart={handleStart}
                  onPause={handlePause}
                  onReset={handleReset}
                  showPauseReset={false}
                  isStartDisabled={isStartDisabled}
                />
              </div>
            )}

            {isAmrapMode && !showAmrapSetup && (
              <TimerControls
                onStart={handleStart}
                onPause={handlePause}
                onReset={handleReset}
                showPauseReset={showAmrapSecondaryControls}
                isStartDisabled={isStartDisabled}
                isPauseDisabled={isPauseDisabled}
                isResetDisabled={isResetDisabled}
              />
            )}

            {showForTimeSetup && (
              <div className="app-panel rounded-4xl p-6 sm:p-8 md:p-10">
                <div className="flex flex-col items-center gap-4">
                  <p className="font-text text-sm uppercase tracking-wide text-(--text-soft)">
                    Duration
                  </p>

                  <MinutesField
                    label="Minutes"
                    value={forTimeMinutes}
                    onChange={setForTimeMinutes}
                    disabled={!canEditForTime}
                    min={1}
                    max={180}
                  />

                  <SettingSwitch
                    label="10s countdown"
                    checked={forTimePreCountdownEnabled}
                    onChange={setForTimePreCountdownEnabled}
                    disabled={!canEditForTime}
                  />
                </div>

                <TimerControls
                  onStart={handleStart}
                  onPause={handlePause}
                  onReset={handleReset}
                  showPauseReset={false}
                  isStartDisabled={isStartDisabled}
                />
              </div>
            )}

            {isForTimeMode && !showForTimeSetup && (
              <TimerControls
                onStart={handleStart}
                onPause={handlePause}
                onReset={handleReset}
                showPauseReset={showForTimeSecondaryControls}
                isStartDisabled={isStartDisabled}
                isPauseDisabled={isPauseDisabled}
                isResetDisabled={isResetDisabled}
              />
            )}

            {showEmomSetup && (
              <div className="app-panel rounded-4xl p-6 sm:p-8 md:p-10">
                <div className="flex flex-col items-center gap-4">
                  <p className="font-text text-sm uppercase tracking-wide text-(--text-soft)">
                    Settings
                  </p>

                  <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-4">
                    <NumberField
                      label="Minutes"
                      value={emomConfig.minutes}
                      onChange={(value) =>
                        setEmomConfig((current) => ({ ...current, minutes: value }))
                      }
                      disabled={!canEditEmom}
                      min={1}
                      max={99}
                    />

                    <NumberField
                      label="Rounds"
                      value={emomConfig.rounds}
                      onChange={(value) =>
                        setEmomConfig((current) => ({ ...current, rounds: value }))
                      }
                      disabled={!canEditEmom}
                      min={1}
                      max={99}
                    />

                    <NumberField
                        label="Rest"
                        value={emomConfig.rest}
                        onChange={(value) =>
                            setEmomConfig((current) => ({ ...current, rest: value }))
                        }
                        disabled={!canEditEmom}
                        min={0}
                        max={99}
                    />
                  </div>

                  <SettingSwitch
                    label="10s countdown"
                    checked={emomPreCountdownEnabled}
                    onChange={setEmomPreCountdownEnabled}
                    disabled={!canEditEmom}
                  />
                </div>

                <TimerControls
                  onStart={handleStart}
                  onPause={handlePause}
                  onReset={handleReset}
                  showPauseReset={false}
                  isStartDisabled={isStartDisabled}
                />
              </div>
            )}

            {isEmomMode && !showEmomSetup && (
              <TimerControls
                onStart={handleStart}
                onPause={handlePause}
                onReset={handleReset}
                showPauseReset={showEmomSecondaryControls}
                isStartDisabled={isStartDisabled}
                isPauseDisabled={isPauseDisabled}
                isResetDisabled={isResetDisabled}
              />
            )}

            {isStopwatchMode && (
              <TimerControls
                onStart={handleStart}
                onPause={handlePause}
                onReset={handleReset}
                showPauseReset={showStopwatchSecondaryControls}
                isStartDisabled={isStartDisabled}
                isPauseDisabled={isPauseDisabled}
                isResetDisabled={isResetDisabled}
              />
            )}

            {!isStopwatchMode &&
              !isCountdownMode &&
              !isAmrapMode &&
              !isForTimeMode &&
              !isEmomMode && (
                <div className="mt-8">
                  <div className="app-panel rounded-4xl p-6 sm:p-8 md:p-10 text-center">
                    <p className="font-text text-sm uppercase tracking-wide text-(--text-soft)">
                      Mode setup coming next
                    </p>
                  </div>
                </div>
              )}
          </div>
        </div>
      </main>

      <ModeFooter
        activeMode={activeMode}
        onSelectMode={setActiveMode}
        disabled={shouldLockModes}
      />
    </div>
  );
}