import { Clock, Pause, Play, PlusCircle, RotateCcw, Square } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button, Input } from './ui';
import type { StudySession } from '../domain/entities';

interface StudyTimerWidgetProps {
  totalMinutes: number;
  sessions: StudySession[];
  defaultFocusMinutes?: number;
  onLogSession: (
    durationMinutes: number,
    note?: string,
    startedAt?: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

type TimerMode = 'focus' | 'stopwatch';

const FOCUS_PRESETS = [15, 25, 45, 60] as const;

function formatSeconds(totalSec: number): string {
  const clamped = Math.max(0, totalSec);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function StudyTimerWidget({
  totalMinutes,
  sessions,
  defaultFocusMinutes = 25,
  onLogSession,
}: StudyTimerWidgetProps) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [customMinutes, setCustomMinutes] = useState(String(defaultFocusMinutes));
  const [running, setRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualMinutes, setManualMinutes] = useState(String(defaultFocusMinutes));
  const [manualNote, setManualNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedTarget = Number(customMinutes);
  const targetMinutes =
    Number.isFinite(parsedTarget) && parsedTarget >= 1 && parsedTarget <= 240
      ? Math.round(parsedTarget)
      : defaultFocusMinutes;
  const targetSeconds = targetMinutes * 60;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setElapsedSeconds((s) => {
        const next = s + 1;
        if (mode === 'focus' && next >= targetSeconds) {
          setRunning(false);
          return targetSeconds;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, targetSeconds]);

  function handleStart() {
    if (!startedAt) setStartedAt(new Date().toISOString());
    if (mode === 'focus' && elapsedSeconds >= targetSeconds) {
      setElapsedSeconds(0);
    }
    setRunning(true);
    setError(null);
  }

  function handlePause() {
    setRunning(false);
  }

  function handleReset() {
    setRunning(false);
    setElapsedSeconds(0);
    setStartedAt(null);
    setError(null);
  }

  async function handleStopAndSave() {
    setRunning(false);
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    setSaving(true);
    const res = await onLogSession(mins, undefined, startedAt ?? undefined);
    setSaving(false);
    if (res.ok) {
      setElapsedSeconds(0);
      setStartedAt(null);
      setError(null);
    } else {
      setError(res.error ?? 'Failed to log session.');
    }
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    const mins = Number(manualMinutes);
    if (!Number.isFinite(mins) || mins < 1 || mins > 1440) {
      setError('Enter between 1 and 1440 minutes.');
      return;
    }
    setSaving(true);
    const res = await onLogSession(Math.round(mins), manualNote.trim() || undefined);
    setSaving(false);
    if (res.ok) {
      setManualNote('');
      setManualOpen(false);
      setError(null);
    } else {
      setError(res.error ?? 'Failed to log manual session.');
    }
  }

  const displaySeconds =
    mode === 'focus' ? Math.max(0, targetSeconds - elapsedSeconds) : elapsedSeconds;
  const focusDone = mode === 'focus' && elapsedSeconds >= targetSeconds;

  return (
    <section className="rounded-2xl border border-border bg-surface p-5" aria-label="Study timer">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                {mode === 'focus' ? 'Focus Timer' : 'Study Stopwatch'}
              </p>
              <div className="inline-flex rounded-lg border border-border bg-surface-elevated p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setElapsedSeconds(0);
                    setMode('focus');
                  }}
                  className={[
                    'rounded-md px-2 py-0.5 font-medium transition-colors',
                    mode === 'focus' ? 'bg-primary text-primary-foreground' : 'text-text-muted',
                  ].join(' ')}
                >
                  Focus
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setElapsedSeconds(0);
                    setMode('stopwatch');
                  }}
                  className={[
                    'rounded-md px-2 py-0.5 font-medium transition-colors',
                    mode === 'stopwatch' ? 'bg-primary text-primary-foreground' : 'text-text-muted',
                  ].join(' ')}
                >
                  Stopwatch
                </button>
              </div>
            </div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono text-lg font-bold text-text">
                {formatSeconds(displaySeconds)}
              </span>
              <span className="text-xs text-text-muted">
                · {totalMinutes} min logged total ({sessions.length} session
                {sessions.length !== 1 ? 's' : ''})
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!running ? (
            <Button
              size="sm"
              leftIcon={<Play className="h-3.5 w-3.5" />}
              onClick={handleStart}
              disabled={saving}
            >
              {elapsedSeconds > 0 && !focusDone ? 'Resume' : 'Start timer'}
            </Button>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Pause className="h-3.5 w-3.5" />}
              onClick={handlePause}
            >
              Pause
            </Button>
          )}
          {elapsedSeconds > 0 ? (
            <>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Square className="h-3.5 w-3.5" />}
                onClick={() => void handleStopAndSave()}
                loading={saving}
              >
                {focusDone ? 'Log completed focus' : 'Stop & log'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={handleReset}
                aria-label="Reset timer"
              >
                Reset
              </Button>
            </>
          ) : null}
          <Button
            size="sm"
            variant="ghost"
            leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
            onClick={() => {
              setManualOpen((v) => !v);
              setError(null);
            }}
          >
            Log manual
          </Button>
        </div>
      </div>

      {mode === 'focus' && !running && elapsedSeconds === 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <span className="text-xs font-medium text-text-muted">Focus duration:</span>
          {FOCUS_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCustomMinutes(String(preset))}
              className={[
                'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                targetMinutes === preset
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-surface-elevated text-text-muted hover:text-text',
              ].join(' ')}
            >
              {preset}m
            </button>
          ))}
          <label className="inline-flex items-center gap-1.5 text-xs text-text-muted">
            <span>Custom:</span>
            <input
              type="number"
              min="1"
              max="240"
              aria-label="Custom focus minutes"
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
              className="w-16 rounded-lg border border-border bg-surface px-2 py-1 text-xs text-text focus:border-primary focus:outline-none"
            />
            <span>min</span>
          </label>
        </div>
      ) : null}

      {manualOpen ? (
        <form
          onSubmit={(e) => void handleManualSubmit(e)}
          className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-end"
          noValidate
        >
          <Input
            label="Minutes"
            type="number"
            min="1"
            max="1440"
            value={manualMinutes}
            onChange={(e) => setManualMinutes(e.target.value)}
            className="w-28"
          />
          <Input
            label="Session note (optional)"
            value={manualNote}
            onChange={(e) => setManualNote(e.target.value)}
            placeholder="e.g. Practised window frame clauses"
            className="flex-1"
          />
          <Button type="submit" size="sm" loading={saving}>
            Save time
          </Button>
        </form>
      ) : null}

      {error ? (
        <p role="alert" className="mt-2 text-xs text-red-500">
          {error}
        </p>
      ) : null}
    </section>
  );
}
