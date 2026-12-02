import { Briefcase, ChevronRight, Edit2, PlusCircle, Archive } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../../components/EmptyState';
import {
  Badge,
  Button,
  ConfirmDialog,
  Input,
  Modal,
  SearchBar,
  Select,
  statusToBadgeVariant,
  Textarea,
} from '../../components/ui';
import { useRoles } from '../../hooks/useRoles';
import type { Role } from '../../domain/entities';
import type { RoleInput } from '../../domain/validation';
import { CONTENT_STATUSES } from '../../domain/enums';

const STATUS_OPTIONS = CONTENT_STATUSES.filter((s) => s !== 'completed').map((s) => ({
  value: s,
  label: s.charAt(0).toUpperCase() + s.slice(1),
}));

function RoleForm({
  initial,
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: {
  initial?: Partial<RoleInput>;
  onSubmit: (data: RoleInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [targetLevel, setTargetLevel] = useState(initial?.targetLevel ?? '');
  const [status, setStatus] = useState<RoleInput['status']>(initial?.status ?? 'active');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Role name is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit({
      name: name.trim(),
      description: description.trim(),
      targetLevel: targetLevel.trim() || undefined,
      status,
      competencyIds: initial?.competencyIds ?? [],
      iconKey: initial?.iconKey ?? 'briefcase',
      colorKey: initial?.colorKey ?? 'purple',
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <Input
        label="Role name"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Data Engineer"
        error={errors.name}
      />
      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What this role does and what it encompasses."
        rows={3}
      />
      <Input
        label="Target level"
        value={targetLevel}
        onChange={(e) => setTargetLevel(e.target.value)}
        placeholder="e.g. Mid-level, Senior, Principal"
        hint="Optional — describes the seniority you are working toward."
      />
      <Select
        label="Status"
        value={status}
        onChange={(e) => setStatus(e.target.value as RoleInput['status'])}
        options={STATUS_OPTIONS}
      />
      {submitError ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-800 dark:bg-red-950 dark:text-red-400"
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
          Save role
        </Button>
      </div>
    </form>
  );
}

function RoleCard({
  role,
  onEdit,
  onArchive,
}: {
  role: Role;
  onEdit: (role: Role) => void;
  onArchive: (role: Role) => void;
}) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <Briefcase className="h-4 w-4 text-primary" aria-hidden="true" />
          </span>
          <Link
            to={`/roles/${role.id}`}
            className="truncate font-display text-sm font-bold text-text hover:text-primary hover:underline"
          >
            {role.name}
          </Link>
        </div>
        <Badge label={role.status} variant={statusToBadgeVariant(role.status)} />
      </div>
      {role.description ? (
        <p className="line-clamp-2 text-sm leading-relaxed text-text-muted">{role.description}</p>
      ) : null}
      {role.targetLevel ? (
        <p className="text-xs text-text-muted">
          <span className="font-medium">Target:</span> {role.targetLevel}
        </p>
      ) : null}
      <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Edit2 className="h-3.5 w-3.5" />}
            onClick={() => onEdit(role)}
            aria-label={`Edit ${role.name}`}
          >
            Edit
          </Button>
          {role.status !== 'archived' ? (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Archive className="h-3.5 w-3.5" />}
              onClick={() => onArchive(role)}
              aria-label={`Archive ${role.name}`}
            >
              Archive
            </Button>
          ) : null}
        </div>
        <Link
          to={`/roles/${role.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          Skill Gap Map
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function RolesPage() {
  const { roles, loading, error, createRole, updateRole, archiveRole } = useRoles();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [archivingRole, setArchivingRole] = useState<Role | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [archiving, setArchiving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return roles.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.targetLevel ?? '').toLowerCase().includes(q)
    );
  }, [roles, search]);

  function openCreate() {
    setEditingRole(null);
    setSubmitError(null);
    setModalOpen(true);
  }

  function openEdit(role: Role) {
    setEditingRole(role);
    setSubmitError(null);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingRole(null);
    setSubmitError(null);
  }

  async function handleSubmit(input: RoleInput) {
    setSubmitting(true);
    setSubmitError(null);
    const result = editingRole ? await updateRole(editingRole.id, input) : await createRole(input);
    setSubmitting(false);
    if (result.ok) {
      closeModal();
    } else {
      setSubmitError(result.error ?? 'An error occurred.');
    }
  }

  async function handleArchiveConfirm() {
    if (!archivingRole) return;
    setArchiving(true);
    await archiveRole(archivingRole.id);
    setArchiving(false);
    setArchivingRole(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-text">Roles</h2>
          <p className="mt-0.5 text-sm text-text-muted">
            Career destinations and skill contexts you are building toward.
          </p>
        </div>
        <Button leftIcon={<PlusCircle className="h-4 w-4" />} onClick={openCreate}>
          Add role
        </Button>
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search roles…"
        className="max-w-sm"
      />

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
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-5 w-5" />}
          title={search ? 'No roles match your search' : 'No roles yet'}
          description={
            search
              ? 'Try a different search term or clear the filter.'
              : 'Add your first role to describe a career destination or skill context. Skillora supports any role — no catalogue required.'
          }
          actions={
            !search ? (
              <Button leftIcon={<PlusCircle className="h-4 w-4" />} onClick={openCreate}>
                Add your first role
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Role list">
          {filtered.map((role) => (
            <li key={role.id}>
              <RoleCard role={role} onEdit={openEdit} onArchive={setArchivingRole} />
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingRole ? `Edit — ${editingRole.name}` : 'Add a new role'}
        description={
          editingRole
            ? "Update this role's name, description, and target level."
            : 'Roles represent career destinations or skill contexts. They are not required — journeys can be standalone.'
        }
      >
        <RoleForm
          initial={editingRole ?? undefined}
          onSubmit={handleSubmit}
          onCancel={closeModal}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(archivingRole)}
        onClose={() => setArchivingRole(null)}
        onConfirm={handleArchiveConfirm}
        title={`Archive ${archivingRole?.name ?? 'this role'}?`}
        description="Archiving removes the role from active lists but preserves its linked journeys and all history. You can restore it later."
        confirmLabel="Archive role"
        loading={archiving}
      />
    </div>
  );
}
