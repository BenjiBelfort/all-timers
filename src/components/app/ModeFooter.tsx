const modes = [
  "Stopwatch",
  "Countdown",
  "AMRAP",
  "For Time",
  "EMOM",
  "Tabata",
  "Intervals",
  "Pomodoro",
] as const;

export type Mode = (typeof modes)[number];

type ModeFooterProps = {
  activeMode: Mode;
  onSelectMode: (mode: Mode) => void;
  disabled?: boolean;
};

export default function ModeFooter({
  activeMode,
  onSelectMode,
  disabled = false,
}: ModeFooterProps) {
  return (
    <footer className="app-footer">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
        <nav
          aria-label="Timer modes"
          className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8"
        >
          {modes.map((mode) => {
            const isActive = activeMode === mode;

            return (
              <button
                key={mode}
                type="button"
                onClick={() => onSelectMode(mode)}
                disabled={disabled}
                className={`mode-button rounded-2xl px-4 py-4 text-sm font-medium sm:text-base ${
                  isActive ? "is-active" : ""
                } ${disabled ? "is-disabled" : ""}`}
              >
                {mode}
              </button>
            );
          })}
        </nav>
      </div>
    </footer>
  );
}