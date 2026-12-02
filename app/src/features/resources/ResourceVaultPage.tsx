import {
  Archive,
  CheckCircle2,
  Compass,
  Edit2,
  ExternalLink,
  Library,
  PlusCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import {
  Badge,
  Button,
  ConfirmDialog,
  Modal,
  SearchBar,
  Select,
  difficultyLabel,
} from '../../components/ui';
import type { Resource } from '../../domain/entities';
import {
  ACCESS_TYPES,
  DIFFICULTY_LEVELS,
  RESOURCE_TYPES,
  VERIFICATION_STATUSES,
} from '../../domain/enums';
import type { ResourceInput } from '../../domain/validation';
import { useResources } from '../../hooks/useResources';
import { useJourneys } from '../../hooks/useJourneys';
import { ResourceForm } from './ResourceForm';
import {
  formatResourceType,
  formatVerificationMeta,
  verificationBadgeVariant,
} from './resourceHelpers';

const TYPE_FILTER_OPTIONS = [
  { value: '', label: 'All types' },
  ...RESOURCE_TYPES.map((t) => ({ value: t, label: formatResourceType(t) })),
];

const ACCESS_FILTER_OPTIONS = [
  { value: '', label: 'All access' },
  ...ACCESS_TYPES.map((a) => ({ value: a, label: a.charAt(0).toUpperCase() + a.slice(1) })),
];

const DIFFICULTY_FILTER_OPTIONS = [
  { value: '', label: 'All levels' },
  ...DIFFICULTY_LEVELS.map((d) => ({ value: d, label: difficultyLabel(d) })),
];

const VERIFICATION_FILTER_OPTIONS = [
  { value: '', label: 'All verification' },
  ...VERIFICATION_STATUSES.map((v) => ({
    value: v,
    label: v.charAt(0).toUpperCase() + v.slice(1),
  })),
];

export function ResourceVaultPage() {
  const {
    resources,
    loading,
    error,
    createResource,
    updateResource,
    verifyResource,
    archiveResource,
  } = useResources();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [accessFilter, setAccessFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [verificationFilter, setVerificationFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [archivingResource, setArchivingResource] = useState<Resource | null>(null);
  const [roadmapTarget, setRoadmapTarget] = useState<Resource | null>(null);
  const [selectedRoadmapId, setSelectedRoadmapId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { journeys } = useJourneys();

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return resources.filter((r) => {
      const matchesSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.provider.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.whyRecommended.toLowerCase().includes(q);
      const matchesType = !typeFilter || r.resourceType === typeFilter;
      const matchesAccess = !accessFilter || r.accessType === accessFilter;
      const matchesDifficulty = !difficultyFilter || r.difficulty === difficultyFilter;
      const matchesVerification =
        !verificationFilter || r.verificationStatus === verificationFilter;
      return (
        matchesSearch && matchesType && matchesAccess && matchesDifficulty && matchesVerification
      );
    });
  }, [resources, search, typeFilter, accessFilter, difficultyFilter, verificationFilter]);

  const hasFilters = Boolean(
    search || typeFilter || accessFilter || difficultyFilter || verificationFilter
  );

  async function handleSubmit(input: ResourceInput) {
    setSubmitting(true);
    setSubmitError(null);
    const res = editingResource
      ? await updateResource(editingResource.id, input)
      : await createResource(input);
    setSubmitting(false);
    if (res.ok) {
      setModalOpen(false);
      setEditingResource(null);
    } else {
      setSubmitError(res.error ?? 'Failed to save resource.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-text">Link Stash</h2>
          <p className="mt-0.5 text-sm text-text-muted">
            Stashed Links ({filtered.length}) with explicit freshness and verification dates.
          </p>
        </div>
        <Button
          leftIcon={<PlusCircle className="h-4 w-4" />}
          onClick={() => {
            setEditingResource(null);
            setSubmitError(null);
            setModalOpen(true);
          }}
        >
          Add resource
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search resources, providers…"
          className="min-w-[220px] flex-1 max-w-sm"
        />
        <Select
          options={TYPE_FILTER_OPTIONS}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by resource type"
          className="w-44"
        />
        <Select
          options={ACCESS_FILTER_OPTIONS}
          value={accessFilter}
          onChange={(e) => setAccessFilter(e.target.value)}
          aria-label="Filter by access type"
          className="w-36"
        />
        <Select
          options={DIFFICULTY_FILTER_OPTIONS}
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          aria-label="Filter by difficulty"
          className="w-36"
        />
        <Select
          options={VERIFICATION_FILTER_OPTIONS}
          value={verificationFilter}
          onChange={(e) => setVerificationFilter(e.target.value)}
          aria-label="Filter by verification status"
          className="w-40"
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-40 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Library className="h-5 w-5" />}
          title={hasFilters ? 'No resources match your filters' : 'No resources yet'}
          description={
            hasFilters
              ? 'Try clearing or adjusting your filters.'
              : 'Add official docs, videos, articles, or courses to your Resource Vault.'
          }
          actions={
            !hasFilters ? (
              <Button
                leftIcon={<PlusCircle className="h-4 w-4" />}
                onClick={() => {
                  setEditingResource(null);
                  setSubmitError(null);
                  setModalOpen(true);
                }}
              >
                Add your first resource
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2" aria-label="Resource list">
          {filtered.map((res) => (
            <li key={res.id}>
              <article className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-start gap-1.5 font-display text-sm font-bold text-text hover:text-primary hover:underline"
                      >
                        <span className="break-words">{res.title}</span>
                        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                      <p className="text-xs text-text-muted">
                        {res.provider} · {formatResourceType(res.resourceType)} ·{' '}
                        <span className="capitalize">{res.accessType}</span> ·{' '}
                        <span className="capitalize">{res.difficulty}</span>
                      </p>
                    </div>
                    <Badge
                      label={formatVerificationMeta(res)}
                      variant={verificationBadgeVariant(res.verificationStatus)}
                    />
                  </div>
                  {res.whyRecommended ? (
                    <p className="text-sm text-text-muted">{res.whyRecommended}</p>
                  ) : res.description ? (
                    <p className="text-sm text-text-muted">{res.description}</p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  {res.verificationStatus !== 'verified' ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                      onClick={() => void verifyResource(res.id)}
                    >
                      Mark verified
                    </Button>
                  ) : null}
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setEditingResource(res);
                      setSubmitError(null);
                      setModalOpen(true);
                    }}
                    aria-label={`Edit ${res.title}`}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Compass className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setSelectedRoadmapId(
                        res.ownerType === 'learningPath' ? res.ownerId : (journeys[0]?.id ?? '')
                      );
                      setRoadmapTarget(res);
                    }}
                    aria-label={`Add ${res.title} to roadmap`}
                  >
                    Roadmap
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Archive className="h-3.5 w-3.5" />}
                    onClick={() => setArchivingResource(res)}
                    aria-label={`Archive ${res.title}`}
                  >
                    Archive
                  </Button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingResource(null);
        }}
        title={editingResource ? `Edit — ${editingResource.title}` : 'Add resource'}
        size="lg"
      >
        <ResourceForm
          ownerType={editingResource?.ownerType ?? 'course'}
          ownerId={editingResource?.ownerId ?? 'vault-standalone'}
          initial={editingResource ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setModalOpen(false);
            setEditingResource(null);
          }}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(archivingResource)}
        onClose={() => setArchivingResource(null)}
        onConfirm={async () => {
          if (!archivingResource) return;
          await archiveResource(archivingResource.id);
          setArchivingResource(null);
        }}
        title={`Archive ${archivingResource?.title ?? 'this resource'}?`}
        description="Archiving removes this resource from the active Resource Vault while preserving its history."
        confirmLabel="Archive resource"
      />

      <Modal
        open={Boolean(roadmapTarget)}
        onClose={() => setRoadmapTarget(null)}
        title={roadmapTarget ? `Add "${roadmapTarget.title}" to Roadmap` : 'Add to Roadmap'}
      >
        {journeys.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-text-muted">
              No active roadmaps yet. Create a roadmap first to link resources to it.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setRoadmapTarget(null)}>
                Close
              </Button>
              <Link
                to="/journeys"
                className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground"
              >
                Go to Roadmaps
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!roadmapTarget || !selectedRoadmapId) return;
              setSubmitting(true);
              void updateResource(roadmapTarget.id, {
                ownerType: 'learningPath',
                ownerId: selectedRoadmapId,
              }).then(() => {
                setSubmitting(false);
                setRoadmapTarget(null);
              });
            }}
            className="space-y-4"
          >
            <Select
              label="Preferred Roadmap"
              value={selectedRoadmapId}
              onChange={(e) => setSelectedRoadmapId(e.target.value)}
              options={journeys.map((j) => ({ value: j.id, label: j.title }))}
            />
            <div className="flex justify-end gap-3 pt-1">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setRoadmapTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" loading={submitting}>
                Save to Roadmap
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
