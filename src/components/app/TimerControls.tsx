type TimerControlsProps = {
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;

  showPauseReset: boolean;

  isStartDisabled?: boolean;
  isPauseDisabled?: boolean;
  isResetDisabled?: boolean;
};

export default function TimerControls({
  onStart,
  onPause,
  onReset,
  showPauseReset,
  isStartDisabled = false,
  isPauseDisabled = false,
  isResetDisabled = false,
}: TimerControlsProps) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        className="btn btn-primary"
        onClick={onStart}
        disabled={isStartDisabled}
      >
        Start
      </button>

      {showPauseReset && (
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onPause}
            disabled={isPauseDisabled}
          >
            Pause
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onReset}
            disabled={isResetDisabled}
          >
            Reset
          </button>
        </>
      )}
    </div>
  );
}