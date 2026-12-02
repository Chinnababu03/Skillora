import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import { DexieCurriculumRepository } from '../data/repositories/dexieRepositories';
import type { Role } from '../domain/entities';
import type { RoleInput } from '../domain/validation';

interface UseRolesOptions {
  includeArchived?: boolean;
}

export function useRoles({ includeArchived }: UseRolesOptions = {}) {
  const { db, status: dbStatus } = useDatabase();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const result = await new DexieCurriculumRepository(db).listRoles(includeArchived);
    if (result.ok) {
      setRoles(result.data);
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

  const createRole = useCallback(
    async (input: RoleInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const result = await new DexieCurriculumRepository(db).createRole(input);
      if (result.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: result.error };
    },
    [db, load]
  );

  const updateRole = useCallback(
    async (id: string, patch: Partial<RoleInput>): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const result = await new DexieCurriculumRepository(db).updateRole(id, patch);
      if (result.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: result.error };
    },
    [db, load]
  );

  const archiveRole = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const result = await new DexieCurriculumRepository(db).archiveRole(id);
      if (result.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: result.error };
    },
    [db, load]
  );

  return { roles, loading, error, refetch: load, createRole, updateRole, archiveRole };
}
