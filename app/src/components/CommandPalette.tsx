import { ArrowRight, BookOpen, Compass, FileText, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ALL_NAV_ITEMS } from '../app/navigation';
import { useDatabase } from '../data/db/databaseContext';

interface SearchResultItem {
  id: string;
  label: string;
  subtitle: string;
  path: string;
  kind: 'page' | 'journey' | 'course' | 'lesson' | 'note';
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { db } = useDatabase();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [dynamicItems, setDynamicItems] = useState<SearchResultItem[]>([]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open || !db) return;
    let cancelled = false;
    async function load() {
      const [journeys, courses, lessons, notes] = await Promise.all([
        db!.learningPaths.filter((j) => !j.archivedAt).toArray(),
        db!.courses.filter((c) => !c.archivedAt).toArray(),
        db!.lessons.filter((l) => !l.archivedAt).toArray(),
        db!.notes.filter((n) => !n.archivedAt).toArray(),
      ]);
      if (cancelled) return;
      const items: SearchResultItem[] = [
        ...journeys.map((j) => ({
          id: `j-${j.id}`,
          label: j.title,
          subtitle: 'Journey',
          path: '/journeys',
          kind: 'journey' as const,
        })),
        ...courses.map((c) => ({
          id: `c-${c.id}`,
          label: c.title,
          subtitle: 'Course',
          path: `/courses/${c.id}`,
          kind: 'course' as const,
        })),
        ...lessons.map((l) => ({
          id: `l-${l.id}`,
          label: l.title,
          subtitle: 'Lesson',
          path: `/lessons/${l.id}`,
          kind: 'lesson' as const,
        })),
        ...notes.slice(0, 20).map((n) => ({
          id: `n-${n.id}`,
          label: n.title || n.body.slice(0, 50),
          subtitle: 'Note',
          path: '/notes',
          kind: 'note' as const,
        })),
      ];
      setDynamicItems(items);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [open, db]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const navItems: SearchResultItem[] = ALL_NAV_ITEMS.map((item) => ({
      id: `nav-${item.path}`,
      label: item.label,
      subtitle: item.description,
      path: item.path,
      kind: 'page',
    }));

    const combined = [...navItems, ...dynamicItems];
    if (!q) return combined.slice(0, 10);
    return combined
      .filter(
        (item) => item.label.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [query, dynamicItems]);

  if (!open) return null;

  function selectItem(path: string) {
    onClose();
    void navigate(path);
  }

  function renderIcon(kind: SearchResultItem['kind']) {
    if (kind === 'journey') return <Compass className="h-4 w-4 text-primary" aria-hidden="true" />;
    if (kind === 'course' || kind === 'lesson')
      return <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />;
    if (kind === 'note') return <FileText className="h-4 w-4 text-primary" aria-hidden="true" />;
    return <ArrowRight className="h-4 w-4 text-text-muted" aria-hidden="true" />;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <button
        type="button"
        aria-label="Close command palette"
        onClick={onClose}
        className="fixed inset-0 bg-navy/60 backdrop-blur-xs"
      />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl animate-(--animate-slide-up)">
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && results[0]) {
                e.preventDefault();
                selectItem(results[0].path);
              }
            }}
            placeholder="Jump to a page, course, lesson, or note…"
            className="w-full bg-transparent text-sm text-text placeholder:text-text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1 text-text-muted hover:bg-surface-elevated hover:text-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto p-2" role="listbox" aria-label="Search results">
          {results.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-text-muted">
              No matching pages, courses, or notes.
            </li>
          ) : (
            results.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => selectItem(item.path)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-surface-elevated"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {renderIcon(item.kind)}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-text">{item.label}</p>
                      <p className="truncate text-xs text-text-muted">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-text-muted capitalize">{item.kind}</span>
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-border bg-surface-elevated/60 px-4 py-2 text-xs text-text-muted">
          <span>Press Enter to open top result</span>
          <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-[11px]">
            Esc
          </kbd>
        </div>
      </div>
    </div>
  );
}
