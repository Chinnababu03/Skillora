import { Bot, MessageSquareQuote, PlusCircle, User, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '../../components/EmptyState';
import { Badge, Button, Input, Modal, Select, Textarea } from '../../components/ui';
import type { BadgeVariant } from '../../components/ui/badgeHelpers';
import { ENTITY_TYPES, REVIEWER_TYPES, type ReviewerType } from '../../domain/enums';
import type { MentorReviewInput } from '../../domain/validation';
import { useMentorReviews } from '../../hooks/useMentorReviews';

const RUBRIC_DIMENSIONS = ['Clarity', 'Accuracy', 'Depth', 'Practice'] as const;

const REVIEWER_OPTIONS = REVIEWER_TYPES.map((r) => ({
  value: r,
  label:
    r === 'self'
      ? 'Self-review (learner reflection)'
      : r === 'human'
        ? 'Human mentor / peer review'
        : 'External tool / automated check',
}));

const ENTITY_OPTIONS = ENTITY_TYPES.map((t) => ({
  value: t,
  label: t.charAt(0).toUpperCase() + t.slice(1),
}));

function reviewerMeta(type: ReviewerType): {
  label: string;
  variant: BadgeVariant;
  icon: typeof User;
} {
  if (type === 'human') {
    return { label: 'Human Mentor Review', variant: 'completed', icon: UserCheck };
  }
  if (type === 'external-tool') {
    return { label: 'External Tool Feedback', variant: 'draft', icon: Bot };
  }
  return { label: 'Self-Review', variant: 'paused', icon: User };
}

function MentorReviewForm({
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  onSubmit: (data: MentorReviewInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [entityType, setEntityType] = useState<MentorReviewInput['entityType']>('lesson');
  const [entityId, setEntityId] = useState('general-work');
  const [reviewerType, setReviewerType] = useState<ReviewerType>('self');
  const [reviewerName, setReviewerName] = useState('');
  const [scores, setScores] = useState<Record<string, number>>({
    Clarity: 4,
    Accuracy: 4,
    Depth: 3,
    Practice: 4,
  });
  const [strengthsText, setStrengthsText] = useState('');
  const [gapsText, setGapsText] = useState('');
  const [actionsText, setActionsText] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const splitLines = (s: string) =>
      s
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);

    await onSubmit({
      entityType,
      entityId: entityId.trim() || 'general-work',
      reviewerType,
      reviewerName: reviewerName.trim() || undefined,
      rubricScores: scores,
      strengths: splitLines(strengthsText),
      gaps: splitLines(gapsText),
      actions: splitLines(actionsText),
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Reviewer type"
          value={reviewerType}
          onChange={(e) => setReviewerType(e.target.value as ReviewerType)}
          options={REVIEWER_OPTIONS}
        />
        <Input
          label={reviewerType === 'human' ? 'Mentor / reviewer name' : 'Source / label (optional)'}
          value={reviewerName}
          onChange={(e) => setReviewerName(e.target.value)}
          placeholder={
            reviewerType === 'human'
              ? 'e.g. Alex Rivera'
              : reviewerType === 'external-tool'
                ? 'e.g. BigQuery Dry Run'
                : 'e.g. Weekly self-check'
          }
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Work type"
          value={entityType}
          onChange={(e) => setEntityType(e.target.value as MentorReviewInput['entityType'])}
          options={ENTITY_OPTIONS}
        />
        <Input
          label="Subject / reference"
          value={entityId}
          onChange={(e) => setEntityId(e.target.value)}
          placeholder="e.g. sql-window-functions"
        />
      </div>

      <fieldset className="rounded-xl border border-border p-3">
        <legend className="px-1 text-xs font-semibold text-text-muted">
          Rubric scores (1 = emerging, 5 = exemplary)
        </legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {RUBRIC_DIMENSIONS.map((dim) => (
            <label key={dim} className="flex items-center justify-between gap-2 text-sm text-text">
              <span>{dim}</span>
              <select
                aria-label={`${dim} score`}
                value={scores[dim]}
                onChange={(e) => setScores((prev) => ({ ...prev, [dim]: Number(e.target.value) }))}
                className="rounded-lg border border-border bg-surface px-2.5 py-1 text-sm text-text"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} / 5
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </fieldset>

      <Textarea
        label="Strengths"
        value={strengthsText}
        onChange={(e) => setStrengthsText(e.target.value)}
        placeholder="One strength per line."
        rows={2}
      />
      <Textarea
        label="Gaps / blind spots"
        value={gapsText}
        onChange={(e) => setGapsText(e.target.value)}
        placeholder="One gap per line."
        rows={2}
      />
      <Textarea
        label="Next actions"
        value={actionsText}
        onChange={(e) => setActionsText(e.target.value)}
        placeholder="One concrete follow-up action per line."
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
          Save review
        </Button>
      </div>
    </form>
  );
}

export function MentorDeskPage() {
  const { reviews, loading, error, createReview } = useMentorReviews();
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-text">Coach Lab</h2>
          <p className="mt-0.5 text-sm text-text-muted">
            Structured rubric reviews clearly separating self-reflection, human mentor feedback, and
            external tool checks.
          </p>
        </div>
        <Button
          leftIcon={<PlusCircle className="h-4 w-4" />}
          onClick={() => {
            setSubmitError(null);
            setModalOpen(true);
          }}
        >
          New review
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
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<MessageSquareQuote className="h-5 w-5" />}
          title="No reviews yet"
          description="Log a rubric-based self-review, record feedback from a human mentor, or capture external tool output."
          actions={
            <Button
              leftIcon={<PlusCircle className="h-4 w-4" />}
              onClick={() => {
                setSubmitError(null);
                setModalOpen(true);
              }}
            >
              Record your first review
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4" aria-label="Mentor reviews list">
          {reviews.map((review) => {
            const meta = reviewerMeta(review.reviewerType);
            const Icon = meta.icon;
            return (
              <li key={review.id}>
                <article className="rounded-2xl border border-border bg-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge label={meta.label} variant={meta.variant} />
                          <span className="text-xs text-text-muted capitalize">
                            {review.entityType}: {review.entityId}
                          </span>
                        </div>
                        {review.reviewerName ? (
                          <p className="mt-0.5 text-xs font-medium text-text">
                            Reviewer: {review.reviewerName}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <span className="text-xs text-text-muted">
                      {new Date(review.reviewedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {Object.entries(review.rubricScores).map(([dim, val]) => (
                      <span
                        key={dim}
                        className="rounded-lg border border-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-text"
                      >
                        {dim}: {val}/5
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {review.strengths.length > 0 ? (
                      <div>
                        <p className="text-xs font-semibold text-text-muted">Strengths</p>
                        <ul className="mt-1 space-y-0.5 text-xs text-text">
                          {review.strengths.map((s) => (
                            <li key={s}>+ {s}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {review.gaps.length > 0 ? (
                      <div>
                        <p className="text-xs font-semibold text-text-muted">Gaps</p>
                        <ul className="mt-1 space-y-0.5 text-xs text-text">
                          {review.gaps.map((g) => (
                            <li key={g}>• {g}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {review.actions.length > 0 ? (
                      <div>
                        <p className="text-xs font-semibold text-text-muted">Next actions</p>
                        <ul className="mt-1 space-y-0.5 text-xs text-text">
                          {review.actions.map((a) => (
                            <li key={a}>→ {a}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New Mentor Desk review"
        description="Explicitly choose whether this is a self-review, human mentor review, or external tool check."
        size="lg"
      >
        <MentorReviewForm
          onSubmit={async (input) => {
            setSubmitting(true);
            setSubmitError(null);
            const res = await createReview(input);
            setSubmitting(false);
            if (res.ok) setModalOpen(false);
            else setSubmitError(res.error ?? 'Failed to save review.');
          }}
          onCancel={() => setModalOpen(false)}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>
    </div>
  );
}
