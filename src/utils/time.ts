export function formatMillisecondsToClock(totalMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(totalMs / 1000));

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function timePartsToMilliseconds(
  hours: number,
  minutes: number,
  seconds: number
): number {
  const safeHours = Math.max(0, hours);
  const safeMinutes = Math.max(0, minutes);
  const safeSeconds = Math.max(0, seconds);

  return safeHours * 3600 * 1000 + safeMinutes * 60 * 1000 + safeSeconds * 1000;
}