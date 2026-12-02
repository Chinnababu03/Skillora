import { Archive, BookOpen, ChevronRight, Compass, Edit2, Link2, PlusCircle } from 'lucide-react';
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
  Textarea,
  difficultyLabel,
  statusToBadgeVariant,
} from '../../components/ui';
import { useDatabase } from '../../data/db/databaseContext';
import {
  CURATED_PUBLIC_LIBRARY,
  type CuratedCatalogCourse,
} from '../../data/firebase/publicCatalog';
import { DexieCurriculumRepository } from '../../data/repositories/dexieRepositories';
import { CONTENT_STATUSES, DIFFICULTY_LEVELS } from '../../domain/enums';
import { formatDuration } from '../../domain/duration';
import type { RolledUpStats } from '../../domain/progressRollup';
import type { Course } from '../../domain/entities';
import type { CourseInput } from '../../domain/validation';
import { useCourses } from '../../hooks/useCourses';
import { useJourneys } from '../../hooks/useJourneys';

const STATUS_OPTIONS = CONTENT_STATUSES.filter((s) => s !== 'completed').map((s) => ({
  value: s,
  label: s.charAt(0).toUpperCase() + s.slice(1),
}));

const DIFFICULTY_OPTIONS = DIFFICULTY_LEVELS.map((l) => ({
  value: l,
  label: difficultyLabel(l),
}));

const DIFFICULTY_FILTER_OPTIONS = [{ value: '', label: 'All levels' }, ...DIFFICULTY_OPTIONS];

function CourseForm({
  initial,
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  initial?: Partial<CourseInput>;
  onSubmit: (data: CourseInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [difficulty, setDifficulty] = useState<CourseInput['difficulty']>(
    initial?.difficulty ?? 'beginner'
  );
  const [status, setStatus] = useState<CourseInput['status']>(initial?.status ?? 'active');
  const [objectivesText, setObjectivesText] = useState((initial?.objectives ?? []).join('\n'));
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(', '));
  const [estimatedHours, setEstimatedHours] = useState(
    initial?.estimatedMinutes ? String(Math.round(initial.estimatedMinutes / 60)) : ''
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Course title is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    const hours = Number(estimatedHours);
    const objectives = objectivesText
      .split('\n')
      .map((o) => o.trim())
      .filter(Boolean);
    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      difficulty,
      status,
      objectives,
      tags,
      estimatedMinutes: hours > 0 ? Math.round(hours * 60) : undefined,
      sortOrder: initial?.sortOrder ?? 0,
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <Input
        label="Course title"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g. Advanced Analytical SQL"
        error={errors.title}
      />
      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What this course covers and what it prepares you for."
        rows={3}
      />
      <Textarea
        label="Learning objectives"
        value={objectivesText}
        onChange={(e) => setObjectivesText(e.target.value)}
        placeholder="One objective per line, using action verbs (e.g. Write, Optimize, Explain)."
        rows={3}
        hint="Enter one objective per line."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Difficulty"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as CourseInput['difficulty'])}
          options={DIFFICULTY_OPTIONS}
        />
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as CourseInput['status'])}
          options={STATUS_OPTIONS}
        />
      </div>
      <Input
        label="Estimated duration (hours)"
        type="number"
        min="1"
        max="2000"
        value={estimatedHours}
        onChange={(e) => setEstimatedHours(e.target.value)}
        placeholder="e.g. 12"
        hint="Optional estimated total study time."
      />
      <Input
        label="Tags"
        value={tagsText}
        onChange={(e) => setTagsText(e.target.value)}
        placeholder="e.g. sql, bigquery, analytics"
        hint="Comma-separated tags for filtering and search."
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
          Save course
        </Button>
      </div>
    </form>
  );
}

function CourseCard({
  course,
  computedMinutes,
  rollup,
  onEdit,
  onArchive,
  onAddToRoadmap,
}: {
  course: Course;
  computedMinutes?: number;
  rollup?: RolledUpStats;
  onEdit: (c: Course) => void;
  onArchive: (c: Course) => void;
  onAddToRoadmap: (c: Course) => void;
}) {
  const durationLabel = formatDuration(
    computedMinutes && computedMinutes > 0 ? computedMinutes : course.estimatedMinutes
  );

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
          </span>
          <Link
            to={`/courses/${course.id}`}
            className="truncate font-display text-sm font-bold text-text hover:text-primary hover:underline"
          >
            {course.title}
          </Link>
        </div>
        <Badge label={course.status} variant={statusToBadgeVariant(course.status)} />
      </div>
      {course.description ? (
        <p className="line-clamp-2 text-sm leading-relaxed text-text-muted">{course.description}</p>
      ) : null}
      <div className="flex flex-wrap gap-2 text-xs text-text-muted">
        <span className="capitalize">{course.difficulty}</span>
        {durationLabel ? <span>· {durationLabel}</span> : null}
        {course.objectives.length > 0 ? (
          <span>
            · {course.objectives.length} objective{course.objectives.length !== 1 ? 's' : ''}
          </span>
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
      {course.tags.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {course.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border bg-surface-elevated px-2 py-0.5 text-xs text-text-muted"
            >
              {tag}
            </span>
          ))}
          {course.tags.length > 4 ? (
            <span className="text-xs text-text-muted">+{course.tags.length - 4} more</span>
          ) : null}
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Edit2 className="h-3.5 w-3.5" />}
            onClick={() => onEdit(course)}
            aria-label={`Edit ${course.title}`}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Compass className="h-3.5 w-3.5" />}
            onClick={() => onAddToRoadmap(course)}
            aria-label={`Add ${course.title} to roadmap`}
          >
            Roadmap
          </Button>
          {course.status !== 'archived' ? (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Archive className="h-3.5 w-3.5" />}
              onClick={() => onArchive(course)}
              aria-label={`Archive ${course.title}`}
            >
              Archive
            </Button>
          ) : null}
        </div>
        <Link
          to={`/courses/${course.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          Open
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function CoursesPage() {
  const { db } = useDatabase();
  const {
    courses,
    courseDurations,
    courseRollups,
    loading,
    error,
    createCourse,
    updateCourse,
    archiveCourse,
  } = useCourses();
  const { journeys } = useJourneys();
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [archivingCourse, setArchivingCourse] = useState<Course | null>(null);
  const [roadmapTarget, setRoadmapTarget] = useState<Course | null>(null);
  const [selectedRoadmapId, setSelectedRoadmapId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [archiving, setArchiving] = useState(false);

  // Stitch "Drop a Link from Any Site" inline importer
  const [linkUrl, setLinkUrl] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkDifficulty, setLinkDifficulty] = useState<CourseInput['difficulty']>('beginner');
  const [linkImporting, setLinkImporting] = useState(false);
  const [linkNotice, setLinkNotice] = useState<string | null>(null);

  async function handleQuickLinkImport(e: React.FormEvent) {
    e.preventDefault();
    if (!linkUrl.trim() || !linkTitle.trim()) return;
    setLinkImporting(true);
    setLinkNotice(null);
    let provider = 'External link';
    try {
      provider = new URL(linkUrl.trim()).hostname.replace(/^www\./, '');
    } catch {
      setLinkNotice('Please enter a valid http:// or https:// URL.');
      setLinkImporting(false);
      return;
    }

    const res = await createCourse({
      title: linkTitle.trim(),
      description: `Imported from ${provider} (${linkUrl.trim()})`,
      difficulty: linkDifficulty,
      status: 'active',
      objectives: [],
      tags: [provider.split('.')[0] ?? 'external', 'imported'],
      sortOrder: courses.length,
    });

    if (res.ok && db) {
      const repo = new DexieCurriculumRepository(db);
      await repo.createResource({
        ownerType: 'course',
        ownerId: 'vault-standalone',
        title: linkTitle.trim(),
        url: linkUrl.trim(),
        resourceType: 'course',
        provider,
        accessType: 'free',
        difficulty: linkDifficulty,
        language: 'en',
        description: `External course link imported from ${provider}.`,
        whyRecommended: 'Added by learner via Drop a Link.',
        verificationStatus: 'unverified',
        sortOrder: 0,
      });
      const importedTitle = linkTitle.trim();
      setLinkUrl('');
      setLinkTitle('');
      setLinkNotice(`Imported "${importedTitle}" (marked unverified until you check the link).`);
    } else if (!res.ok) {
      setLinkNotice(res.error ?? 'Failed to import course link.');
    }
    setLinkImporting(false);
  }

  async function handleEnrollCurated(item: CuratedCatalogCourse) {
    if (!db) return;
    const exists = courses.some((c) => c.title.toLowerCase() === item.title.toLowerCase());
    if (exists) {
      setLinkNotice(`"${item.title}" is already in your Skill Hub.`);
      return;
    }
    const res = await createCourse({
      title: item.title,
      description: item.description,
      difficulty: item.difficulty,
      status: 'active',
      objectives: [],
      tags: item.tags,
      estimatedMinutes: item.estimatedMinutes,
      sortOrder: courses.length,
    });
    if (res.ok) {
      await new DexieCurriculumRepository(db).createResource({
        ownerType: 'course',
        ownerId: 'vault-standalone',
        title: item.title,
        url: item.url,
        resourceType: 'official-documentation',
        provider: item.provider,
        accessType: 'free',
        difficulty: item.difficulty,
        language: 'en',
        description: item.description,
        whyRecommended: `Curated ${item.track} library resource.`,
        verificationStatus: 'verified',
        sortOrder: 0,
      });
      setLinkNotice(`Added "${item.title}" to your Skill Hub & Link Stash.`);
    }
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return courses.filter((c) => {
      const matchesSearch =
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q));
      const matchesDifficulty = !difficultyFilter || c.difficulty === difficultyFilter;
      return matchesSearch && matchesDifficulty;
    });
  }, [courses, search, difficultyFilter]);

  function openCreate() {
    setEditingCourse(null);
    setSubmitError(null);
    setModalOpen(true);
  }

  function openEdit(course: Course) {
    setEditingCourse(course);
    setSubmitError(null);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingCourse(null);
    setSubmitError(null);
  }

  async function handleSubmit(input: CourseInput) {
    setSubmitting(true);
    setSubmitError(null);
    const result = editingCourse
      ? await updateCourse(editingCourse.id, input)
      : await createCourse(input);
    setSubmitting(false);
    if (result.ok) closeModal();
    else setSubmitError(result.error ?? 'An error occurred.');
  }

  async function handleArchiveConfirm() {
    if (!archivingCourse) return;
    setArchiving(true);
    await archiveCourse(archivingCourse.id);
    setArchiving(false);
    setArchivingCourse(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-text">Skill Hub</h2>
          <p className="mt-0.5 text-sm text-text-muted">
            Organize courses from Udemy, Coursera, YouTube, docs, or your own curriculum.
          </p>
        </div>
        <Button leftIcon={<PlusCircle className="h-4 w-4" />} onClick={openCreate}>
          Add course
        </Button>
      </div>

      {/* Stitch "Drop a Link from Any Site" Importer */}
      <section
        id="import-course"
        aria-label="Drop a link from any site"
        className="rounded-xl border border-border bg-surface p-5 shadow-(--shadow-card)"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-text">
              Drop a Link from Any Site
            </h3>
            <p className="text-xs text-text-muted">
              Paste a link from Udemy, Coursera, YouTube, docs, or GitHub to turn it into a
              structured Skillora course with stages and missions.
            </p>
          </div>
          <Badge label="Any external URL supported" variant="draft" />
        </div>
        <form
          onSubmit={(e) => void handleQuickLinkImport(e)}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-5">
            <Input
              label="Course or playlist URL"
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://www.udemy.com/course/..."
            />
          </div>
          <div className="sm:col-span-4">
            <Input
              label="Title"
              value={linkTitle}
              onChange={(e) => setLinkTitle(e.target.value)}
              placeholder="e.g. Deep Work & Focus Systems"
            />
          </div>
          <div className="sm:col-span-2">
            <Select
              label="Level"
              value={linkDifficulty}
              onChange={(e) => setLinkDifficulty(e.target.value as CourseInput['difficulty'])}
              options={DIFFICULTY_OPTIONS}
            />
          </div>
          <div className="sm:col-span-1">
            <Button
              type="submit"
              loading={linkImporting}
              leftIcon={<Link2 className="h-3.5 w-3.5" />}
              className="w-full"
            >
              Add
            </Button>
          </div>
        </form>
        {linkNotice ? (
          <p className="mt-3 rounded-lg bg-surface-elevated px-3 py-2 text-xs font-medium text-text">
            {linkNotice}
          </p>
        ) : null}
      </section>

      {/* Public Curated Career Library */}
      <section aria-label="Curated career library" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-text">Curated Career Library</h3>
            <p className="text-xs text-text-muted">
              Verified, career-worthy external tracks you can add to your Skill Hub in one click.
            </p>
          </div>
          <Badge label="4 Curated Tracks" variant="completed" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CURATED_PUBLIC_LIBRARY.map((item) => {
            const added = courses.some((c) => c.title.toLowerCase() === item.title.toLowerCase());
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4 shadow-(--shadow-card)"
              >
                <div className="space-y-1.5">
                  <span className="font-mono text-[11px] font-semibold text-primary">
                    {item.track}
                  </span>
                  <h4 className="font-display text-sm font-bold text-text">{item.title}</h4>
                  <p className="line-clamp-2 text-xs text-text-muted">{item.description}</p>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-text-muted hover:text-primary hover:underline"
                  >
                    {item.provider}
                  </a>
                  <Button
                    size="sm"
                    variant={added ? 'secondary' : 'primary'}
                    disabled={added}
                    onClick={() => void handleEnrollCurated(item)}
                  >
                    {added ? 'Added' : 'Add to Hub'}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search courses, tags…"
          className="flex-1 max-w-sm"
        />
        <Select
          options={DIFFICULTY_FILTER_OPTIONS}
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          aria-label="Filter by difficulty"
          className="w-40"
        />
      </div>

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
          icon={<BookOpen className="h-5 w-5" />}
          title={search || difficultyFilter ? 'No courses match your filters' : 'No courses yet'}
          description={
            search || difficultyFilter
              ? 'Try adjusting your search or clearing the difficulty filter.'
              : 'Add a standalone course or attach one to a journey. Each course can be broken into stages and lessons.'
          }
          actions={
            !search && !difficultyFilter ? (
              <Button leftIcon={<PlusCircle className="h-4 w-4" />} onClick={openCreate}>
                Add your first course
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Course list">
          {filtered.map((course) => (
            <li key={course.id}>
              <CourseCard
                course={course}
                computedMinutes={courseDurations[course.id]}
                rollup={courseRollups[course.id]}
                onEdit={openEdit}
                onArchive={setArchivingCourse}
                onAddToRoadmap={(c) => {
                  setSelectedRoadmapId(c.pathId ?? journeys[0]?.id ?? '');
                  setRoadmapTarget(c);
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingCourse ? `Edit — ${editingCourse.title}` : 'Add a new course'}
        description={
          editingCourse
            ? 'Update the course title, description, difficulty, and objectives.'
            : 'Courses can be standalone or attached to a journey later. They are broken into stages and lessons.'
        }
        size="lg"
      >
        <CourseForm
          initial={editingCourse ?? undefined}
          onSubmit={handleSubmit}
          onCancel={closeModal}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(archivingCourse)}
        onClose={() => setArchivingCourse(null)}
        onConfirm={handleArchiveConfirm}
        title={`Archive ${archivingCourse?.title ?? 'this course'}?`}
        description="Archiving removes this course from active lists but preserves all its stages, lessons, progress, and history. You can restore it later."
        confirmLabel="Archive course"
        loading={archiving}
      />

      <Modal
        open={Boolean(roadmapTarget)}
        onClose={() => setRoadmapTarget(null)}
        title={roadmapTarget ? `Add "${roadmapTarget.title}" to Roadmap` : 'Add to Roadmap'}
      >
        {journeys.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-text-muted">
              No active roadmaps yet. Create a roadmap first to link courses to it.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setRoadmapTarget(null)}>
                Close
              </Button>
              <Link
                to="/journeys"
                className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground"
              >
                Go to Roadmaps
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!roadmapTarget || !selectedRoadmapId) return;
              setSubmitting(true);
              void updateCourse(roadmapTarget.id, { pathId: selectedRoadmapId }).then(() => {
                setSubmitting(false);
                setRoadmapTarget(null);
              });
            }}
            className="space-y-4"
          >
            <Select
              label="Preferred Roadmap"
              value={selectedRoadmapId}
              onChange={(e) => setSelectedRoadmapId(e.target.value)}
              options={journeys.map((j) => ({ value: j.id, label: j.title }))}
            />
            <div className="flex justify-end gap-3 pt-1">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setRoadmapTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" loading={submitting}>
                Save to Roadmap
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
