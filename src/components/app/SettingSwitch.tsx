type SettingSwitchProps = {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};

export default function SettingSwitch({
  label,
  checked,
  disabled = false,
  onChange,
}: SettingSwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-(--border) bg-(--surface-muted) px-4 py-3 w-full max-w-sm">
      <span className="font-text text-sm uppercase tracking-wide text-(--text-soft)">
        {label}
      </span>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`switch ${checked ? "is-on" : "is-off"}`}
      >
        <span className="switch-thumb" />
      </button>
    </div>
  );
}