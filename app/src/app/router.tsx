import type { ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { AppShell } from './AppShell';
import { ALL_NAV_ITEMS } from './navigation';
import { HomeBasePage } from '../features/dashboard/HomeBasePage';
import { SectionPage } from '../features/SectionPage';
import { RolesPage } from '../features/roles/RolesPage';
import { RoleDetailPage } from '../features/roles/RoleDetailPage';
import { JourneysPage } from '../features/journeys/JourneysPage';
import { JourneyDetailPage } from '../features/journeys/JourneyDetailPage';
import { CoursesPage } from '../features/courses/CoursesPage';
import { CourseDetailPage } from '../features/courses/CourseDetailPage';
import { LessonWorkspacePage } from '../features/lessons/LessonWorkspacePage';
import { ResourceVaultPage } from '../features/resources/ResourceVaultPage';
import { TasksPage } from '../features/tasks/TasksPage';
import { QuestsPage } from '../features/quests/QuestsPage';
import { NotesPage } from '../features/notes/NotesPage';
import { AssessmentsPage } from '../features/assessments/AssessmentsPage';
import { MentorDeskPage } from '../features/mentor/MentorDeskPage';
import { AchievementsPage } from '../features/achievements/AchievementsPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { GrowthStatsPage } from '../features/stats/GrowthStatsPage';
import { BackupPage } from '../features/backup/BackupPage';
import { AddContentPage } from '../features/add/AddContentPage';
import { RegisterPage, SignInPage } from '../features/auth/AuthPages';
import { ProfilePage } from '../features/profile/ProfilePage';

const FEATURE_ROUTES: Record<string, ReactNode> = {
  roles: <RolesPage />,
  journeys: <JourneysPage />,
  courses: <CoursesPage />,
  resources: <ResourceVaultPage />,
  tasks: <TasksPage />,
  skills: <QuestsPage />,
  notes: <NotesPage />,
  assessments: <AssessmentsPage />,
  mentor: <MentorDeskPage />,
  achievements: <AchievementsPage />,
  settings: <SettingsPage />,
  stats: <GrowthStatsPage />,
  backup: <BackupPage />,
};

const sectionRoutes = ALL_NAV_ITEMS.filter(
  (item) => item.path !== '/' && !item.path.includes('#')
).map((item) => {
  const key = item.path.slice(1);
  return {
    path: key,
    element: FEATURE_ROUTES[key] ?? <SectionPage item={item} />,
  };
});

export const appRoutes = [
  {
    path: '/login',
    element: <SignInPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <HomeBasePage />,
      },
      ...sectionRoutes,
      {
        path: 'quests',
        element: <Navigate to="/skills" replace />,
      },
      {
        path: 'roles',
        element: <RolesPage />,
      },
      {
        path: 'roles/:roleId',
        element: <RoleDetailPage />,
      },
      {
        path: 'mentor',
        element: <Navigate to="/assessments?view=reviews" replace />,
      },
      {
        path: 'skills',
        element: <QuestsPage />,
      },
      {
        path: 'assessments',
        element: <AssessmentsPage />,
      },
      {
        path: 'notes',
        element: <NotesPage />,
      },
      {
        path: 'achievements',
        element: <AchievementsPage />,
      },
      {
        path: 'backup',
        element: <BackupPage />,
      },
      {
        path: 'profile',
        element: <ProfilePage />,
      },
      {
        path: 'journeys/:journeyId',
        element: <JourneyDetailPage />,
      },
      {
        path: 'courses/:courseId',
        element: <CourseDetailPage />,
      },
      {
        path: 'lessons/:lessonId',
        element: <LessonWorkspacePage />,
      },
      {
        path: 'add',
        element: <AddContentPage />,
      },
      {
        path: '*',
        element: <HomeBasePage />,
      },
    ],
  },
];

export const router = createBrowserRouter(appRoutes);
