import { Archive, Edit2, FileText, Pin, PlusCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '../../components/EmptyState';
import { Button, ConfirmDialog, Modal, SearchBar } from '../../components/ui';
import type { Note } from '../../domain/entities';
import type { NoteInput } from '../../domain/validation';
import { useNotes } from '../../hooks/useNotes';
import { NoteForm } from './NoteForm';

export function NotesPage() {
  const { notes, loading, error, createNote, updateNote, archiveNote } = useNotes();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [archivingNote, setArchivingNote] = useState<Note | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return notes.filter(
      (n) =>
        !q ||
        (n.title ?? '').toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [notes, search]);

  async function handleSubmit(input: NoteInput) {
    setSubmitting(true);
    setSubmitError(null);
    const res = editingNote ? await updateNote(editingNote.id, input) : await createNote(input);
    setSubmitting(false);
    if (res.ok) {
      setModalOpen(false);
      setEditingNote(null);
    } else {
      setSubmitError(res.error ?? 'Failed to save note.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-text">Field Notes</h2>
          <p className="mt-0.5 text-sm text-text-muted">
            All study notes, mental models, and tagged takeaways across your workspace.
          </p>
        </div>
        <Button
          leftIcon={<PlusCircle className="h-4 w-4" />}
          onClick={() => {
            setEditingNote(null);
            setSubmitError(null);
            setModalOpen(true);
          }}
        >
          Add note
        </Button>
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search notes or tags…"
        className="max-w-sm"
      />

      {error ? (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title={search ? 'No notes match your search' : 'No notes yet'}
          description={
            search
              ? 'Try another keyword or tag.'
              : 'Add a note here or directly inside any lesson workspace.'
          }
          actions={
            !search ? (
              <Button
                leftIcon={<PlusCircle className="h-4 w-4" />}
                onClick={() => {
                  setEditingNote(null);
                  setSubmitError(null);
                  setModalOpen(true);
                }}
              >
                Write your first note
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2" aria-label="Notes list">
          {filtered.map((note) => (
            <li key={note.id}>
              <article className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {note.pinned ? (
                      <Pin className="h-3.5 w-3.5 text-primary" aria-label="Pinned" />
                    ) : null}
                    <h3 className="font-display text-sm font-bold text-text">
                      {note.title || 'Untitled note'}
                    </h3>
                  </div>
                  <p className="line-clamp-4 whitespace-pre-wrap text-sm text-text-muted">
                    {note.body}
                  </p>
                  {note.tags.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {note.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-border bg-surface-elevated px-2 py-0.5 text-xs text-text-muted"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="flex items-center gap-2 border-t border-border pt-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setEditingNote(note);
                      setSubmitError(null);
                      setModalOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Archive className="h-3.5 w-3.5" />}
                    onClick={() => setArchivingNote(note)}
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
          setEditingNote(null);
        }}
        title={editingNote ? 'Edit note' : 'Add note'}
        size="lg"
      >
        <NoteForm
          entityType="course"
          entityId="standalone-notes"
          initial={editingNote ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setModalOpen(false);
            setEditingNote(null);
          }}
          submitting={submitting}
          submitError={submitError}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(archivingNote)}
        onClose={() => setArchivingNote(null)}
        onConfirm={async () => {
          if (!archivingNote) return;
          await archiveNote(archivingNote.id);
          setArchivingNote(null);
        }}
        title="Archive this note?"
        description="Archiving hides this note from active lists while preserving it in storage."
        confirmLabel="Archive note"
      />
    </div>
  );
}
