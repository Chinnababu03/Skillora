/**
 * Phase 6 — Next Best Task Recommendations, Home Base & Growth Stats tests
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { appRoutes } from '../app/router';
import { ThemeProvider } from '../app/ThemeProvider';
import { DatabaseProvider } from '../data/db/DatabaseProvider';
import { computeNextBestTasks } from '../domain/recommendations';
import type { Lesson, ProgressRecord, Task } from '../domain/entities';

let p6Counter = 0;

function nextDbName() {
  p6Counter += 1;
  return `skillora-test-p6-${p6Counter}-${Date.now()}`;
}

function renderAppAt(initialPath: string, dbName: string, skipSeed = false) {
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

describe('Phase 6 — Recommendations, Home Base & Growth Stats', () => {
  it('excludes tasks in prerequisite-blocked lessons and prioritizes in-progress tasks', () => {
    const now = '2026-11-28T00:00:00.000Z';
    const lessons: Lesson[] = [
      {
        id: 'l1',
        moduleId: 'm1',
        title: 'Foundations',
        summary: '',
        objectives: [],
        difficulty: 'beginner',
        prerequisiteLessonIds: [],
        completionRule: 'all-required-tasks',
        sortOrder: 0,
        tags: [],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'l2',
        moduleId: 'm1',
        title: 'Advanced',
        summary: '',
        objectives: [],
        difficulty: 'advanced',
        prerequisiteLessonIds: ['l1'],
        completionRule: 'all-required-tasks',
        sortOrder: 1,
        tags: [],
        createdAt: now,
        updatedAt: now,
      },
    ];

    const tasks: Task[] = [
      {
        id: 't1',
        parentType: 'lesson',
        parentId: 'l1',
        title: 'Foundations Quest',
        description: '',
        taskType: 'practise',
        requiredForCompletion: true,
        priority: 'medium',
        acceptanceCriteria: [],
        evidenceRequired: false,
        sortOrder: 0,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 't2',
        parentType: 'lesson',
        parentId: 'l2',
        title: 'Blocked By Prereq Quest',
        description: '',
        taskType: 'code',
        requiredForCompletion: true,
        priority: 'critical',
        acceptanceCriteria: [],
        evidenceRequired: false,
        sortOrder: 0,
        createdAt: now,
        updatedAt: now,
      },
    ];

    const lessonProgress: Record<string, ProgressRecord> = {};
    const taskProgress: Record<string, ProgressRecord> = {
      t1: {
        id: 'p1',
        entityType: 'task',
        entityId: 't1',
        status: 'in-progress',
        timeSpentMinutes: 10,
        isManualOverride: false,
        updatedAt: now,
      },
    };

    const picks = computeNextBestTasks({ lessons, tasks, lessonProgress, taskProgress });
    expect(picks).toHaveLength(1);
    expect(picks[0].task.id).toBe('t1');
    expect(picks[0].reason).toContain('In progress');
  });

  it('renders Launchpad with seeded roadmap, weekly study goal, customizable Focus Session, and Next Best Quests', async () => {
    const user = (await import('@testing-library/user-event')).default.setup();
    renderAppAt('/', nextDbName(), false);

    await screen.findByText('Weekly Study Goal');
    expect(screen.getByText('Next Best Quests')).toBeInTheDocument();
    expect(screen.getByText(/Active Roadmaps/i)).toBeInTheDocument();

    // Customize Focus Session duration via preset and custom input
    await user.click(screen.getByRole('button', { name: '15m' }));
    expect(screen.getByText('15m block')).toBeInTheDocument();
    expect(screen.getByText('15:00')).toBeInTheDocument();

    const focusInput = screen.getByRole('spinbutton', { name: /focus session minutes/i });
    await user.clear(focusInput);
    await user.type(focusInput, '40');
    expect(screen.getByText('40m block')).toBeInTheDocument();
    expect(screen.getByText('40:00')).toBeInTheDocument();
  });

  it('renders XP Pulse with 7-day study bar chart and Completion vs Mastery breakdown', async () => {
    renderAppAt('/stats', nextDbName(), false);

    await screen.findByRole('heading', { level: 2, name: 'XP Pulse' });
    expect(screen.getByText('Last 7 Days Study Time')).toBeInTheDocument();
    expect(screen.getByText('Completion vs. Mastery Breakdown')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /7-day study bar chart/i })).toBeInTheDocument();
  });
});
