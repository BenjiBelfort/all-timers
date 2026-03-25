import HeaderClock from "./HeaderClock";
import ThemeToggle from "./ThemeToggle";

export default function AppHeader() {
  return (
    <header className="app-header">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-4 sm:px-6">
        <div className="justify-self-start min-w-0">
          <h1 className="font-text text-sm font-semibold uppercase tracking-wide sm:text-base">
            All Timers
          </h1>
        </div>

        <div className="justify-self-center text-center">
          <HeaderClock />
        </div>

        <div className="justify-self-end">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}