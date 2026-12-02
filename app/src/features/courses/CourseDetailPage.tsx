import {
  Archive,
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Edit2,
  Layers,
  PlusCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useDatabase } from '../../data/db/databaseContext';
import { computeLessonRollup, type RolledUpStats } from '../../domain/progressRollup';
import type { ProgressStatus } from '../../domain/enums';
import type { StudySession } from '../../domain/entities';
import { EmptyState } from '../../components/EmptyState';
import {
  Badge,
  Button,
  ConfirmDialog,
  Input,
  Modal,
  Select,
  Textarea,
  difficultyLabel,
  statusToBadgeVariant,
} from '../../components/ui';
import type { Lesson, Module } from '../../domain/entities';
import { formatDuration, sumLessonMinutes } from '../../domain/duration';
import { DIFFICULTY_LEVELS } from '../../domain/enums';
import type { LessonInput, ModuleInput } from '../../domain/validation';
import { useCourseDetail } from '../../hooks/useCourseDetail';

const DIFFICULTY_OPTIONS = DIFFICULTY_LEVELS.map((l) => ({
  value: l,
  label: difficultyLabel(l),
}));

function StageForm({
  courseId,
  initial,
  nextSortOrder,
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  courseId: string;
  initial?: Module;
  nextSortOrder: number;
  onSubmit: (data: ModuleInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [objectivesText, setObjectivesText] = useState((initial?.objectives ?? []).join('\n'));
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setErrors({ title: 'Stage title is required.' });
      return;
    }
    setErrors({});
    await onSubmit({
      courseId,
      title: title.trim(),
      description: description.trim(),
      objectives: objectivesText
        .split('\n')
        .map((o) => o.trim())
        .filter(Boolean),
      sortOrder: initial?.sortOrder ?? nextSortOrder,
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <Input
        label="Stage title"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g. Window Functions & Analytical Queries"
        error={errors.title}
      />
      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What this stage covers."
        rows={3}
      />
      <Textarea
        label="Stage objectives"
        value={objectivesText}
        onChange={(e) => setObjectivesText(e.target.value)}
        placeholder="One objective per line."
        rows={2}
      />
      {submitError ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600"
        >
          {submitError}
        </p>
      ) : null}
      <div className="flex justify-end gap-3 pt-1">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button type="submit" size="sm" loading={submitting}>
          Save stage
        </Button>
      </div>
    </form>
  );
}

function LessonForm({
  moduleId,
  nextSortOrder,
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  moduleId: string;
  nextSortOrder: number;
  onSubmit: (data: LessonInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [difficulty, setDifficulty] = useState<LessonInput['difficulty']>('beginner');
  const [estimatedMinutes, setEstimatedMinutes] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setErrors({ title: 'Lesson title is required.' });
      return;
    }
    setErrors({});
    const mins = Number(estimatedMinutes);
    await onSubmit({
      moduleId,
      title: title.trim(),
      summary: summary.trim(),
      difficulty,
      estimatedMinutes: mins > 0 ? Math.round(mins) : undefined,
      objectives: objectivesText
        .split('\n')
        .map((o) => o.trim())
        .filter(Boolean),
      prerequisiteLessonIds: [],
      completionRule: 'all-required-tasks',
      sortOrder: nextSortOrder,
      tags: [],
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <Input
        label="Lesson title"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g. Partitioning, Ordering, and Frame Clauses"
        error={errors.title}
      />
      <Textarea
        label="Summary"
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        placeholder="Brief summary of what this lesson teaches."
        rows={2}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Difficulty"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as LessonInput['difficulty'])}
          options={DIFFICULTY_OPTIONS}
        />
        <Input
          label="Estimated minutes"
          type="number"
          min="1"
          max="5000"
          value={estimatedMinutes}
          onChange={(e) => setEstimatedMinutes(e.target.value)}
          placeholder="e.g. 45"
        />
      </div>
      <Textarea
        label="Lesson objectives"
        value={objectivesText}
        onChange={(e) => setObjectivesText(e.target.value)}
        placeholder="One objective per line."
        rows={2}
      />
      {submitError ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600"
        >
          {submitError}
        </p>
      ) : null}
      <div className="flex justify-end gap-3 pt-1">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button type="submit" size="sm" loading={submitting}>
          Save lesson
        </Button>
      </div>
    </form>
  );
}

export function CourseDetailPage() {
  const { courseId } = useParams();
  const { db } = useDatabase();
  const {
    course,
    stages,
    loading,
    error,
    createStage,
    updateStage,
    archiveStage,
    createLesson,
    archiveLesson,
  } = useCourseDetail(courseId);

  const [progressMap, setProgressMap] = useState<Record<string, ProgressStatus | undefined>>({});
  const [sessions, setSessions] = useState<StudySession[]>([]);

  useEffect(() => {
    if (!db || stages.length === 0) return;
    let cancelled = false;
    async function loadRollupData() {
      const [prs, sess] = await Promise.all([
        db!.progressRecords.where('entityType').equals('lesson').toArray(),
        db!.studySessions.toArray(),
      ]);
      if (cancelled) return;
      const map: Record<string, ProgressStatus | undefined> = {};
      for (const p of prs) map[p.entityId] = p.status;
      setProgressMap(map);
      setSessions(sess);
    }
    void loadRollupData();
    return () => {
      cancelled = true;
    };
  }, [db, stages]);

  const allCourseLessons = stages.flatMap((s) => s.lessons);
  const courseRollup: RolledUpStats = computeLessonRollup(allCourseLessons, progressMap, sessions);

  const [stageModalOpen, setStageModalOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<Module | null>(null);
  const [archivingStage, setArchivingStage] = useState<Module | null>(null);
  const [lessonModalStage, setLessonModalStage] = useState<Module | null>(null);
  const [archivingLesson, setArchivingLesson] = useState<Lesson | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-surface" />
        <div className="h-32 animate-pulse rounded-2xl border border-border bg-surface" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <EmptyState
        icon={<BookOpen className="h-5 w-5" />}
        title="Course not found"
        description={error ?? 'This course may have been archived or removed.'}
        actions={
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Courses
          </Link>
        }
      />
    );
  }

  async function handleStageSubmit(input: ModuleInput) {
    setSubmitting(true);
    setSubmitError(null);
    const res = editingStage ? await updateStage(editingStage.id, input) : await createStage(input);
    setSubmitting(false);
    if (res.ok) {
      setStageModalOpen(false);
      setEditingStage(null);
    } else {
      setSubmitError(res.error ?? 'Failed to save stage.');
    }
  }

  async function handleLessonSubmit(input: LessonInput) {
    setSubmitting(true);
    setSubmitError(null);
    const res = await createLesson(input);
    setSubmitting(false);
    if (res.ok) {
      setLessonModalStage(null);
    } else {
      setSubmitError(res.error ?? 'Failed to create lesson.');
    }
  }

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-text-muted">
        <Link to="/courses" className="inline-flex items-center gap-1 hover:text-text">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Courses
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-text">{course.title}</span>
      </nav>

      <header className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-xl font-bold text-text">{course.title}</h2>
              <Badge label={course.status} variant={statusToBadgeVariant(course.status)} />
              <Badge label={difficultyLabel(course.difficulty)} />
              {formatDuration(
                sumLessonMinutes(stages.flatMap((s) => s.lessons)) || course.estimatedMinutes
              ) ? (
                <Badge
                  label={formatDuration(
                    sumLessonMinutes(stages.flatMap((s) => s.lessons)) || course.estimatedMinutes
                  )!}
                />
              ) : null}
            </div>
            {course.description ? (
              <p className="max-w-3xl text-sm leading-relaxed text-text-muted">
                {course.description}
              </p>
            ) : null}
            {courseRollup.totalLessons > 0 ? (
              <div className="max-w-md space-y-1 pt-1">
                <div className="flex items-center justify-between text-xs text-text-muted">
                  <span>
                    {courseRollup.completedLessons}/{courseRollup.totalLessons} lessons (
                    {courseRollup.completedPct}%) · {courseRollup.masteredLessons} mastered
                  </span>
                  {courseRollup.loggedMinutes > 0 ? (
                    <span className="font-mono">{courseRollup.loggedMinutes}m logged</span>
                  ) : null}
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-elevated">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${courseRollup.completedPct}%` }}
                  />
                </div>
              </div>
            ) : null}
          </div>
          <Button
            leftIcon={<PlusCircle className="h-4 w-4" />}
            onClick={() => {
              setEditingStage(null);
              setSubmitError(null);
              setStageModalOpen(true);
            }}
          >
            Add stage
          </Button>
        </div>

        {course.objectives.length > 0 ? (
          <div className="mt-4 border-t border-border pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Course objectives
            </h3>
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {course.objectives.map((obj) => (
                <li key={obj} className="text-sm text-text">
                  • {obj}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </header>

      {stages.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-5 w-5" />}
          title="No stages yet"
          description="Break this course into ordered stages (modules), then add lessons inside each stage."
          actions={
            <Button
              leftIcon={<PlusCircle className="h-4 w-4" />}
              onClick={() => {
                setEditingStage(null);
                setSubmitError(null);
                setStageModalOpen(true);
              }}
            >
              Add first stage
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {stages.map(({ module: stage, lessons }, idx) => (
            <section
              key={stage.id}
              className="rounded-2xl border border-border bg-surface p-5"
              aria-label={`Stage ${idx + 1}: ${stage.title}`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Stage {idx + 1}
                    </p>
                    {formatDuration(sumLessonMinutes(lessons)) ? (
                      <span className="font-mono text-xs text-text-muted">
                        · {formatDuration(sumLessonMinutes(lessons))}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="font-display text-base font-bold text-text">{stage.title}</h3>
                  {stage.description ? (
                    <p className="mt-0.5 text-sm text-text-muted">{stage.description}</p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setSubmitError(null);
                      setLessonModalStage(stage);
                    }}
                  >
                    Add lesson
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setEditingStage(stage);
                      setSubmitError(null);
                      setStageModalOpen(true);
                    }}
                    aria-label={`Edit stage ${stage.title}`}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Archive className="h-3.5 w-3.5" />}
                    onClick={() => setArchivingStage(stage)}
                    aria-label={`Archive stage ${stage.title}`}
                  >
                    Archive
                  </Button>
                </div>
              </div>

              {lessons.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-border p-4 text-center text-sm text-text-muted">
                  No lessons in this stage yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
                  {lessons.map((lesson, lIdx) => (
                    <li
                      key={lesson.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/lessons/${lesson.id}`}
                          className="font-medium text-sm text-text hover:text-primary hover:underline"
                        >
                          {lIdx + 1}. {lesson.title}
                        </Link>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                          <span className="capitalize">{lesson.difficulty}</span>
                          {formatDuration(lesson.estimatedMinutes) ? (
                            <span>· {formatDuration(lesson.estimatedMinutes)}</span>
                          ) : null}
                          {lesson.objectives.length > 0 ? (
                            <span>· {lesson.objectives.length} objectives</span>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Link
                          to={`/lessons/${lesson.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-text hover:border-primary hover:text-primary"
                        >
                          Open lesson
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setArchivingLesson(lesson)}
                          aria-label={`Archive lesson ${lesson.title}`}
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      <Modal
        open={stageModalOpen}
        onClose={() => {
          setStageModalOpen(false);
          setEditingStage(null);
        }}
        title={editingStage ? `Edit stage — ${editingStage.title}` : 'Add a new stage'}
      >
        <StageForm
          courseId={course.id}
          initial={editingStage ?? undefined}
          nextSortOrder={stages.length}
          onSubmit={handleStageSubmit}
          onCancel={() => {
            setStageModalOpen(false);
            setEditingStage(null);
          }}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <Modal
        open={Boolean(lessonModalStage)}
        onClose={() => setLessonModalStage(null)}
        title={lessonModalStage ? `Add lesson to ${lessonModalStage.title}` : 'Add lesson'}
      >
        {lessonModalStage ? (
          <LessonForm
            moduleId={lessonModalStage.id}
            nextSortOrder={
              stages.find((s) => s.module.id === lessonModalStage.id)?.lessons.length ?? 0
            }
            onSubmit={handleLessonSubmit}
            onCancel={() => setLessonModalStage(null)}
            submitting={submitting}
            submitError={submitError}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(archivingStage)}
        onClose={() => setArchivingStage(null)}
        onConfirm={async () => {
          if (!archivingStage) return;
          await archiveStage(archivingStage.id);
          setArchivingStage(null);
        }}
        title={`Archive ${archivingStage?.title ?? 'this stage'}?`}
        description="Archiving hides this stage from the active course view while preserving its lessons and history."
        confirmLabel="Archive stage"
      />

      <ConfirmDialog
        open={Boolean(archivingLesson)}
        onClose={() => setArchivingLesson(null)}
        onConfirm={async () => {
          if (!archivingLesson) return;
          await archiveLesson(archivingLesson.id);
          setArchivingLesson(null);
        }}
        title={`Archive ${archivingLesson?.title ?? 'this lesson'}?`}
        description="Archiving hides this lesson while preserving all quests, notes, and progress records."
        confirmLabel="Archive lesson"
      />
    </div>
  );
}
