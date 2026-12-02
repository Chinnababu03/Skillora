import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import { DexieCurriculumRepository } from '../data/repositories/dexieRepositories';
import type { LearningPath, Lesson } from '../domain/entities';
import type { ProgressStatus } from '../domain/enums';
import { computeLessonRollup, type RolledUpStats } from '../domain/progressRollup';
import type { LearningPathInput } from '../domain/validation';

interface UseJourneysOptions {
  includeArchived?: boolean;
}

export function useJourneys({ includeArchived }: UseJourneysOptions = {}) {
  const { db, status: dbStatus } = useDatabase();
  const [journeys, setJourneys] = useState<LearningPath[]>([]);
  const [journeyRollups, setJourneyRollups] = useState<Record<string, RolledUpStats>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const [result, courses, modules, lessons, progressRecords, sessions] = await Promise.all([
      new DexieCurriculumRepository(db).listLearningPaths(includeArchived),
      db.courses.filter((c) => !c.archivedAt).toArray(),
      db.modules.filter((m) => !m.archivedAt).toArray(),
      db.lessons.filter((l) => !l.archivedAt).toArray(),
      db.progressRecords.where('entityType').equals('lesson').toArray(),
      db.studySessions.toArray(),
    ]);
    if (result.ok) {
      const courseToPath = new Map(courses.map((c) => [c.id, c.pathId]));
      const modToCourse = new Map(modules.map((m) => [m.id, m.courseId]));
      const lessonsByPath = new Map<string, Lesson[]>();
      for (const l of lessons) {
        const cId = modToCourse.get(l.moduleId);
        const pId = cId ? courseToPath.get(cId) : undefined;
        if (pId) {
          const list = lessonsByPath.get(pId) ?? [];
          list.push(l);
          lessonsByPath.set(pId, list);
        }
      }
      const progressMap: Record<string, ProgressStatus | undefined> = {};
      for (const p of progressRecords) progressMap[p.entityId] = p.status;
      const rollups: Record<string, RolledUpStats> = {};
      for (const j of result.data) {
        rollups[j.id] = computeLessonRollup(lessonsByPath.get(j.id) ?? [], progressMap, sessions);
      }
      setJourneyRollups(rollups);
      setJourneys(result.data);
      setError(null);
    } else {
      setError(result.error);
    }
    setLoading(false);
  }, [db, includeArchived]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const createJourney = useCallback(
    async (input: LearningPathInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const result = await new DexieCurriculumRepository(db).createLearningPath(input);
      if (result.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: result.error };
    },
    [db, load]
  );

  const updateJourney = useCallback(
    async (
      id: string,
      patch: Partial<LearningPathInput>
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const result = await new DexieCurriculumRepository(db).updateLearningPath(id, patch);
      if (result.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: result.error };
    },
    [db, load]
  );

  const archiveJourney = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const result = await new DexieCurriculumRepository(db).archiveLearningPath(id);
      if (result.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: result.error };
    },
    [db, load]
  );

  return {
    journeys,
    journeyRollups,
    loading,
    error,
    refetch: load,
    createJourney,
    updateJourney,
    archiveJourney,
  };
}
