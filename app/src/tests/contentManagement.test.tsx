/**
 * Phase 2 — Content Management tests
 *
 * Tests RolesPage, JourneysPage, CoursesPage:
 *   - renders empty state when DB is empty
 *   - renders seeded data when DB is seeded
 *   - creates a new item via the modal form
 *   - client-side search and difficulty filtering
 */
import { describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { DatabaseProvider } from '../data/db/DatabaseProvider';
import { RolesPage } from '../features/roles/RolesPage';
import { JourneysPage } from '../features/journeys/JourneysPage';
import { CoursesPage } from '../features/courses/CoursesPage';

let dbCounter = 0;

function renderWithDB(ui: React.ReactNode, { skipSeed = true }: { skipSeed?: boolean } = {}) {
  dbCounter += 1;
  const dbName = `skillora-test-p2-${dbCounter}-${Date.now()}`;
  return render(
    <MemoryRouter>
      <DatabaseProvider dbName={dbName} skipSeed={skipSeed}>
        <Routes>
          <Route path="*" element={ui} />
        </Routes>
      </DatabaseProvider>
    </MemoryRouter>
  );
}

describe('RolesPage', () => {
  it('shows "No roles yet" empty state when no roles exist', async () => {
    renderWithDB(<RolesPage />);
    await screen.findByText('No roles yet');
  });

  it('renders seeded Data Engineer role when seeded', async () => {
    renderWithDB(<RolesPage />, { skipSeed: false });
    await screen.findByText('Data Engineer');
  });

  it('opens create modal and creates a new role', async () => {
    const user = userEvent.setup();
    renderWithDB(<RolesPage />);

    const addBtn = await screen.findByRole('button', { name: /add role/i });
    await user.click(addBtn);

    const nameInput = await screen.findByRole('textbox', { name: /role name/i });
    await user.type(nameInput, 'Platform Engineer');

    await user.click(screen.getByRole('button', { name: /save role/i }));

    await screen.findByText('Platform Engineer');
  });

  it('filters roles by search term', async () => {
    const user = userEvent.setup();
    renderWithDB(<RolesPage />);

    await user.click(await screen.findByRole('button', { name: /add role/i }));
    await user.type(await screen.findByRole('textbox', { name: /role name/i }), 'Data Engineer');
    await user.click(screen.getByRole('button', { name: /save role/i }));
    await screen.findByText('Data Engineer');

    await user.click(screen.getByRole('button', { name: /add role/i }));
    await user.type(await screen.findByRole('textbox', { name: /role name/i }), 'ML Engineer');
    await user.click(screen.getByRole('button', { name: /save role/i }));
    await screen.findByText('ML Engineer');

    const searchInput = screen.getByPlaceholderText(/search roles/i);
    await user.type(searchInput, 'Data');

    await waitFor(() => {
      expect(screen.queryByText('ML Engineer')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Data Engineer')).toBeInTheDocument();
  });
});

describe('JourneysPage', () => {
  it('shows "No journeys yet" empty state when empty', async () => {
    renderWithDB(<JourneysPage />);
    await screen.findByText('No journeys yet');
  });

  it('opens modal and creates a journey', async () => {
    const user = userEvent.setup();
    renderWithDB(<JourneysPage />);

    const addBtn = await screen.findByRole('button', { name: /add journey/i });
    await user.click(addBtn);

    const titleInput = await screen.findByRole('textbox', { name: /journey title/i });
    await user.type(titleInput, 'Cloud Native Engineering');

    const goalInput = screen.getByRole('textbox', { name: /goal/i });
    await user.type(goalInput, 'Design and operate scalable Kubernetes workloads.');

    await user.click(screen.getByRole('button', { name: /save journey/i }));

    await screen.findByText('Cloud Native Engineering');
  });
});

describe('CoursesPage', () => {
  it('shows "No courses yet" empty state when empty', async () => {
    renderWithDB(<CoursesPage />);
    await screen.findByText('No courses yet');
  });

  it('opens modal and creates a course', async () => {
    const user = userEvent.setup();
    renderWithDB(<CoursesPage />);

    const addBtn = await screen.findByRole('button', { name: /add course/i });
    await user.click(addBtn);

    const titleInput = await screen.findByRole('textbox', { name: /course title/i });
    await user.type(titleInput, 'Advanced Analytical SQL');

    await user.click(screen.getByRole('button', { name: /save course/i }));

    await screen.findByText('Advanced Analytical SQL');
  });

  it('filters by difficulty', async () => {
    const user = userEvent.setup();
    renderWithDB(<CoursesPage />);

    await user.click(await screen.findByRole('button', { name: /add course/i }));
    await user.type(await screen.findByRole('textbox', { name: /course title/i }), 'SQL Basics');
    await user.click(screen.getByRole('button', { name: /save course/i }));
    await screen.findByText('SQL Basics');

    await user.click(screen.getByRole('button', { name: /add course/i }));
    await user.type(
      await screen.findByRole('textbox', { name: /course title/i }),
      'BigQuery Internals'
    );
    const dialog = screen.getByRole('dialog');
    const difficultySelect = within(dialog).getByRole('combobox', { name: /difficulty/i });
    await user.selectOptions(difficultySelect, 'advanced');
    await user.click(within(dialog).getByRole('button', { name: /save course/i }));
    await screen.findByText('BigQuery Internals');

    const filterSelect = screen.getByRole('combobox', { name: /filter by difficulty/i });
    await user.selectOptions(filterSelect, 'advanced');

    await waitFor(() => {
      expect(screen.queryByText('SQL Basics')).not.toBeInTheDocument();
    });
    expect(screen.getByText('BigQuery Internals')).toBeInTheDocument();
  });
});
