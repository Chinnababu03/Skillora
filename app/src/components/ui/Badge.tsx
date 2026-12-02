import type { BadgeVariant } from './badgeHelpers';

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-surface-elevated text-text-muted border border-border',
  active: 'bg-surface-elevated text-primary border border-primary/25',
  completed:
    'bg-achievement/55 text-achievement-foreground border border-success/25 dark:bg-achievement/35 dark:text-success',
  archived: 'bg-surface-elevated text-text-muted border border-border opacity-70',
  paused: 'bg-amber/20 text-warning border border-amber/35 dark:bg-amber/15 dark:text-warning',
  draft: 'bg-sky/20 text-info border border-sky/30 dark:bg-sky/15 dark:text-info',
};

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ label, variant = 'default', className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold',
        BADGE_CLASSES[variant],
        className,
      ].join(' ')}
    >
      {label}
    </span>
  );
}
