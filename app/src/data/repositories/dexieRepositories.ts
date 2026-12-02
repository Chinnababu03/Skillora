import type {
  AppSettings,
  Assessment,
  AssessmentAttempt,
  BadgeDefinition,
  Course,
  EarnedBadge,
  EntityId,
  Evidence,
  LearningPath,
  Lesson,
  MentorReview,
  Module,
  Note,
  ProgressEvent,
  ProgressRecord,
  Resource,
  Role,
  Skill,
  SkillAssessment,
  StudySession,
  Task,
  UserProfile,
  XPTransaction,
} from '../../domain/entities';
import type { EntityType, ProgressEventSource, ProgressStatus } from '../../domain/enums';
import {
  assessmentAttemptInputSchema,
  assessmentInputSchema,
  courseInputSchema,
  evidenceInputSchema,
  learningPathInputSchema,
  lessonInputSchema,
  mentorReviewInputSchema,
  moduleInputSchema,
  noteInputSchema,
  resourceInputSchema,
  roleInputSchema,
  safeUrlSchema,
  settingsInputSchema,
  skillAssessmentInputSchema,
  skillInputSchema,
  studySessionInputSchema,
  taskInputSchema,
  xpTransactionInputSchema,
  type AssessmentAttemptInput,
  type AssessmentInput,
  type CourseInput,
  type EvidenceInput,
  type LearningPathInput,
  type LessonInput,
  type MentorReviewInput,
  type ModuleInput,
  type NoteInput,
  type ResourceInput,
  type RoleInput,
  type SettingsInput,
  type SkillAssessmentInput,
  type SkillInput,
  type StudySessionInput,
  type TaskInput,
  type XPTransactionInput,
} from '../../domain/validation';
import type { SkilloraDatabase } from '../db/skilloraDb';
import type {
  AssessmentRepository,
  BadgeWithEarned,
  CurriculumRepository,
  EvidenceRepository,
  GamificationRepository,
  MentorReviewRepository,
  NotesRepository,
  ProgressRepository,
  RepositoryResult,
  SettingsRepository,
  SkillRepository,
} from './types';

function nowIso(): string {
  return new Date().toISOString();
}

function createId(): EntityId {
  return crypto.randomUUID();
}

async function safeRun<T>(operation: () => Promise<T>): Promise<RepositoryResult<T>> {
  try {
    const data = await operation();
    return { ok: true, data };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected database error.';
    return { ok: false, error: message };
  }
}

function filterArchived<T extends { archivedAt?: string }>(
  items: T[],
  includeArchived: boolean
): T[] {
  return includeArchived ? items : items.filter((item) => !item.archivedAt);
}

export class DexieCurriculumRepository implements CurriculumRepository {
  private readonly db: SkilloraDatabase;

  constructor(db: SkilloraDatabase) {
    this.db = db;
  }

  async listRoles(includeArchived = false): Promise<RepositoryResult<Role[]>> {
    return safeRun(async () => {
      const all = await this.db.roles.toArray();
      return filterArchived(all, includeArchived);
    });
  }

  async createRole(input: RoleInput): Promise<RepositoryResult<Role>> {
    return safeRun(async () => {
      const parsed = roleInputSchema.parse(input);
      const now = nowIso();
      const role: Role = {
        id: createId(),
        ...parsed,
        createdAt: now,
        updatedAt: now,
      };
      await this.db.roles.add(role);
      return role;
    });
  }

  async updateRole(id: EntityId, patch: Partial<RoleInput>): Promise<RepositoryResult<Role>> {
    return safeRun(async () => {
      const existing = await this.db.roles.get(id);
      if (!existing) {
        throw new Error(`Role not found: ${id}`);
      }
      const validated = roleInputSchema.partial().parse(patch);
      const updated: Role = {
        ...existing,
        ...validated,
        updatedAt: nowIso(),
      };
      await this.db.roles.put(updated);
      return updated;
    });
  }

  async archiveRole(id: EntityId): Promise<RepositoryResult<Role>> {
    return safeRun(async () => {
      const existing = await this.db.roles.get(id);
      if (!existing) {
        throw new Error(`Role not found: ${id}`);
      }
      const now = nowIso();
      const archived: Role = {
        ...existing,
        status: 'archived',
        archivedAt: now,
        updatedAt: now,
      };
      await this.db.roles.put(archived);
      return archived;
    });
  }

  async listLearningPaths(includeArchived = false): Promise<RepositoryResult<LearningPath[]>> {
    return safeRun(async () => {
      const all = await this.db.learningPaths.orderBy('sortOrder').toArray();
      return filterArchived(all, includeArchived);
    });
  }

  async createLearningPath(input: LearningPathInput): Promise<RepositoryResult<LearningPath>> {
    return safeRun(async () => {
      const parsed = learningPathInputSchema.parse(input);
      const now = nowIso();
      const path: LearningPath = {
        id: createId(),
        ...parsed,
        createdAt: now,
        updatedAt: now,
      };
      await this.db.learningPaths.add(path);
      return path;
    });
  }

  async updateLearningPath(
    id: EntityId,
    patch: Partial<LearningPathInput>
  ): Promise<RepositoryResult<LearningPath>> {
    return safeRun(async () => {
      const existing = await this.db.learningPaths.get(id);
      if (!existing) {
        throw new Error(`Journey not found: ${id}`);
      }
      const validated = learningPathInputSchema.partial().parse(patch);
      const updated: LearningPath = {
        ...existing,
        ...validated,
        updatedAt: nowIso(),
      };
      await this.db.learningPaths.put(updated);
      return updated;
    });
  }

  async archiveLearningPath(id: EntityId): Promise<RepositoryResult<LearningPath>> {
    return safeRun(async () => {
      const existing = await this.db.learningPaths.get(id);
      if (!existing) {
        throw new Error(`Journey not found: ${id}`);
      }
      const now = nowIso();
      const archived: LearningPath = {
        ...existing,
        status: 'archived',
        archivedAt: now,
        updatedAt: now,
      };
      await this.db.learningPaths.put(archived);
      return archived;
    });
  }

  async listCourses(
    pathId?: EntityId,
    includeArchived = false
  ): Promise<RepositoryResult<Course[]>> {
    return safeRun(async () => {
      const all = pathId
        ? await this.db.courses.where('pathId').equals(pathId).sortBy('sortOrder')
        : await this.db.courses.orderBy('sortOrder').toArray();
      return filterArchived(all, includeArchived);
    });
  }

  async getCourse(id: EntityId): Promise<RepositoryResult<Course | null>> {
    return safeRun(async () => (await this.db.courses.get(id)) ?? null);
  }

  async createCourse(input: CourseInput): Promise<RepositoryResult<Course>> {
    return safeRun(async () => {
      const parsed = courseInputSchema.parse(input);
      const now = nowIso();
      const course: Course = {
        id: createId(),
        ...parsed,
        createdAt: now,
        updatedAt: now,
      };
      await this.db.courses.add(course);
      return course;
    });
  }

  async updateCourse(id: EntityId, patch: Partial<CourseInput>): Promise<RepositoryResult<Course>> {
    return safeRun(async () => {
      const existing = await this.db.courses.get(id);
      if (!existing) {
        throw new Error(`Course not found: ${id}`);
      }
      const validated = courseInputSchema.partial().parse(patch);
      const updated: Course = {
        ...existing,
        ...validated,
        updatedAt: nowIso(),
      };
      await this.db.courses.put(updated);
      return updated;
    });
  }

  async archiveCourse(id: EntityId): Promise<RepositoryResult<Course>> {
    return safeRun(async () => {
      const existing = await this.db.courses.get(id);
      if (!existing) {
        throw new Error(`Course not found: ${id}`);
      }
      const now = nowIso();
      const archived: Course = {
        ...existing,
        status: 'archived',
        archivedAt: now,
        updatedAt: now,
      };
      await this.db.courses.put(archived);
      return archived;
    });
  }

  async listModules(
    courseId: EntityId,
    includeArchived = false
  ): Promise<RepositoryResult<Module[]>> {
    return safeRun(async () => {
      const all = await this.db.modules.where('courseId').equals(courseId).sortBy('sortOrder');
      return filterArchived(all, includeArchived);
    });
  }

  async getModule(id: EntityId): Promise<RepositoryResult<Module | null>> {
    return safeRun(async () => (await this.db.modules.get(id)) ?? null);
  }

  async createModule(input: ModuleInput): Promise<RepositoryResult<Module>> {
    return safeRun(async () => {
      const parsed = moduleInputSchema.parse(input);
      const now = nowIso();
      const mod: Module = {
        id: createId(),
        ...parsed,
        createdAt: now,
        updatedAt: now,
      };
      await this.db.modules.add(mod);
      return mod;
    });
  }

  async updateModule(id: EntityId, patch: Partial<ModuleInput>): Promise<RepositoryResult<Module>> {
    return safeRun(async () => {
      const existing = await this.db.modules.get(id);
      if (!existing) throw new Error(`Stage not found: ${id}`);
      const validated = moduleInputSchema.partial().parse(patch);
      const updated: Module = { ...existing, ...validated, updatedAt: nowIso() };
      await this.db.modules.put(updated);
      return updated;
    });
  }

  async archiveModule(id: EntityId): Promise<RepositoryResult<Module>> {
    return safeRun(async () => {
      const existing = await this.db.modules.get(id);
      if (!existing) throw new Error(`Stage not found: ${id}`);
      const now = nowIso();
      const archived: Module = { ...existing, archivedAt: now, updatedAt: now };
      await this.db.modules.put(archived);
      return archived;
    });
  }

  async listLessons(
    moduleId: EntityId,
    includeArchived = false
  ): Promise<RepositoryResult<Lesson[]>> {
    return safeRun(async () => {
      const all = await this.db.lessons.where('moduleId').equals(moduleId).sortBy('sortOrder');
      return filterArchived(all, includeArchived);
    });
  }

  async getLesson(id: EntityId): Promise<RepositoryResult<Lesson | null>> {
    return safeRun(async () => (await this.db.lessons.get(id)) ?? null);
  }

  async createLesson(input: LessonInput): Promise<RepositoryResult<Lesson>> {
    return safeRun(async () => {
      const parsed = lessonInputSchema.parse(input);
      const now = nowIso();
      const lesson: Lesson = {
        id: createId(),
        ...parsed,
        createdAt: now,
        updatedAt: now,
      };
      await this.db.lessons.add(lesson);
      return lesson;
    });
  }

  async updateLesson(id: EntityId, patch: Partial<LessonInput>): Promise<RepositoryResult<Lesson>> {
    return safeRun(async () => {
      const existing = await this.db.lessons.get(id);
      if (!existing) throw new Error(`Lesson not found: ${id}`);
      const validated = lessonInputSchema.partial().parse(patch);
      const updated: Lesson = { ...existing, ...validated, updatedAt: nowIso() };
      await this.db.lessons.put(updated);
      return updated;
    });
  }

  async archiveLesson(id: EntityId): Promise<RepositoryResult<Lesson>> {
    return safeRun(async () => {
      const existing = await this.db.lessons.get(id);
      if (!existing) throw new Error(`Lesson not found: ${id}`);
      const now = nowIso();
      const archived: Lesson = { ...existing, archivedAt: now, updatedAt: now };
      await this.db.lessons.put(archived);
      return archived;
    });
  }

  async listTasks(
    parentType: Task['parentType'],
    parentId: EntityId,
    includeArchived = false
  ): Promise<RepositoryResult<Task[]>> {
    return safeRun(async () => {
      const all = await this.db.tasks
        .where('parentId')
        .equals(parentId)
        .filter((task) => task.parentType === parentType)
        .sortBy('sortOrder');
      return filterArchived(all, includeArchived);
    });
  }

  async createTask(input: TaskInput): Promise<RepositoryResult<Task>> {
    return safeRun(async () => {
      const parsed = taskInputSchema.parse(input);
      const now = nowIso();
      const task: Task = {
        id: createId(),
        ...parsed,
        createdAt: now,
        updatedAt: now,
      };
      await this.db.tasks.add(task);
      return task;
    });
  }

  async updateTask(id: EntityId, patch: Partial<TaskInput>): Promise<RepositoryResult<Task>> {
    return safeRun(async () => {
      const existing = await this.db.tasks.get(id);
      if (!existing) throw new Error(`Quest not found: ${id}`);
      const validated = taskInputSchema.partial().parse(patch);
      const updated: Task = { ...existing, ...validated, updatedAt: nowIso() };
      await this.db.tasks.put(updated);
      return updated;
    });
  }

  async archiveTask(id: EntityId): Promise<RepositoryResult<Task>> {
    return safeRun(async () => {
      const existing = await this.db.tasks.get(id);
      if (!existing) throw new Error(`Quest not found: ${id}`);
      const now = nowIso();
      const archived: Task = { ...existing, archivedAt: now, updatedAt: now };
      await this.db.tasks.put(archived);
      return archived;
    });
  }

  async listAllResources(includeArchived = false): Promise<RepositoryResult<Resource[]>> {
    return safeRun(async () => {
      const all = await this.db.resources.orderBy('updatedAt').reverse().toArray();
      return filterArchived(all, includeArchived);
    });
  }

  async listResources(
    ownerType: EntityType,
    ownerId: EntityId,
    includeArchived = false
  ): Promise<RepositoryResult<Resource[]>> {
    return safeRun(async () => {
      const all = await this.db.resources
        .where('ownerId')
        .equals(ownerId)
        .filter((res) => res.ownerType === ownerType)
        .sortBy('sortOrder');
      return filterArchived(all, includeArchived);
    });
  }

  async createResource(input: ResourceInput): Promise<RepositoryResult<Resource>> {
    return safeRun(async () => {
      const parsed = resourceInputSchema.parse(input);
      const now = nowIso();
      const resource: Resource = {
        id: createId(),
        ...parsed,
        createdAt: now,
        updatedAt: now,
      };
      await this.db.resources.add(resource);
      return resource;
    });
  }

  async updateResource(
    id: EntityId,
    patch: Partial<ResourceInput>
  ): Promise<RepositoryResult<Resource>> {
    return safeRun(async () => {
      const existing = await this.db.resources.get(id);
      if (!existing) throw new Error(`Resource not found: ${id}`);
      const validated = resourceInputSchema.partial().parse(patch);
      const updated: Resource = { ...existing, ...validated, updatedAt: nowIso() };
      await this.db.resources.put(updated);
      return updated;
    });
  }

  async verifyResource(id: EntityId): Promise<RepositoryResult<Resource>> {
    return safeRun(async () => {
      const existing = await this.db.resources.get(id);
      if (!existing) throw new Error(`Resource not found: ${id}`);
      const now = nowIso();
      const verified: Resource = {
        ...existing,
        verificationStatus: 'verified',
        lastVerifiedAt: now,
        updatedAt: now,
      };
      await this.db.resources.put(verified);
      return verified;
    });
  }

  async archiveResource(id: EntityId): Promise<RepositoryResult<Resource>> {
    return safeRun(async () => {
      const existing = await this.db.resources.get(id);
      if (!existing) throw new Error(`Resource not found: ${id}`);
      const now = nowIso();
      const archived: Resource = { ...existing, archivedAt: now, updatedAt: now };
      await this.db.resources.put(archived);
      return archived;
    });
  }
}

export class DexieProgressRepository implements ProgressRepository {
  private readonly db: SkilloraDatabase;

  constructor(db: SkilloraDatabase) {
    this.db = db;
  }

  async getProgress(
    entityType: EntityType,
    entityId: EntityId
  ): Promise<RepositoryResult<ProgressRecord | null>> {
    return safeRun(async () => {
      const record = await this.db.progressRecords
        .where('[entityType+entityId]')
        .equals([entityType, entityId])
        .first();
      return record ?? null;
    });
  }

  async setProgressStatus(params: {
    entityType: EntityType;
    entityId: EntityId;
    status: ProgressStatus;
    source?: ProgressEventSource;
    note?: string;
    isManualOverride?: boolean;
    overrideReason?: string;
  }): Promise<RepositoryResult<ProgressRecord>> {
    return safeRun(async () => {
      return this.db.transaction(
        'rw',
        [this.db.progressRecords, this.db.progressEvents],
        async () => {
          const now = nowIso();
          const existing = await this.db.progressRecords
            .where('[entityType+entityId]')
            .equals([params.entityType, params.entityId])
            .first();

          const isCompletedLike = params.status === 'completed' || params.status === 'mastered';
          const record: ProgressRecord = {
            id: existing?.id ?? createId(),
            entityType: params.entityType,
            entityId: params.entityId,
            status: params.status,
            startedAt: existing?.startedAt ?? (params.status !== 'not-started' ? now : undefined),
            completedAt: existing?.completedAt ?? (isCompletedLike ? now : undefined),
            timeSpentMinutes: existing?.timeSpentMinutes ?? 0,
            confidence: existing?.confidence,
            reflection: existing?.reflection,
            isManualOverride: params.isManualOverride ?? existing?.isManualOverride ?? false,
            overrideReason: params.overrideReason ?? existing?.overrideReason,
            updatedAt: now,
          };

          await this.db.progressRecords.put(record);

          const event: ProgressEvent = {
            id: createId(),
            entityType: params.entityType,
            entityId: params.entityId,
            previousStatus: existing?.status,
            newStatus: params.status,
            eventAt: now,
            note: params.note,
            source: params.source ?? 'user',
          };

          await this.db.progressEvents.add(event);
          return record;
        }
      );
    });
  }

  async listProgressEvents(
    entityType: EntityType,
    entityId: EntityId
  ): Promise<RepositoryResult<ProgressEvent[]>> {
    return safeRun(async () => {
      return this.db.progressEvents
        .where('[entityType+entityId]')
        .equals([entityType, entityId])
        .sortBy('eventAt');
    });
  }

  async listProgressForEntities(
    entityType: EntityType,
    entityIds: EntityId[]
  ): Promise<RepositoryResult<Record<EntityId, ProgressRecord>>> {
    return safeRun(async () => {
      const map: Record<EntityId, ProgressRecord> = {};
      if (entityIds.length === 0) return map;
      const records = await this.db.progressRecords
        .where('entityId')
        .anyOf(entityIds)
        .filter((r) => r.entityType === entityType)
        .toArray();
      for (const r of records) {
        map[r.entityId] = r;
      }
      return map;
    });
  }

  async addStudySession(input: StudySessionInput): Promise<RepositoryResult<StudySession>> {
    return safeRun(async () => {
      const parsed = studySessionInputSchema.parse(input);
      return this.db.transaction(
        'rw',
        [this.db.studySessions, this.db.progressRecords],
        async () => {
          const now = nowIso();
          const session: StudySession = {
            id: createId(),
            ...parsed,
            createdAt: now,
          };
          await this.db.studySessions.add(session);

          if (parsed.entityType && parsed.entityId) {
            const existing = await this.db.progressRecords
              .where('[entityType+entityId]')
              .equals([parsed.entityType, parsed.entityId])
              .first();
            const updatedRecord: ProgressRecord = {
              id: existing?.id ?? createId(),
              entityType: parsed.entityType,
              entityId: parsed.entityId,
              status: existing?.status ?? 'in-progress',
              startedAt: existing?.startedAt ?? parsed.startedAt,
              completedAt: existing?.completedAt,
              timeSpentMinutes: (existing?.timeSpentMinutes ?? 0) + parsed.durationMinutes,
              confidence: existing?.confidence,
              reflection: existing?.reflection,
              isManualOverride: existing?.isManualOverride ?? false,
              overrideReason: existing?.overrideReason,
              updatedAt: now,
            };
            await this.db.progressRecords.put(updatedRecord);
          }

          return session;
        }
      );
    });
  }

  async listStudySessions(
    entityType?: EntityType,
    entityId?: EntityId
  ): Promise<RepositoryResult<StudySession[]>> {
    return safeRun(async () => {
      const all =
        entityType && entityId
          ? await this.db.studySessions
              .where('entityId')
              .equals(entityId)
              .filter((s) => s.entityType === entityType)
              .toArray()
          : await this.db.studySessions.orderBy('startedAt').reverse().toArray();
      return all.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
    });
  }
}

export class DexieSettingsRepository implements SettingsRepository {
  private readonly db: SkilloraDatabase;

  constructor(db: SkilloraDatabase) {
    this.db = db;
  }

  async getSettings(): Promise<RepositoryResult<AppSettings | null>> {
    return safeRun(async () => {
      const first = await this.db.settings.toCollection().first();
      return first ?? null;
    });
  }

  async saveSettings(input: SettingsInput): Promise<RepositoryResult<AppSettings>> {
    return safeRun(async () => {
      const parsed = settingsInputSchema.parse(input);
      const existing = await this.db.settings.toCollection().first();
      const now = nowIso();
      const updated: AppSettings = {
        id: existing?.id ?? 'default-settings',
        ...parsed,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      await this.db.settings.put(updated);
      return updated;
    });
  }

  async getProfile(): Promise<RepositoryResult<UserProfile | null>> {
    return safeRun(async () => {
      const first = await this.db.userProfiles.toCollection().first();
      return first ?? null;
    });
  }

  async saveProfile(profile: Partial<UserProfile>): Promise<RepositoryResult<UserProfile>> {
    return safeRun(async () => {
      const existing = await this.db.userProfiles.toCollection().first();
      const now = nowIso();
      const updated: UserProfile = {
        id: existing?.id ?? 'default-profile',
        careerGoals: existing?.careerGoals ?? [],
        weeklyStudyTargetMinutes: existing?.weeklyStudyTargetMinutes ?? 300,
        timezone: existing?.timezone ?? 'UTC',
        theme: existing?.theme ?? 'system',
        gamificationMode: existing?.gamificationMode ?? 'full',
        defaultSessionMinutes: existing?.defaultSessionMinutes ?? 45,
        ...existing,
        ...profile,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      await this.db.userProfiles.put(updated);
      return updated;
    });
  }
}

export class DexieNotesRepository implements NotesRepository {
  private readonly db: SkilloraDatabase;

  constructor(db: SkilloraDatabase) {
    this.db = db;
  }

  async listNotes(
    entityType?: EntityType,
    entityId?: EntityId,
    includeArchived = false
  ): Promise<RepositoryResult<Note[]>> {
    return safeRun(async () => {
      const all =
        entityType && entityId
          ? await this.db.notes
              .where('[entityType+entityId]')
              .equals([entityType, entityId])
              .toArray()
          : await this.db.notes.orderBy('updatedAt').reverse().toArray();
      const filtered = filterArchived(all, includeArchived);
      return filtered.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
    });
  }

  async createNote(input: NoteInput): Promise<RepositoryResult<Note>> {
    return safeRun(async () => {
      const parsed = noteInputSchema.parse(input);
      const now = nowIso();
      const note: Note = {
        id: createId(),
        ...parsed,
        createdAt: now,
        updatedAt: now,
      };
      await this.db.notes.add(note);
      return note;
    });
  }

  async updateNote(id: EntityId, patch: Partial<NoteInput>): Promise<RepositoryResult<Note>> {
    return safeRun(async () => {
      const existing = await this.db.notes.get(id);
      if (!existing) throw new Error(`Note not found: ${id}`);
      const validated = noteInputSchema.partial().parse(patch);
      const updated: Note = { ...existing, ...validated, updatedAt: nowIso() };
      await this.db.notes.put(updated);
      return updated;
    });
  }

  async archiveNote(id: EntityId): Promise<RepositoryResult<Note>> {
    return safeRun(async () => {
      const existing = await this.db.notes.get(id);
      if (!existing) throw new Error(`Note not found: ${id}`);
      const now = nowIso();
      const archived: Note = { ...existing, archivedAt: now, updatedAt: now };
      await this.db.notes.put(archived);
      return archived;
    });
  }
}

export class DexieEvidenceRepository implements EvidenceRepository {
  private readonly db: SkilloraDatabase;

  constructor(db: SkilloraDatabase) {
    this.db = db;
  }

  async listEvidence(filter?: {
    taskId?: EntityId;
    assessmentAttemptId?: EntityId;
    projectId?: EntityId;
  }): Promise<RepositoryResult<Evidence[]>> {
    return safeRun(async () => {
      if (filter?.taskId) {
        return this.db.evidence.where('taskId').equals(filter.taskId).reverse().sortBy('createdAt');
      }
      if (filter?.assessmentAttemptId) {
        return this.db.evidence
          .where('assessmentAttemptId')
          .equals(filter.assessmentAttemptId)
          .reverse()
          .sortBy('createdAt');
      }
      if (filter?.projectId) {
        return this.db.evidence
          .where('projectId')
          .equals(filter.projectId)
          .reverse()
          .sortBy('createdAt');
      }
      return this.db.evidence.orderBy('createdAt').reverse().toArray();
    });
  }

  async createEvidence(input: EvidenceInput): Promise<RepositoryResult<Evidence>> {
    return safeRun(async () => {
      const parsed = evidenceInputSchema.parse(input);
      if (parsed.evidenceType === 'url' || parsed.evidenceType === 'repository') {
        safeUrlSchema.parse(parsed.value);
      }
      const evidence: Evidence = {
        id: createId(),
        ...parsed,
        createdAt: nowIso(),
      };
      await this.db.evidence.add(evidence);
      return evidence;
    });
  }

  async deleteEvidence(id: EntityId): Promise<RepositoryResult<void>> {
    return safeRun(async () => {
      await this.db.evidence.delete(id);
    });
  }
}

export class DexieAssessmentRepository implements AssessmentRepository {
  private readonly db: SkilloraDatabase;

  constructor(db: SkilloraDatabase) {
    this.db = db;
  }

  async listAssessments(
    entityType?: EntityType,
    entityId?: EntityId
  ): Promise<RepositoryResult<Assessment[]>> {
    return safeRun(async () => {
      if (entityType && entityId) {
        return this.db.assessments
          .where('[entityType+entityId]')
          .equals([entityType, entityId])
          .toArray();
      }
      return this.db.assessments.orderBy('updatedAt').reverse().toArray();
    });
  }

  async createAssessment(input: AssessmentInput): Promise<RepositoryResult<Assessment>> {
    return safeRun(async () => {
      const parsed = assessmentInputSchema.parse(input);
      const now = nowIso();
      const assessment: Assessment = {
        id: createId(),
        ...parsed,
        createdAt: now,
        updatedAt: now,
      };
      await this.db.assessments.add(assessment);
      return assessment;
    });
  }

  async listAttempts(assessmentId: EntityId): Promise<RepositoryResult<AssessmentAttempt[]>> {
    return safeRun(async () => {
      const list = await this.db.assessmentAttempts
        .where('assessmentId')
        .equals(assessmentId)
        .toArray();
      return list.sort((a, b) => b.attemptedAt.localeCompare(a.attemptedAt));
    });
  }

  async recordAttempt(input: AssessmentAttemptInput): Promise<RepositoryResult<AssessmentAttempt>> {
    return safeRun(async () => {
      const parsed = assessmentAttemptInputSchema.parse(input);
      const attempt: AssessmentAttempt = {
        id: createId(),
        ...parsed,
        attemptedAt: nowIso(),
      };
      await this.db.assessmentAttempts.add(attempt);
      return attempt;
    });
  }
}

export class DexieSkillRepository implements SkillRepository {
  private readonly db: SkilloraDatabase;

  constructor(db: SkilloraDatabase) {
    this.db = db;
  }

  async listSkills(includeArchived = false): Promise<RepositoryResult<Skill[]>> {
    return safeRun(async () => {
      const all = await this.db.skills.orderBy('updatedAt').reverse().toArray();
      return filterArchived(all, includeArchived);
    });
  }

  async createSkill(input: SkillInput): Promise<RepositoryResult<Skill>> {
    return safeRun(async () => {
      const parsed = skillInputSchema.parse(input);
      const now = nowIso();
      const skill: Skill = {
        id: createId(),
        ...parsed,
        createdAt: now,
        updatedAt: now,
      };
      await this.db.skills.add(skill);
      return skill;
    });
  }

  async updateSkill(id: EntityId, patch: Partial<SkillInput>): Promise<RepositoryResult<Skill>> {
    return safeRun(async () => {
      const existing = await this.db.skills.get(id);
      if (!existing) throw new Error(`Skill not found: ${id}`);
      const validated = skillInputSchema.partial().parse(patch);
      const updated: Skill = { ...existing, ...validated, updatedAt: nowIso() };
      await this.db.skills.put(updated);
      return updated;
    });
  }

  async archiveSkill(id: EntityId): Promise<RepositoryResult<Skill>> {
    return safeRun(async () => {
      const existing = await this.db.skills.get(id);
      if (!existing) throw new Error(`Skill not found: ${id}`);
      const now = nowIso();
      const archived: Skill = { ...existing, archivedAt: now, updatedAt: now };
      await this.db.skills.put(archived);
      return archived;
    });
  }

  async listSkillAssessments(skillId: EntityId): Promise<RepositoryResult<SkillAssessment[]>> {
    return safeRun(async () => {
      const list = await this.db.skillAssessments.where('skillId').equals(skillId).toArray();
      return list.sort((a, b) => b.assessedAt.localeCompare(a.assessedAt));
    });
  }

  async recordSkillAssessment(
    input: SkillAssessmentInput
  ): Promise<RepositoryResult<SkillAssessment>> {
    return safeRun(async () => {
      const parsed = skillAssessmentInputSchema.parse(input);
      const assessment: SkillAssessment = {
        id: createId(),
        ...parsed,
        assessedAt: nowIso(),
      };
      await this.db.skillAssessments.add(assessment);
      return assessment;
    });
  }
}

const DEFAULT_BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'badge-first-step',
    name: 'First Step',
    description: 'Complete or master your first lesson.',
    iconKey: 'compass',
    criteriaType: 'completed_lessons',
    criteriaConfig: { minCount: 1 },
    xpReward: 25,
    isActive: true,
  },
  {
    id: 'badge-deep-focus',
    name: 'Deep Focus',
    description: 'Log at least 60 minutes of focused study time.',
    iconKey: 'clock',
    criteriaType: 'study_minutes',
    criteriaConfig: { minMinutes: 60 },
    xpReward: 40,
    isActive: true,
  },
  {
    id: 'badge-verified-builder',
    name: 'Verified Builder',
    description: 'Attach proof or evidence to a quest or challenge.',
    iconKey: 'shield-check',
    criteriaType: 'evidence_count',
    criteriaConfig: { minCount: 1 },
    xpReward: 50,
    isActive: true,
  },
  {
    id: 'badge-reflective-learner',
    name: 'Reflective Learner',
    description: 'Complete a rubric-based Mentor Desk review.',
    iconKey: 'message-square-quote',
    criteriaType: 'mentor_reviews',
    criteriaConfig: { minCount: 1 },
    xpReward: 40,
    isActive: true,
  },
  {
    id: 'badge-challenge-cleared',
    name: 'Challenge Cleared',
    description: 'Pass a knowledge check or practical assessment.',
    iconKey: 'trophy',
    criteriaType: 'passed_assessments',
    criteriaConfig: { minCount: 1 },
    xpReward: 60,
    isActive: true,
  },
];

export class DexieMentorReviewRepository implements MentorReviewRepository {
  private readonly db: SkilloraDatabase;

  constructor(db: SkilloraDatabase) {
    this.db = db;
  }

  async listReviews(
    entityType?: EntityType,
    entityId?: EntityId
  ): Promise<RepositoryResult<MentorReview[]>> {
    return safeRun(async () => {
      const list =
        entityType && entityId
          ? await this.db.mentorReviews
              .where('[entityType+entityId]')
              .equals([entityType, entityId])
              .toArray()
          : await this.db.mentorReviews.orderBy('reviewedAt').reverse().toArray();
      return list.sort((a, b) => b.reviewedAt.localeCompare(a.reviewedAt));
    });
  }

  async createReview(input: MentorReviewInput): Promise<RepositoryResult<MentorReview>> {
    return safeRun(async () => {
      const parsed = mentorReviewInputSchema.parse(input);
      const review: MentorReview = {
        id: createId(),
        ...parsed,
        reviewedAt: nowIso(),
      };
      await this.db.mentorReviews.add(review);
      return review;
    });
  }
}

export class DexieGamificationRepository implements GamificationRepository {
  private readonly db: SkilloraDatabase;

  constructor(db: SkilloraDatabase) {
    this.db = db;
  }

  async listXPTransactions(): Promise<RepositoryResult<XPTransaction[]>> {
    return safeRun(async () => {
      const list = await this.db.xpTransactions.orderBy('createdAt').reverse().toArray();
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    });
  }

  async awardXP(input: XPTransactionInput): Promise<RepositoryResult<XPTransaction>> {
    return safeRun(async () => {
      const parsed = xpTransactionInputSchema.parse(input);
      return this.db.transaction('rw', [this.db.xpTransactions], async () => {
        const existing = await this.db.xpTransactions
          .where('idempotencyKey')
          .equals(parsed.idempotencyKey)
          .first();
        if (existing) {
          return existing;
        }
        const tx: XPTransaction = {
          id: createId(),
          ...parsed,
          createdAt: nowIso(),
        };
        await this.db.xpTransactions.add(tx);
        return tx;
      });
    });
  }

  private async ensureDefaultBadges(): Promise<BadgeDefinition[]> {
    const count = await this.db.badgeDefinitions.count();
    if (count === 0) {
      await this.db.badgeDefinitions.bulkPut(DEFAULT_BADGE_DEFINITIONS);
    }
    return this.db.badgeDefinitions.filter((b) => b.isActive).toArray();
  }

  async listBadgesWithStatus(): Promise<RepositoryResult<BadgeWithEarned[]>> {
    return safeRun(async () => {
      const defs = await this.ensureDefaultBadges();
      const earnedList = await this.db.earnedBadges.toArray();
      const earnedMap = new Map(earnedList.map((e) => [e.badgeDefinitionId, e]));
      return defs.map((definition) => ({
        definition,
        earned: earnedMap.get(definition.id) ?? null,
      }));
    });
  }

  async evaluateAndAwardBadges(): Promise<RepositoryResult<EarnedBadge[]>> {
    return safeRun(async () => {
      const defs = await this.ensureDefaultBadges();
      const existingEarned = await this.db.earnedBadges.toArray();
      const earnedSet = new Set(existingEarned.map((e) => e.badgeDefinitionId));

      const [progressRecords, studySessions, evidenceCount, reviewCount, attempts] =
        await Promise.all([
          this.db.progressRecords.toArray(),
          this.db.studySessions.toArray(),
          this.db.evidence.count(),
          this.db.mentorReviews.count(),
          this.db.assessmentAttempts.toArray(),
        ]);

      const completedLessons = progressRecords.filter(
        (p) => p.entityType === 'lesson' && (p.status === 'completed' || p.status === 'mastered')
      ).length;
      const totalStudyMinutes = studySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
      const passedAssessments = attempts.filter((a) => a.passed === true).length;

      const newlyEarned: EarnedBadge[] = [];
      for (const def of defs) {
        if (earnedSet.has(def.id)) continue;

        let qualified = false;
        let summary = '';
        if (def.criteriaType === 'completed_lessons' && completedLessons >= 1) {
          qualified = true;
          summary = `${completedLessons} lesson(s) completed or mastered`;
        } else if (def.criteriaType === 'study_minutes' && totalStudyMinutes >= 60) {
          qualified = true;
          summary = `${totalStudyMinutes} minutes of focused study`;
        } else if (def.criteriaType === 'evidence_count' && evidenceCount >= 1) {
          qualified = true;
          summary = `${evidenceCount} evidence artifact(s) attached`;
        } else if (def.criteriaType === 'mentor_reviews' && reviewCount >= 1) {
          qualified = true;
          summary = `${reviewCount} Mentor Desk review(s) recorded`;
        } else if (def.criteriaType === 'passed_assessments' && passedAssessments >= 1) {
          qualified = true;
          summary = `${passedAssessments} challenge(s) passed`;
        }

        if (qualified) {
          const earned: EarnedBadge = {
            id: createId(),
            badgeDefinitionId: def.id,
            earnedAt: nowIso(),
            evidenceSummary: summary,
          };
          await this.db.earnedBadges.add(earned);
          if (def.xpReward > 0) {
            await this.awardXP({
              sourceType: 'badge',
              sourceId: def.id,
              points: def.xpReward,
              reason: `Earned badge: ${def.name}`,
              idempotencyKey: `badge:${def.id}`,
            });
          }
          newlyEarned.push(earned);
        }
      }

      return newlyEarned;
    });
  }
}
