import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import {
  DexieGamificationRepository,
  DexieProgressRepository,
  DexieSettingsRepository,
} from '../data/repositories/dexieRepositories';
import type { BadgeWithEarned } from '../data/repositories/types';
import type { XPTransaction } from '../domain/entities';
import type { GamificationMode } from '../domain/enums';
import { computeRank, computeStudyStreakDays } from '../domain/gamification';

export function useAchievements() {
  const { db, status: dbStatus } = useDatabase();
  const [transactions, setTransactions] = useState<XPTransaction[]>([]);
  const [badges, setBadges] = useState<BadgeWithEarned[]>([]);
  const [streakDays, setStreakDays] = useState(0);
  const [gamificationMode, setGamificationMode] = useState<GamificationMode>('full');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const gamRepo = new DexieGamificationRepository(db);
    const progRepo = new DexieProgressRepository(db);
    const settingsRepo = new DexieSettingsRepository(db);

    await gamRepo.evaluateAndAwardBadges();

    const [txRes, badgeRes, sessionsRes, settingsRes] = await Promise.all([
      gamRepo.listXPTransactions(),
      gamRepo.listBadgesWithStatus(),
      progRepo.listStudySessions(),
      settingsRepo.getSettings(),
    ]);

    if (txRes.ok) setTransactions(txRes.data);
    else setError(txRes.error);

    if (badgeRes.ok) setBadges(badgeRes.data);
    if (sessionsRes.ok) {
      setStreakDays(computeStudyStreakDays(sessionsRes.data.map((s) => s.startedAt)));
    }
    if (settingsRes.ok && settingsRes.data) {
      setGamificationMode(settingsRes.data.gamificationMode);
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

  const totalXp = transactions.reduce((sum, t) => sum + t.points, 0);
  const rank = computeRank(totalXp);

  return {
    transactions,
    badges,
    totalXp,
    rank,
    streakDays,
    gamificationMode,
    loading,
    error,
    refetch: load,
  };
}
