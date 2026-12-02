import type { ContentStatus, DifficultyLevel } from '../../domain/enums';

export type BadgeVariant = 'default' | 'active' | 'completed' | 'archived' | 'paused' | 'draft';

export function statusToBadgeVariant(status: ContentStatus): BadgeVariant {
  const map: Record<ContentStatus, BadgeVariant> = {
    active: 'active',
    completed: 'completed',
    archived: 'archived',
    paused: 'paused',
    draft: 'draft',
  };
  return map[status] ?? 'default';
}

export function difficultyLabel(level: DifficultyLevel): string {
  const map: Record<DifficultyLevel, string> = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
  };
  return map[level];
}
