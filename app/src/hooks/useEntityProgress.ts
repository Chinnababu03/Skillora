import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import {
  DexieGamificationRepository,
  DexieProgressRepository,
} from '../data/repositories/dexieRepositories';
import type { ProgressEvent, ProgressRecord, StudySession } from '../domain/entities';
import type { EntityType, ProgressStatus } from '../domain/enums';
import type { StudySessionInput } from '../domain/validation';

export function useEntityProgress(entityType: EntityType, entityId: string | undefined) {
  const { db, status: dbStatus } = useDatabase();
  const [progress, setProgress] = useState<ProgressRecord | null>(null);
  const [events, setEvents] = useState<ProgressEvent[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!db || !entityId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const repo = new DexieProgressRepository(db);
    const [pRes, eRes, sRes] = await Promise.all([
      repo.getProgress(entityType, entityId),
      repo.listProgressEvents(entityType, entityId),
      repo.listStudySessions(entityType, entityId),
    ]);
    if (pRes.ok) setProgress(pRes.data);
    if (eRes.ok) setEvents(eRes.data);
    if (sRes.ok) setSessions(sRes.data);
    setLoading(false);
  }, [db, entityType, entityId]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const setStatus = useCallback(
    async (status: ProgressStatus, note?: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db || !entityId) return { ok: false, error: 'Database not ready' };
      const res = await new DexieProgressRepository(db).setProgressStatus({
        entityType,
        entityId,
        status,
        note,
        source: 'user',
      });
      if (res.ok) {
        if (status === 'completed' || status === 'mastered') {
          const gamRepo = new DexieGamificationRepository(db);
          await gamRepo.awardXP({
            sourceType: entityType,
            sourceId: entityId,
            points: status === 'mastered' ? 35 : 20,
            reason: `Marked ${entityType} as ${status}`,
            idempotencyKey: `progress:${entityType}:${entityId}:${status}`,
          });
          await gamRepo.evaluateAndAwardBadges();
        }
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, entityType, entityId, load]
  );

  const logSession = useCallback(
    async (
      durationMinutes: number,
      note?: string,
      startedAt?: string
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!db || !entityId) return { ok: false, error: 'Database not ready' };
      const now = new Date().toISOString();
      const input: StudySessionInput = {
        entityType,
        entityId,
        startedAt: startedAt ?? now,
        endedAt: now,
        durationMinutes,
        note,
      };
      const res = await new DexieProgressRepository(db).addStudySession(input);
      if (res.ok) {
        if (status === 'completed' || status === 'mastered') {
          const gamRepo = new DexieGamificationRepository(db);
          await gamRepo.awardXP({
            sourceType: entityType,
            sourceId: entityId,
            points: status === 'mastered' ? 35 : 20,
            reason: `Marked ${entityType} as ${status}`,
            idempotencyKey: `progress:${entityType}:${entityId}:${status}`,
          });
          await gamRepo.evaluateAndAwardBadges();
        }
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, entityType, entityId, load]
  );

  return { progress, events, sessions, loading, refetch: load, setStatus, logSession };
}
