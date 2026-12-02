import { Link } from 'react-router';
import type { NavItem } from '../app/navigation';
import { EmptyState } from '../components/EmptyState';

interface SectionPageProps {
  item: NavItem;
}

export function SectionPage({ item }: SectionPageProps) {
  const Icon = item.icon;

  return (
    <div className="space-y-6">
      <EmptyState
        icon={<Icon className="h-5 w-5" aria-hidden="true" />}
        title={`${item.title} workspace ready`}
        description={`${item.description} This view is scaffolded in Phase 0 and will connect to IndexedDB persistence in Phase 1+.`}
        actions={
          <Link
            to="/"
            className="inline-flex items-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Back to Home Base
          </Link>
        }
      />
    </div>
  );
}
