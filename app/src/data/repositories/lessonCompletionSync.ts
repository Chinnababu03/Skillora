import type { SkilloraDatabase } from '../db/skilloraDb';
import { DexieProgressRepository } from './dexieRepositories';

/**
 * Auto-advances a lesson's status to 'completed' (never 'mastered') when all
 * required tasks are completed and any required evidence has been attached.
 */
export async function syncLessonCompletionFromTasks(
  db: SkilloraDatabase,
  lessonId: string
): Promise<void> {
  const lesson = await db.lessons.get(lessonId);
  if (!lesson || lesson.archivedAt || lesson.completionRule !== 'all-required-tasks') {
    return;
  }

  const tasks = await db.tasks
    .filter((t) => !t.archivedAt && t.parentType === 'lesson' && t.parentId === lessonId)
    .toArray();

  const requiredTasks = tasks.filter((t) => t.requiredForCompletion);
  if (requiredTasks.length === 0) return;

  const progressRepo = new DexieProgressRepository(db);
  const [taskProgressRes, lessonProgressRes, allEvidence] = await Promise.all([
    progressRepo.listProgressForEntities(
      'task',
      requiredTasks.map((t) => t.id)
    ),
    progressRepo.getProgress('lesson', lessonId),
    db.evidence.toArray(),
  ]);

  const taskProgress = taskProgressRes.ok ? taskProgressRes.data : {};
  const evidenceTaskIds = new Set(allEvidence.map((e) => e.taskId).filter(Boolean));

  const allRequiredDone = requiredTasks.every((task) => {
    const st = taskProgress[task.id]?.status;
    const isDone = st === 'completed' || st === 'mastered';
    if (!isDone) return false;
    if (task.evidenceRequired && !evidenceTaskIds.has(task.id)) return false;
    return true;
  });

  const currentLessonStatus = lessonProgressRes.ok
    ? (lessonProgressRes.data?.status ?? 'not-started')
    : 'not-started';

  if (
    allRequiredDone &&
    (currentLessonStatus === 'not-started' || currentLessonStatus === 'in-progress')
  ) {
    await progressRepo.setProgressStatus({
      entityType: 'lesson',
      entityId: lessonId,
      status: 'completed',
      source: 'rule',
    });
  }
}
