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
import type {
  AssessmentAttemptInput,
  AssessmentInput,
  CourseInput,
  EvidenceInput,
  LearningPathInput,
  LessonInput,
  MentorReviewInput,
  ModuleInput,
  NoteInput,
  ResourceInput,
  RoleInput,
  SettingsInput,
  SkillAssessmentInput,
  SkillInput,
  StudySessionInput,
  TaskInput,
  XPTransactionInput,
} from '../../domain/validation';

export type RepositoryResult<T> = { ok: true; data: T } | { ok: false; error: string };

export interface CurriculumRepository {
  listRoles(includeArchived?: boolean): Promise<RepositoryResult<Role[]>>;
  createRole(input: RoleInput): Promise<RepositoryResult<Role>>;
  updateRole(id: EntityId, patch: Partial<RoleInput>): Promise<RepositoryResult<Role>>;
  archiveRole(id: EntityId): Promise<RepositoryResult<Role>>;

  listLearningPaths(includeArchived?: boolean): Promise<RepositoryResult<LearningPath[]>>;
  createLearningPath(input: LearningPathInput): Promise<RepositoryResult<LearningPath>>;
  updateLearningPath(
    id: EntityId,
    patch: Partial<LearningPathInput>
  ): Promise<RepositoryResult<LearningPath>>;
  archiveLearningPath(id: EntityId): Promise<RepositoryResult<LearningPath>>;

  listCourses(pathId?: EntityId, includeArchived?: boolean): Promise<RepositoryResult<Course[]>>;
  getCourse(id: EntityId): Promise<RepositoryResult<Course | null>>;
  createCourse(input: CourseInput): Promise<RepositoryResult<Course>>;
  updateCourse(id: EntityId, patch: Partial<CourseInput>): Promise<RepositoryResult<Course>>;
  archiveCourse(id: EntityId): Promise<RepositoryResult<Course>>;

  listModules(courseId: EntityId, includeArchived?: boolean): Promise<RepositoryResult<Module[]>>;
  getModule(id: EntityId): Promise<RepositoryResult<Module | null>>;
  createModule(input: ModuleInput): Promise<RepositoryResult<Module>>;
  updateModule(id: EntityId, patch: Partial<ModuleInput>): Promise<RepositoryResult<Module>>;
  archiveModule(id: EntityId): Promise<RepositoryResult<Module>>;

  listLessons(moduleId: EntityId, includeArchived?: boolean): Promise<RepositoryResult<Lesson[]>>;
  getLesson(id: EntityId): Promise<RepositoryResult<Lesson | null>>;
  createLesson(input: LessonInput): Promise<RepositoryResult<Lesson>>;
  updateLesson(id: EntityId, patch: Partial<LessonInput>): Promise<RepositoryResult<Lesson>>;
  archiveLesson(id: EntityId): Promise<RepositoryResult<Lesson>>;

  listTasks(
    parentType: Task['parentType'],
    parentId: EntityId,
    includeArchived?: boolean
  ): Promise<RepositoryResult<Task[]>>;
  createTask(input: TaskInput): Promise<RepositoryResult<Task>>;
  updateTask(id: EntityId, patch: Partial<TaskInput>): Promise<RepositoryResult<Task>>;
  archiveTask(id: EntityId): Promise<RepositoryResult<Task>>;

  listAllResources(includeArchived?: boolean): Promise<RepositoryResult<Resource[]>>;
  listResources(
    ownerType: EntityType,
    ownerId: EntityId,
    includeArchived?: boolean
  ): Promise<RepositoryResult<Resource[]>>;
  createResource(input: ResourceInput): Promise<RepositoryResult<Resource>>;
  updateResource(id: EntityId, patch: Partial<ResourceInput>): Promise<RepositoryResult<Resource>>;
  verifyResource(id: EntityId): Promise<RepositoryResult<Resource>>;
  archiveResource(id: EntityId): Promise<RepositoryResult<Resource>>;
}

export interface NotesRepository {
  listNotes(
    entityType?: EntityType,
    entityId?: EntityId,
    includeArchived?: boolean
  ): Promise<RepositoryResult<Note[]>>;
  createNote(input: NoteInput): Promise<RepositoryResult<Note>>;
  updateNote(id: EntityId, patch: Partial<NoteInput>): Promise<RepositoryResult<Note>>;
  archiveNote(id: EntityId): Promise<RepositoryResult<Note>>;
}

export interface ProgressRepository {
  getProgress(
    entityType: EntityType,
    entityId: EntityId
  ): Promise<RepositoryResult<ProgressRecord | null>>;
  listProgressForEntities(
    entityType: EntityType,
    entityIds: EntityId[]
  ): Promise<RepositoryResult<Record<EntityId, ProgressRecord>>>;
  setProgressStatus(params: {
    entityType: EntityType;
    entityId: EntityId;
    status: ProgressStatus;
    source?: ProgressEventSource;
    note?: string;
    isManualOverride?: boolean;
    overrideReason?: string;
  }): Promise<RepositoryResult<ProgressRecord>>;
  listProgressEvents(
    entityType: EntityType,
    entityId: EntityId
  ): Promise<RepositoryResult<ProgressEvent[]>>;
  addStudySession(input: StudySessionInput): Promise<RepositoryResult<StudySession>>;
  listStudySessions(
    entityType?: EntityType,
    entityId?: EntityId
  ): Promise<RepositoryResult<StudySession[]>>;
}

export interface EvidenceRepository {
  listEvidence(filter?: {
    taskId?: EntityId;
    assessmentAttemptId?: EntityId;
    projectId?: EntityId;
  }): Promise<RepositoryResult<Evidence[]>>;
  createEvidence(input: EvidenceInput): Promise<RepositoryResult<Evidence>>;
  deleteEvidence(id: EntityId): Promise<RepositoryResult<void>>;
}

export interface AssessmentRepository {
  listAssessments(
    entityType?: EntityType,
    entityId?: EntityId
  ): Promise<RepositoryResult<Assessment[]>>;
  createAssessment(input: AssessmentInput): Promise<RepositoryResult<Assessment>>;
  listAttempts(assessmentId: EntityId): Promise<RepositoryResult<AssessmentAttempt[]>>;
  recordAttempt(input: AssessmentAttemptInput): Promise<RepositoryResult<AssessmentAttempt>>;
}

export interface SkillRepository {
  listSkills(includeArchived?: boolean): Promise<RepositoryResult<Skill[]>>;
  createSkill(input: SkillInput): Promise<RepositoryResult<Skill>>;
  updateSkill(id: EntityId, patch: Partial<SkillInput>): Promise<RepositoryResult<Skill>>;
  archiveSkill(id: EntityId): Promise<RepositoryResult<Skill>>;
  listSkillAssessments(skillId: EntityId): Promise<RepositoryResult<SkillAssessment[]>>;
  recordSkillAssessment(input: SkillAssessmentInput): Promise<RepositoryResult<SkillAssessment>>;
}

export interface MentorReviewRepository {
  listReviews(
    entityType?: EntityType,
    entityId?: EntityId
  ): Promise<RepositoryResult<MentorReview[]>>;
  createReview(input: MentorReviewInput): Promise<RepositoryResult<MentorReview>>;
}

export interface BadgeWithEarned {
  definition: BadgeDefinition;
  earned: EarnedBadge | null;
}

export interface GamificationRepository {
  listXPTransactions(): Promise<RepositoryResult<XPTransaction[]>>;
  awardXP(input: XPTransactionInput): Promise<RepositoryResult<XPTransaction>>;
  listBadgesWithStatus(): Promise<RepositoryResult<BadgeWithEarned[]>>;
  evaluateAndAwardBadges(): Promise<RepositoryResult<EarnedBadge[]>>;
}

export interface SettingsRepository {
  getSettings(): Promise<RepositoryResult<AppSettings | null>>;
  saveSettings(input: SettingsInput): Promise<RepositoryResult<AppSettings>>;
  getProfile(): Promise<RepositoryResult<UserProfile | null>>;
  saveProfile(profile: Partial<UserProfile>): Promise<RepositoryResult<UserProfile>>;
}
