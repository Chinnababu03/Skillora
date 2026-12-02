import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import {
  DexieAssessmentRepository,
  DexieGamificationRepository,
} from '../data/repositories/dexieRepositories';
import type { Assessment, AssessmentAttempt } from '../domain/entities';
import type { EntityType } from '../domain/enums';
import type { AssessmentAttemptInput, AssessmentInput } from '../domain/validation';

export interface AssessmentWithAttempts {
  assessment: Assessment;
  attempts: AssessmentAttempt[];
}

export function useAssessments(entityType?: EntityType, entityId?: string) {
  const { db, status: dbStatus } = useDatabase();
  const [items, setItems] = useState<AssessmentWithAttempts[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const repo = new DexieAssessmentRepository(db);
    const res = await repo.listAssessments(entityType, entityId);
    if (!res.ok) {
      setError(res.error);
      setLoading(false);
      return;
    }

    const withAttempts = await Promise.all(
      res.data.map(async (assessment) => {
        const attemptsRes = await repo.listAttempts(assessment.id);
        return {
          assessment,
          attempts: attemptsRes.ok ? attemptsRes.data : [],
        };
      })
    );
    setItems(withAttempts);
    setError(null);
    setLoading(false);
  }, [db, entityType, entityId]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const createAssessment = useCallback(
    async (input: AssessmentInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieAssessmentRepository(db).createAssessment(input);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const recordAttempt = useCallback(
    async (input: AssessmentAttemptInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieAssessmentRepository(db).recordAttempt(input);
      if (res.ok) {
        if (input.passed) {
          const gamRepo = new DexieGamificationRepository(db);
          await gamRepo.awardXP({
            sourceType: 'assessment',
            sourceId: input.assessmentId,
            points: 40,
            reason: 'Passed challenge or assessment',
            idempotencyKey: `assessment-pass:${input.assessmentId}`,
          });
          await gamRepo.evaluateAndAwardBadges();
        }
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  return { items, loading, error, refetch: load, createAssessment, recordAttempt };
}
