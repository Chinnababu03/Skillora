/**
 * Phase 7 — Full Starter Curriculum, JSON Backup/Restore & Add Content tests
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { appRoutes } from '../app/router';
import { ThemeProvider } from '../app/ThemeProvider';
import { DatabaseProvider } from '../data/db/DatabaseProvider';
import { SkilloraDatabase } from '../data/db/skilloraDb';
import { seedStarterWorkspaceIfEmpty } from '../data/seed/seedLoader';
import {
  exportWorkspaceBackup,
  parseAndValidateBackup,
  restoreWorkspaceBackup,
} from '../data/backup/backupService';

let p7Counter = 0;

function nextDbName() {
  p7Counter += 1;
  return `skillora-test-p7-${p7Counter}-${Date.now()}`;
}

function renderAppAt(initialPath: string, dbName: string) {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialPath],
  });
  return render(
    <ThemeProvider>
      <DatabaseProvider dbName={dbName}>
        <RouterProvider router={router} />
      </DatabaseProvider>
    </ThemeProvider>
  );
}

describe('Phase 7 — Starter Curriculum & Backup/Restore', () => {
  it('seeds the full 8-course Data Engineering with GCP curriculum idempotently', async () => {
    const db = new SkilloraDatabase(nextDbName());
    await db.open();

    const first = await seedStarterWorkspaceIfEmpty(db);
    expect(first.seeded).toBe(true);
    expect(await db.courses.count()).toBe(8);
    expect(await db.modules.count()).toBe(8);
    expect(await db.lessons.count()).toBe(8);
    expect(await db.tasks.count()).toBe(8);
    expect(await db.resources.count()).toBe(8);

    const second = await seedStarterWorkspaceIfEmpty(db);
    expect(second.seeded).toBe(false);
    expect(await db.courses.count()).toBe(8);

    db.close();
  });

  it('exports, validates, rejects invalid payloads, and restores workspace transactionally', async () => {
    const sourceDb = new SkilloraDatabase(nextDbName());
    await sourceDb.open();
    await seedStarterWorkspaceIfEmpty(sourceDb);

    const exported = await exportWorkspaceBackup(sourceDb);
    const json = JSON.stringify(exported);
    sourceDb.close();

    // Invalid JSON rejected
    const badJson = parseAndValidateBackup('{not-json');
    expect(badJson.ok).toBe(false);

    // Wrong app rejected
    const wrongApp = parseAndValidateBackup(
      JSON.stringify({ app: 'other', schemaVersion: 1, exportedAt: '', tables: {} })
    );
    expect(wrongApp.ok).toBe(false);

    // Valid backup parsed & restored into a fresh DB
    const parsed = parseAndValidateBackup(json);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.summary.tableCounts.courses).toBe(8);

    const targetDb = new SkilloraDatabase(nextDbName());
    await targetDb.open();
    const restoreRes = await restoreWorkspaceBackup(targetDb, parsed.payload);
    expect(restoreRes.ok).toBe(true);
    expect(await targetDb.courses.count()).toBe(8);
    expect(await targetDb.learningPaths.count()).toBe(1);
    targetDb.close();
  });

  it('renders BackupPage and previews an uploaded backup JSON', async () => {
    const user = userEvent.setup();
    const dbName = nextDbName();
    renderAppAt('/backup', dbName);

    await screen.findByRole('heading', { level: 2, name: 'Import / Export' });

    const sampleBackup = {
      app: 'skillora',
      schemaVersion: 1,
      exportedAt: '2026-11-28T00:00:00.000Z',
      tables: {
        roles: [{ id: 'r1', name: 'Test Role' }],
      },
    };
    const file = new File([JSON.stringify(sampleBackup)], 'skillora-backup.json', {
      type: 'application/json',
    });
    const input = screen.getByLabelText(/choose backup json file/i);
    await user.upload(input, file);

    await screen.findByText('Backup ready to restore');
    expect(screen.getByRole('button', { name: /restore backup/i })).toBeInTheDocument();
  }, 15000);

  it('renders AddContentPage quick-create links', async () => {
    renderAppAt('/add', nextDbName());
    await screen.findByRole('heading', { level: 2, name: 'Add Content' });
    expect(screen.getByText('Mentor Desk Review')).toBeInTheDocument();
  });
});
