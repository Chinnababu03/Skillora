import { Check, Settings as SettingsIcon } from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '../../app/themeContext';
import { Button, Input, Select } from '../../components/ui';
import {
  GAMIFICATION_MODES,
  THEME_MODES,
  type GamificationMode,
  type ThemeMode,
} from '../../domain/enums';
import { useSettings } from '../../hooks/useSettings';

const THEME_OPTIONS = THEME_MODES.map((t) => ({
  value: t,
  label: t.charAt(0).toUpperCase() + t.slice(1),
}));

const GAMIFICATION_OPTIONS = GAMIFICATION_MODES.map((m) => ({
  value: m,
  label:
    m === 'full'
      ? 'Full (XP, ranks, badges & streaks)'
      : m === 'minimal'
        ? 'Minimal (XP & badges only, no streak pressure)'
        : 'Off (hide all gamification)',
}));

export function SettingsPage() {
  const { settings, defaultFocusMinutes, loading, saveSettings } = useSettings();
  const { setTheme } = useTheme();

  const [themeChoice, setThemeChoice] = useState<ThemeMode | null>(null);
  const [gamificationChoice, setGamificationChoice] = useState<GamificationMode | null>(null);
  const [weeklyGoalChoice, setWeeklyGoalChoice] = useState<string | null>(null);
  const [focusMinutesChoice, setFocusMinutesChoice] = useState<string | null>(null);
  const [reducedMotionChoice, setReducedMotionChoice] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl border border-border bg-surface" />;
  }

  const effectiveTheme = themeChoice ?? settings?.theme ?? 'system';
  const effectiveGamification = gamificationChoice ?? settings?.gamificationMode ?? 'full';
  const effectiveWeeklyGoal = weeklyGoalChoice ?? String(settings?.weeklyGoalMinutes ?? 300);
  const effectiveFocusMinutes = focusMinutesChoice ?? String(defaultFocusMinutes);
  const effectiveReducedMotion = reducedMotionChoice ?? settings?.reducedMotion ?? false;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const goalMins = Number(effectiveWeeklyGoal);
    if (!Number.isFinite(goalMins) || goalMins < 15 || goalMins > 5000) {
      setError('Weekly study goal must be between 15 and 5000 minutes.');
      return;
    }

    const focusMins = Number(effectiveFocusMinutes);
    if (!Number.isFinite(focusMins) || focusMins < 1 || focusMins > 240) {
      setError('Default focus session must be between 1 and 240 minutes.');
      return;
    }

    setSaving(true);
    setError(null);
    setSavedNotice(false);
    const res = await saveSettings(
      {
        theme: effectiveTheme,
        gamificationMode: effectiveGamification,
        weeklyGoalMinutes: Math.round(goalMins),
        timezone: settings?.timezone ?? (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'),
        reducedMotion: effectiveReducedMotion,
        dashboardPreferences: settings?.dashboardPreferences ?? {},
      },
      Math.round(focusMins)
    );
    setSaving(false);

    if (res.ok) {
      if (effectiveTheme === 'light' || effectiveTheme === 'dark') {
        setTheme(effectiveTheme);
      }
      setSavedNotice(true);
    } else {
      setError(res.error ?? 'Failed to save settings.');
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <SettingsIcon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold text-text">Settings</h2>
          <p className="mt-0.5 text-sm text-text-muted">
            Customize appearance, weekly study target, focus timer defaults, and gamification.
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-5 rounded-2xl border border-border bg-surface p-6"
        noValidate
      >
        <Select
          label="Theme preference"
          value={effectiveTheme}
          onChange={(e) => setThemeChoice(e.target.value as ThemeMode)}
          options={THEME_OPTIONS}
        />

        <Select
          label="Gamification mode"
          value={effectiveGamification}
          onChange={(e) => setGamificationChoice(e.target.value as GamificationMode)}
          options={GAMIFICATION_OPTIONS}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Default focus session (minutes)"
            type="number"
            min="1"
            max="240"
            value={effectiveFocusMinutes}
            onChange={(e) => setFocusMinutesChoice(e.target.value)}
            hint="Default countdown for Focus Timer (1–240 min)."
          />

          <Input
            label="Weekly study goal (minutes)"
            type="number"
            min="15"
            max="5000"
            value={effectiveWeeklyGoal}
            onChange={(e) => setWeeklyGoalChoice(e.target.value)}
            hint="Used on Home Base and Growth Stats."
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-text">
          <input
            type="checkbox"
            checked={effectiveReducedMotion}
            onChange={(e) => setReducedMotionChoice(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          Prefer reduced motion
        </label>

        {error ? (
          <p role="alert" className="text-xs text-red-500">
            {error}
          </p>
        ) : null}

        {savedNotice ? (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 dark:text-green-400">
            <Check className="h-4 w-4" aria-hidden="true" />
            Settings saved locally.
          </p>
        ) : null}

        <div className="flex justify-end border-t border-border pt-4">
          <Button type="submit" loading={saving}>
            Save settings
          </Button>
        </div>
      </form>
    </div>
  );
}
