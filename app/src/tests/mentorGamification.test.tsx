/**
 * Phase 5 — Mentor Desk, XP Idempotency, Badges, Streaks & Settings tests
 */
import { describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { appRoutes } from '../app/router';
import { ThemeProvider } from '../app/ThemeProvider';
import { DatabaseProvider } from '../data/db/DatabaseProvider';
import { SkilloraDatabase } from '../data/db/skilloraDb';
import { DexieGamificationRepository } from '../data/repositories/dexieRepositories';

let p5Counter = 0;

function nextDbName() {
  p5Counter += 1;
  return `skillora-test-p5-${p5Counter}-${Date.now()}`;
}

function renderAppAt(initialPath: string, dbName: string, skipSeed = true) {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialPath],
  });
  return render(
    <ThemeProvider>
      <DatabaseProvider dbName={dbName} skipSeed={skipSeed}>
        <RouterProvider router={router} />
      </DatabaseProvider>
    </ThemeProvider>
  );
}

describe('Phase 5 — Mentor Desk & Gamification', () => {
  it('enforces idempotent XP transactions', async () => {
    const db = new SkilloraDatabase(nextDbName());
    await db.open();
    const repo = new DexieGamificationRepository(db);

    const first = await repo.awardXP({
      sourceType: 'lesson',
      sourceId: 'lesson-1',
      points: 20,
      reason: 'Completed lesson 1',
      idempotencyKey: 'progress:lesson:lesson-1:completed',
    });
    const second = await repo.awardXP({
      sourceType: 'lesson',
      sourceId: 'lesson-1',
      points: 20,
      reason: 'Completed lesson 1',
      idempotencyKey: 'progress:lesson:lesson-1:completed',
    });

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    const listRes = await repo.listXPTransactions();
    expect(listRes.ok).toBe(true);
    if (listRes.ok) {
      expect(listRes.data).toHaveLength(1);
      expect(listRes.data[0].points).toBe(20);
    }
    db.close();
  });

  it('creates self and human reviews on MentorDeskPage with distinct badges', async () => {
    const user = userEvent.setup();
    const dbName = nextDbName();
    renderAppAt('/mentor', dbName);

    await screen.findByText('No reviews yet');

    // Create a self review
    await user.click(screen.getByRole('button', { name: /new review/i }));
    const dialog1 = await screen.findByRole('dialog');
    await user.type(within(dialog1).getByRole('textbox', { name: /strengths/i }), 'Clear queries');
    await user.click(within(dialog1).getByRole('button', { name: /save review/i }));

    await screen.findByText('Self-Review');

    // Create a human mentor review
    await user.click(screen.getByRole('button', { name: /new review/i }));
    const dialog2 = await screen.findByRole('dialog');
    await user.selectOptions(
      within(dialog2).getByRole('combobox', { name: /reviewer type/i }),
      'human'
    );
    await user.type(
      within(dialog2).getByRole('textbox', { name: /mentor \/ reviewer name/i }),
      'Alex'
    );
    await user.click(within(dialog2).getByRole('button', { name: /save review/i }));

    await screen.findByText('Human Mentor Review');
    expect(screen.getByText('Reviewer: Alex')).toBeInTheDocument();
  }, 15000);

  it('renders AchievementsPage and respects gamificationMode off from SettingsPage', async () => {
    const user = userEvent.setup();
    const dbName = nextDbName();
    renderAppAt('/achievements', dbName, false);

    await screen.findByText('Explorer');
    expect(screen.getByText('First Step')).toBeInTheDocument();

    // Navigate to Settings via Profile and turn gamification off
    await user.click(screen.getByRole('link', { name: /explorer/i }));
    await user.click(await screen.findByRole('link', { name: 'Settings' }));
    const modeSelect = await screen.findByRole('combobox', { name: /gamification mode/i });
    await user.selectOptions(modeSelect, 'off');
    await user.click(screen.getByRole('button', { name: /save settings/i }));
    await screen.findByText('Settings saved locally.');

    // Navigate back to Achievements directly (since Achievements nav link is hidden when gamificationMode is off)
    cleanup();
    renderAppAt('/achievements', dbName, false);
    await screen.findByText('Gamification is turned off');
  }, 15000);
});
