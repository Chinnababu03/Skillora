/**
 * Format a duration in minutes into a consistent human-readable label (e.g. "~45m", "~1h 30m", "~12h").
 */
export function formatDuration(minutes?: number | null): string | null {
  if (!minutes || minutes <= 0) return null;
  const rounded = Math.round(minutes);
  if (rounded < 60) return `~${rounded}m`;
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  return mins > 0 ? `~${hours}h ${mins}m` : `~${hours}h`;
}

export function sumLessonMinutes(lessons: Array<{ estimatedMinutes?: number }>): number {
  return lessons.reduce((sum, l) => sum + (l.estimatedMinutes ?? 0), 0);
}
