import {
  Award,
  BookOpen,
  Briefcase,
  CheckSquare,
  ChevronDown,
  Compass,
  FileText,
  Library,
  MessageSquareQuote,
  Plus,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

const CREATE_ITEMS = [
  { label: 'Journey', to: '/journeys', icon: Compass },
  { label: 'Role', to: '/roles', icon: Briefcase },
  { label: 'Course', to: '/courses', icon: BookOpen },
  { label: 'Resource', to: '/resources', icon: Library },
  { label: 'Skill', to: '/skills', icon: Award },
  { label: 'Challenge / Assessment', to: '/assessments', icon: CheckSquare },
  { label: 'Mentor Review', to: '/mentor', icon: MessageSquareQuote },
  { label: 'Note', to: '/notes', icon: FileText },
] as const;

export function CreateMenu() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-xs transition-all duration-150 hover:bg-primary-hover active:scale-[0.98] sm:text-sm"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Create</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Create content"
          className="absolute right-0 z-40 mt-2 w-56 rounded-2xl border border-border bg-surface p-1.5 shadow-xl animate-(--animate-slide-up)"
        >
          {CREATE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.to}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  void navigate(item.to);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-text transition-colors hover:bg-surface-elevated"
              >
                <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
