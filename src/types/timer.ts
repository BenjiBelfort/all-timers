export type TimerMode =
  | 'stopwatch'
  | 'countdown'
  | 'amrap'
  | 'for-time'
  | 'emom'
  | 'tabata'
  | 'intervals'
  | 'pomodoro';

export type ThemeMode = 'light' | 'dark';

export type AudioSettings = {
  enabled: boolean;
  voiceEnabled: boolean;
  volume: number;
};

export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

export type PresetFavorite = {
  id: string;
  label: string;
  mode: TimerMode;
  config: Record<string, unknown>;
};

export type AppSettings = {
  theme: ThemeMode;
  fullscreenPreferred: boolean;
  vibrationEnabled: boolean;
  audio: AudioSettings;
};

export type TimerState = {
  mode: TimerMode;
  status: TimerStatus;
  startedAt: number | null;
  pausedAt: number | null;
  elapsedMs: number;
  targetMs: number | null;
  lastUsedMode: TimerMode;
  favorites: PresetFavorite[];
  settings: AppSettings;
};