import {
  Archive,
  ArrowLeft,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  Edit2,
  ExternalLink,
  FileCheck2,
  FileText,
  Library,
  Pin,
  PlusCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import { StudyTimerWidget } from '../../components/StudyTimerWidget';
import {
  Badge,
  Button,
  ConfirmDialog,
  Input,
  Modal,
  Select,
  Textarea,
  difficultyLabel,
} from '../../components/ui';
import type { Note, Resource, Task } from '../../domain/entities';
import { formatDuration } from '../../domain/duration';
import {
  EVIDENCE_TYPES,
  PROGRESS_STATUSES,
  TASK_PRIORITIES,
  TASK_TYPES,
  type ProgressStatus,
} from '../../domain/enums';
import type { EvidenceInput, NoteInput, ResourceInput, TaskInput } from '../../domain/validation';
import { useEntityProgress } from '../../hooks/useEntityProgress';
import { useEvidence } from '../../hooks/useEvidence';
import { useLessonWorkspace } from '../../hooks/useLessonWorkspace';
import { useSettings } from '../../hooks/useSettings';
import { ResourceForm } from '../resources/ResourceForm';
import { NoteForm } from '../notes/NoteForm';
import {
  formatResourceType,
  formatVerificationMeta,
  verificationBadgeVariant,
} from '../resources/resourceHelpers';

const TASK_TYPE_OPTIONS = TASK_TYPES.map((t) => ({
  value: t,
  label: t.charAt(0).toUpperCase() + t.slice(1),
}));

const PRIORITY_OPTIONS = TASK_PRIORITIES.map((p) => ({
  value: p,
  label: p.charAt(0).toUpperCase() + p.slice(1),
}));

const PROGRESS_OPTIONS = PROGRESS_STATUSES.map((s) => ({
  value: s,
  label: s
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' '),
}));

const EVIDENCE_TYPE_OPTIONS = EVIDENCE_TYPES.map((t) => ({
  value: t,
  label: t
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' '),
}));

function EvidenceForm({
  taskId,
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  taskId: string;
  onSubmit: (data: EvidenceInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [title, setTitle] = useState('');
  const [evidenceType, setEvidenceType] = useState<EvidenceInput['evidenceType']>('url');
  const [value, setValue] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Evidence title is required.';
    if (!value.trim()) errs.value = 'Evidence link or content is required.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    await onSubmit({
      taskId,
      title: title.trim(),
      evidenceType,
      value: value.trim(),
      description: description.trim() || undefined,
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <Input
        label="Evidence title"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g. BigQuery SQL query gist"
        error={errors.title}
      />
      <Select
        label="Evidence type"
        value={evidenceType}
        onChange={(e) => setEvidenceType(e.target.value as EvidenceInput['evidenceType'])}
        options={EVIDENCE_TYPE_OPTIONS}
      />
      <Input
        label="URL, repo, or summary"
        required
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="https://github.com/… or short summary of proof"
        error={errors.value}
      />
      <Textarea
        label="Notes (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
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
          Attach evidence
        </Button>
      </div>
    </form>
  );
}

function QuestForm({
  lessonId,
  initial,
  nextSortOrder,
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  lessonId: string;
  initial?: Task;
  nextSortOrder: number;
  onSubmit: (data: TaskInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [taskType, setTaskType] = useState<TaskInput['taskType']>(initial?.taskType ?? 'practise');
  const [priority, setPriority] = useState<TaskInput['priority']>(initial?.priority ?? 'medium');
  const [requiredForCompletion, setRequiredForCompletion] = useState(
    initial?.requiredForCompletion ?? true
  );
  const [evidenceRequired, setEvidenceRequired] = useState(initial?.evidenceRequired ?? false);
  const [criteriaText, setCriteriaText] = useState((initial?.acceptanceCriteria ?? []).join('\n'));
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setErrors({ title: 'Quest title is required.' });
      return;
    }
    setErrors({});
    await onSubmit({
      parentType: 'lesson',
      parentId: lessonId,
      title: title.trim(),
      description: description.trim(),
      taskType,
      priority,
      requiredForCompletion,
      evidenceRequired,
      acceptanceCriteria: criteriaText
        .split('\n')
        .map((c) => c.trim())
        .filter(Boolean),
      sortOrder: initial?.sortOrder ?? nextSortOrder,
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <Input
        label="Quest title"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g. Write a rolling 7-day average query in BigQuery"
        error={errors.title}
      />
      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Detailed instructions for completing this quest."
        rows={2}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Quest type"
          value={taskType}
          onChange={(e) => setTaskType(e.target.value as TaskInput['taskType'])}
          options={TASK_TYPE_OPTIONS}
        />
        <Select
          label="Priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskInput['priority'])}
          options={PRIORITY_OPTIONS}
        />
      </div>
      <Textarea
        label="Acceptance criteria"
        value={criteriaText}
        onChange={(e) => setCriteriaText(e.target.value)}
        placeholder="One criterion per line (e.g. Handles NULL dates cleanly)"
        rows={3}
        hint="Enter one acceptance criterion per line."
      />
      <div className="flex flex-wrap gap-6">
        <label className="inline-flex items-center gap-2 text-sm text-text">
          <input
            type="checkbox"
            checked={requiredForCompletion}
            onChange={(e) => setRequiredForCompletion(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          Required for lesson completion
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-text">
          <input
            type="checkbox"
            checked={evidenceRequired}
            onChange={(e) => setEvidenceRequired(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          Requires proof / evidence
        </label>
      </div>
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
          Save quest
        </Button>
      </div>
    </form>
  );
}

export function LessonWorkspacePage() {
  const { lessonId } = useParams();
  const {
    lesson,
    stage,
    course,
    tasks,
    resources,
    notes,
    loading,
    error,
    createTask,
    updateTask,
    archiveTask,
    createResource,
    verifyResource,
    archiveResource,
    createNote,
    updateNote,
    archiveNote,
  } = useLessonWorkspace(lessonId);

  const [questModalOpen, setQuestModalOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState<Task | null>(null);
  const [archivingQuest, setArchivingQuest] = useState<Task | null>(null);

  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [archivingResource, setArchivingResource] = useState<Resource | null>(null);

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [archivingNote, setArchivingNote] = useState<Note | null>(null);

  const [evidenceTask, setEvidenceTask] = useState<Task | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    progress,
    sessions,
    setStatus: setLessonStatus,
    logSession,
  } = useEntityProgress('lesson', lessonId);
  const { defaultFocusMinutes } = useSettings();
  const { items: allEvidence, createEvidence } = useEvidence();

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-64 animate-pulse rounded-lg bg-surface" />
        <div className="h-36 animate-pulse rounded-2xl border border-border bg-surface" />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <EmptyState
        icon={<FileText className="h-5 w-5" />}
        title="Lesson not found"
        description={error ?? 'This lesson may have been archived or removed.'}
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

  async function handleQuestSubmit(input: TaskInput) {
    setSubmitting(true);
    setSubmitError(null);
    const res = editingQuest ? await updateTask(editingQuest.id, input) : await createTask(input);
    setSubmitting(false);
    if (res.ok) {
      setQuestModalOpen(false);
      setEditingQuest(null);
    } else {
      setSubmitError(res.error ?? 'Failed to save quest.');
    }
  }

  async function handleResourceSubmit(input: ResourceInput) {
    setSubmitting(true);
    setSubmitError(null);
    const res = await createResource(input);
    setSubmitting(false);
    if (res.ok) {
      setResourceModalOpen(false);
    } else {
      setSubmitError(res.error ?? 'Failed to save resource.');
    }
  }

  async function handleNoteSubmit(input: NoteInput) {
    setSubmitting(true);
    setSubmitError(null);
    const res = editingNote ? await updateNote(editingNote.id, input) : await createNote(input);
    setSubmitting(false);
    if (res.ok) {
      setNoteModalOpen(false);
      setEditingNote(null);
    } else {
      setSubmitError(res.error ?? 'Failed to save note.');
    }
  }

  return (
    <div className="space-y-6">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted"
      >
        <Link to="/courses" className="hover:text-text">
          Skill Hub
        </Link>
        {course ? (
          <>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link to={`/courses/${course.id}`} className="hover:text-text">
              {course.title}
            </Link>
          </>
        ) : null}
        {stage ? (
          <>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{stage.title}</span>
          </>
        ) : null}
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-text">{lesson.title}</span>
      </nav>

      {/* Lesson Header */}
      <header className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-xl font-bold text-text">{lesson.title}</h2>
            <Badge label={difficultyLabel(lesson.difficulty)} />
            {formatDuration(lesson.estimatedMinutes) ? (
              <Badge label={formatDuration(lesson.estimatedMinutes)!} />
            ) : null}
          </div>
          <div className="w-48 shrink-0">
            <Select
              label="Lesson progress"
              value={progress?.status ?? 'not-started'}
              onChange={(e) => void setLessonStatus(e.target.value as ProgressStatus)}
              options={PROGRESS_OPTIONS}
              aria-label="Lesson progress"
            />
          </div>
        </div>
        {lesson.summary ? (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-text-muted">{lesson.summary}</p>
        ) : null}
        {lesson.objectives.length > 0 ? (
          <div className="mt-4 border-t border-border pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Learning objectives
            </h3>
            <ul className="mt-2 space-y-1">
              {lesson.objectives.map((obj) => (
                <li key={obj} className="text-sm text-text">
                  • {obj}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Quests (Tasks) */}
          <section
            className="rounded-2xl border border-border bg-surface p-6"
            aria-labelledby="quests-heading"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-primary" aria-hidden="true" />
                <h3 id="quests-heading" className="font-display text-base font-bold text-text">
                  Practice Missions &amp; Evidence ({tasks.length})
                </h3>
              </div>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
                onClick={() => {
                  setEditingQuest(null);
                  setSubmitError(null);
                  setQuestModalOpen(true);
                }}
              >
                Add quest
              </Button>
            </div>

            {tasks.length === 0 ? (
              <p className="mt-4 text-sm text-text-muted">
                No quests yet. Add a hands-on task with acceptance criteria to practice this lesson.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {tasks.map((task) => (
                  <li
                    key={task.id}
                    className="rounded-xl border border-border bg-surface-elevated/50 p-4"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-sm text-text">{task.title}</span>
                          <Badge label={task.taskType} />
                          <Badge
                            label={task.requiredForCompletion ? 'Required' : 'Optional'}
                            variant={task.requiredForCompletion ? 'active' : 'default'}
                          />
                          {task.evidenceRequired ? (
                            <Badge label="Evidence required" variant="paused" />
                          ) : null}
                        </div>
                        {task.description ? (
                          <p className="text-sm text-text-muted">{task.description}</p>
                        ) : null}
                        {task.acceptanceCriteria.length > 0 ? (
                          <div className="mt-2">
                            <p className="text-xs font-semibold text-text-muted">
                              Acceptance criteria:
                            </p>
                            <ul className="mt-1 space-y-0.5 text-xs text-text-muted">
                              {task.acceptanceCriteria.map((c) => (
                                <li key={c}>✓ {c}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                        {allEvidence.filter((ev) => ev.taskId === task.id).length > 0 ? (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {allEvidence
                              .filter((ev) => ev.taskId === task.id)
                              .map((ev) => (
                                <span
                                  key={ev.id}
                                  className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 text-xs text-green-700 dark:text-green-400"
                                >
                                  <FileCheck2 className="h-3 w-3" aria-hidden="true" />
                                  {ev.title}
                                </span>
                              ))}
                          </div>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<FileCheck2 className="h-3.5 w-3.5" />}
                          onClick={() => {
                            setSubmitError(null);
                            setEvidenceTask(task);
                          }}
                          aria-label={`Attach evidence to ${task.title}`}
                        >
                          Evidence
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingQuest(task);
                            setSubmitError(null);
                            setQuestModalOpen(true);
                          }}
                          aria-label={`Edit quest ${task.title}`}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setArchivingQuest(task)}
                          aria-label={`Archive quest ${task.title}`}
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Resources */}
          <section
            className="rounded-2xl border border-border bg-surface p-6"
            aria-labelledby="resources-heading"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Library className="h-4 w-4 text-primary" aria-hidden="true" />
                <h3 id="resources-heading" className="font-display text-base font-bold text-text">
                  Resources ({resources.length})
                </h3>
              </div>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
                onClick={() => {
                  setSubmitError(null);
                  setResourceModalOpen(true);
                }}
              >
                Add resource
              </Button>
            </div>

            {resources.length === 0 ? (
              <p className="mt-4 text-sm text-text-muted">
                No resources attached to this lesson yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {resources.map((res) => (
                  <li
                    key={res.id}
                    className="flex flex-col gap-3 rounded-xl border border-border bg-surface-elevated/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-sm text-text hover:text-primary hover:underline"
                      >
                        <span>{res.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                      <p className="text-xs text-text-muted">
                        {res.provider} · {formatResourceType(res.resourceType)} ·{' '}
                        <span className="capitalize">{res.accessType}</span>
                      </p>
                      {res.whyRecommended ? (
                        <p className="text-xs text-text-muted">{res.whyRecommended}</p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Badge
                        label={formatVerificationMeta(res)}
                        variant={verificationBadgeVariant(res.verificationStatus)}
                      />
                      {res.verificationStatus !== 'verified' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          onClick={() => void verifyResource(res.id)}
                        >
                          Verify
                        </Button>
                      ) : null}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setArchivingResource(res)}
                        aria-label={`Archive resource ${res.title}`}
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:col-span-4">
          <StudyTimerWidget
            key={defaultFocusMinutes}
            totalMinutes={progress?.timeSpentMinutes ?? 0}
            sessions={sessions}
            defaultFocusMinutes={defaultFocusMinutes}
            onLogSession={logSession}
          />

          {/* Notes */}
          <section
            className="rounded-2xl border border-border bg-surface p-6"
            aria-labelledby="notes-heading"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                <h3 id="notes-heading" className="font-display text-base font-bold text-text">
                  Field Notes ({notes.length})
                </h3>
              </div>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
                onClick={() => {
                  setEditingNote(null);
                  setSubmitError(null);
                  setNoteModalOpen(true);
                }}
              >
                Add note
              </Button>
            </div>

            {notes.length === 0 ? (
              <p className="mt-4 text-sm text-text-muted">
                No notes yet. Capture summaries, snippets, and questions as you study.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {notes.map((note) => (
                  <li
                    key={note.id}
                    className="rounded-xl border border-border bg-surface-elevated/50 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          {note.pinned ? (
                            <Pin className="h-3.5 w-3.5 text-primary" aria-label="Pinned note" />
                          ) : null}
                          {note.title ? (
                            <h4 className="font-medium text-sm text-text">{note.title}</h4>
                          ) : null}
                        </div>
                        <p className="whitespace-pre-wrap text-sm text-text-muted">{note.body}</p>
                        {note.tags.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {note.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-border bg-surface px-2 py-0.5 text-xs text-text-muted"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingNote(note);
                            setSubmitError(null);
                            setNoteModalOpen(true);
                          }}
                          aria-label={`Edit note ${note.title ?? note.id}`}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setArchivingNote(note)}
                          aria-label={`Archive note ${note.title ?? note.id}`}
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      {/* Modals */}
      <Modal
        open={questModalOpen}
        onClose={() => {
          setQuestModalOpen(false);
          setEditingQuest(null);
        }}
        title={editingQuest ? `Edit quest — ${editingQuest.title}` : 'Add quest'}
        size="lg"
      >
        <QuestForm
          lessonId={lesson.id}
          initial={editingQuest ?? undefined}
          nextSortOrder={tasks.length}
          onSubmit={handleQuestSubmit}
          onCancel={() => {
            setQuestModalOpen(false);
            setEditingQuest(null);
          }}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <Modal
        open={resourceModalOpen}
        onClose={() => setResourceModalOpen(false)}
        title="Attach resource to lesson"
        size="lg"
      >
        <ResourceForm
          ownerType="lesson"
          ownerId={lesson.id}
          onSubmit={handleResourceSubmit}
          onCancel={() => setResourceModalOpen(false)}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <Modal
        open={noteModalOpen}
        onClose={() => {
          setNoteModalOpen(false);
          setEditingNote(null);
        }}
        title={editingNote ? 'Edit note' : 'Add note'}
        size="lg"
      >
        <NoteForm
          entityType="lesson"
          entityId={lesson.id}
          initial={editingNote ?? undefined}
          onSubmit={handleNoteSubmit}
          onCancel={() => {
            setNoteModalOpen(false);
            setEditingNote(null);
          }}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(archivingQuest)}
        onClose={() => setArchivingQuest(null)}
        onConfirm={async () => {
          if (!archivingQuest) return;
          await archiveTask(archivingQuest.id);
          setArchivingQuest(null);
        }}
        title={`Archive ${archivingQuest?.title ?? 'this quest'}?`}
        description="Archiving removes this quest from the active lesson while preserving history."
        confirmLabel="Archive quest"
      />

      <ConfirmDialog
        open={Boolean(archivingResource)}
        onClose={() => setArchivingResource(null)}
        onConfirm={async () => {
          if (!archivingResource) return;
          await archiveResource(archivingResource.id);
          setArchivingResource(null);
        }}
        title={`Archive ${archivingResource?.title ?? 'this resource'}?`}
        description="Archiving removes this resource from the active lesson."
        confirmLabel="Archive resource"
      />

      <ConfirmDialog
        open={Boolean(archivingNote)}
        onClose={() => setArchivingNote(null)}
        onConfirm={async () => {
          if (!archivingNote) return;
          await archiveNote(archivingNote.id);
          setArchivingNote(null);
        }}
        title="Archive this note?"
        description="Archiving hides this note from the active view while preserving it in storage."
        confirmLabel="Archive note"
      />

      <Modal
        open={Boolean(evidenceTask)}
        onClose={() => setEvidenceTask(null)}
        title={evidenceTask ? `Attach evidence — ${evidenceTask.title}` : 'Attach evidence'}
      >
        {evidenceTask ? (
          <EvidenceForm
            taskId={evidenceTask.id}
            onSubmit={async (input) => {
              setSubmitting(true);
              setSubmitError(null);
              const res = await createEvidence(input);
              setSubmitting(false);
              if (res.ok) setEvidenceTask(null);
              else setSubmitError(res.error ?? 'Failed to attach evidence.');
            }}
            onCancel={() => setEvidenceTask(null)}
            submitting={submitting}
            submitError={submitError}
          />
        ) : null}
      </Modal>
    </div>
  );
}
