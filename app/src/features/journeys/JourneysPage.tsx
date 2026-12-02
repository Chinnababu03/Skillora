import { Archive, ChevronRight, Compass, Edit2, PlusCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import {
  Badge,
  Button,
  ConfirmDialog,
  Input,
  Modal,
  SearchBar,
  Select,
  statusToBadgeVariant,
  Textarea,
} from '../../components/ui';
import { CONTENT_STATUSES, DIFFICULTY_LEVELS } from '../../domain/enums';
import { formatDuration } from '../../domain/duration';
import type { RolledUpStats } from '../../domain/progressRollup';
import type { LearningPath } from '../../domain/entities';
import type { LearningPathInput } from '../../domain/validation';
import { useJourneys } from '../../hooks/useJourneys';

const STATUS_OPTIONS = CONTENT_STATUSES.filter((s) => s !== 'completed').map((s) => ({
  value: s,
  label: s.charAt(0).toUpperCase() + s.slice(1),
}));

const LEVEL_OPTIONS = DIFFICULTY_LEVELS.map((l) => ({
  value: l,
  label: l.charAt(0).toUpperCase() + l.slice(1),
}));

function JourneyForm({
  initial,
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  initial?: Partial<LearningPathInput>;
  onSubmit: (data: LearningPathInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [goal, setGoal] = useState(initial?.goal ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [learnerLevel, setLearnerLevel] = useState<LearningPathInput['learnerLevel']>(
    initial?.learnerLevel ?? 'beginner'
  );
  const [status, setStatus] = useState<LearningPathInput['status']>(initial?.status ?? 'active');
  const [estimatedWeeks, setEstimatedWeeks] = useState(
    initial?.estimatedMinutes ? String(Math.round(initial.estimatedMinutes / (60 * 7))) : ''
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Journey title is required.';
    if (!goal.trim()) e.goal = 'Goal is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    const weeks = Number(estimatedWeeks);
    await onSubmit({
      title: title.trim(),
      goal: goal.trim(),
      description: description.trim(),
      learnerLevel,
      status,
      estimatedMinutes: weeks > 0 ? Math.round(weeks * 7 * 60) : undefined,
      roleIds: initial?.roleIds ?? [],
      prerequisitePathIds: initial?.prerequisitePathIds ?? [],
      sortOrder: initial?.sortOrder ?? 0,
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <Input
        label="Journey title"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g. Data Engineering with GCP"
        error={errors.title}
      />
      <Textarea
        label="Goal"
        required
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
        placeholder="What you will be able to do when this journey is complete."
        rows={2}
        error={errors.goal}
      />
      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="High-level overview of what this journey covers."
        rows={3}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Learner level"
          value={learnerLevel}
          onChange={(e) => setLearnerLevel(e.target.value as LearningPathInput['learnerLevel'])}
          options={LEVEL_OPTIONS}
        />
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as LearningPathInput['status'])}
          options={STATUS_OPTIONS}
        />
      </div>
      <Input
        label="Estimated duration (weeks)"
        type="number"
        min="1"
        max="104"
        value={estimatedWeeks}
        onChange={(e) => setEstimatedWeeks(e.target.value)}
        placeholder="e.g. 16"
        hint="Optional. Used for planning and progress display."
      />
      {submitError ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-800 dark:bg-red-950 dark:text-red-400"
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
          Save journey
        </Button>
      </div>
    </form>
  );
}

function JourneyCard({
  journey,
  rollup,
  onEdit,
  onArchive,
}: {
  journey: LearningPath;
  rollup?: RolledUpStats;
  onEdit: (j: LearningPath) => void;
  onArchive: (j: LearningPath) => void;
}) {
  const durationWeeks = journey.estimatedMinutes
    ? Math.round(journey.estimatedMinutes / (60 * 7))
    : null;
  const estLabel = formatDuration(rollup?.estimatedMinutes);

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
          </span>
          <Link
            to={`/journeys/${journey.id}`}
            className="truncate font-display text-sm font-bold text-text hover:text-primary hover:underline"
          >
            {journey.title}
          </Link>
        </div>
        <Badge label={journey.status} variant={statusToBadgeVariant(journey.status)} />
      </div>
      <p className="line-clamp-2 text-sm leading-relaxed text-text-muted">{journey.goal}</p>
      <div className="flex flex-wrap gap-2 text-xs text-text-muted">
        <span className="capitalize">{journey.learnerLevel}</span>
        {estLabel ? (
          <span>· {estLabel}</span>
        ) : durationWeeks ? (
          <span>· {durationWeeks} weeks</span>
        ) : null}
      </div>
      {rollup && rollup.totalLessons > 0 ? (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-text-muted">
            <span>
              {rollup.completedLessons}/{rollup.totalLessons} lessons ({rollup.completedPct}%)
              {rollup.masteredLessons > 0 ? ` · ${rollup.masteredLessons} mastered` : ''}
            </span>
            {rollup.loggedMinutes > 0 ? (
              <span className="font-mono">{rollup.loggedMinutes}m logged</span>
            ) : null}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${rollup.completedPct}%` }}
            />
          </div>
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Edit2 className="h-3.5 w-3.5" />}
            onClick={() => onEdit(journey)}
            aria-label={`Edit ${journey.title}`}
          >
            Edit
          </Button>
          {journey.status !== 'archived' ? (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Archive className="h-3.5 w-3.5" />}
              onClick={() => onArchive(journey)}
              aria-label={`Archive ${journey.title}`}
            >
              Archive
            </Button>
          ) : null}
        </div>
        <Link
          to={`/journeys/${journey.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          Open Roadmap
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function JourneysPage() {
  const { journeys, journeyRollups, loading, error, createJourney, updateJourney, archiveJourney } =
    useJourneys();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJourney, setEditingJourney] = useState<LearningPath | null>(null);
  const [archivingJourney, setArchivingJourney] = useState<LearningPath | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [archiving, setArchiving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return journeys.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.goal.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q)
    );
  }, [journeys, search]);

  function openCreate() {
    setEditingJourney(null);
    setSubmitError(null);
    setModalOpen(true);
  }

  function openEdit(journey: LearningPath) {
    setEditingJourney(journey);
    setSubmitError(null);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingJourney(null);
    setSubmitError(null);
  }

  async function handleSubmit(input: LearningPathInput) {
    setSubmitting(true);
    setSubmitError(null);
    const result = editingJourney
      ? await updateJourney(editingJourney.id, input)
      : await createJourney(input);
    setSubmitting(false);
    if (result.ok) closeModal();
    else setSubmitError(result.error ?? 'An error occurred.');
  }

  async function handleArchiveConfirm() {
    if (!archivingJourney) return;
    setArchiving(true);
    await archiveJourney(archivingJourney.id);
    setArchiving(false);
    setArchivingJourney(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-text">Roadmaps</h2>
          <p className="mt-0.5 text-sm text-text-muted">
            Structured learning roadmaps and career tracks toward your goals.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/roles"
            className="inline-flex h-9 items-center rounded-xl border border-border bg-surface-elevated px-3.5 text-sm font-semibold text-text transition-colors hover:bg-bg"
          >
            Career Tracks
          </Link>
          <Button leftIcon={<PlusCircle className="h-4 w-4" />} onClick={openCreate}>
            Add journey
          </Button>
        </div>
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search journeys…"
        className="max-w-sm"
      />

      {error ? (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Compass className="h-5 w-5" />}
          title={search ? 'No journeys match your search' : 'No journeys yet'}
          description={
            search
              ? 'Try a different search term or clear the filter.'
              : 'Create your first journey to organize a learning goal into courses and practical checkpoints.'
          }
          actions={
            !search ? (
              <Button leftIcon={<PlusCircle className="h-4 w-4" />} onClick={openCreate}>
                Add your first journey
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Journey list">
          {filtered.map((journey) => (
            <li key={journey.id}>
              <JourneyCard
                journey={journey}
                rollup={journeyRollups[journey.id]}
                onEdit={openEdit}
                onArchive={setArchivingJourney}
              />
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingJourney ? `Edit — ${editingJourney.title}` : 'Add a new journey'}
        description={
          editingJourney
            ? "Update the journey's title, goal, duration, or status."
            : 'A journey organizes a learning goal into ordered courses and practical checkpoints. It can be standalone or linked to one or more roles.'
        }
      >
        <JourneyForm
          initial={editingJourney ?? undefined}
          onSubmit={handleSubmit}
          onCancel={closeModal}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(archivingJourney)}
        onClose={() => setArchivingJourney(null)}
        onConfirm={handleArchiveConfirm}
        title={`Archive ${archivingJourney?.title ?? 'this journey'}?`}
        description="Archiving removes this journey from active lists but preserves all its courses, progress, notes, and history. You can restore it later."
        confirmLabel="Archive journey"
        loading={archiving}
      />
    </div>
  );
}
