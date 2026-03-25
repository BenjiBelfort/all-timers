import type { KeyboardEvent } from "react";

type CountdownFieldsProps = {
  hours: number;
  minutes: number;
  seconds: number;
  disabled?: boolean;
  onChange: (next: { hours: number; minutes: number; seconds: number }) => void;
};

type TimeUnit = "hours" | "minutes" | "seconds";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeTime(hours: number, minutes: number, seconds: number) {
  let totalSeconds = hours * 3600 + minutes * 60 + seconds;
  totalSeconds = Math.max(0, totalSeconds);

  const nextHours = Math.floor(totalSeconds / 3600);
  const nextMinutes = Math.floor((totalSeconds % 3600) / 60);
  const nextSeconds = totalSeconds % 60;

  return {
    hours: nextHours,
    minutes: nextMinutes,
    seconds: nextSeconds,
  };
}

function sanitizeDigits(value: string): number {
  const digitsOnly = value.replace(/\D/g, "");
  if (!digitsOnly) return 0;
  return Number(digitsOnly);
}

export default function CountdownFields({
  hours,
  minutes,
  seconds,
  disabled = false,
  onChange,
}: CountdownFieldsProps) {
  const emitNormalized = (nextHours: number, nextMinutes: number, nextSeconds: number) => {
    onChange(normalizeTime(nextHours, nextMinutes, nextSeconds));
  };

  const handleInputChange = (unit: TimeUnit, rawValue: string) => {
    const parsed = sanitizeDigits(rawValue);

    if (unit === "hours") {
      emitNormalized(clamp(parsed, 0, 999), minutes, seconds);
      return;
    }

    if (unit === "minutes") {
      emitNormalized(hours, clamp(parsed, 0, 999), seconds);
      return;
    }

    emitNormalized(hours, minutes, clamp(parsed, 0, 999));
  };

  const handleKeyDown = (unit: TimeUnit, event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;

    event.preventDefault();

    const direction = event.key === "ArrowUp" ? 1 : -1;

    const totalSeconds = hours * 3600 + minutes * 60 + seconds;

    if (unit === "hours") {
      const nextHours = Math.max(0, hours + direction);
      emitNormalized(nextHours, minutes, seconds);
      return;
    }

    if (unit === "minutes") {
      const nextTotalSeconds = Math.max(0, totalSeconds + direction * 60);
      emitNormalized(
        Math.floor(nextTotalSeconds / 3600),
        Math.floor((nextTotalSeconds % 3600) / 60),
        nextTotalSeconds % 60
      );
      return;
    }

    const nextTotalSeconds = Math.max(0, totalSeconds + direction);
    emitNormalized(
      Math.floor(nextTotalSeconds / 3600),
      Math.floor((nextTotalSeconds % 3600) / 60),
      nextTotalSeconds % 60
    );
  };

  return (
    <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-4">
      <label className="flex flex-col items-center gap-2">
        <span className="font-text text-xs uppercase tracking-wide text-(--text-soft)">
          Hours
        </span>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={String(hours).padStart(2, "0")}
          onChange={(event) => handleInputChange("hours", event.target.value)}
          onKeyDown={(event) => handleKeyDown("hours", event)}
          disabled={disabled}
          className="countdown-input"
          aria-label="Hours"
        />
      </label>

      <label className="flex flex-col items-center gap-2">
        <span className="font-text text-xs uppercase tracking-wide text-(--text-soft)">
          Minutes
        </span>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={String(minutes).padStart(2, "0")}
          onChange={(event) => handleInputChange("minutes", event.target.value)}
          onKeyDown={(event) => handleKeyDown("minutes", event)}
          disabled={disabled}
          className="countdown-input"
          aria-label="Minutes"
        />
      </label>

      <label className="flex flex-col items-center gap-2">
        <span className="font-text text-xs uppercase tracking-wide text-(--text-soft)">
          Seconds
        </span>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={String(seconds).padStart(2, "0")}
          onChange={(event) => handleInputChange("seconds", event.target.value)}
          onKeyDown={(event) => handleKeyDown("seconds", event)}
          disabled={disabled}
          className="countdown-input"
          aria-label="Seconds"
        />
      </label>
    </div>
  );
}