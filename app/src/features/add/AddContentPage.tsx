import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckSquare,
  Compass,
  FileText,
  FolderKanban,
  Library,
  MessageSquareQuote,
} from 'lucide-react';
import { Link } from 'react-router';

const QUICK_CREATE_DESTINATIONS = [
  {
    to: '/roles',
    title: 'Role',
    description: 'Define a career destination or skill context.',
    icon: Briefcase,
  },
  {
    to: '/journeys',
    title: 'Journey',
    description: 'Organize a learning goal into courses and milestones.',
    icon: Compass,
  },
  {
    to: '/courses',
    title: 'Course',
    description: 'Create a course with ordered stages, lessons, and quests.',
    icon: BookOpen,
  },
  {
    to: '/resources',
    title: 'Resource',
    description: 'Save docs, videos, or labs with verification dates.',
    icon: Library,
  },
  {
    to: '/quests',
    title: 'Skill',
    description: 'Track proficiency levels independently from course completion.',
    icon: FolderKanban,
  },
  {
    to: '/assessments',
    title: 'Challenge / Assessment',
    description: 'Log knowledge checks, practical tasks, and attempts.',
    icon: CheckSquare,
  },
  {
    to: '/mentor',
    title: 'Mentor Desk Review',
    description: 'Record self, human mentor, or external tool rubric feedback.',
    icon: MessageSquareQuote,
  },
  {
    to: '/notes',
    title: 'Note',
    description: 'Capture tagged Markdown study notes and takeaways.',
    icon: FileText,
  },
] as const;

export function AddContentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-text">Add Content</h2>
        <p className="mt-0.5 text-sm text-text-muted">
          Choose what you want to create or expand in your local Skillora workspace.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {QUICK_CREATE_DESTINATIONS.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                className="group flex h-full flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-primary/50"
              >
                <div className="space-y-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base font-bold text-text group-hover:text-primary">
                    {item.title}
                  </h3>
                  <p className="text-sm text-text-muted">{item.description}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Open
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
