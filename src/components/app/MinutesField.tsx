import type { KeyboardEvent } from "react";

type MinutesFieldProps = {
  label?: string;
  value: number;
  disabled?: boolean;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function sanitizeDigits(value: string): number {
  const digitsOnly = value.replace(/\D/g, "");
  if (!digitsOnly) return 0;
  return Number(digitsOnly);
}

export default function MinutesField({
  label = "Minutes",
  value,
  disabled = false,
  min = 1,
  max = 999,
  onChange,
}: MinutesFieldProps) {
  const handleChange = (rawValue: string) => {
    const parsed = sanitizeDigits(rawValue);
    onChange(clamp(parsed, min, max));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;

    event.preventDefault();

    const delta = event.key === "ArrowUp" ? 1 : -1;
    onChange(clamp(value + delta, min, max));
  };

  return (
    <label className="flex flex-col items-center gap-2">
      <span className="font-text text-xs uppercase tracking-wide text-(--text-soft)">
        {label}
      </span>

      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={String(value).padStart(2, "0")}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        className="countdown-input"
        aria-label={label}
      />
    </label>
  );
}