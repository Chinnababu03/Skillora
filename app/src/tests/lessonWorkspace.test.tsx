/**
 * Phase 3 — Course Detail, Lesson Workspace, Resource Vault & Notes tests
 */
import { describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { appRoutes } from '../app/router';
import { ThemeProvider } from '../app/ThemeProvider';
import { DatabaseProvider } from '../data/db/DatabaseProvider';
import { SkilloraDatabase } from '../data/db/skilloraDb';
import { DexieCurriculumRepository } from '../data/repositories/dexieRepositories';

let p3Counter = 0;

function nextDbName() {
  p3Counter += 1;
  return `skillora-test-p3-${p3Counter}-${Date.now()}`;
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

describe('Phase 3 — Course Detail & Lesson Workspace', () => {
  it('renders CourseDetailPage and adds a stage and lesson', async () => {
    const user = userEvent.setup();
    const dbName = nextDbName();
    const db = new SkilloraDatabase(dbName);
    await db.open();
    const repo = new DexieCurriculumRepository(db);
    const courseRes = await repo.createCourse({
      title: 'SQL Mastery',
      description: 'Analytical SQL',
      objectives: ['Write window functions'],
      difficulty: 'intermediate',
      status: 'active',
      sortOrder: 0,
      tags: ['sql'],
    });
    expect(courseRes.ok).toBe(true);
    if (!courseRes.ok) return;
    db.close();

    renderAppAt(`/courses/${courseRes.data.id}`, dbName);

    await screen.findByRole('heading', { level: 2, name: 'SQL Mastery' });
    expect(screen.getByText(/Write window functions/)).toBeInTheDocument();

    // Add a stage
    await user.click(screen.getByRole('button', { name: /add stage/i }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByRole('textbox', { name: /stage title/i }), 'Stage One');
    await user.click(within(dialog).getByRole('button', { name: /save stage/i }));

    await screen.findByRole('heading', { level: 3, name: 'Stage One' });

    // Add a lesson inside Stage One
    await user.click(screen.getByRole('button', { name: /add lesson/i }));
    const lessonDialog = await screen.findByRole('dialog');
    await user.type(
      within(lessonDialog).getByRole('textbox', { name: /lesson title/i }),
      'Rolling Averages'
    );
    await user.click(within(lessonDialog).getByRole('button', { name: /save lesson/i }));

    await screen.findByText(/Rolling Averages/);
  });

  it('renders LessonWorkspacePage and creates a quest, resource, and note', async () => {
    const user = userEvent.setup();
    const dbName = nextDbName();
    const db = new SkilloraDatabase(dbName);
    await db.open();
    const repo = new DexieCurriculumRepository(db);
    const courseRes = await repo.createCourse({
      title: 'BigQuery Course',
      description: '',
      objectives: [],
      difficulty: 'beginner',
      status: 'active',
      sortOrder: 0,
      tags: [],
    });
    if (!courseRes.ok) return;
    const modRes = await repo.createModule({
      courseId: courseRes.data.id,
      title: 'Analytics Stage',
      description: '',
      objectives: [],
      sortOrder: 0,
    });
    if (!modRes.ok) return;
    const lessonRes = await repo.createLesson({
      moduleId: modRes.data.id,
      title: 'Window Frames',
      summary: 'Learn ROWS BETWEEN',
      objectives: ['Use ROWS BETWEEN 6 PRECEDING'],
      difficulty: 'intermediate',
      prerequisiteLessonIds: [],
      completionRule: 'all-required-tasks',
      sortOrder: 0,
      tags: ['sql'],
    });
    if (!lessonRes.ok) return;
    db.close();

    renderAppAt(`/lessons/${lessonRes.data.id}`, dbName);

    await screen.findByRole('heading', { level: 2, name: 'Window Frames' });
    expect(screen.getByText(/Use ROWS BETWEEN 6 PRECEDING/)).toBeInTheDocument();

    // Add a quest with acceptance criteria
    await user.click(screen.getByRole('button', { name: /add quest/i }));
    const questDialog = await screen.findByRole('dialog');
    await user.type(
      within(questDialog).getByRole('textbox', { name: /quest title/i }),
      'Compute 7-day moving average'
    );
    await user.type(
      within(questDialog).getByRole('textbox', { name: /acceptance criteria/i }),
      'Handles NULL rows'
    );
    await user.click(within(questDialog).getByRole('button', { name: /save quest/i }));

    await screen.findByText('Compute 7-day moving average');
    expect(screen.getByText(/Handles NULL rows/)).toBeInTheDocument();

    // Add a resource and verify it
    await user.click(screen.getByRole('button', { name: /add resource/i }));
    const resDialog = await screen.findByRole('dialog');
    await user.type(
      within(resDialog).getByRole('textbox', { name: /resource title/i }),
      'BigQuery Window Docs'
    );
    await user.type(
      within(resDialog).getByRole('textbox', { name: /url/i }),
      'https://cloud.google.com/bigquery/docs/reference/standard-sql/window-function-calls'
    );
    await user.type(within(resDialog).getByRole('textbox', { name: /provider/i }), 'Google Cloud');
    await user.click(within(resDialog).getByRole('button', { name: /save resource/i }));

    await screen.findByText('BigQuery Window Docs');
    expect(screen.getByText('Unverified')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^verify$/i }));
    await screen.findByText(/Verified \d/);
    expect(screen.queryByText('Unverified')).not.toBeInTheDocument();

    // Add a note with tags
    await user.click(screen.getByRole('button', { name: /add note/i }));
    const noteDialog = await screen.findByRole('dialog');
    await user.type(
      within(noteDialog).getByRole('textbox', { name: /note/i }),
      'Always order first.'
    );
    await user.type(within(noteDialog).getByRole('textbox', { name: /tags/i }), 'sql, frames');
    await user.click(within(noteDialog).getByRole('button', { name: /save note/i }));

    await screen.findByText('#sql');
    expect(screen.getByText('Always order first.')).toBeInTheDocument();
  }, 15000);

  it('renders ResourceVaultPage and filters resources', async () => {
    const user = userEvent.setup();
    const dbName = nextDbName();
    const db = new SkilloraDatabase(dbName);
    await db.open();
    const repo = new DexieCurriculumRepository(db);
    await repo.createResource({
      ownerType: 'course',
      ownerId: 'c1',
      title: 'Official DuckDB Docs',
      url: 'https://duckdb.org/docs/',
      provider: 'DuckDB',
      resourceType: 'official-documentation',
      accessType: 'free',
      difficulty: 'beginner',
      language: 'en',
      description: '',
      whyRecommended: 'Fast local analytics',
      verificationStatus: 'verified',
      lastVerifiedAt: '2026-11-01T00:00:00.000Z',
      sortOrder: 0,
    });
    await repo.createResource({
      ownerType: 'course',
      ownerId: 'c1',
      title: 'Paid Video Course',
      url: 'https://example.com/video',
      provider: 'Coursera',
      resourceType: 'video',
      accessType: 'paid',
      difficulty: 'advanced',
      language: 'en',
      description: '',
      whyRecommended: '',
      verificationStatus: 'unverified',
      sortOrder: 1,
    });
    db.close();

    renderAppAt('/resources', dbName);

    await screen.findByText('Official DuckDB Docs');
    expect(screen.getByText('Paid Video Course')).toBeInTheDocument();

    const verificationFilter = screen.getByRole('combobox', {
      name: /filter by verification status/i,
    });
    await user.selectOptions(verificationFilter, 'verified');

    await waitFor(() => {
      expect(screen.queryByText('Paid Video Course')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Official DuckDB Docs')).toBeInTheDocument();
  });
});
