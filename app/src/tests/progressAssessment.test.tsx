/**
 * Phase 4 — Progress, Study Timer, Evidence, Assessments & Skills tests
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

let p4Counter = 0;

function nextDbName() {
  p4Counter += 1;
  return `skillora-test-p4-${p4Counter}-${Date.now()}`;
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

describe('Phase 4 — Progress, Study Time, Evidence, Assessments & Skills', () => {
  it('updates lesson progress, logs manual study time, and attaches evidence to a quest', async () => {
    const user = userEvent.setup();
    const dbName = nextDbName();
    const db = new SkilloraDatabase(dbName);
    await db.open();
    const repo = new DexieCurriculumRepository(db);
    const courseRes = await repo.createCourse({
      title: 'Distributed Systems',
      description: '',
      objectives: [],
      difficulty: 'intermediate',
      status: 'active',
      sortOrder: 0,
      tags: [],
    });
    if (!courseRes.ok) return;
    const modRes = await repo.createModule({
      courseId: courseRes.data.id,
      title: 'Consensus',
      description: '',
      objectives: [],
      sortOrder: 0,
    });
    if (!modRes.ok) return;
    const lessonRes = await repo.createLesson({
      moduleId: modRes.data.id,
      title: 'Raft Leader Election',
      summary: 'Understand randomized election timeouts',
      objectives: [],
      difficulty: 'intermediate',
      prerequisiteLessonIds: [],
      completionRule: 'all-required-tasks',
      sortOrder: 0,
      tags: [],
    });
    if (!lessonRes.ok) return;
    await repo.createTask({
      parentType: 'lesson',
      parentId: lessonRes.data.id,
      title: 'Implement election timeout test',
      description: '',
      taskType: 'code',
      requiredForCompletion: true,
      priority: 'high',
      acceptanceCriteria: ['Passes split-vote simulation'],
      evidenceRequired: true,
      sortOrder: 0,
    });
    db.close();

    renderAppAt(`/lessons/${lessonRes.data.id}`, dbName);

    await screen.findByRole('heading', { level: 2, name: 'Raft Leader Election' });

    // 1. Change lesson progress to 'mastered' (distinct from 'completed')
    const progressSelect = screen.getByRole('combobox', { name: /lesson progress/i });
    await user.selectOptions(progressSelect, 'mastered');
    await waitFor(() => {
      expect((progressSelect as HTMLSelectElement).value).toBe('mastered');
    });

    // 2. Customize focus duration and log manual study time
    await user.click(screen.getByRole('button', { name: '15m' }));
    expect(screen.getByText('15:00')).toBeInTheDocument();

    const customFocusInput = screen.getByRole('spinbutton', { name: /custom focus minutes/i });
    await user.clear(customFocusInput);
    await user.type(customFocusInput, '50');
    expect(screen.getByText('50:00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /log manual/i }));
    const minsInput = screen.getByRole('spinbutton', { name: /^minutes$/i });
    await user.clear(minsInput);
    await user.type(minsInput, '40');
    await user.click(screen.getByRole('button', { name: /save time/i }));

    await screen.findByText(/40 min logged total/);

    // 3. Attach evidence to the quest
    await user.click(
      screen.getByRole('button', { name: /attach evidence to implement election timeout test/i })
    );
    const dialog = await screen.findByRole('dialog');
    await user.type(
      within(dialog).getByRole('textbox', { name: /evidence title/i }),
      'Raft simulation repo'
    );
    await user.type(
      within(dialog).getByRole('textbox', { name: /url, repo, or summary/i }),
      'https://github.com/example/raft-sim'
    );
    await user.click(within(dialog).getByRole('button', { name: /attach evidence/i }));

    await screen.findByText('Raft simulation repo');
  }, 15000);

  it('creates an assessment and records an attempt on AssessmentsPage', async () => {
    const user = userEvent.setup();
    const dbName = nextDbName();
    renderAppAt('/assessments', dbName);

    await screen.findByText('No challenges yet');

    await user.click(screen.getByRole('button', { name: /add challenge/i }));
    const dialog = await screen.findByRole('dialog');
    await user.type(
      within(dialog).getByRole('textbox', { name: /challenge title/i }),
      'SQL Partitioning Quiz'
    );
    await user.click(within(dialog).getByRole('button', { name: /save challenge/i }));

    await screen.findByText('SQL Partitioning Quiz');

    await user.click(screen.getByRole('button', { name: /log attempt/i }));
    const attemptDialog = await screen.findByRole('dialog');
    await user.type(within(attemptDialog).getByRole('spinbutton', { name: /score/i }), '92');
    await user.type(
      within(attemptDialog).getByRole('textbox', { name: /feedback/i }),
      'Strong grasp of clustering keys'
    );
    await user.click(within(attemptDialog).getByRole('button', { name: /record attempt/i }));

    await screen.findByText('Score: 92%');
    expect(screen.getByText('Passed')).toBeInTheDocument();
  }, 15000);

  it('creates a skill and records proficiency on QuestsPage', async () => {
    const user = userEvent.setup();
    const dbName = nextDbName();
    renderAppAt('/quests', dbName);

    await screen.findByText('No skills tracked yet');

    await user.click(screen.getByRole('button', { name: /add skill/i }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByRole('textbox', { name: /skill name/i }), 'Data Modeling');
    await user.click(within(dialog).getByRole('button', { name: /save skill/i }));

    await screen.findByText('Data Modeling');

    await user.click(screen.getByRole('button', { name: /^assess$/i }));
    const assessDialog = await screen.findByRole('dialog');
    await user.selectOptions(
      within(assessDialog).getByRole('combobox', { name: /proficiency level/i }),
      'proficient'
    );
    await user.click(within(assessDialog).getByRole('button', { name: /save assessment/i }));

    await screen.findByText('proficient');
  }, 15000);
});
