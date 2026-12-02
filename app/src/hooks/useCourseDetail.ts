import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import { DexieCurriculumRepository } from '../data/repositories/dexieRepositories';
import type { Course, Lesson, Module } from '../domain/entities';
import { sumLessonMinutes } from '../domain/duration';
import type { LessonInput, ModuleInput } from '../domain/validation';

export interface ModuleWithLessons {
  module: Module;
  lessons: Lesson[];
}

export function useCourseDetail(courseId: string | undefined) {
  const { db, status: dbStatus } = useDatabase();
  const [course, setCourse] = useState<Course | null>(null);
  const [stages, setStages] = useState<ModuleWithLessons[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db || !courseId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const repo = new DexieCurriculumRepository(db);
    const courseRes = await repo.getCourse(courseId);
    if (!courseRes.ok) {
      setError(courseRes.error);
      setLoading(false);
      return;
    }
    if (!courseRes.data) {
      setCourse(null);
      setStages([]);
      setError('Course not found.');
      setLoading(false);
      return;
    }

    const modRes = await repo.listModules(courseId);
    if (!modRes.ok) {
      setError(modRes.error);
      setLoading(false);
      return;
    }

    const stagesWithLessons = await Promise.all(
      modRes.data.map(async (mod) => {
        const lessonRes = await repo.listLessons(mod.id);
        return {
          module: mod,
          lessons: lessonRes.ok ? lessonRes.data : [],
        };
      })
    );

    const totalLessonMinutes = sumLessonMinutes(stagesWithLessons.flatMap((s) => s.lessons));
    if (totalLessonMinutes > 0 && courseRes.data.estimatedMinutes !== totalLessonMinutes) {
      await repo.updateCourse(courseRes.data.id, { estimatedMinutes: totalLessonMinutes });
      courseRes.data.estimatedMinutes = totalLessonMinutes;
    }

    setCourse(courseRes.data);
    setStages(stagesWithLessons);
    setError(null);
    setLoading(false);
  }, [db, courseId]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const createStage = useCallback(
    async (input: ModuleInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).createModule(input);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const updateStage = useCallback(
    async (id: string, patch: Partial<ModuleInput>): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).updateModule(id, patch);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const archiveStage = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).archiveModule(id);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const createLesson = useCallback(
    async (input: LessonInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).createLesson(input);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const archiveLesson = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).archiveLesson(id);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  return {
    course,
    stages,
    loading,
    error,
    refetch: load,
    createStage,
    updateStage,
    archiveStage,
    createLesson,
    archiveLesson,
  };
}
