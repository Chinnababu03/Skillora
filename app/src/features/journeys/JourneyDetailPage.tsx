import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Compass,
  ExternalLink,
  Link2,
  PlusCircle,
  Unlink,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import {
  Badge,
  Button,
  Input,
  Modal,
  Select,
  Textarea,
  difficultyLabel,
  statusToBadgeVariant,
} from '../../components/ui';
import { useDatabase } from '../../data/db/databaseContext';
import { DexieCurriculumRepository } from '../../data/repositories/dexieRepositories';
import type { Course, LearningPath, Resource } from '../../domain/entities';
import { formatDuration } from '../../domain/duration';
import { DIFFICULTY_LEVELS } from '../../domain/enums';
import type { CourseInput } from '../../domain/validation';

const DIFFICULTY_OPTIONS = DIFFICULTY_LEVELS.map((l) => ({
  value: l,
  label: difficultyLabel(l),
}));

export function JourneyDetailPage() {
  const { journeyId } = useParams();
  const { db } = useDatabase();

  const [journey, setJourney] = useState<LearningPath | null>(null);
  const [linkedCourses, setLinkedCourses] = useState<Course[]>([]);
  const [courseDurations, setCourseDurations] = useState<Record<string, number>>({});
  const [unlinkedCourses, setUnlinkedCourses] = useState<Course[]>([]);
  const [linkedResources, setLinkedResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [selectedAttachId, setSelectedAttachId] = useState('');

  // New course form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<CourseInput['difficulty']>('beginner');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!db || !journeyId) return;
    setLoading(true);
    const [foundJourney, allCourses, allModules, allLessons, allResources] = await Promise.all([
      db.learningPaths.get(journeyId),
      db.courses.filter((c) => !c.archivedAt).toArray(),
      db.modules.filter((m) => !m.archivedAt).toArray(),
      db.lessons.filter((l) => !l.archivedAt).toArray(),
      db.resources.filter((r) => !r.archivedAt).toArray(),
    ]);
    const modToCourse = new Map(allModules.map((m) => [m.id, m.courseId]));
    const durMap: Record<string, number> = {};
    for (const l of allLessons) {
      const cId = modToCourse.get(l.moduleId);
      if (cId && l.estimatedMinutes) {
        durMap[cId] = (durMap[cId] ?? 0) + l.estimatedMinutes;
      }
    }
    setCourseDurations(durMap);
    setJourney(foundJourney && !foundJourney.archivedAt ? foundJourney : null);
    const linked = allCourses
      .filter((c) => c.pathId === journeyId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const available = allCourses
      .filter((c) => c.pathId !== journeyId)
      .sort((a, b) => a.title.localeCompare(b.title));
    setLinkedCourses(linked);
    setUnlinkedCourses(available);
    setLinkedResources(
      allResources.filter((r) => r.ownerType === 'learningPath' && r.ownerId === journeyId)
    );
    setSelectedAttachId(available[0]?.id ?? '');
    setLoading(false);
  }, [db, journeyId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!db || !journey) return;
    if (!title.trim()) {
      setFormError('Course title is required.');
      return;
    }
    setSubmitting(true);
    setFormError(null);
    const repo = new DexieCurriculumRepository(db);
    const res = await repo.createCourse({
      pathId: journey.id,
      title: title.trim(),
      description: description.trim(),
      difficulty,
      status: 'active',
      objectives: [],
      tags: [],
      sortOrder: linkedCourses.length,
    });
    setSubmitting(false);
    if (res.ok) {
      setTitle('');
      setDescription('');
      setCreateOpen(false);
      await loadData();
    } else {
      setFormError(res.error);
    }
  }

  async function handleAttachCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!db || !journey || !selectedAttachId) return;
    setSubmitting(true);
    const repo = new DexieCurriculumRepository(db);
    await repo.updateCourse(selectedAttachId, { pathId: journey.id });
    setSubmitting(false);
    setAttachOpen(false);
    await loadData();
  }

  async function handleDetachCourse(courseId: string) {
    if (!db) return;
    const repo = new DexieCurriculumRepository(db);
    await repo.updateCourse(courseId, { pathId: undefined });
    await loadData();
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-surface" />
        <div className="h-36 animate-pulse rounded-xl border border-border bg-surface" />
      </div>
    );
  }

  if (!journey) {
    return (
      <EmptyState
        icon={<Compass className="h-5 w-5" />}
        title="Roadmap not found"
        description="This roadmap may have been archived or removed."
        actions={
          <Link
            to="/journeys"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Roadmaps
          </Link>
        }
      />
    );
  }

  const weeks = journey.estimatedMinutes ? Math.round(journey.estimatedMinutes / (60 * 7)) : null;
  const totalRoadmapMinutes = linkedCourses.reduce(
    (sum, c) => sum + (courseDurations[c.id] || c.estimatedMinutes || 0),
    0
  );
  const totalRoadmapLabel = formatDuration(totalRoadmapMinutes);

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-text-muted">
        <Link to="/journeys" className="inline-flex items-center gap-1 hover:text-text">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Roadmaps
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-text">{journey.title}</span>
      </nav>

      <header className="rounded-xl border border-border bg-surface p-6 shadow-(--shadow-card)">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-bold text-text">{journey.title}</h2>
              <Badge label={journey.status} variant={statusToBadgeVariant(journey.status)} />
              <Badge label={journey.learnerLevel} variant="active" />
              {totalRoadmapLabel ? <Badge label={`${totalRoadmapLabel} total`} /> : null}
              {weeks ? (
                <span className="font-mono text-xs text-text-muted">~{weeks} weeks</span>
              ) : null}
            </div>
            <p className="max-w-3xl text-sm font-medium text-text">{journey.goal}</p>
            {journey.description ? (
              <p className="max-w-3xl text-sm text-text-muted">{journey.description}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {unlinkedCourses.length > 0 ? (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Link2 className="h-3.5 w-3.5" />}
                onClick={() => setAttachOpen(true)}
              >
                Attach course
              </Button>
            ) : null}
            <Button
              size="sm"
              leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
              onClick={() => {
                setFormError(null);
                setCreateOpen(true);
              }}
            >
              Add course
            </Button>
          </div>
        </div>
      </header>

      <section aria-labelledby="roadmap-courses-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 id="roadmap-courses-heading" className="font-display text-base font-bold text-text">
            Roadmap Courses ({linkedCourses.length})
          </h3>
          <span className="text-xs text-text-muted">Ordered curriculum for this roadmap</span>
        </div>

        {linkedCourses.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-5 w-5" />}
            title="No courses in this roadmap yet"
            description="Add a new course directly to this roadmap or attach an existing course from Skill Hub."
            actions={
              <div className="flex flex-wrap gap-2">
                <Button
                  leftIcon={<PlusCircle className="h-4 w-4" />}
                  onClick={() => setCreateOpen(true)}
                >
                  Add course
                </Button>
                {unlinkedCourses.length > 0 ? (
                  <Button
                    variant="secondary"
                    leftIcon={<Link2 className="h-4 w-4" />}
                    onClick={() => setAttachOpen(true)}
                  >
                    Attach from Skill Hub
                  </Button>
                ) : null}
              </div>
            }
          />
        ) : (
          <ul className="space-y-3" aria-label="Roadmap courses">
            {linkedCourses.map((course, idx) => (
              <li
                key={course.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-(--shadow-card) sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">
                      Course {idx + 1}
                    </span>
                    <Link
                      to={`/courses/${course.id}`}
                      className="font-display text-base font-bold text-text hover:text-primary hover:underline"
                    >
                      {course.title}
                    </Link>
                    <Badge label={difficultyLabel(course.difficulty)} />
                    {formatDuration(courseDurations[course.id] || course.estimatedMinutes) ? (
                      <Badge
                        label={formatDuration(
                          courseDurations[course.id] || course.estimatedMinutes
                        )!}
                      />
                    ) : null}
                  </div>
                  {course.description ? (
                    <p className="line-clamp-2 text-sm text-text-muted">{course.description}</p>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Unlink className="h-3.5 w-3.5" />}
                    onClick={() => void handleDetachCourse(course.id)}
                    aria-label={`Detach ${course.title}`}
                  >
                    Detach
                  </Button>
                  <Link
                    to={`/courses/${course.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                  >
                    Open course
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {linkedResources.length > 0 ? (
        <section aria-labelledby="roadmap-links-heading" className="space-y-3">
          <h3 id="roadmap-links-heading" className="font-display text-base font-bold text-text">
            Roadmap Links &amp; References ({linkedResources.length})
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {linkedResources.map((res) => (
              <li
                key={res.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4 shadow-(--shadow-card)"
              >
                <div className="min-w-0">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-start gap-1.5 font-display text-sm font-bold text-text hover:text-primary hover:underline"
                  >
                    <span className="break-words">{res.title}</span>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                  <p className="text-xs text-text-muted">{res.provider}</p>
                </div>
                <Badge
                  label={res.verificationStatus}
                  variant={res.verificationStatus === 'verified' ? 'completed' : 'paused'}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={`Add course to ${journey.title}`}
      >
        <form onSubmit={(e) => void handleCreateCourse(e)} className="space-y-4" noValidate>
          <Input
            label="Course title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Dimensional Modeling & dbt"
            error={formError ?? undefined}
          />
          <Textarea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
          <Select
            label="Difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as CourseInput['difficulty'])}
            options={DIFFICULTY_OPTIONS}
          />
          <div className="flex justify-end gap-3 pt-1">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={submitting}>
              Save course
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={attachOpen}
        onClose={() => setAttachOpen(false)}
        title="Attach existing course from Skill Hub"
      >
        <form onSubmit={(e) => void handleAttachCourse(e)} className="space-y-4">
          <Select
            label="Select course"
            value={selectedAttachId}
            onChange={(e) => setSelectedAttachId(e.target.value)}
            options={unlinkedCourses.map((c) => ({ value: c.id, label: c.title }))}
          />
          <div className="flex justify-end gap-3 pt-1">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setAttachOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={submitting}>
              Attach to roadmap
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
