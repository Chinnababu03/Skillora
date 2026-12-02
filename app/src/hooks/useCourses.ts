import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import { DexieCurriculumRepository } from '../data/repositories/dexieRepositories';
import type { Course, Lesson } from '../domain/entities';
import { formatDuration } from '../domain/duration';
import type { ProgressStatus } from '../domain/enums';
import { computeLessonRollup, type RolledUpStats } from '../domain/progressRollup';
import type { CourseInput } from '../domain/validation';

interface UseCoursesOptions {
  pathId?: string;
  includeArchived?: boolean;
}

export function useCourses({ pathId, includeArchived }: UseCoursesOptions = {}) {
  const { db, status: dbStatus } = useDatabase();
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseDurations, setCourseDurations] = useState<Record<string, number>>({});
  const [courseRollups, setCourseRollups] = useState<Record<string, RolledUpStats>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const [result, modules, lessons, progressRecords, sessions] = await Promise.all([
      new DexieCurriculumRepository(db).listCourses(pathId, includeArchived),
      db.modules.filter((m) => !m.archivedAt).toArray(),
      db.lessons.filter((l) => !l.archivedAt).toArray(),
      db.progressRecords.where('entityType').equals('lesson').toArray(),
      db.studySessions.toArray(),
    ]);
    if (result.ok) {
      const moduleToCourse = new Map(modules.map((m) => [m.id, m.courseId]));
      const lessonsByCourse = new Map<string, Lesson[]>();
      const byCourse: Record<string, number> = {};
      for (const lesson of lessons) {
        const cId = moduleToCourse.get(lesson.moduleId);
        if (cId) {
          const list = lessonsByCourse.get(cId) ?? [];
          list.push(lesson);
          lessonsByCourse.set(cId, list);
          if (lesson.estimatedMinutes) {
            byCourse[cId] = (byCourse[cId] ?? 0) + lesson.estimatedMinutes;
          }
        }
      }
      const progressMap: Record<string, ProgressStatus | undefined> = {};
      for (const pr of progressRecords) {
        progressMap[pr.entityId] = pr.status;
      }
      const rollups: Record<string, RolledUpStats> = {};
      for (const c of result.data) {
        rollups[c.id] = computeLessonRollup(lessonsByCourse.get(c.id) ?? [], progressMap, sessions);
      }
      void formatDuration;
      setCourseRollups(rollups);
      setCourseDurations(byCourse);
      setCourses(result.data);
      setError(null);
    } else {
      setError(result.error);
    }
    setLoading(false);
  }, [db, pathId, includeArchived]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const createCourse = useCallback(
    async (input: CourseInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const result = await new DexieCurriculumRepository(db).createCourse(input);
      if (result.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: result.error };
    },
    [db, load]
  );

  const updateCourse = useCallback(
    async (id: string, patch: Partial<CourseInput>): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const result = await new DexieCurriculumRepository(db).updateCourse(id, patch);
      if (result.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: result.error };
    },
    [db, load]
  );

  const archiveCourse = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const result = await new DexieCurriculumRepository(db).archiveCourse(id);
      if (result.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: result.error };
    },
    [db, load]
  );

  return {
    courses,
    courseDurations,
    courseRollups,
    loading,
    error,
    refetch: load,
    createCourse,
    updateCourse,
    archiveCourse,
  };
}
