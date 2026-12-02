import { z } from 'zod';
import {
  ACCESS_TYPES,
  ASSESSMENT_TYPES,
  COMPLETION_RULES,
  CONTENT_STATUSES,
  DIFFICULTY_LEVELS,
  ENTITY_TYPES,
  EVIDENCE_TYPES,
  GAMIFICATION_MODES,
  PROFICIENCY_LEVELS,
  RESOURCE_TYPES,
  REVIEWER_TYPES,
  TASK_PRIORITIES,
  TASK_TYPES,
  THEME_MODES,
  VERIFICATION_STATUSES,
} from './enums';

export const safeUrlSchema = z
  .string()
  .trim()
  .min(1, 'URL is required')
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'URL must use http:// or https://');

export const roleInputSchema = z.object({
  name: z.string().trim().min(1, 'Role name is required').max(100),
  description: z.string().trim().max(1000).default(''),
  targetLevel: z.string().trim().max(80).optional(),
  competencyIds: z.array(z.string().min(1)).default([]),
  iconKey: z.string().trim().min(1).default('briefcase'),
  colorKey: z.string().trim().min(1).default('purple'),
  status: z.enum(CONTENT_STATUSES).default('active'),
});

export const learningPathInputSchema = z.object({
  title: z.string().trim().min(1, 'Journey title is required').max(140),
  description: z.string().trim().max(2000).default(''),
  goal: z.string().trim().min(1, 'Goal is required').max(500),
  learnerLevel: z.enum(DIFFICULTY_LEVELS).default('beginner'),
  estimatedMinutes: z.number().int().positive().max(100000).optional(),
  targetDate: z.string().datetime().optional(),
  status: z.enum(CONTENT_STATUSES).default('active'),
  roleIds: z.array(z.string().min(1)).default([]),
  prerequisitePathIds: z.array(z.string().min(1)).default([]),
  sortOrder: z.number().int().min(0).default(0),
});

export const courseInputSchema = z.object({
  pathId: z.string().min(1).optional(),
  title: z.string().trim().min(1, 'Course title is required').max(140),
  description: z.string().trim().max(2000).default(''),
  objectives: z.array(z.string().trim().min(1)).default([]),
  difficulty: z.enum(DIFFICULTY_LEVELS).default('beginner'),
  estimatedMinutes: z.number().int().positive().max(50000).optional(),
  status: z.enum(CONTENT_STATUSES).default('active'),
  sortOrder: z.number().int().min(0).default(0),
  tags: z.array(z.string().trim().min(1)).default([]),
});

export const moduleInputSchema = z.object({
  courseId: z.string().min(1, 'Course ID is required'),
  title: z.string().trim().min(1, 'Stage title is required').max(140),
  description: z.string().trim().max(2000).default(''),
  objectives: z.array(z.string().trim().min(1)).default([]),
  sortOrder: z.number().int().min(0).default(0),
  estimatedMinutes: z.number().int().positive().max(20000).optional(),
});

export const lessonInputSchema = z.object({
  moduleId: z.string().min(1, 'Module ID is required'),
  title: z.string().trim().min(1, 'Lesson title is required').max(160),
  summary: z.string().trim().max(2000).default(''),
  objectives: z.array(z.string().trim().min(1)).default([]),
  difficulty: z.enum(DIFFICULTY_LEVELS).default('beginner'),
  estimatedMinutes: z.number().int().positive().max(5000).optional(),
  prerequisiteLessonIds: z.array(z.string().min(1)).default([]),
  completionRule: z.enum(COMPLETION_RULES).default('all-required-tasks'),
  sortOrder: z.number().int().min(0).default(0),
  tags: z.array(z.string().trim().min(1)).default([]),
});

export const taskInputSchema = z.object({
  parentType: z.enum(['lesson', 'module', 'course', 'learningPath']),
  parentId: z.string().min(1, 'Parent ID is required'),
  title: z.string().trim().min(1, 'Quest title is required').max(160),
  description: z.string().trim().max(3000).default(''),
  taskType: z.enum(TASK_TYPES).default('practise'),
  customTypeLabel: z.string().trim().max(60).optional(),
  requiredForCompletion: z.boolean().default(true),
  estimatedMinutes: z.number().int().positive().max(2000).optional(),
  priority: z.enum(TASK_PRIORITIES).default('medium'),
  dueDate: z.string().datetime().optional(),
  acceptanceCriteria: z.array(z.string().trim().min(1)).default([]),
  evidenceRequired: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const resourceInputSchema = z.object({
  ownerType: z.enum(ENTITY_TYPES),
  ownerId: z.string().min(1, 'Owner ID is required'),
  title: z.string().trim().min(1, 'Resource title is required').max(200),
  url: safeUrlSchema,
  provider: z.string().trim().min(1, 'Provider is required').max(100),
  resourceType: z.enum(RESOURCE_TYPES).default('article'),
  accessType: z.enum(ACCESS_TYPES).default('free'),
  difficulty: z.enum(DIFFICULTY_LEVELS).default('beginner'),
  language: z.string().trim().min(2).max(20).default('en'),
  description: z.string().trim().max(1500).default(''),
  whyRecommended: z.string().trim().max(1000).default(''),
  verificationStatus: z.enum(VERIFICATION_STATUSES).default('unverified'),
  lastVerifiedAt: z.string().datetime().optional(),
  reviewAfter: z.string().datetime().optional(),
  sortOrder: z.number().int().min(0).default(0),
});

export const studySessionInputSchema = z.object({
  entityType: z.enum(ENTITY_TYPES).optional(),
  entityId: z.string().min(1).optional(),
  startedAt: z.string().datetime(),
  endedAt: z.string().datetime().optional(),
  durationMinutes: z.number().int().min(1).max(1440),
  note: z.string().trim().max(1000).optional(),
  focusLabel: z.string().trim().max(80).optional(),
});

export const noteInputSchema = z.object({
  entityType: z.enum(ENTITY_TYPES),
  entityId: z.string().min(1),
  title: z.string().trim().max(160).optional(),
  body: z.string().trim().min(1, 'Note content is required').max(50000),
  format: z.enum(['plain-text', 'markdown']).default('markdown'),
  tags: z.array(z.string().trim().min(1)).default([]),
  pinned: z.boolean().default(false),
});

export const evidenceInputSchema = z.object({
  taskId: z.string().min(1).optional(),
  assessmentAttemptId: z.string().min(1).optional(),
  projectId: z.string().min(1).optional(),
  title: z.string().trim().min(1, 'Evidence title is required').max(160),
  description: z.string().trim().max(1500).optional(),
  evidenceType: z.enum(EVIDENCE_TYPES),
  value: z.string().trim().min(1, 'Evidence value is required').max(2000),
});

export const settingsInputSchema = z.object({
  theme: z.enum(THEME_MODES).default('system'),
  gamificationMode: z.enum(GAMIFICATION_MODES).default('full'),
  weeklyGoalMinutes: z.number().int().min(15).max(5000).default(300),
  timezone: z.string().trim().min(1).default('UTC'),
  reducedMotion: z.boolean().default(false),
  dashboardPreferences: z.record(z.string(), z.unknown()).default({}),
});

export const assessmentInputSchema = z.object({
  entityType: z.enum(ENTITY_TYPES),
  entityId: z.string().min(1, 'Entity ID is required'),
  title: z.string().trim().min(1, 'Assessment title is required').max(160),
  assessmentType: z.enum(ASSESSMENT_TYPES).default('knowledge-check'),
  instructions: z.string().trim().max(4000).default(''),
  externalUrl: safeUrlSchema.optional(),
  passThreshold: z.number().min(0).max(100).optional(),
});

export const assessmentAttemptInputSchema = z.object({
  assessmentId: z.string().min(1, 'Assessment ID is required'),
  score: z.number().min(0).max(100).optional(),
  passed: z.boolean().optional(),
  feedback: z.string().trim().max(3000).optional(),
  nextActions: z.array(z.string().trim().min(1)).default([]),
  evidenceIds: z.array(z.string().min(1)).default([]),
});

export const skillInputSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required').max(120),
  description: z.string().trim().max(2000).default(''),
  category: z.string().trim().max(80).optional(),
  parentSkillId: z.string().min(1).optional(),
});

export const skillAssessmentInputSchema = z.object({
  skillId: z.string().min(1, 'Skill ID is required'),
  proficiencyLevel: z.enum(PROFICIENCY_LEVELS),
  evidenceIds: z.array(z.string().min(1)).default([]),
  assessmentAttemptId: z.string().min(1).optional(),
  reviewerType: z.enum(REVIEWER_TYPES).default('self'),
  notes: z.string().trim().max(2000).optional(),
});

export const mentorReviewInputSchema = z.object({
  entityType: z.enum(ENTITY_TYPES),
  entityId: z.string().min(1, 'Target entity ID is required'),
  reviewerType: z.enum(REVIEWER_TYPES).default('self'),
  reviewerName: z.string().trim().max(120).optional(),
  rubricScores: z.record(z.string(), z.number().int().min(1).max(5)).default({}),
  strengths: z.array(z.string().trim().min(1)).default([]),
  gaps: z.array(z.string().trim().min(1)).default([]),
  actions: z.array(z.string().trim().min(1)).default([]),
});

export const xpTransactionInputSchema = z.object({
  sourceType: z.string().trim().min(1),
  sourceId: z.string().trim().min(1),
  points: z.number().int().positive().max(10000),
  reason: z.string().trim().min(1).max(200),
  idempotencyKey: z.string().trim().min(1).max(200),
});

export type RoleInput = z.infer<typeof roleInputSchema>;
export type LearningPathInput = z.infer<typeof learningPathInputSchema>;
export type CourseInput = z.infer<typeof courseInputSchema>;
export type ModuleInput = z.infer<typeof moduleInputSchema>;
export type LessonInput = z.infer<typeof lessonInputSchema>;
export type TaskInput = z.infer<typeof taskInputSchema>;
export type ResourceInput = z.infer<typeof resourceInputSchema>;
export type StudySessionInput = z.infer<typeof studySessionInputSchema>;
export type NoteInput = z.infer<typeof noteInputSchema>;
export type EvidenceInput = z.infer<typeof evidenceInputSchema>;
export type SettingsInput = z.infer<typeof settingsInputSchema>;
export type AssessmentInput = z.infer<typeof assessmentInputSchema>;
export type AssessmentAttemptInput = z.infer<typeof assessmentAttemptInputSchema>;
export type SkillInput = z.infer<typeof skillInputSchema>;
export type SkillAssessmentInput = z.infer<typeof skillAssessmentInputSchema>;
export type MentorReviewInput = z.infer<typeof mentorReviewInputSchema>;
export type XPTransactionInput = z.infer<typeof xpTransactionInputSchema>;
