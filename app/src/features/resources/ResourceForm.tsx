import { useState } from 'react';
import { Button, Input, Select, Textarea, difficultyLabel } from '../../components/ui';
import {
  ACCESS_TYPES,
  DIFFICULTY_LEVELS,
  RESOURCE_TYPES,
  VERIFICATION_STATUSES,
  type EntityType,
} from '../../domain/enums';
import type { ResourceInput } from '../../domain/validation';
import { formatResourceType } from './resourceHelpers';

const RESOURCE_TYPE_OPTIONS = RESOURCE_TYPES.map((t) => ({
  value: t,
  label: formatResourceType(t),
}));

const ACCESS_TYPE_OPTIONS = ACCESS_TYPES.map((a) => ({
  value: a,
  label: a.charAt(0).toUpperCase() + a.slice(1),
}));

const DIFFICULTY_OPTIONS = DIFFICULTY_LEVELS.map((d) => ({
  value: d,
  label: difficultyLabel(d),
}));

const VERIFICATION_OPTIONS = VERIFICATION_STATUSES.map((v) => ({
  value: v,
  label: v.charAt(0).toUpperCase() + v.slice(1),
}));

export function ResourceForm({
  ownerType,
  ownerId,
  initial,
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  ownerType: EntityType;
  ownerId: string;
  initial?: Partial<ResourceInput>;
  onSubmit: (data: ResourceInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [provider, setProvider] = useState(initial?.provider ?? '');
  const [resourceType, setResourceType] = useState<ResourceInput['resourceType']>(
    initial?.resourceType ?? 'official-documentation'
  );
  const [accessType, setAccessType] = useState<ResourceInput['accessType']>(
    initial?.accessType ?? 'free'
  );
  const [difficulty, setDifficulty] = useState<ResourceInput['difficulty']>(
    initial?.difficulty ?? 'beginner'
  );
  const [verificationStatus, setVerificationStatus] = useState<ResourceInput['verificationStatus']>(
    initial?.verificationStatus ?? 'unverified'
  );
  const [whyRecommended, setWhyRecommended] = useState(initial?.whyRecommended ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Resource title is required.';
    if (!url.trim()) e.url = 'URL is required.';
    else {
      try {
        const parsed = new URL(url.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          e.url = 'URL must start with http:// or https://';
        }
      } catch {
        e.url = 'Enter a valid URL (e.g. https://cloud.google.com/bigquery/docs).';
      }
    }
    if (!provider.trim()) e.provider = 'Provider is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    const now = new Date().toISOString();
    await onSubmit({
      ownerType: initial?.ownerType ?? ownerType,
      ownerId: initial?.ownerId ?? ownerId,
      title: title.trim(),
      url: url.trim(),
      provider: provider.trim(),
      resourceType,
      accessType,
      difficulty,
      language: initial?.language ?? 'en',
      description: description.trim(),
      whyRecommended: whyRecommended.trim(),
      verificationStatus,
      lastVerifiedAt:
        verificationStatus === 'verified'
          ? (initial?.lastVerifiedAt ?? now)
          : initial?.lastVerifiedAt,
      sortOrder: initial?.sortOrder ?? 0,
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <Input
        label="Resource title"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g. BigQuery Window Functions Reference"
        error={errors.title}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="URL"
          required
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://…"
          error={errors.url}
        />
        <Input
          label="Provider"
          required
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
          placeholder="e.g. Google Cloud, MDN, YouTube"
          error={errors.provider}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Resource type"
          value={resourceType}
          onChange={(e) => setResourceType(e.target.value as ResourceInput['resourceType'])}
          options={RESOURCE_TYPE_OPTIONS}
        />
        <Select
          label="Access"
          value={accessType}
          onChange={(e) => setAccessType(e.target.value as ResourceInput['accessType'])}
          options={ACCESS_TYPE_OPTIONS}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Difficulty"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as ResourceInput['difficulty'])}
          options={DIFFICULTY_OPTIONS}
        />
        <Select
          label="Verification status"
          value={verificationStatus}
          onChange={(e) =>
            setVerificationStatus(e.target.value as ResourceInput['verificationStatus'])
          }
          options={VERIFICATION_OPTIONS}
        />
      </div>
      <Textarea
        label="Why recommended"
        value={whyRecommended}
        onChange={(e) => setWhyRecommended(e.target.value)}
        placeholder="Why this resource helps with this skill or lesson."
        rows={2}
      />
      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Optional notes about coverage or prerequisites."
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
          Save resource
        </Button>
      </div>
    </form>
  );
}
