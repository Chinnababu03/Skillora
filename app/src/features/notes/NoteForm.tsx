import { useState } from 'react';
import { Button, Input, Textarea } from '../../components/ui';
import type { Note } from '../../domain/entities';
import type { EntityType } from '../../domain/enums';
import type { NoteInput } from '../../domain/validation';

interface NoteFormProps {
  entityType: EntityType;
  entityId: string;
  initial?: Note;
  onSubmit: (data: NoteInput) => Promise<void>;
  onCancel: () => void;
  submitting: boolean;
  submitError: string | null;
}

export function NoteForm({
  entityType,
  entityId,
  initial,
  onSubmit,
  onCancel,
  submitting,
  submitError,
}: NoteFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [body, setBody] = useState(initial?.body ?? '');
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(', '));
  const [pinned, setPinned] = useState(initial?.pinned ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) {
      setErrors({ body: 'Note content is required.' });
      return;
    }
    setErrors({});
    await onSubmit({
      entityType: initial?.entityType ?? entityType,
      entityId: initial?.entityId ?? entityId,
      title: title.trim() || undefined,
      body: body.trim(),
      format: 'markdown',
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      pinned,
    });
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      <Input
        label="Title (optional)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g. Key takeaway on ROWS BETWEEN"
      />
      <Textarea
        label="Note"
        required
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write your notes, mental models, code snippets, or open questions…"
        rows={5}
        error={errors.body}
      />
      <Input
        label="Tags"
        value={tagsText}
        onChange={(e) => setTagsText(e.target.value)}
        placeholder="e.g. sql, window-functions, gotcha"
        hint="Comma-separated tags."
      />
      <label className="inline-flex items-center gap-2 text-sm text-text">
        <input
          type="checkbox"
          checked={pinned}
          onChange={(e) => setPinned(e.target.checked)}
          className="h-4 w-4 rounded border-border accent-primary"
        />
        Pin this note to the top
      </label>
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
          Save note
        </Button>
      </div>
    </form>
  );
}
