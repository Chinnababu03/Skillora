import type { Resource } from '../../domain/entities';
import type { VerificationStatus } from '../../domain/enums';
import type { BadgeVariant } from '../../components/ui/badgeHelpers';

export function formatResourceType(type: string): string {
  return type
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function verificationBadgeVariant(status: VerificationStatus): BadgeVariant {
  const map: Record<VerificationStatus, BadgeVariant> = {
    verified: 'completed',
    unverified: 'default',
    'review-due': 'paused',
    outdated: 'paused',
    broken: 'archived',
  };
  return map[status] ?? 'default';
}

export function formatVerificationMeta(resource: Resource): string {
  if (resource.verificationStatus === 'verified' && resource.lastVerifiedAt) {
    const dateStr = new Date(resource.lastVerifiedAt).toLocaleDateString();
    return `Verified ${dateStr}`;
  }
  if (resource.verificationStatus === 'verified') {
    return 'Verified (date unknown)';
  }
  if (resource.verificationStatus === 'review-due' || resource.verificationStatus === 'outdated') {
    return resource.lastVerifiedAt
      ? `Needs re-check (last: ${new Date(resource.lastVerifiedAt).toLocaleDateString()})`
      : 'Needs re-check';
  }
  if (resource.verificationStatus === 'broken') {
    return 'Broken link';
  }
  return 'Unverified';
}
