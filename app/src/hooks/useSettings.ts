import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import { DexieSettingsRepository } from '../data/repositories/dexieRepositories';
import type { AppSettings, UserProfile } from '../domain/entities';
import type { SettingsInput } from '../domain/validation';

export function useSettings() {
  const { db, status: dbStatus } = useDatabase();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const repo = new DexieSettingsRepository(db);
    const [settingsRes, profileRes] = await Promise.all([repo.getSettings(), repo.getProfile()]);
    if (settingsRes.ok) {
      setSettings(settingsRes.data);
      setError(null);
    } else {
      setError(settingsRes.error);
    }
    if (profileRes.ok) {
      setProfile(profileRes.data);
    }
    setLoading(false);
  }, [db]);

  useEffect(() => {
    if (dbStatus === 'ready') {
      void load();
    } else if (dbStatus === 'error') {
      setLoading(false);
    }
  }, [dbStatus, load]);

  const saveSettings = useCallback(
    async (
      input: SettingsInput,
      defaultSessionMinutes?: number
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!db) return { ok: false, error: 'Database not ready' };
      const repo = new DexieSettingsRepository(db);
      const res = await repo.saveSettings(input);
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      setSettings(res.data);

      if (defaultSessionMinutes !== undefined) {
        const pRes = await repo.saveProfile({ defaultSessionMinutes });
        if (pRes.ok) {
          setProfile(pRes.data);
        }
      }
      return { ok: true };
    },
    [db]
  );

  return {
    settings,
    profile,
    defaultFocusMinutes: profile?.defaultSessionMinutes ?? 25,
    loading,
    error,
    refetch: load,
    saveSettings,
  };
}
