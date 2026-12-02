import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import { DexieSkillRepository } from '../data/repositories/dexieRepositories';
import type { Skill, SkillAssessment } from '../domain/entities';
import type { SkillAssessmentInput, SkillInput } from '../domain/validation';

export interface SkillWithLatest {
  skill: Skill;
  assessments: SkillAssessment[];
  latest: SkillAssessment | null;
}

export function useSkills(includeArchived = false) {
  const { db, status: dbStatus } = useDatabase();
  const [skills, setSkills] = useState<SkillWithLatest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const repo = new DexieSkillRepository(db);
    const res = await repo.listSkills(includeArchived);
    if (!res.ok) {
      setError(res.error);
      setLoading(false);
      return;
    }

    const detailed = await Promise.all(
      res.data.map(async (skill) => {
        const aRes = await repo.listSkillAssessments(skill.id);
        const assessments = aRes.ok ? aRes.data : [];
        return {
          skill,
          assessments,
          latest: assessments[0] ?? null,
        };
      })
    );
    setSkills(detailed);
    setError(null);
    setLoading(false);
  }, [db, includeArchived]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const createSkill = useCallback(
    async (input: SkillInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieSkillRepository(db).createSkill(input);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const archiveSkill = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieSkillRepository(db).archiveSkill(id);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  const recordSkillAssessment = useCallback(
    async (input: SkillAssessmentInput): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const res = await new DexieSkillRepository(db).recordSkillAssessment(input);
      if (res.ok) {
        await load();
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [db, load]
  );

  return {
    skills,
    loading,
    error,
    refetch: load,
    createSkill,
    archiveSkill,
    recordSkillAssessment,
  };
}
