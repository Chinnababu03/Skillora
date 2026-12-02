import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import { DexieEvidenceRepository } from '../data/repositories/dexieRepositories';
import type { Evidence } from '../domain/entities';
import type { EvidenceInput } from '../domain/validation';

interface UseEvidenceFilter {
  taskId?: string;
  assessmentAttemptId?: string;
  projectId?: string;
}

export function useEvidence(filter: UseEvidenceFilter = {}) {
  const { db, status: dbStatus } = useDatabase();
  const [items, setItems] = useState<Evidence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const res = await new DexieEvidenceRepository(db).listEvidence({
      taskId: filter.taskId,
      assessmentAttemptId: filter.assessmentAttemptId,
      projectId: filter.projectId,
    });
    if (res.ok) {
      setItems(res.data);
      setError(null);
    } else {
      setError(res.error);
    }
    setLoading(false);
  }, [db, filter.taskId, filter.assessmentAttemptId, filter.projectId]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const createEvidence = useCallback(
    async (input: EvidenceInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieEvidenceRepository(db).createEvidence(input);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const deleteEvidence = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieEvidenceRepository(db).deleteEvidence(id);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  return { items, loading, error, refetch: load, createEvidence, deleteEvidence };
}
