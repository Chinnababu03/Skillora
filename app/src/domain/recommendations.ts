import type { Lesson, ProgressRecord, Task } from './entities';
import type { TaskPriority } from './enums';

export interface RecommendedTask {
  task: Task;
  lesson: Lesson | null;
  reason: string;
  score: number;
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  critical: 30,
  high: 20,
  medium: 10,
  low: 0,
};

export function computeNextBestTasks(params: {
  lessons: Lesson[];
  tasks: Task[];
  lessonProgress: Record<string, ProgressRecord>;
  taskProgress: Record<string, ProgressRecord>;
  limit?: number;
}): RecommendedTask[] {
  const { lessons, tasks, lessonProgress, taskProgress, limit = 3 } = params;

  const activeLessons = lessons.filter((l) => !l.archivedAt);
  const lessonMap = new Map(activeLessons.map((l) => [l.id, l]));

  const isDone = (status?: string) => status === 'completed' || status === 'mastered';

  const candidates: RecommendedTask[] = [];

  for (const task of tasks) {
    if (task.archivedAt) continue;

    const tProg = taskProgress[task.id];
    if (isDone(tProg?.status) || tProg?.status === 'blocked') continue;

    let lesson: Lesson | null = null;
    if (task.parentType === 'lesson') {
      lesson = lessonMap.get(task.parentId) ?? null;
      if (!lesson) continue;

      const lProg = lessonProgress[lesson.id];
      if (isDone(lProg?.status)) continue;

      // Skip tasks whose lesson has unmet prerequisites
      const unmetPrereq = lesson.prerequisiteLessonIds.some(
        (prereqId) => !isDone(lessonProgress[prereqId]?.status)
      );
      if (unmetPrereq) continue;
    }

    let score = PRIORITY_WEIGHT[task.priority] ?? 0;
    const reasons: string[] = [];

    if (tProg?.status === 'in-progress') {
      score += 40;
      reasons.push('In progress');
    } else if (tProg?.status === 'needs-review') {
      score += 35;
      reasons.push('Needs review');
    }

    if (task.requiredForCompletion) {
      score += 15;
      if (reasons.length === 0) reasons.push('Required quest');
    }

    if (task.priority === 'critical' || task.priority === 'high') {
      reasons.push(`${task.priority} priority`);
    }

    if (reasons.length === 0) reasons.push('Ready to start');

    candidates.push({
      task,
      lesson,
      reason: reasons.join(' · '),
      score,
    });
  }

  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.task.sortOrder - b.task.sortOrder;
  });

  return candidates.slice(0, limit);
}
