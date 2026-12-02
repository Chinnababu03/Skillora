import { describe, expect, it } from 'vitest';
import { SkilloraDatabase, initializeDatabase } from '../data/db/skilloraDb';
import {
  DexieCurriculumRepository,
  DexieProgressRepository,
  DexieSettingsRepository,
} from '../data/repositories/dexieRepositories';
import { seedStarterWorkspaceIfEmpty } from '../data/seed/seedLoader';
import {
  resourceInputSchema,
  roleInputSchema,
  studySessionInputSchema,
} from '../domain/validation';

function createTestDbName(suffix: string): string {
  return `skillora-test-${suffix}-${crypto.randomUUID()}`;
}

describe('Phase 1: Domain validation, persistence, migrations, and seed loader', () => {
  it('validates user inputs and rejects unsafe URLs', () => {
    const badResource = resourceInputSchema.safeParse({
      ownerType: 'lesson',
      ownerId: 'lesson-1',
      title: 'Unsafe Link',
      url: 'javascript:alert(1)',
      provider: 'Unknown',
    });
    expect(badResource.success).toBe(false);

    const emptyRole = roleInputSchema.safeParse({ name: '   ' });
    expect(emptyRole.success).toBe(false);

    const badSession = studySessionInputSchema.safeParse({
      startedAt: '2026-11-28T10:00:00.000Z',
      durationMinutes: 0,
    });
    expect(badSession.success).toBe(false);
  });

  it('persists created, updated, and archived curriculum records across database reopen', async () => {
    const dbName = createTestDbName('crud');
    const db1 = new SkilloraDatabase(dbName);
    const init1 = await initializeDatabase(db1);
    expect(init1.ok).toBe(true);

    const repo1 = new DexieCurriculumRepository(db1);
    const createdRole = await repo1.createRole({
      name: 'Cloud Architect',
      description: 'Designs resilient multi-region systems',
      competencyIds: [],
      iconKey: 'cloud',
      colorKey: 'sky',
      status: 'active',
    });
    expect(createdRole.ok).toBe(true);
    if (!createdRole.ok) return;

    const updatedRole = await repo1.updateRole(createdRole.data.id, {
      targetLevel: 'Senior',
    });
    expect(updatedRole.ok).toBe(true);

    const createdPath = await repo1.createLearningPath({
      title: 'Cloud Architecture Foundations',
      description: 'Core networking, IAM, and reliability.',
      goal: 'Design a fault-tolerant VPC architecture',
      learnerLevel: 'intermediate',
      status: 'active',
      roleIds: [createdRole.data.id],
      prerequisitePathIds: [],
      sortOrder: 0,
    });
    expect(createdPath.ok).toBe(true);
    if (!createdPath.ok) return;

    const archivedPath = await repo1.archiveLearningPath(createdPath.data.id);
    expect(archivedPath.ok).toBe(true);

    db1.close();

    // Reopen with a fresh instance to simulate page refresh
    const db2 = new SkilloraDatabase(dbName);
    await db2.open();
    const repo2 = new DexieCurriculumRepository(db2);

    const rolesAfterRefresh = await repo2.listRoles();
    expect(rolesAfterRefresh.ok).toBe(true);
    if (rolesAfterRefresh.ok) {
      expect(rolesAfterRefresh.data).toHaveLength(1);
      expect(rolesAfterRefresh.data[0].targetLevel).toBe('Senior');
    }

    const activePaths = await repo2.listLearningPaths(false);
    expect(activePaths.ok).toBe(true);
    if (activePaths.ok) {
      expect(activePaths.data).toHaveLength(0);
    }

    const allPaths = await repo2.listLearningPaths(true);
    expect(allPaths.ok).toBe(true);
    if (allPaths.ok) {
      expect(allPaths.data).toHaveLength(1);
      expect(allPaths.data[0].archivedAt).toBeDefined();
    }

    await db2.delete();
  });

  it('records progress status and preserves history events', async () => {
    const dbName = createTestDbName('progress');
    const db = new SkilloraDatabase(dbName);
    await db.open();
    const progressRepo = new DexieProgressRepository(db);

    const step1 = await progressRepo.setProgressStatus({
      entityType: 'lesson',
      entityId: 'lesson-1',
      status: 'in-progress',
    });
    expect(step1.ok).toBe(true);

    const step2 = await progressRepo.setProgressStatus({
      entityType: 'lesson',
      entityId: 'lesson-1',
      status: 'completed',
      note: 'Finished practice exercise',
    });
    expect(step2.ok).toBe(true);

    const events = await progressRepo.listProgressEvents('lesson', 'lesson-1');
    expect(events.ok).toBe(true);
    if (events.ok) {
      expect(events.data).toHaveLength(2);
      expect(events.data[0].newStatus).toBe('in-progress');
      expect(events.data[1].previousStatus).toBe('in-progress');
      expect(events.data[1].newStatus).toBe('completed');
    }

    await db.delete();
  });

  it('seeds starter workspace idempotently without overwriting existing data', async () => {
    const dbName = createTestDbName('seed');
    const db = new SkilloraDatabase(dbName);
    await db.open();

    const first = await seedStarterWorkspaceIfEmpty(db);
    expect(first.seeded).toBe(true);

    const second = await seedStarterWorkspaceIfEmpty(db);
    expect(second.seeded).toBe(false);

    const repo = new DexieCurriculumRepository(db);
    const roles = await repo.listRoles();
    expect(roles.ok).toBe(true);
    if (roles.ok) {
      expect(roles.data).toHaveLength(1);
      expect(roles.data[0].name).toBe('Data Engineer');
    }

    const settingsRepo = new DexieSettingsRepository(db);
    const settings = await settingsRepo.getSettings();
    expect(settings.ok).toBe(true);
    if (settings.ok) {
      expect(settings.data?.weeklyGoalMinutes).toBe(360);
    }

    await db.delete();
  });

  it('preserves records when migrating from schema v1 to a newer schema version', async () => {
    const dbName = createTestDbName('migration');
    const v1Db = new SkilloraDatabase(dbName);
    await v1Db.open();
    const repo = new DexieCurriculumRepository(v1Db);
    const created = await repo.createRole({
      name: 'Platform Engineer',
      description: 'Internal developer platforms',
      competencyIds: [],
      iconKey: 'server',
      colorKey: 'purple',
      status: 'active',
    });
    expect(created.ok).toBe(true);
    v1Db.close();

    class UpgradedSkilloraDatabase extends SkilloraDatabase {
      constructor(name: string) {
        super(name);
        this.version(2).stores({
          roles: 'id, status, updatedAt, archivedAt, name',
        });
      }
    }

    const v2Db = new UpgradedSkilloraDatabase(dbName);
    await v2Db.open();
    const migratedRoles = await v2Db.roles.toArray();
    expect(migratedRoles).toHaveLength(1);
    expect(migratedRoles[0].name).toBe('Platform Engineer');

    await v2Db.delete();
  });

  it('returns a recoverable error result if database open fails', async () => {
    const failingDb = {
      open: async () => {
        throw new Error('IndexedDB blocked');
      },
    } as unknown as SkilloraDatabase;

    const result = await initializeDatabase(failingDb);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('IndexedDB blocked');
    }
  });
});
