import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeProvider } from '../app/ThemeProvider';
import { appRoutes } from '../app/router';
import { DatabaseProvider } from '../data/db/DatabaseProvider';

function renderAtRoute(initialPath = '/') {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialPath],
  });

  return render(
    <ThemeProvider>
      <DatabaseProvider>
        <RouterProvider router={router} />
      </DatabaseProvider>
    </ThemeProvider>
  );
}

describe('AppShell and Phase 0 routes', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('dark');
    window.localStorage.clear();
  });

  it('renders Launchpad with Skillora branding and grouped navigation', async () => {
    renderAtRoute('/');

    expect(await screen.findByRole('heading', { level: 1, name: 'Launchpad' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /Stop collecting courses\. Start building skills\./i,
      })
    ).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    expect(nav).toHaveTextContent('Discover');
    expect(nav).toHaveTextContent('Level Up');
    expect(nav).toHaveTextContent('Studio');
    expect(nav).toHaveTextContent('Link Stash');
    expect(nav).toHaveTextContent('Coach Lab');
  });

  it('navigates between routes and updates the workspace heading', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');

    const nav = await screen.findByRole('navigation', { name: 'Primary navigation' });
    await user.click(within(nav).getByRole('link', { name: 'Roadmaps' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Roadmaps' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 2, name: 'Roadmaps' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'XP Pulse' }));
    expect(screen.getByRole('heading', { level: 1, name: 'XP Pulse' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 2, name: 'XP Pulse' })).toBeInTheDocument();
  });

  it('toggles light and dark theme', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');

    const toggleButton = await screen.findByRole('button', { name: 'Switch to dark theme' });
    await user.click(toggleButton);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });
});
