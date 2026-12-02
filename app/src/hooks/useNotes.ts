import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import { DexieNotesRepository } from '../data/repositories/dexieRepositories';
import type { Note } from '../domain/entities';
import type { EntityType } from '../domain/enums';
import type { NoteInput } from '../domain/validation';

interface UseNotesOptions {
  entityType?: EntityType;
  entityId?: string;
  includeArchived?: boolean;
}

export function useNotes({ entityType, entityId, includeArchived }: UseNotesOptions = {}) {
  const { db, status: dbStatus } = useDatabase();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const result = await new DexieNotesRepository(db).listNotes(
      entityType,
      entityId,
      includeArchived
    );
    if (result.ok) {
      setNotes(result.data);
      setError(null);
    } else {
      setError(result.error);
    }
    setLoading(false);
  }, [db, entityType, entityId, includeArchived]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const createNote = useCallback(
    async (input: NoteInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieNotesRepository(db).createNote(input);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const updateNote = useCallback(
    async (id: string, patch: Partial<NoteInput>): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieNotesRepository(db).updateNote(id, patch);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const archiveNote = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieNotesRepository(db).archiveNote(id);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  return {
    notes,
    loading,
    error,
    refetch: load,
    createNote,
    updateNote,
    archiveNote,
  };
}
