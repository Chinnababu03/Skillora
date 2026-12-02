export interface RankInfo {
  level: number;
  title: string;
  minXp: number;
  nextMinXp: number | null;
}

export const RANKS: RankInfo[] = [
  { level: 1, title: 'Explorer', minXp: 0, nextMinXp: 100 },
  { level: 2, title: 'Builder', minXp: 100, nextMinXp: 250 },
  { level: 3, title: 'Practitioner', minXp: 250, nextMinXp: 500 },
  { level: 4, title: 'Specialist', minXp: 500, nextMinXp: 1000 },
  { level: 5, title: 'Architect', minXp: 1000, nextMinXp: 2000 },
  { level: 6, title: 'Mentor', minXp: 2000, nextMinXp: null },
];

export function computeRank(totalXp: number): RankInfo {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (totalXp >= rank.minXp) current = rank;
  }
  return current;
}

export function computeStudyStreakDays(sessionDatesIso: string[], today = new Date()): number {
  if (sessionDatesIso.length === 0) return 0;

  const toDayKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const activeDays = new Set(sessionDatesIso.map((iso) => toDayKey(new Date(iso))));

  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!activeDays.has(toDayKey(cursor))) {
    // Allow streak to still count if user studied yesterday and hasn't logged today yet
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDays.has(toDayKey(cursor))) return 0;
  }

  let streak = 0;
  while (activeDays.has(toDayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
