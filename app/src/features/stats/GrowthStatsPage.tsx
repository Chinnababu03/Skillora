import { Award, BarChart3, Clock, Sparkles } from 'lucide-react';
import { Badge } from '../../components/ui';
import { useDashboardStats } from '../../hooks/useDashboardStats';

export function GrowthStatsPage() {
  const { data, loading, error } = useDashboardStats();

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-40 animate-pulse rounded-2xl border border-border bg-surface" />
        <div className="h-40 animate-pulse rounded-2xl border border-border bg-surface" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <p role="alert" className="text-sm text-red-500">
        {error ?? 'Unable to load Growth Stats.'}
      </p>
    );
  }

  const maxDaily = Math.max(30, ...data.dailyStudy.map((d) => d.minutes));
  const activeDaysCount = data.dailyStudy.filter((d) => d.minutes > 0).length;
  const weeklyPct = Math.round((data.weeklyStudyMinutes / data.weeklyGoalMinutes) * 100);

  const { notStarted, inProgress, blocked, needsReview, completed, mastered } =
    data.lessonStatusCounts;
  const totalLessons = notStarted + inProgress + blocked + needsReview + completed + mastered;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-text">XP Pulse</h2>
        <p className="mt-0.5 text-sm text-text-muted">
          Study time, missions completed vs. mastery, and skill proficiency with plain-language
          summaries.
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-text-muted">
            <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider">This Week</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-text">
            {data.weeklyStudyMinutes} min
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {weeklyPct}% of {data.weeklyGoalMinutes} min weekly goal
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-text-muted">
            <BarChart3 className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider">Mastery vs Done</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-text">
            {mastered} <span className="text-sm font-normal text-text-muted">mastered</span> ·{' '}
            {completed} <span className="text-sm font-normal text-text-muted">completed</span>
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Out of {totalLessons} active lesson{totalLessons !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-text-muted">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider">Total XP</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-primary">{data.totalXp} XP</p>
          <p className="mt-1 text-xs text-text-muted">
            {data.totalStudyMinutes} total study minutes logged
          </p>
        </div>
      </div>

      {/* 7-Day Study Time Bar Chart + Text Summary */}
      <section
        className="rounded-2xl border border-border bg-surface p-6"
        aria-labelledby="study-chart-heading"
      >
        <h3 id="study-chart-heading" className="font-display text-base font-bold text-text">
          Last 7 Days Study Time
        </h3>
        <p className="mt-1 text-sm text-text-muted">
          You logged {data.weeklyStudyMinutes} minutes across {activeDaysCount} day
          {activeDaysCount !== 1 ? 's' : ''} this week ({weeklyPct}% of your{' '}
          {data.weeklyGoalMinutes}-minute goal).
        </p>

        <div
          className="mt-6 grid grid-cols-7 items-end gap-3 h-40 border-b border-border pb-2"
          role="img"
          aria-label={`7-day study bar chart totaling ${data.weeklyStudyMinutes} minutes`}
        >
          {data.dailyStudy.map((d) => {
            const heightPct =
              d.minutes > 0 ? Math.max(8, Math.round((d.minutes / maxDaily) * 100)) : 2;
            return (
              <div
                key={d.dateKey}
                className="flex h-full flex-col items-center justify-end gap-1.5"
              >
                <span className="font-mono text-xs text-text-muted">
                  {d.minutes > 0 ? `${d.minutes}m` : ''}
                </span>
                <div
                  className={[
                    'w-full max-w-[36px] rounded-t-lg transition-all',
                    d.minutes > 0 ? 'bg-primary' : 'bg-surface-elevated',
                  ].join(' ')}
                  style={{ height: `${heightPct}%` }}
                  title={`${d.label}: ${d.minutes} min`}
                />
                <span className="text-xs font-medium text-text-muted">{d.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lesson Status Breakdown */}
      <section
        className="rounded-2xl border border-border bg-surface p-6"
        aria-labelledby="mastery-breakdown-heading"
      >
        <h3 id="mastery-breakdown-heading" className="font-display text-base font-bold text-text">
          Completion vs. Mastery Breakdown
        </h3>
        <p className="mt-1 text-sm text-text-muted">
          Completion tracks finished lessons; mastery tracks deeper verified understanding.
          {totalLessons === 0
            ? ' Add lessons to start tracking completion and mastery.'
            : ` Currently ${mastered} mastered, ${completed} completed, ${inProgress} in progress, and ${blocked} blocked.`}
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Not Started', count: notStarted },
            { label: 'In Progress', count: inProgress },
            { label: 'Needs Review', count: needsReview },
            { label: 'Blocked', count: blocked },
            { label: 'Completed', count: completed },
            { label: 'Mastered', count: mastered },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-border bg-surface-elevated/50 p-3 text-center"
            >
              <p className="font-mono text-xl font-bold text-text">{item.count}</p>
              <p className="mt-0.5 text-xs text-text-muted">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Skill Proficiency Overview */}
      <section
        className="rounded-2xl border border-border bg-surface p-6"
        aria-labelledby="skill-stats-heading"
      >
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-primary" aria-hidden="true" />
          <h3 id="skill-stats-heading" className="font-display text-base font-bold text-text">
            Skill Proficiency ({data.skills.length})
          </h3>
        </div>
        {data.skills.length === 0 ? (
          <p className="mt-2 text-sm text-text-muted">
            No skills tracked yet. Add skills in Skills &amp; Proficiency to monitor proficiency
            growth.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.skills.map(({ skill, latest }) => (
              <li
                key={skill.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-elevated/50 px-4 py-3"
              >
                <span className="truncate text-sm font-medium text-text">{skill.name}</span>
                <Badge
                  label={latest ? latest.proficiencyLevel : 'unassessed'}
                  variant={
                    latest?.proficiencyLevel === 'advanced' ||
                    latest?.proficiencyLevel === 'proficient'
                      ? 'completed'
                      : latest
                        ? 'active'
                        : 'default'
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
