import Dexie, { type Table } from 'dexie';
import type {
  AppSettings,
  Assessment,
  AssessmentAttempt,
  BadgeDefinition,
  Course,
  EarnedBadge,
  Evidence,
  LearningPath,
  Lesson,
  MentorReview,
  Module,
  Note,
  ProgressEvent,
  ProgressRecord,
  Project,
  ProjectMilestone,
  Resource,
  Role,
  Skill,
  SkillAssessment,
  SkillLink,
  StudySession,
  Task,
  UserProfile,
  XPTransaction,
} from '../../domain/entities';

export const CURRENT_SCHEMA_VERSION = 2;

export interface ResourceLink {
  id: string;
  resourceId: string;
  entityType: string;
  entityId: string;
  createdAt: string;
}

export class SkilloraDatabase extends Dexie {
  userProfiles!: Table<UserProfile, string>;
  roles!: Table<Role, string>;
  learningPaths!: Table<LearningPath, string>;
  courses!: Table<Course, string>;
  modules!: Table<Module, string>;
  lessons!: Table<Lesson, string>;
  tasks!: Table<Task, string>;
  resources!: Table<Resource, string>;
  resourceLinks!: Table<ResourceLink, string>;
  progressRecords!: Table<ProgressRecord, string>;
  progressEvents!: Table<ProgressEvent, string>;
  studySessions!: Table<StudySession, string>;
  notes!: Table<Note, string>;
  evidence!: Table<Evidence, string>;
  assessments!: Table<Assessment, string>;
  assessmentAttempts!: Table<AssessmentAttempt, string>;
  mentorReviews!: Table<MentorReview, string>;
  skills!: Table<Skill, string>;
  skillLinks!: Table<SkillLink, string>;
  skillAssessments!: Table<SkillAssessment, string>;
  projects!: Table<Project, string>;
  projectMilestones!: Table<ProjectMilestone, string>;
  badgeDefinitions!: Table<BadgeDefinition, string>;
  earnedBadges!: Table<EarnedBadge, string>;
  xpTransactions!: Table<XPTransaction, string>;
  settings!: Table<AppSettings, string>;

  constructor(name = 'skillora-db') {
    super(name);

    this.version(1).stores({
      userProfiles: 'id, updatedAt',
      roles: 'id, status, updatedAt, archivedAt',
      learningPaths: 'id, status, *roleIds, sortOrder, updatedAt, archivedAt',
      courses: 'id, pathId, status, sortOrder, updatedAt, archivedAt',
      modules: 'id, courseId, sortOrder, updatedAt, archivedAt',
      lessons: 'id, moduleId, sortOrder, updatedAt, archivedAt',
      tasks: 'id, parentType, parentId, priority, dueDate, sortOrder, updatedAt, archivedAt',
      resources:
        'id, ownerType, ownerId, resourceType, verificationStatus, lastVerifiedAt, sortOrder, updatedAt, archivedAt',
      progressRecords: 'id, [entityType+entityId], entityId, status, updatedAt',
      progressEvents: 'id, [entityType+entityId], entityId, eventAt',
      studySessions: 'id, entityType, entityId, startedAt, createdAt',
      notes: 'id, [entityType+entityId], entityId, pinned, updatedAt, archivedAt',
      evidence: 'id, taskId, assessmentAttemptId, projectId, createdAt',
      assessments: 'id, [entityType+entityId], entityId, updatedAt',
      assessmentAttempts: 'id, assessmentId, attemptedAt',
      mentorReviews: 'id, [entityType+entityId], entityId, reviewerType, reviewedAt',
      skills: 'id, parentSkillId, category, updatedAt, archivedAt',
      skillLinks: 'id, skillId, [entityType+entityId], entityId',
      skillAssessments: 'id, skillId, assessedAt',
      projects: 'id, status, dueDate, sortOrder, updatedAt, archivedAt',
      projectMilestones: 'id, projectId, status, sortOrder',
      badgeDefinitions: 'id, isActive',
      earnedBadges: 'id, badgeDefinitionId, earnedAt',
      xpTransactions: 'id, &idempotencyKey, sourceType, sourceId, createdAt',
      settings: 'id, updatedAt',
    });

    this.version(2).stores({
      resourceLinks: 'id, resourceId, [entityType+entityId], entityId',
    });
  }
}

export type DatabaseInitResult = { ok: true; db: SkilloraDatabase } | { ok: false; error: string };

export async function initializeDatabase(
  db: SkilloraDatabase = new SkilloraDatabase()
): Promise<DatabaseInitResult> {
  try {
    await db.open();
    return { ok: true, db };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to open local IndexedDB database.';
    return { ok: false, error: message };
  }
}
