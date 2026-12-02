import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../data/db/databaseContext';
import type {
  Course,
  LearningPath,
  Lesson,
  ProgressRecord,
  Skill,
  SkillAssessment,
  StudySession,
  Task,
} from '../domain/entities';
import { computeNextBestTasks, type RecommendedTask } from '../domain/recommendations';

export interface DailyStudyPoint {
  dateKey: string;
  label: string;
  minutes: number;
}

export interface LessonStatusCounts {
  notStarted: number;
  inProgress: number;
  blocked: number;
  needsReview: number;
  completed: number;
  mastered: number;
}

export interface SkillProficiencyItem {
  skill: Skill;
  latest: SkillAssessment | null;
}

export interface DashboardStatsData {
  activeJourneys: LearningPath[];
  activeCourses: Course[];
  lessons: Lesson[];
  tasks: Task[];
  recommendations: RecommendedTask[];
  weeklyStudyMinutes: number;
  weeklyGoalMinutes: number;
  totalStudyMinutes: number;
  dailyStudy: DailyStudyPoint[];
  lessonStatusCounts: LessonStatusCounts;
  skills: SkillProficiencyItem[];
  totalXp: number;
}

function buildLast7Days(
  sessions: StudySession[],
  now = new Date()
): {
  daily: DailyStudyPoint[];
  weeklyTotal: number;
} {
  const toKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const totalsByDay = new Map<string, number>();
  for (const s of sessions) {
    const k = toKey(new Date(s.startedAt));
    totalsByDay.set(k, (totalsByDay.get(k) ?? 0) + s.durationMinutes);
  }

  const daily: DailyStudyPoint[] = [];
  let weeklyTotal = 0;

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const k = toKey(d);
    const mins = totalsByDay.get(k) ?? 0;
    weeklyTotal += mins;
    daily.push({
      dateKey: k,
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
      minutes: mins,
    });
  }

  return { daily, weeklyTotal };
}

export function useDashboardStats() {
  const { db, status: dbStatus } = useDatabase();
  const [data, setData] = useState<DashboardStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    try {
      const [
        paths,
        courses,
        lessons,
        tasks,
        progressRecords,
        sessions,
        skills,
        skillAssessments,
        settingsList,
        xpTxs,
      ] = await Promise.all([
        db.learningPaths.filter((p) => !p.archivedAt && p.status !== 'archived').toArray(),
        db.courses.filter((c) => !c.archivedAt && c.status !== 'archived').toArray(),
        db.lessons.filter((l) => !l.archivedAt).toArray(),
        db.tasks.filter((t) => !t.archivedAt).toArray(),
        db.progressRecords.toArray(),
        db.studySessions.toArray(),
        db.skills.filter((s) => !s.archivedAt).toArray(),
        db.skillAssessments.toArray(),
        db.settings.toArray(),
        db.xpTransactions.toArray(),
      ]);

      const lessonProgress: Record<string, ProgressRecord> = {};
      const taskProgress: Record<string, ProgressRecord> = {};
      for (const r of progressRecords) {
        if (r.entityType === 'lesson') lessonProgress[r.entityId] = r;
        else if (r.entityType === 'task') taskProgress[r.entityId] = r;
      }

      const counts: LessonStatusCounts = {
        notStarted: 0,
        inProgress: 0,
        blocked: 0,
        needsReview: 0,
        completed: 0,
        mastered: 0,
      };
      for (const l of lessons) {
        const st = lessonProgress[l.id]?.status ?? 'not-started';
        if (st === 'not-started') counts.notStarted += 1;
        else if (st === 'in-progress') counts.inProgress += 1;
        else if (st === 'blocked') counts.blocked += 1;
        else if (st === 'needs-review') counts.needsReview += 1;
        else if (st === 'completed') counts.completed += 1;
        else if (st === 'mastered') counts.mastered += 1;
      }

      const { daily, weeklyTotal } = buildLast7Days(sessions);
      const totalStudyMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
      const weeklyGoalMinutes = settingsList[0]?.weeklyGoalMinutes ?? 300;
      const totalXp = xpTxs.reduce((sum, t) => sum + t.points, 0);

      const latestBySkill = new Map<string, SkillAssessment>();
      for (const sa of skillAssessments) {
        const existing = latestBySkill.get(sa.skillId);
        if (!existing || sa.assessedAt > existing.assessedAt) {
          latestBySkill.set(sa.skillId, sa);
        }
      }

      const recommendations = computeNextBestTasks({
        lessons,
        tasks,
        lessonProgress,
        taskProgress,
        limit: 3,
      });

      setData({
        activeJourneys: paths.filter((p) => p.status === 'active'),
        activeCourses: courses.filter((c) => c.status === 'active'),
        lessons,
        tasks,
        recommendations,
        weeklyStudyMinutes: weeklyTotal,
        weeklyGoalMinutes,
        totalStudyMinutes,
        dailyStudy: daily,
        lessonStatusCounts: counts,
        skills: skills.map((skill) => ({
          skill,
          latest: latestBySkill.get(skill.id) ?? null,
        })),
        totalXp,
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard statistics.');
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

  return { data, loading, error, refetch: load };
}
