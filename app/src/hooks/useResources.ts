import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import { DexieCurriculumRepository } from '../data/repositories/dexieRepositories';
import type { Resource } from '../domain/entities';
import type { EntityType } from '../domain/enums';
import type { ResourceInput } from '../domain/validation';

interface UseResourcesOptions {
  ownerType?: EntityType;
  ownerId?: string;
  includeArchived?: boolean;
}

export function useResources({ ownerType, ownerId, includeArchived }: UseResourcesOptions = {}) {
  const { db, status: dbStatus } = useDatabase();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const repo = new DexieCurriculumRepository(db);
    const result =
      ownerType && ownerId
        ? await repo.listResources(ownerType, ownerId, includeArchived)
        : await repo.listAllResources(includeArchived);
    if (result.ok) {
      setResources(result.data);
      setError(null);
    } else {
      setError(result.error);
    }
    setLoading(false);
  }, [db, ownerType, ownerId, includeArchived]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const createResource = useCallback(
    async (input: ResourceInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).createResource(input);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const updateResource = useCallback(
    async (id: string, patch: Partial<ResourceInput>): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).updateResource(id, patch);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const verifyResource = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).verifyResource(id);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const archiveResource = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieCurriculumRepository(db).archiveResource(id);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  return {
    resources,
    loading,
    error,
    refetch: load,
    createResource,
    updateResource,
    verifyResource,
    archiveResource,
  };
}
