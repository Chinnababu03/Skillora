export const DIFFICULTY_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

export const CONTENT_STATUSES = ['draft', 'active', 'paused', 'completed', 'archived'] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const PROGRESS_STATUSES = [
  'not-started',
  'in-progress',
  'blocked',
  'needs-review',
  'completed',
  'mastered',
] as const;
export type ProgressStatus = (typeof PROGRESS_STATUSES)[number];

export const PROGRESS_EVENT_SOURCES = ['user', 'rule', 'import'] as const;
export type ProgressEventSource = (typeof PROGRESS_EVENT_SOURCES)[number];

export const TASK_TYPES = [
  'read',
  'watch',
  'practise',
  'code',
  'build',
  'quiz',
  'explain',
  'review',
  'research',
  'custom',
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const TASK_PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const RESOURCE_TYPES = [
  'official-documentation',
  'video',
  'course',
  'article',
  'tutorial',
  'lab',
  'dataset',
  'repository',
  'book',
  'reference',
  'other',
] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

export const ACCESS_TYPES = ['free', 'paid', 'freemium', 'unknown'] as const;
export type AccessType = (typeof ACCESS_TYPES)[number];

export const VERIFICATION_STATUSES = [
  'unverified',
  'verified',
  'broken',
  'outdated',
  'review-due',
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const EVIDENCE_TYPES = [
  'url',
  'text',
  'repository',
  'commit',
  'screenshot-reference',
  'file-reference',
  'test-result',
  'other',
] as const;
export type EvidenceType = (typeof EVIDENCE_TYPES)[number];

export const ASSESSMENT_TYPES = [
  'knowledge-check',
  'practical-assignment',
  'oral-explanation',
  'external-link',
  'custom',
] as const;
export type AssessmentType = (typeof ASSESSMENT_TYPES)[number];

export const REVIEWER_TYPES = ['self', 'human', 'external-tool'] as const;
export type ReviewerType = (typeof REVIEWER_TYPES)[number];

export const SKILL_RELATIONSHIP_TYPES = ['teaches', 'requires', 'assesses', 'supports'] as const;
export type SkillRelationshipType = (typeof SKILL_RELATIONSHIP_TYPES)[number];

export const PROFICIENCY_LEVELS = [
  'unassessed',
  'beginner',
  'developing',
  'proficient',
  'advanced',
] as const;
export type ProficiencyLevel = (typeof PROFICIENCY_LEVELS)[number];

export const GAMIFICATION_MODES = ['full', 'minimal', 'off'] as const;
export type GamificationMode = (typeof GAMIFICATION_MODES)[number];

export const THEME_MODES = ['light', 'dark', 'system'] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export const ENTITY_TYPES = [
  'role',
  'learningPath',
  'course',
  'module',
  'lesson',
  'task',
  'resource',
  'assessment',
  'project',
  'skill',
] as const;
export type EntityType = (typeof ENTITY_TYPES)[number];

export const COMPLETION_RULES = [
  'all-required-tasks',
  'tasks-and-assessment',
  'evidence-and-review',
] as const;
export type CompletionRule = (typeof COMPLETION_RULES)[number];
