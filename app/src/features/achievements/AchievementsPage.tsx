import { Award, Flame, Settings, Sparkles, Trophy } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import { Badge } from '../../components/ui';
import { useAchievements } from '../../hooks/useAchievements';

export function AchievementsPage() {
  const { transactions, badges, totalXp, rank, streakDays, gamificationMode, loading, error } =
    useAchievements();

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface" />
        <div className="h-44 animate-pulse rounded-2xl border border-border bg-surface" />
      </div>
    );
  }

  if (gamificationMode === 'off') {
    return (
      <EmptyState
        icon={<Award className="h-5 w-5" />}
        title="Gamification is turned off"
        description="You chose a calm, distraction-free workspace with XP, badges, and streaks hidden. You can re-enable Minimal or Full mode anytime in Settings."
        actions={
          <Link
            to="/settings"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            Open Settings
          </Link>
        }
      />
    );
  }

  const nextThreshold = rank.nextMinXp;
  const pct = nextThreshold
    ? Math.min(100, Math.round(((totalXp - rank.minXp) / (nextThreshold - rank.minXp)) * 100))
    : 100;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-text">Achievements</h2>
        <p className="mt-0.5 text-sm text-text-muted">
          Transparent XP earned from meaningful completions, verified evidence, and reviews — never
          passive clicks.
        </p>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      ) : null}

      {/* Rank & Streak Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5 sm:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Level {rank.level} Rank
                </p>
                <p className="font-display text-lg font-bold text-text">{rank.title}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono text-xl font-bold text-primary">{totalXp} XP</p>
              {nextThreshold ? (
                <p className="text-xs text-text-muted">{nextThreshold - totalXp} XP to next rank</p>
              ) : (
                <p className="text-xs text-text-muted">Top rank reached</p>
              )}
            </div>
          </div>
          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {gamificationMode === 'full' ? (
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber/15 text-warning">
                <Flame className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Study Streak
                </p>
                <p className="font-display text-xl font-bold text-text">
                  {streakDays} day{streakDays !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-text-muted">
              Based on logged study sessions across consecutive days.
            </p>
          </div>
        ) : null}
      </div>

      {/* Badges */}
      <section className="space-y-3" aria-labelledby="badges-heading">
        <h3 id="badges-heading" className="font-display text-base font-bold text-text">
          Badges
        </h3>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map(({ definition, earned }) => (
            <li key={definition.id}>
              <article
                className={[
                  'flex h-full flex-col justify-between gap-2 rounded-2xl border p-4',
                  earned
                    ? 'border-primary/40 bg-surface'
                    : 'border-border bg-surface/60 opacity-75',
                ].join(' ')}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={[
                        'flex h-9 w-9 items-center justify-center rounded-xl',
                        earned
                          ? 'bg-primary/15 text-primary'
                          : 'bg-surface-elevated text-text-muted',
                      ].join(' ')}
                    >
                      <Trophy className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h4 className="font-display text-sm font-bold text-text">
                        {definition.name}
                      </h4>
                      <p className="text-xs text-text-muted">+{definition.xpReward} XP</p>
                    </div>
                  </div>
                  <Badge
                    label={earned ? 'Unlocked' : 'Locked'}
                    variant={earned ? 'completed' : 'default'}
                  />
                </div>
                <p className="text-xs text-text-muted">{definition.description}</p>
                {earned ? (
                  <p className="text-xs text-primary">
                    Earned {new Date(earned.earnedAt).toLocaleDateString()}
                  </p>
                ) : null}
              </article>
            </li>
          ))}
        </ul>
      </section>

      {/* XP Ledger */}
      {gamificationMode === 'full' ? (
        <section className="space-y-3" aria-labelledby="xp-ledger-heading">
          <h3 id="xp-ledger-heading" className="font-display text-base font-bold text-text">
            XP Transaction Ledger
          </h3>
          {transactions.length === 0 ? (
            <p className="rounded-2xl border border-border bg-surface p-5 text-sm text-text-muted">
              No XP transactions yet. Complete a lesson, pass a challenge, or log a Mentor Desk
              review to earn XP.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border bg-surface">
              {transactions.map((tx) => (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-text">{tx.reason}</p>
                    <p className="text-xs text-text-muted">
                      {new Date(tx.createdAt).toLocaleString()} · {tx.sourceType}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-bold text-primary">+{tx.points} XP</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </div>
  );
}
