import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import {
  DexieGamificationRepository,
  DexieMentorReviewRepository,
} from '../data/repositories/dexieRepositories';
import type { MentorReview } from '../domain/entities';
import type { EntityType } from '../domain/enums';
import type { MentorReviewInput } from '../domain/validation';

export function useMentorReviews(entityType?: EntityType, entityId?: string) {
  const { db, status: dbStatus } = useDatabase();
  const [reviews, setReviews] = useState<MentorReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const res = await new DexieMentorReviewRepository(db).listReviews(entityType, entityId);
    if (res.ok) {
      setReviews(res.data);
      setError(null);
    } else {
      setError(res.error);
    }
    setLoading(false);
  }, [db, entityType, entityId]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const createReview = useCallback(
    async (input: MentorReviewInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieMentorReviewRepository(db).createReview(input);
      if (res.ok) {
        const gamRepo = new DexieGamificationRepository(db);
        await gamRepo.awardXP({
          sourceType: 'mentor-review',
          sourceId: res.data.id,
          points: 25,
          reason: `Completed ${res.data.reviewerType} review`,
          idempotencyKey: `mentor-review:${res.data.id}`,
        });
        await gamRepo.evaluateAndAwardBadges();
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  return { reviews, loading, error, refetch: load, createReview };
}
