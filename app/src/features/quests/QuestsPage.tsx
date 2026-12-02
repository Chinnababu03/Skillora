import { Archive, Award, FolderKanban, PlusCircle, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '../../components/EmptyState';
import { Badge, Button, ConfirmDialog, Input, Modal, Select, Textarea } from '../../components/ui';
import type { Skill } from '../../domain/entities';
import { PROFICIENCY_LEVELS, REVIEWER_TYPES } from '../../domain/enums';
import type { SkillAssessmentInput, SkillInput } from '../../domain/validation';
import { useSkills } from '../../hooks/useSkills';

const PROFICIENCY_OPTIONS = PROFICIENCY_LEVELS.map((p) => ({
  value: p,
  label: p.charAt(0).toUpperCase() + p.slice(1),
}));

const REVIEWER_OPTIONS = REVIEWER_TYPES.map((r) => ({
  value: r,
  label: r === 'external-tool' ? 'External tool' : r.charAt(0).toUpperCase() + r.slice(1),
}));

function SkillForm({
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  onSubmit: (data: SkillInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setErrors({ name: 'Skill name is required.' });
      return;
    }
    setErrors({});
    await onSubmit({
      name: name.trim(),
      category: category.trim() || undefined,
      description: description.trim(),
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <Input
        label="Skill name"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Analytical SQL"
        error={errors.name}
      />
      <Input
        label="Category (optional)"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        placeholder="e.g. Data Engineering, System Design"
      />
      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What proficiency in this skill looks like."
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
          Save skill
        </Button>
      </div>
    </form>
  );
}

function SkillProficiencyForm({
  skill,
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  skill: Skill;
  onSubmit: (data: SkillAssessmentInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [proficiencyLevel, setProficiencyLevel] =
    useState<SkillAssessmentInput['proficiencyLevel']>('developing');
  const [reviewerType, setReviewerType] = useState<SkillAssessmentInput['reviewerType']>('self');
  const [notes, setNotes] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit({
      skillId: skill.id,
      proficiencyLevel,
      reviewerType,
      evidenceIds: [],
      notes: notes.trim() || undefined,
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Proficiency level"
          value={proficiencyLevel}
          onChange={(e) =>
            setProficiencyLevel(e.target.value as SkillAssessmentInput['proficiencyLevel'])
          }
          options={PROFICIENCY_OPTIONS}
        />
        <Select
          label="Assessed by"
          value={reviewerType}
          onChange={(e) => setReviewerType(e.target.value as SkillAssessmentInput['reviewerType'])}
          options={REVIEWER_OPTIONS}
        />
      </div>
      <Textarea
        label="Evidence & notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="What evidence or practice supports this rating?"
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
          Save assessment
        </Button>
      </div>
    </form>
  );
}

export function QuestsPage() {
  const { skills, loading, error, createSkill, archiveSkill, recordSkillAssessment } = useSkills();
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [assessTarget, setAssessTarget] = useState<Skill | null>(null);
  const [archivingSkill, setArchivingSkill] = useState<Skill | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-text">Skills &amp; Proficiency</h2>
          <p className="mt-0.5 text-sm text-text-muted">
            Track real skill proficiency separately from course completion.
          </p>
        </div>
        <Button
          leftIcon={<PlusCircle className="h-4 w-4" />}
          onClick={() => {
            setSubmitError(null);
            setSkillModalOpen(true);
          }}
        >
          Add skill
        </Button>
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
              className="h-36 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
      ) : skills.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-5 w-5" />}
          title="No skills tracked yet"
          description="Add skills you are building and record evidence-backed proficiency checkpoints over time."
          actions={
            <Button
              leftIcon={<PlusCircle className="h-4 w-4" />}
              onClick={() => {
                setSubmitError(null);
                setSkillModalOpen(true);
              }}
            >
              Add your first skill
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Skill list">
          {skills.map(({ skill, latest, assessments }) => (
            <li key={skill.id}>
              <article className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Award className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-display text-sm font-bold text-text">{skill.name}</h3>
                        {skill.category ? (
                          <p className="text-xs text-text-muted">{skill.category}</p>
                        ) : null}
                      </div>
                    </div>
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
                  </div>
                  {skill.description ? (
                    <p className="text-sm text-text-muted">{skill.description}</p>
                  ) : null}
                  {latest ? (
                    <p className="text-xs text-text-muted">
                      Last assessed {new Date(latest.assessedAt).toLocaleDateString()} (
                      {latest.reviewerType}) · {assessments.length} checkpoint
                      {assessments.length !== 1 ? 's' : ''}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<TrendingUp className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setSubmitError(null);
                      setAssessTarget(skill);
                    }}
                  >
                    Assess
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Archive className="h-3.5 w-3.5" />}
                    onClick={() => setArchivingSkill(skill)}
                    aria-label={`Archive ${skill.name}`}
                  >
                    Archive
                  </Button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      <Modal open={skillModalOpen} onClose={() => setSkillModalOpen(false)} title="Add skill">
        <SkillForm
          onSubmit={async (input) => {
            setSubmitting(true);
            setSubmitError(null);
            const res = await createSkill(input);
            setSubmitting(false);
            if (res.ok) setSkillModalOpen(false);
            else setSubmitError(res.error ?? 'Failed to add skill.');
          }}
          onCancel={() => setSkillModalOpen(false)}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <Modal
        open={Boolean(assessTarget)}
        onClose={() => setAssessTarget(null)}
        title={assessTarget ? `Assess skill — ${assessTarget.name}` : 'Assess skill'}
      >
        {assessTarget ? (
          <SkillProficiencyForm
            skill={assessTarget}
            onSubmit={async (input) => {
              setSubmitting(true);
              setSubmitError(null);
              const res = await recordSkillAssessment(input);
              setSubmitting(false);
              if (res.ok) setAssessTarget(null);
              else setSubmitError(res.error ?? 'Failed to record assessment.');
            }}
            onCancel={() => setAssessTarget(null)}
            submitting={submitting}
            submitError={submitError}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(archivingSkill)}
        onClose={() => setArchivingSkill(null)}
        onConfirm={async () => {
          if (!archivingSkill) return;
          await archiveSkill(archivingSkill.id);
          setArchivingSkill(null);
        }}
        title={`Archive ${archivingSkill?.name ?? 'this skill'}?`}
        description="Archiving removes this skill from active lists while preserving its proficiency history."
        confirmLabel="Archive skill"
      />
    </div>
  );
}
