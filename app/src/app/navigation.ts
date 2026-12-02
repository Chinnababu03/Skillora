import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  BookOpen,
  Compass,
  Home,
  Library,
  Link2,
  MessageSquareQuote,
  Settings,
  CheckCircle2,
} from 'lucide-react';

export interface NavItem {
  path: string;
  label: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface NavGroup {
  id: 'discover' | 'level-up' | 'studio';
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'discover',
    label: 'Discover',
    items: [
      {
        path: '/',
        label: 'Launchpad',
        title: 'Launchpad',
        description: 'Your active roadmaps, weekly study progress, and next recommended mission.',
        icon: Home,
      },
      {
        path: '/journeys',
        label: 'Roadmaps',
        title: 'Roadmaps',
        description: 'Structured learning roadmaps and career tracks toward your goals.',
        icon: Compass,
      },
      {
        path: '/courses',
        label: 'Skill Hub',
        title: 'Skill Hub',
        description:
          'Organize courses from Udemy, Coursera, YouTube, docs, or your own curriculum.',
        icon: BookOpen,
      },
      {
        path: '/resources',
        label: 'Link Stash',
        title: 'Link Stash',
        description:
          'Curated references with access type, recommendation rationale, and verification dates.',
        icon: Library,
      },
      {
        path: '/tasks',
        label: 'Missions',
        title: 'Missions',
        description: 'Actionable practice missions, acceptance criteria, and evidence.',
        icon: CheckCircle2,
      },
    ],
  },
  {
    id: 'level-up',
    label: 'Level Up',
    items: [
      {
        path: '/stats',
        label: 'XP Pulse',
        title: 'XP Pulse',
        description:
          'Study time, completion vs. mastery, and skill proficiency with plain-language summaries.',
        icon: BarChart3,
      },
      {
        path: '/mentor',
        label: 'Coach Lab',
        title: 'Coach Lab',
        description:
          'Evidence-based review rubrics distinguishing self, human, and external tool feedback.',
        icon: MessageSquareQuote,
      },
    ],
  },
  {
    id: 'studio',
    label: 'Studio',
    items: [
      {
        path: '/courses#import-course',
        label: 'Drop a Link',
        title: 'Drop a Link',
        description: 'Import any external course, playlist, or documentation link into Skill Hub.',
        icon: Link2,
      },
      {
        path: '/settings',
        label: 'Control Room',
        title: 'Control Room',
        description:
          'Theme, weekly study target, gamification intensity, and local backup preferences.',
        icon: Settings,
      },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

export const EXTRA_ROUTE_TITLES: Record<string, string> = {
  '/roles': 'Career Tracks',
  '/skills': 'Skills & Proficiency',
  '/assessments': 'Challenges & Assessments',
  '/notes': 'Field Notes',
  '/achievements': 'Achievements',
  '/backup': 'Import / Export',
  '/profile': 'Learner Profile',
  '/add': 'Add Content',
};

export const MOBILE_PRIMARY_PATHS = ['/', '/journeys', '/courses', '/resources'] as const;
