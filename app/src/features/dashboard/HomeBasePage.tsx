import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Compass,
  FolderKanban,
  Pause,
  Play,
  PlusCircle,
  Sparkles,
  Verified,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import { Badge } from '../../components/ui';
import { useDatabase } from '../../data/db/databaseContext';
import { DexieProgressRepository } from '../../data/repositories/dexieRepositories';
import { useDashboardStats } from '../../hooks/useDashboardStats';
import { useSettings } from '../../hooks/useSettings';

const LEARNING_LOOP = [
  { step: 'Learn', detail: 'Understand concepts using verified resources and structured notes.' },
  { step: 'Practice', detail: 'Complete hands-on quests with clear acceptance criteria.' },
  { step: 'Master', detail: 'Demonstrate capability with real evidence and assessments.' },
  { step: 'Level Up', detail: 'Earn transparent XP and badges for meaningful work.' },
] as const;

const FOCUS_PRESETS = [15, 25, 45, 60] as const;

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const hrs = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return hrs > 0
    ? `${String(hrs).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function HomeBasePage() {
  const { db } = useDatabase();
  const { data, loading, refetch } = useDashboardStats();
  const { defaultFocusMinutes } = useSettings();
  const [customMinutes, setCustomMinutes] = useState<string | null>(null);
  const [focusRunning, setFocusRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [focusNotice, setFocusNotice] = useState<string | null>(null);

  const parsedTarget = Number(customMinutes ?? defaultFocusMinutes);
  const focusTargetMinutes =
    Number.isFinite(parsedTarget) && parsedTarget >= 1 && parsedTarget <= 240
      ? Math.round(parsedTarget)
      : defaultFocusMinutes;
  const focusTargetSeconds = focusTargetMinutes * 60;
  const focusSeconds = Math.max(0, focusTargetSeconds - elapsedSeconds);

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (next >= focusTargetSeconds) {
          setFocusRunning(false);
          return focusTargetSeconds;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, focusTargetSeconds]);

  const elapsedMinutes = Math.round(elapsedSeconds / 60);

  async function logFocusSession() {
    if (!db || elapsedMinutes < 1) return;
    const targetLessonId = topQuest?.lesson?.id ?? 'general-study';
    const now = new Date();
    const started = new Date(now.getTime() - elapsedMinutes * 60 * 1000);
    await new DexieProgressRepository(db).addStudySession({
      entityType: 'lesson',
      entityId: targetLessonId,
      startedAt: started.toISOString(),
      endedAt: now.toISOString(),
      durationMinutes: elapsedMinutes,
      focusLabel: topQuest?.lesson?.title ?? 'Focus Session',
    });
    setFocusRunning(false);
    setElapsedSeconds(0);
    setFocusNotice(`Logged ${elapsedMinutes}m`);
    await refetch();
  }

  const weeklyPct = data
    ? Math.min(100, Math.round((data.weeklyStudyMinutes / data.weeklyGoalMinutes) * 100))
    : 0;

  const totalLessons = data
    ? data.lessonStatusCounts.notStarted +
      data.lessonStatusCounts.inProgress +
      data.lessonStatusCounts.blocked +
      data.lessonStatusCounts.needsReview +
      data.lessonStatusCounts.completed +
      data.lessonStatusCounts.mastered
    : 0;

  const completedCount = data?.lessonStatusCounts.completed ?? 0;
  const masteredCount = data?.lessonStatusCounts.mastered ?? 0;
  const completedPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const masteredPct = totalLessons > 0 ? Math.round((masteredCount / totalLessons) * 100) : 0;

  const topQuest = data?.recommendations[0] ?? null;
  const secondaryQuests = data?.recommendations.slice(1) ?? [];

  return (
    <div className="space-y-6">
      {/* Compact Stitch Banner */}
      <section className="rounded-xl border border-border bg-surface p-5 shadow-(--shadow-card) sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-achievement px-3 py-1 text-xs font-semibold text-achievement-foreground">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Your next level starts here
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-text">
              Stop collecting courses. Start building skills.
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Organize any role or goal into structured journeys, practice deliberately, and track
              evidence-based mastery.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/journeys"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Explore Roadmaps
            </Link>
            <Link
              to="/courses#import-course"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-elevated px-4 py-2 text-sm font-semibold text-text transition-colors hover:bg-bg"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Drop a Link
            </Link>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-3">
          <div className="h-36 animate-pulse rounded-xl border border-border bg-surface" />
          <div className="h-36 animate-pulse rounded-xl border border-border bg-surface" />
          <div className="h-36 animate-pulse rounded-xl border border-border bg-surface" />
        </div>
      ) : data && (data.activeJourneys.length > 0 || data.recommendations.length > 0) ? (
        <>
          {/* Stitch Top 3-Card KPI Row */}
          <section
            aria-label="Learning overview"
            className="grid grid-cols-1 gap-6 md:grid-cols-3 items-stretch"
          >
            {/* Weekly Study Goal */}
            <article
              className="flex h-full flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-(--shadow-card)"
              aria-labelledby="weekly-goal-heading"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3
                    id="weekly-goal-heading"
                    className="font-display text-base font-bold text-text"
                  >
                    Weekly Study Goal
                  </h3>
                  <p className="text-xs text-text-muted">
                    Target: {data.weeklyGoalMinutes} min · Flexible rhythm
                  </p>
                </div>
                <Clock className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-2xl font-extrabold text-text tabular-nums">
                    {data.weeklyStudyMinutes} min
                  </span>
                  <span className="font-mono text-xs font-medium text-info tabular-nums">
                    {weeklyPct}% of target
                  </span>
                </div>
                <div
                  className="h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated"
                  role="progressbar"
                  aria-valuenow={weeklyPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Weekly study target progress"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${weeklyPct}%` }}
                  />
                </div>
                <div className="flex justify-end">
                  <Link to="/stats" className="text-xs font-semibold text-primary hover:underline">
                    View stats
                  </Link>
                </div>
              </div>
            </article>

            {/* Progress Split (Completion vs. Verified Mastery) */}
            <article className="flex h-full flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-(--shadow-card)">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-text">Progress Split</h3>
                  <p className="text-xs text-text-muted">Completion vs. verified mastery</p>
                </div>
                <Verified className="h-5 w-5 text-success" aria-hidden="true" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-surface-elevated p-3">
                  <p className="text-xs font-medium text-text-muted">Completed</p>
                  <p className="mt-0.5 font-display text-xl font-bold text-text tabular-nums">
                    {completedPct}%
                  </p>
                  <p className="text-xs text-text-muted tabular-nums">
                    {completedCount} of {totalLessons}
                  </p>
                </div>
                <div className="rounded-lg bg-achievement/35 p-3 dark:bg-achievement/25">
                  <p className="text-xs font-medium text-achievement-foreground dark:text-success">
                    Mastered
                  </p>
                  <p className="mt-0.5 font-display text-xl font-bold text-achievement-foreground tabular-nums dark:text-success">
                    {masteredPct}%
                  </p>
                  <p className="text-xs text-achievement-foreground/85 tabular-nums dark:text-text-muted">
                    {masteredCount} verified
                  </p>
                </div>
              </div>
            </article>

            {/* Stitch Dark Midnight Navy Focus Session Card */}
            <article className="flex h-full flex-col justify-between gap-3 rounded-xl bg-surface-nav p-5 text-white shadow-(--shadow-card)">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-white">Focus Session</h3>
                  <p className="truncate text-xs text-slate-300">
                    {topQuest?.lesson?.title ?? 'Deep work study block'}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-purple/30 px-2.5 py-0.5 font-mono text-xs text-sky">
                  {focusTargetMinutes}m block
                </span>
              </div>

              {!focusRunning && elapsedSeconds === 0 ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  {FOCUS_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCustomMinutes(String(preset))}
                      className={[
                        'rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors',
                        focusTargetMinutes === preset
                          ? 'border-sky bg-purple/40 text-white'
                          : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white',
                      ].join(' ')}
                    >
                      {preset}m
                    </button>
                  ))}
                  <label className="ml-auto inline-flex items-center gap-1 text-[11px] text-slate-300">
                    <input
                      type="number"
                      min="1"
                      max="240"
                      aria-label="Focus session minutes"
                      value={customMinutes ?? String(focusTargetMinutes)}
                      onChange={(e) => setCustomMinutes(e.target.value)}
                      className="w-12 rounded-md border border-white/20 bg-white/10 px-1.5 py-0.5 text-center font-mono text-[11px] text-white focus:border-sky focus:outline-none"
                    />
                    <span>min</span>
                  </label>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-2xl font-bold text-white tabular-nums">
                    {formatTimer(focusSeconds)}
                  </span>
                  {focusNotice ? (
                    <span className="ml-2 text-xs text-achievement">{focusNotice}</span>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  {elapsedMinutes >= 1 ? (
                    <button
                      type="button"
                      onClick={() => void logFocusSession()}
                      className="rounded-lg border border-white/20 px-2.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      Log {elapsedMinutes}m
                    </button>
                  ) : null}
                  {elapsedSeconds > 0 && !focusRunning ? (
                    <button
                      type="button"
                      onClick={() => setElapsedSeconds(0)}
                      className="rounded-lg border border-white/15 px-2.5 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      Reset
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setFocusNotice(null);
                      if (elapsedSeconds >= focusTargetSeconds) {
                        setElapsedSeconds(0);
                      }
                      setFocusRunning((r) => !r);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-purple px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
                  >
                    {focusRunning ? (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        Start
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          </section>

          {/* Stitch 12-Column Primary Action Grid */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Left 7 cols: Next Best Quests */}
            <div className="space-y-4 lg:col-span-7" aria-labelledby="next-best-heading">
              <div className="flex items-center justify-between">
                <h3 id="next-best-heading" className="font-display text-lg font-bold text-text">
                  Next Best Quests
                </h3>
                <span className="text-xs text-text-muted">Prerequisite-aware picks</span>
              </div>

              {topQuest ? (
                <article className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 shadow-(--shadow-card)">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge label={topQuest.reason} variant="active" />
                        {topQuest.task.evidenceRequired ? (
                          <Badge label="Evidence required" variant="completed" />
                        ) : null}
                      </div>
                      <h4 className="font-display text-lg font-bold text-text">
                        {topQuest.task.title}
                      </h4>
                    </div>
                    <span className="font-mono text-xs font-semibold text-success tabular-nums">
                      +15 XP on evidence
                    </span>
                  </div>

                  {topQuest.task.description ? (
                    <p className="text-sm leading-relaxed text-text-muted">
                      {topQuest.task.description}
                    </p>
                  ) : null}

                  {topQuest.task.acceptanceCriteria.length > 0 ? (
                    <div className="rounded-lg bg-surface-elevated/70 p-3.5">
                      <p className="text-xs font-semibold text-text">Acceptance criteria</p>
                      <ul className="mt-1 space-y-0.5 text-xs text-text-muted">
                        {topQuest.task.acceptanceCriteria.slice(0, 3).map((c) => (
                          <li key={c}>✓ {c}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                    <span className="text-xs text-text-muted">
                      {topQuest.lesson ? `Lesson: ${topQuest.lesson.title}` : 'Standalone quest'}
                    </span>
                    {topQuest.lesson ? (
                      <Link
                        to={`/lessons/${topQuest.lesson.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                      >
                        Open Mission
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </article>
              ) : (
                <div className="rounded-xl border border-border bg-surface p-5 text-sm text-text-muted">
                  All available quests are complete! Add more lessons or quests to keep building.
                </div>
              )}

              {secondaryQuests.length > 0 ? (
                <div className="rounded-xl border border-border bg-surface p-5 shadow-(--shadow-card)">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-bold text-text">Current Missions</h4>
                    <Link
                      to="/tasks"
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      View all missions
                    </Link>
                  </div>
                  <ul className="mt-3 divide-y divide-border">
                    {secondaryQuests.map(({ task, lesson, reason }) => (
                      <li
                        key={task.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-text">{task.title}</p>
                          <p className="mt-0.5 truncate text-xs text-text-muted">
                            {reason}
                            {lesson ? ` · ${lesson.title}` : ''}
                          </p>
                        </div>
                        {lesson ? (
                          <Link
                            to={`/lessons/${lesson.id}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-text hover:border-primary/40 hover:text-primary"
                          >
                            Start
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            {/* Right 5 cols: Active Journeys & XP Summary */}
            <div className="space-y-4 lg:col-span-5" aria-labelledby="active-journeys-heading">
              <div className="flex items-center justify-between">
                <h3
                  id="active-journeys-heading"
                  className="font-display text-lg font-bold text-text"
                >
                  Active Roadmaps ({data.activeJourneys.length})
                </h3>
                <Link to="/courses" className="text-xs font-semibold text-primary hover:underline">
                  Explore Skill Hub
                </Link>
              </div>

              <ul className="space-y-3">
                {data.activeJourneys.map((j) => (
                  <li key={j.id}>
                    <Link
                      to={`/journeys/${j.id}`}
                      className="block rounded-xl border border-border bg-surface p-5 shadow-(--shadow-card) transition-colors hover:border-primary"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge label={j.learnerLevel} variant="active" />
                        {j.estimatedMinutes ? (
                          <span className="font-mono text-xs text-text-muted tabular-nums">
                            ~{Math.round(j.estimatedMinutes / (60 * 7))} weeks
                          </span>
                        ) : null}
                      </div>
                      <h4 className="mt-2 font-display text-base font-bold text-text">{j.title}</h4>
                      <p className="mt-1 line-clamp-2 text-xs text-text-muted">{j.goal}</p>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="rounded-xl border border-border bg-surface p-5 shadow-(--shadow-card)">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-primary" aria-hidden="true" />
                    <h4 className="font-display text-sm font-bold text-text">XP &amp; Badges</h4>
                  </div>
                  <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                    {data.totalXp} XP total
                  </span>
                </div>
                <p className="mt-2 text-xs text-text-muted">
                  Earned from verified evidence, completed quests, and mentor reviews.
                </p>
                <div className="mt-3">
                  <Link
                    to="/achievements"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    View achievements &amp; ledger
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </>
      ) : (
        <EmptyState
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
          title="No active journeys yet"
          description="Create your first journey or course to unlock personalized Next Best Quest recommendations and weekly study tracking."
          actions={
            <>
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2 text-sm font-semibold text-text transition-colors hover:bg-bg"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Browse Courses
              </Link>
              <Link
                to="/settings"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-2 text-sm font-semibold text-text transition-colors hover:bg-bg"
              >
                Configure Preferences
              </Link>
            </>
          }
        />
      )}

      {!loading &&
      (!data || (data.activeJourneys.length === 0 && data.recommendations.length === 0)) ? (
        <section aria-labelledby="learning-loop-heading">
          <h2 id="learning-loop-heading" className="font-display text-lg font-bold text-text">
            How Skillora works
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LEARNING_LOOP.map((item) => (
              <div key={item.step} className="rounded-2xl border border-border bg-surface p-5">
                <h3 className="font-display text-base font-bold text-text">{item.step}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
