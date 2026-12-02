import type {
  AccessType,
  AssessmentType,
  CompletionRule,
  ContentStatus,
  DifficultyLevel,
  EntityType,
  EvidenceType,
  GamificationMode,
  ProficiencyLevel,
  ProgressEventSource,
  ProgressStatus,
  ResourceType,
  ReviewerType,
  SkillRelationshipType,
  TaskPriority,
  TaskType,
  ThemeMode,
  VerificationStatus,
} from './enums';

export type ISOTimestamp = string;
export type EntityId = string;

export interface Timestamps {
  createdAt: ISOTimestamp;
  updatedAt: ISOTimestamp;
}

export interface Archivable {
  archivedAt?: ISOTimestamp;
}

export interface UserProfile extends Timestamps {
  id: EntityId;
  displayName?: string;
  avatarUrl?: string;
  experienceSummary?: string;
  currentLevel?: string;
  careerGoals: string[];
  weeklyStudyTargetMinutes: number;
  timezone: string;
  theme: ThemeMode;
  gamificationMode: GamificationMode;
  defaultSessionMinutes: number;
}

export interface Role extends Timestamps, Archivable {
  id: EntityId;
  name: string;
  description: string;
  targetLevel?: string;
  competencyIds: EntityId[];
  iconKey: string;
  colorKey: string;
  status: ContentStatus;
}

export interface LearningPath extends Timestamps, Archivable {
  id: EntityId;
  title: string;
  description: string;
  goal: string;
  learnerLevel: DifficultyLevel;
  estimatedMinutes?: number;
  targetDate?: ISOTimestamp;
  status: ContentStatus;
  roleIds: EntityId[];
  prerequisitePathIds: EntityId[];
  sortOrder: number;
}

export interface Course extends Timestamps, Archivable {
  id: EntityId;
  pathId?: EntityId;
  title: string;
  description: string;
  objectives: string[];
  difficulty: DifficultyLevel;
  estimatedMinutes?: number;
  status: ContentStatus;
  sortOrder: number;
  tags: string[];
}

export interface Module extends Timestamps, Archivable {
  id: EntityId;
  courseId: EntityId;
  title: string;
  description: string;
  objectives: string[];
  sortOrder: number;
  estimatedMinutes?: number;
}

export interface Lesson extends Timestamps, Archivable {
  id: EntityId;
  moduleId: EntityId;
  title: string;
  summary: string;
  objectives: string[];
  difficulty: DifficultyLevel;
  estimatedMinutes?: number;
  prerequisiteLessonIds: EntityId[];
  completionRule: CompletionRule;
  sortOrder: number;
  tags: string[];
}

export interface Task extends Timestamps, Archivable {
  id: EntityId;
  parentType: Extract<EntityType, 'lesson' | 'module' | 'course' | 'learningPath'>;
  parentId: EntityId;
  title: string;
  description: string;
  taskType: TaskType;
  customTypeLabel?: string;
  requiredForCompletion: boolean;
  estimatedMinutes?: number;
  priority: TaskPriority;
  dueDate?: ISOTimestamp;
  acceptanceCriteria: string[];
  evidenceRequired: boolean;
  sortOrder: number;
}

export interface Resource extends Timestamps, Archivable {
  id: EntityId;
  ownerType: EntityType;
  ownerId: EntityId;
  title: string;
  url: string;
  provider: string;
  resourceType: ResourceType;
  accessType: AccessType;
  difficulty: DifficultyLevel;
  language: string;
  description: string;
  whyRecommended: string;
  verificationStatus: VerificationStatus;
  lastVerifiedAt?: ISOTimestamp;
  reviewAfter?: ISOTimestamp;
  sortOrder: number;
}

export interface ProgressRecord {
  id: EntityId;
  entityType: EntityType;
  entityId: EntityId;
  status: ProgressStatus;
  startedAt?: ISOTimestamp;
  completedAt?: ISOTimestamp;
  timeSpentMinutes: number;
  confidence?: 1 | 2 | 3 | 4 | 5;
  reflection?: string;
  isManualOverride: boolean;
  overrideReason?: string;
  updatedAt: ISOTimestamp;
}

export interface ProgressEvent {
  id: EntityId;
  entityType: EntityType;
  entityId: EntityId;
  previousStatus?: ProgressStatus;
  newStatus: ProgressStatus;
  eventAt: ISOTimestamp;
  note?: string;
  source: ProgressEventSource;
}

export interface StudySession {
  id: EntityId;
  entityType?: EntityType;
  entityId?: EntityId;
  startedAt: ISOTimestamp;
  endedAt?: ISOTimestamp;
  durationMinutes: number;
  note?: string;
  focusLabel?: string;
  createdAt: ISOTimestamp;
}

export interface Note extends Timestamps, Archivable {
  id: EntityId;
  entityType: EntityType;
  entityId: EntityId;
  title?: string;
  body: string;
  format: 'plain-text' | 'markdown';
  tags: string[];
  pinned: boolean;
}

export interface Evidence {
  id: EntityId;
  taskId?: EntityId;
  assessmentAttemptId?: EntityId;
  projectId?: EntityId;
  title: string;
  description?: string;
  evidenceType: EvidenceType;
  value: string;
  createdAt: ISOTimestamp;
}

export interface AssessmentQuestion {
  id: EntityId;
  prompt: string;
  options?: string[];
  expectedAnswer?: string;
}

export interface Assessment extends Timestamps {
  id: EntityId;
  entityType: EntityType;
  entityId: EntityId;
  title: string;
  assessmentType: AssessmentType;
  instructions: string;
  questions?: AssessmentQuestion[];
  externalUrl?: string;
  passThreshold?: number;
  rubricId?: EntityId;
}

export interface AssessmentAttempt {
  id: EntityId;
  assessmentId: EntityId;
  attemptedAt: ISOTimestamp;
  score?: number;
  passed?: boolean;
  answers?: Record<string, string>;
  feedback?: string;
  nextActions: string[];
  evidenceIds: EntityId[];
}

export interface MentorReview {
  id: EntityId;
  entityType: EntityType;
  entityId: EntityId;
  reviewerType: ReviewerType;
  reviewerName?: string;
  rubricScores: Record<string, number>;
  strengths: string[];
  gaps: string[];
  actions: string[];
  reviewedAt: ISOTimestamp;
}

export interface Skill extends Timestamps, Archivable {
  id: EntityId;
  name: string;
  description: string;
  category?: string;
  parentSkillId?: EntityId;
}

export interface SkillLink {
  id: EntityId;
  skillId: EntityId;
  entityType: EntityType;
  entityId: EntityId;
  relationshipType: SkillRelationshipType;
}

export interface SkillAssessment {
  id: EntityId;
  skillId: EntityId;
  proficiencyLevel: ProficiencyLevel;
  assessedAt: ISOTimestamp;
  evidenceIds: EntityId[];
  assessmentAttemptId?: EntityId;
  reviewerType: ReviewerType;
  notes?: string;
}

export interface Project extends Timestamps, Archivable {
  id: EntityId;
  title: string;
  description: string;
  goal: string;
  status: ContentStatus;
  difficulty: DifficultyLevel;
  estimatedMinutes?: number;
  dueDate?: ISOTimestamp;
  repositoryUrl?: string;
  sortOrder: number;
}

export interface ProjectMilestone {
  id: EntityId;
  projectId: EntityId;
  title: string;
  description: string;
  acceptanceCriteria: string[];
  sortOrder: number;
  status: ProgressStatus;
  completedAt?: ISOTimestamp;
}

export interface BadgeDefinition {
  id: EntityId;
  name: string;
  description: string;
  iconKey: string;
  criteriaType: string;
  criteriaConfig: Record<string, unknown>;
  xpReward: number;
  isActive: boolean;
}

export interface EarnedBadge {
  id: EntityId;
  badgeDefinitionId: EntityId;
  earnedAt: ISOTimestamp;
  evidenceSummary?: string;
}

export interface XPTransaction {
  id: EntityId;
  sourceType: string;
  sourceId: EntityId;
  points: number;
  reason: string;
  createdAt: ISOTimestamp;
  idempotencyKey: string;
}

export interface AppSettings extends Timestamps {
  id: EntityId;
  theme: ThemeMode;
  gamificationMode: GamificationMode;
  weeklyGoalMinutes: number;
  timezone: string;
  reducedMotion: boolean;
  dashboardPreferences: Record<string, unknown>;
}
