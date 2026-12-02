import { ArrowRight, CheckCircle2, Circle, FolderKanban } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import { Badge, SearchBar, Select } from '../../components/ui';
import { useDatabase } from '../../data/db/databaseContext';
import { DexieProgressRepository } from '../../data/repositories/dexieRepositories';
import { syncLessonCompletionFromTasks } from '../../data/repositories/lessonCompletionSync';
import type { Lesson, Task } from '../../domain/entities';
import type { ProgressStatus } from '../../domain/enums';

interface TaskWithMeta {
  task: Task;
  lesson: Lesson | null;
  status: ProgressStatus;
}

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'open', label: 'Open quests' },
  { value: 'done', label: 'Completed' },
];

const PRIORITY_FILTER_OPTIONS = [
  { value: '', label: 'All priorities' },
  { value: 'high', label: 'High priority' },
  { value: 'medium', label: 'Medium priority' },
  { value: 'low', label: 'Low priority' },
];

function isDone(status: ProgressStatus): boolean {
  return status === 'completed' || status === 'mastered';
}

export function TasksPage() {
  const { db } = useDatabase();
  const [items, setItems] = useState<TaskWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('open');
  const [priorityFilter, setPriorityFilter] = useState('');

  const loadTasks = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    const progressRepo = new DexieProgressRepository(db);
    const [tasks, lessons] = await Promise.all([
      db.tasks.filter((t) => !t.archivedAt).toArray(),
      db.lessons.filter((l) => !l.archivedAt).toArray(),
    ]);
    const progressRes = await progressRepo.listProgressForEntities(
      'task',
      tasks.map((t) => t.id)
    );
    const progressMap = progressRes.ok ? progressRes.data : {};
    const lessonMap = new Map(lessons.map((l) => [l.id, l]));

    const enriched: TaskWithMeta[] = tasks.map((task) => ({
      task,
      lesson: task.parentType === 'lesson' ? (lessonMap.get(task.parentId) ?? null) : null,
      status: progressMap[task.id]?.status ?? 'not-started',
    }));

    enriched.sort(
      (a, b) =>
        Number(isDone(a.status)) - Number(isDone(b.status)) || a.task.sortOrder - b.task.sortOrder
    );
    setItems(enriched);
    setLoading(false);
  }, [db]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  async function toggleComplete(item: TaskWithMeta) {
    if (!db) return;
    const progressRepo = new DexieProgressRepository(db);
    const nextStatus: ProgressStatus = isDone(item.status) ? 'not-started' : 'completed';
    await progressRepo.setProgressStatus({
      entityType: 'task',
      entityId: item.task.id,
      status: nextStatus,
      source: 'user',
    });
    if (nextStatus === 'completed' && item.task.parentType === 'lesson') {
      await syncLessonCompletionFromTasks(db, item.task.parentId);
    }
    await loadTasks();
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(({ task, lesson, status }) => {
      const done = isDone(status);
      const matchesSearch =
        !q ||
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q) ||
        (lesson?.title.toLowerCase().includes(q) ?? false);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'open' && !done) ||
        (statusFilter === 'done' && done);
      const matchesPriority = !priorityFilter || task.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [items, search, statusFilter, priorityFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-text">Missions</h2>
        <p className="mt-0.5 text-sm text-text-muted">
          All hands-on practice missions across your lessons in one actionable inbox.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search quests or lessons…"
          className="min-w-[220px] flex-1 max-w-sm"
        />
        <Select
          options={STATUS_FILTER_OPTIONS}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="w-40"
        />
        <Select
          options={PRIORITY_FILTER_OPTIONS}
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter by priority"
          className="w-40"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-20 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-5 w-5" />}
          title={items.length === 0 ? 'No quests yet' : 'No quests match your filters'}
          description={
            items.length === 0
              ? 'Open any lesson inside a course to add practical quests with acceptance criteria.'
              : 'Try clearing or adjusting your search and status filters.'
          }
          actions={
            items.length === 0 ? (
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                Browse Courses
              </Link>
            ) : undefined
          }
        />
      ) : (
        <ul className="space-y-3" aria-label="Quest inbox">
          {filtered.map((item) => {
            const { task, lesson, status } = item;
            const done = isDone(status);
            return (
              <li
                key={task.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 shadow-(--shadow-card) transition-colors hover:border-primary/30 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => void toggleComplete(item)}
                    aria-label={
                      done ? `Mark ${task.title} incomplete` : `Mark ${task.title} complete`
                    }
                    className="mt-0.5 shrink-0 text-primary transition-transform active:scale-90"
                  >
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
                    ) : (
                      <Circle
                        className="h-5 w-5 text-text-muted hover:text-primary"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={[
                          'text-sm font-semibold',
                          done ? 'line-through text-text-muted' : 'text-text',
                        ].join(' ')}
                      >
                        {task.title}
                      </p>
                      <Badge
                        label={task.priority}
                        variant={task.priority === 'high' ? 'paused' : 'default'}
                      />
                      {task.evidenceRequired ? (
                        <Badge label="Evidence required" variant="active" />
                      ) : null}
                    </div>
                    {task.description ? (
                      <p className="line-clamp-1 text-xs text-text-muted">{task.description}</p>
                    ) : null}
                    {lesson ? (
                      <p className="text-xs text-text-muted">Lesson: {lesson.title}</p>
                    ) : null}
                  </div>
                </div>

                {lesson ? (
                  <Link
                    to={`/lessons/${lesson.id}`}
                    className="inline-flex shrink-0 items-center gap-1 self-start rounded-xl border border-border bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-text transition-colors hover:border-primary/40 hover:text-primary sm:self-center"
                  >
                    Open lesson
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
