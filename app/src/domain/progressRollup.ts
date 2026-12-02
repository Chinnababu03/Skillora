import type { Lesson, StudySession } from './entities';
import type { ProgressStatus } from './enums';

export interface RolledUpStats {
  totalLessons: number;
  completedLessons: number;
  masteredLessons: number;
  completedPct: number;
  masteredPct: number;
  estimatedMinutes: number;
  loggedMinutes: number;
}

export function computeLessonRollup(
  lessons: Lesson[],
  progressMap: Record<string, ProgressStatus | undefined>,
  sessions: StudySession[]
): RolledUpStats {
  const totalLessons = lessons.length;
  let completedLessons = 0;
  let masteredLessons = 0;
  let estimatedMinutes = 0;
  const lessonIds = new Set<string>();

  for (const lesson of lessons) {
    lessonIds.add(lesson.id);
    estimatedMinutes += lesson.estimatedMinutes ?? 0;
    const status = progressMap[lesson.id];
    if (status === 'mastered') {
      masteredLessons += 1;
      completedLessons += 1;
    } else if (status === 'completed') {
      completedLessons += 1;
    }
  }

  let loggedMinutes = 0;
  for (const session of sessions) {
    if (session.entityType === 'lesson' && session.entityId && lessonIds.has(session.entityId)) {
      loggedMinutes += session.durationMinutes;
    }
  }

  const completedPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const masteredPct = totalLessons > 0 ? Math.round((masteredLessons / totalLessons) * 100) : 0;

  return {
    totalLessons,
    completedLessons,
    masteredLessons,
    completedPct,
    masteredPct,
    estimatedMinutes,
    loggedMinutes,
  };
}
