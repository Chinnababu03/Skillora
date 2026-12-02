import { CheckSquare, ExternalLink, PlusCircle, Trophy } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import { EntityPicker, type EntityTarget } from '../../components/EntityPicker';
import { Badge, Button, Input, Modal, Select, Textarea } from '../../components/ui';
import type { Assessment } from '../../domain/entities';
import { ASSESSMENT_TYPES } from '../../domain/enums';
import type { AssessmentAttemptInput, AssessmentInput } from '../../domain/validation';
import { useAssessments } from '../../hooks/useAssessments';
import { MentorDeskPage } from '../mentor/MentorDeskPage';

const ASSESSMENT_TYPE_OPTIONS = ASSESSMENT_TYPES.map((t) => ({
  value: t,
  label: t
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' '),
}));

function AssessmentForm({
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  onSubmit: (data: AssessmentInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState<EntityTarget>({
    entityType: 'course',
    entityId: 'standalone-assessment',
  });
  const [assessmentType, setAssessmentType] =
    useState<AssessmentInput['assessmentType']>('knowledge-check');
  const [instructions, setInstructions] = useState('');
  const [passThreshold, setPassThreshold] = useState('80');
  const [externalUrl, setExternalUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Assessment title is required.';
    if (externalUrl.trim()) {
      try {
        const parsed = new URL(externalUrl.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          errs.externalUrl = 'URL must start with http:// or https://';
        }
      } catch {
        errs.externalUrl = 'Enter a valid URL.';
      }
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const threshold = Number(passThreshold);
    await onSubmit({
      entityType: target.entityType,
      entityId: target.entityId,
      title: title.trim(),
      assessmentType,
      instructions: instructions.trim(),
      externalUrl: externalUrl.trim() || undefined,
      passThreshold: Number.isFinite(threshold) && threshold >= 0 ? threshold : undefined,
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <Input
        label="Challenge title"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g. BigQuery Window Functions Challenge"
        error={errors.title}
      />
      <EntityPicker
        label="Link to Course, Lesson, or Roadmap"
        value={target}
        onChange={setTarget}
        standaloneId="standalone-assessment"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Type"
          value={assessmentType}
          onChange={(e) => setAssessmentType(e.target.value as AssessmentInput['assessmentType'])}
          options={ASSESSMENT_TYPE_OPTIONS}
        />
        <Input
          label="Pass threshold (%)"
          type="number"
          min="0"
          max="100"
          value={passThreshold}
          onChange={(e) => setPassThreshold(e.target.value)}
        />
      </div>
      <Input
        label="External URL (optional)"
        type="url"
        value={externalUrl}
        onChange={(e) => setExternalUrl(e.target.value)}
        placeholder="https://…"
        error={errors.externalUrl}
      />
      <Textarea
        label="Instructions"
        value={instructions}
        onChange={(e) => setInstructions(e.target.value)}
        placeholder="What you need to demonstrate to pass this challenge."
        rows={3}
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
          Save challenge
        </Button>
      </div>
    </form>
  );
}

function AttemptForm({
  assessment,
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  assessment: Assessment;
  onSubmit: (data: AssessmentAttemptInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [score, setScore] = useState('');
  const [passed, setPassed] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [nextActionsText, setNextActionsText] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericScore = score.trim() === '' ? undefined : Number(score);
    await onSubmit({
      assessmentId: assessment.id,
      score: numericScore !== undefined && Number.isFinite(numericScore) ? numericScore : undefined,
      passed,
      feedback: feedback.trim() || undefined,
      nextActions: nextActionsText
        .split('\n')
        .map((a) => a.trim())
        .filter(Boolean),
      evidenceIds: [],
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Score (%)"
          type="number"
          min="0"
          max="100"
          value={score}
          onChange={(e) => setScore(e.target.value)}
          placeholder="e.g. 88"
        />
        <div className="flex items-end pb-2">
          <label className="inline-flex items-center gap-2 text-sm text-text">
            <input
              type="checkbox"
              checked={passed}
              onChange={(e) => setPassed(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-primary"
            />
            Passed challenge
          </label>
        </div>
      </div>
      <Textarea
        label="Feedback / reflection"
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        placeholder="What went well and what gaps were uncovered?"
        rows={3}
      />
      <Textarea
        label="Next actions"
        value={nextActionsText}
        onChange={(e) => setNextActionsText(e.target.value)}
        placeholder="One follow-up action per line."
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
          Record attempt
        </Button>
      </div>
    </form>
  );
}

export function AssessmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeView = searchParams.get('view') === 'reviews' ? 'reviews' : 'challenges';
  const { items, loading, error, createAssessment, recordAttempt } = useAssessments();
  const [createOpen, setCreateOpen] = useState(false);
  const [attemptTarget, setAttemptTarget] = useState<Assessment | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Evaluation views"
        className="inline-flex rounded-xl border border-border bg-surface p-1 shadow-(--shadow-card)"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'challenges'}
          onClick={() => setSearchParams({ view: 'challenges' })}
          className={[
            'rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors',
            activeView === 'challenges'
              ? 'bg-primary text-primary-foreground'
              : 'text-text-muted hover:text-text',
          ].join(' ')}
        >
          Challenges &amp; Attempts
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'reviews'}
          onClick={() => setSearchParams({ view: 'reviews' })}
          className={[
            'rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors',
            activeView === 'reviews'
              ? 'bg-primary text-primary-foreground'
              : 'text-text-muted hover:text-text',
          ].join(' ')}
        >
          Coach Lab Reviews
        </button>
      </div>

      {activeView === 'reviews' ? (
        <MentorDeskPage />
      ) : (
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-text">
                Challenges &amp; Assessments
              </h2>
              <p className="mt-0.5 text-sm text-text-muted">
                Knowledge checks, practical challenges, and multi-attempt mastery history.
              </p>
            </div>
            <Button
              leftIcon={<PlusCircle className="h-4 w-4" />}
              onClick={() => {
                setSubmitError(null);
                setCreateOpen(true);
              }}
            >
              Add challenge
            </Button>
          </div>

          {error ? (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          ) : null}

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-36 animate-pulse rounded-2xl border border-border bg-surface"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<CheckSquare className="h-5 w-5" />}
              title="No challenges yet"
              description="Create knowledge checks, practical assignments, or oral explanations and log multiple attempts over time."
              actions={
                <Button
                  leftIcon={<PlusCircle className="h-4 w-4" />}
                  onClick={() => {
                    setSubmitError(null);
                    setCreateOpen(true);
                  }}
                >
                  Add your first challenge
                </Button>
              }
            />
          ) : (
            <ul className="space-y-4" aria-label="Assessment list">
              {items.map(({ assessment, attempts }) => {
                const latest = attempts[0] ?? null;
                return (
                  <li key={assessment.id}>
                    <article className="rounded-2xl border border-border bg-surface p-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-bold text-text">
                              {assessment.title}
                            </h3>
                            <Badge label={assessment.assessmentType} />
                            {assessment.passThreshold !== undefined ? (
                              <Badge label={`Pass: ${assessment.passThreshold}%`} />
                            ) : null}
                            {latest ? (
                              <Badge
                                label={latest.passed ? 'Passed' : 'Needs retry'}
                                variant={latest.passed ? 'completed' : 'paused'}
                              />
                            ) : null}
                          </div>
                          {assessment.instructions ? (
                            <p className="text-sm text-text-muted">{assessment.instructions}</p>
                          ) : null}
                          {assessment.externalUrl ? (
                            <a
                              href={assessment.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                            >
                              Open external challenge
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          ) : null}
                        </div>
                        <Button
                          size="sm"
                          variant="secondary"
                          leftIcon={<Trophy className="h-3.5 w-3.5" />}
                          onClick={() => {
                            setSubmitError(null);
                            setAttemptTarget(assessment);
                          }}
                        >
                          Log attempt
                        </Button>
                      </div>

                      {attempts.length > 0 ? (
                        <div className="mt-4 border-t border-border pt-3">
                          <p className="text-xs font-semibold text-text-muted">
                            Attempts ({attempts.length})
                          </p>
                          <ul className="mt-2 space-y-2">
                            {attempts.map((a, idx) => (
                              <li
                                key={a.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-elevated/50 px-3 py-2 text-xs"
                              >
                                <div className="space-y-0.5">
                                  <span className="font-semibold text-text">
                                    Attempt #{attempts.length - idx}
                                  </span>
                                  {a.score !== undefined ? (
                                    <span className="ml-2 text-text-muted">Score: {a.score}%</span>
                                  ) : null}
                                  {a.feedback ? (
                                    <p className="text-text-muted">{a.feedback}</p>
                                  ) : null}
                                </div>
                                <span className="text-text-muted">
                                  {new Date(a.attemptedAt).toLocaleDateString()}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </article>
                  </li>
                );
              })}
            </ul>
          )}

          <Modal
            open={createOpen}
            onClose={() => setCreateOpen(false)}
            title="Add challenge or assessment"
            size="lg"
          >
            <AssessmentForm
              onSubmit={async (input) => {
                setSubmitting(true);
                setSubmitError(null);
                const res = await createAssessment(input);
                setSubmitting(false);
                if (res.ok) setCreateOpen(false);
                else setSubmitError(res.error ?? 'Failed to save challenge.');
              }}
              onCancel={() => setCreateOpen(false)}
              submitting={submitting}
              submitError={submitError}
            />
          </Modal>

          <Modal
            open={Boolean(attemptTarget)}
            onClose={() => setAttemptTarget(null)}
            title={attemptTarget ? `Log attempt — ${attemptTarget.title}` : 'Log attempt'}
          >
            {attemptTarget ? (
              <AttemptForm
                assessment={attemptTarget}
                onSubmit={async (input) => {
                  setSubmitting(true);
                  setSubmitError(null);
                  const res = await recordAttempt(input);
                  setSubmitting(false);
                  if (res.ok) setAttemptTarget(null);
                  else setSubmitError(res.error ?? 'Failed to record attempt.');
                }}
                onCancel={() => setAttemptTarget(null)}
                submitting={submitting}
                submitError={submitError}
              />
            ) : null}
          </Modal>
        </>
      )}
    </div>
  );
}
