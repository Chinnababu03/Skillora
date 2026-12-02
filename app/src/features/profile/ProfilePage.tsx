import { Award, Camera, CheckCircle2, Trash2, Trophy, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Badge, Button, Input, Select, Textarea } from '../../components/ui';
import { useDatabase } from '../../data/db/databaseContext';
import type { UserProfile } from '../../domain/entities';
import { useAchievements } from '../../hooks/useAchievements';
import { useDashboardStats } from '../../hooks/useDashboardStats';

const LEVEL_OPTIONS = [
  { value: 'Explorer', label: 'Explorer (Getting started)' },
  { value: 'Builder', label: 'Builder (Applying independently)' },
  { value: 'Architect', label: 'Architect (Transferring & mentoring)' },
];

const SESSION_OPTIONS = [
  { value: '25', label: '25 minutes' },
  { value: '45', label: '45 minutes' },
  { value: '60', label: '60 minutes' },
];

export function ProfilePage() {
  const { db } = useDatabase();
  const { data: stats } = useDashboardStats();
  const { badges, totalXp, rank } = useAchievements();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [displayName, setDisplayName] = useState('Learner');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [currentLevel, setCurrentLevel] = useState('Builder');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [careerGoalsText, setCareerGoalsText] = useState('');
  const [weeklyHours, setWeeklyHours] = useState('6');
  const [sessionLength, setSessionLength] = useState('45');
  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!db) return;
    let cancelled = false;
    async function load() {
      const existing = await db!.userProfiles.toCollection().first();
      if (cancelled || !existing) return;
      setProfile(existing);
      setDisplayName(existing.displayName ?? 'Learner');
      setAvatarUrl(existing.avatarUrl);
      setCurrentLevel(existing.currentLevel ?? 'Builder');
      setExperienceSummary(existing.experienceSummary ?? '');
      setCareerGoalsText(existing.careerGoals.join('\n'));
      setWeeklyHours(String(Math.max(1, Math.round(existing.weeklyStudyTargetMinutes / 60))));
      setSessionLength(String(existing.defaultSessionMinutes || 45));
      setTimezone(existing.timezone);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [db]);

  function handleAvatarSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
          setAvatarUrl(canvas.toDataURL('image/jpeg', 0.85));
        } else {
          setAvatarUrl(dataUrl);
        }
        setSaved(false);
      };
      img.onerror = () => {
        setAvatarUrl(dataUrl);
        setSaved(false);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    setSaved(false);
    const now = new Date().toISOString();
    const hours = Math.max(1, Math.min(80, Number(weeklyHours) || 6));
    const sessMins = Number(sessionLength) || 45;
    const goals = careerGoalsText
      .split('\n')
      .map((g) => g.trim())
      .filter(Boolean);

    const updated: UserProfile = {
      id: profile?.id ?? 'default-profile',
      displayName: displayName.trim() || 'Learner',
      avatarUrl,
      currentLevel: currentLevel.trim() || 'Builder',
      experienceSummary: experienceSummary.trim(),
      careerGoals: goals,
      weeklyStudyTargetMinutes: hours * 60,
      defaultSessionMinutes: sessMins,
      timezone: timezone.trim() || 'UTC',
      theme: profile?.theme ?? 'system',
      gamificationMode: profile?.gamificationMode ?? 'full',
      createdAt: profile?.createdAt ?? now,
      updatedAt: now,
    };

    await db.userProfiles.put(updated);
    window.dispatchEvent(new Event('skillora-profile-updated'));
    setProfile(updated);
    setSaving(false);
    setSaved(true);
  }

  const totalStudyHrs = Math.floor((stats?.totalStudyMinutes ?? 0) / 60);
  const totalStudyMins = (stats?.totalStudyMinutes ?? 0) % 60;
  const masteredCount = stats?.lessonStatusCounts.mastered ?? 0;
  const roadmapCount = stats?.activeJourneys.length ?? 0;
  const earnedBadges = badges.filter((b) => Boolean(b.earned));

  return (
    <div className="space-y-6">
      {/* Identity Hero Banner */}
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-xl border border-border bg-surface p-6 shadow-(--shadow-card)">
        <div className="flex items-center gap-5">
          <div className="flex flex-col items-center gap-2">
            <label
              className="group relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-primary/10 text-primary"
              title="Change profile photo"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
              ) : (
                <User className="h-9 w-9" aria-hidden="true" />
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-navy/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarSelect}
                className="sr-only"
                aria-label="Upload profile photo"
              />
            </label>
            <div className="flex items-center gap-2">
              <label className="cursor-pointer text-[11px] font-semibold text-primary hover:underline">
                {avatarUrl ? 'Change' : 'Add photo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarSelect}
                  className="sr-only"
                />
              </label>
              {avatarUrl ? (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarUrl(undefined);
                    setSaved(false);
                  }}
                  aria-label="Remove profile photo"
                  className="text-[11px] font-semibold text-text-muted hover:text-red-500"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-xl font-bold text-text">{displayName}</h2>
              <Badge label={`${rank.title} · ${totalXp} XP`} variant="completed" />
            </div>
            {experienceSummary ? (
              <p className="max-w-2xl text-sm text-text-muted">{experienceSummary}</p>
            ) : null}
            <p className="text-xs text-text-muted">
              {timezone} · {weeklyHours}h/week target · {sessionLength}m focus blocks
            </p>
          </div>
        </div>

        <div className="grid shrink-0 grid-cols-3 gap-3">
          <div className="rounded-lg bg-surface-elevated px-4 py-3 text-center">
            <p className="font-display text-lg font-bold text-text tabular-nums">
              {totalStudyHrs}h {String(totalStudyMins).padStart(2, '0')}m
            </p>
            <p className="text-xs text-text-muted">Total Study</p>
          </div>
          <div className="rounded-lg bg-achievement/35 px-4 py-3 text-center dark:bg-achievement/25">
            <p className="font-display text-lg font-bold text-achievement-foreground tabular-nums dark:text-success">
              {masteredCount}
            </p>
            <p className="text-xs text-achievement-foreground/85 dark:text-text-muted">Mastered</p>
          </div>
          <div className="rounded-lg bg-surface-elevated px-4 py-3 text-center">
            <p className="font-display text-lg font-bold text-text tabular-nums">{roadmapCount}</p>
            <p className="text-xs text-text-muted">Roadmaps</p>
          </div>
        </div>
      </section>

      {/* Two-Column Grid */}
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-4 rounded-xl border border-border bg-surface p-6 shadow-(--shadow-card) lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-text">
                Personal Details &amp; Goals
              </h3>
              <p className="text-xs text-text-muted">
                All fields are optional and editable — never locked to a fixed job title.
              </p>
            </div>
            {saved ? (
              <span
                role="status"
                className="inline-flex items-center gap-1 rounded-full bg-achievement/55 px-2.5 py-1 text-xs font-semibold text-achievement-foreground"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Saved
              </span>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Display name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Alex Rivera"
            />
            <Select
              label="Current skill level"
              value={LEVEL_OPTIONS.some((o) => o.value === currentLevel) ? currentLevel : 'Builder'}
              onChange={(e) => setCurrentLevel(e.target.value)}
              options={LEVEL_OPTIONS}
            />
          </div>

          <Textarea
            label="Experience summary"
            value={experienceSummary}
            onChange={(e) => setExperienceSummary(e.target.value)}
            rows={2}
            placeholder="Your background and current focus..."
          />

          <Textarea
            label="Career & personal growth goals"
            value={careerGoalsText}
            onChange={(e) => setCareerGoalsText(e.target.value)}
            rows={2}
            placeholder="One goal per line..."
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Weekly target (hrs)"
              type="number"
              min="1"
              max="80"
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(e.target.value)}
            />
            <Select
              label="Session length"
              value={sessionLength}
              onChange={(e) => setSessionLength(e.target.value)}
              options={SESSION_OPTIONS}
            />
            <Input
              label="Timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            />
          </div>

          <div className="flex justify-end border-t border-border pt-3">
            <Button type="submit" loading={saving}>
              Save Profile
            </Button>
          </div>
        </form>

        <div className="space-y-6 lg:col-span-5">
          {/* Verified Skills */}
          <article className="space-y-4 rounded-xl border border-border bg-surface p-6 shadow-(--shadow-card)">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-primary" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-text">Verified Skills</h3>
              </div>
              <Link to="/stats" className="text-xs font-semibold text-primary hover:underline">
                Open XP Pulse
              </Link>
            </div>
            {!stats || stats.skills.length === 0 ? (
              <p className="text-xs text-text-muted">
                No skills tracked yet. Add skills in{' '}
                <Link to="/skills" className="font-semibold text-primary hover:underline">
                  Skills &amp; Proficiency
                </Link>
                .
              </p>
            ) : (
              <ul className="space-y-3">
                {stats.skills.map(({ skill, latest }) => (
                  <li key={skill.id} className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-text">{skill.name}</span>
                    <Badge
                      label={latest ? latest.proficiencyLevel : 'unassessed'}
                      variant={latest ? 'active' : 'default'}
                    />
                  </li>
                ))}
              </ul>
            )}
          </article>

          {/* Earned Badges */}
          <article className="space-y-4 rounded-xl border border-border bg-surface p-6 shadow-(--shadow-card)">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-primary" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-text">Earned Badges</h3>
              </div>
              <span className="font-mono text-xs text-text-muted tabular-nums">{totalXp} XP</span>
            </div>
            {earnedBadges.length === 0 ? (
              <p className="text-xs text-text-muted">
                Complete quests, attach evidence, or log reviews to unlock badges.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {earnedBadges.map(({ definition }) => (
                  <Badge key={definition.id} label={definition.name} variant="completed" />
                ))}
              </div>
            )}
            <p className="text-xs text-text-muted">
              Ranks and badges reflect consistent practice and verified evidence, not job-readiness
              certification.
            </p>
          </article>

          {/* Workspace Preferences & Backup */}
          <article className="space-y-3 rounded-xl border border-border bg-surface p-6 shadow-(--shadow-card)">
            <h3 className="font-display text-base font-bold text-text">Workspace Tools</h3>
            <p className="text-xs text-text-muted">
              Configure gamification mode, theme, and local or Firebase cloud backups.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/settings"
                className="inline-flex items-center rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs font-semibold text-text hover:bg-surface"
              >
                Settings
              </Link>
              <Link
                to="/backup"
                className="inline-flex items-center rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs font-semibold text-text hover:bg-surface"
              >
                Backup &amp; Restore
              </Link>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
