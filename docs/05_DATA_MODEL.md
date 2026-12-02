# 05 — Data Model

## 1. Modelling principles

- Every entity has a stable UUID.
- User-created content has `createdAt`, `updatedAt`, and optional `archivedAt`.
- Use explicit parent IDs and `sortOrder` for curriculum hierarchy.
- Do not hard-code role names, providers, technologies, or course catalogues.
- Separate curriculum definitions from learner activity and history.
- Preserve history when content is renamed, moved, or archived.
- Store timestamps as ISO 8601 UTC strings.

## 2. Core entities

### UserProfile
`id`, `displayName`, `experienceSummary`, `currentLevel`, `careerGoals[]`, `weeklyStudyTargetMinutes`, `timezone`, `theme`, `gamificationMode`, `defaultSessionMinutes`, timestamps.

A single-user local-first installation may contain one profile. Profile fields remain optional and editable.

### Role
`id`, `name`, `description`, `targetLevel`, `competencyIds[]`, `iconKey`, `colorKey`, `status`, timestamps, `archivedAt?`.

### LearningPath (Journey)
`id`, `title`, `description`, `goal`, `learnerLevel`, `estimatedMinutes?`, `targetDate?`, `status`, `roleIds[]`, `prerequisitePathIds[]`, `sortOrder`, timestamps, `archivedAt?`.

### Course
`id`, `pathId?`, `title`, `description`, `objectives[]`, `difficulty`, `estimatedMinutes?`, `status`, `sortOrder`, tags, timestamps, `archivedAt?`.

A course with no `pathId` is standalone.

### Module (Stage)
`id`, `courseId`, `title`, `description`, `objectives[]`, `sortOrder`, `estimatedMinutes?`, timestamps, `archivedAt?`.

### Lesson
`id`, `moduleId`, `title`, `summary`, `objectives[]`, `difficulty`, `estimatedMinutes?`, `prerequisiteLessonIds[]`, `completionRule`, `sortOrder`, tags, timestamps, `archivedAt?`.

### Task (Quest)
`id`, `parentType`, `parentId`, `title`, `description`, `taskType`, `requiredForCompletion`, `estimatedMinutes?`, `priority`, `dueDate?`, `acceptanceCriteria[]`, `evidenceRequired`, `sortOrder`, timestamps, `archivedAt?`.

Task types include read, watch, practise, code, build, quiz, explain, review, research, and custom.

### Resource
`id`, `ownerType`, `ownerId`, `title`, `url`, `provider`, `resourceType`, `accessType`, `difficulty`, `language`, `description`, `whyRecommended`, `verificationStatus`, `lastVerifiedAt?`, `reviewAfter?`, `sortOrder`, timestamps, `archivedAt?`.

Verification states: unverified, verified, broken, outdated, and review-due. Access types: free, paid, freemium, unknown.

### ProgressRecord
`id`, `entityType`, `entityId`, `status`, `startedAt?`, `completedAt?`, `timeSpentMinutes`, `confidence?` (1–5), `reflection?`, `isManualOverride`, `overrideReason?`, `updatedAt`.

Store activity history separately if multiple attempts or status transitions must be retained. A current-state record must not erase prior assessment attempts.

### ProgressEvent (recommended history table)
`id`, `entityType`, `entityId`, `previousStatus?`, `newStatus`, `eventAt`, `note?`, `source` (user, rule, import).

### StudySession
`id`, `entityType?`, `entityId?`, `startedAt`, `endedAt?`, `durationMinutes`, `note?`, `focusLabel?`, `createdAt`.

### Note
`id`, `entityType`, `entityId`, `title?`, `body`, `format` (plain-text/markdown), `tags[]`, timestamps, `archivedAt?`.

### Evidence
`id`, `taskId?`, `assessmentAttemptId?`, `projectId?`, `title`, `description?`, `evidenceType`, `value`, `createdAt`.

Evidence types: URL, text, repository, commit, screenshot-reference, file-reference, test-result, and other.

### Assessment
`id`, `entityType`, `entityId`, `title`, `assessmentType`, `instructions`, `questions[]?`, `externalUrl?`, `passThreshold?`, `rubricId?`, timestamps.

### AssessmentAttempt
`id`, `assessmentId`, `attemptedAt`, `score?`, `passed?`, `answers?`, `feedback?`, `nextActions[]`, `evidenceIds[]`.

### MentorReview
`id`, `entityType`, `entityId`, `reviewerType` (self, human, external-tool), `reviewerName?`, `rubricScores`, `strengths[]`, `gaps[]`, `actions[]`, `reviewedAt`.

### Skill
`id`, `name`, `description`, `category?`, `parentSkillId?`, timestamps, `archivedAt?`.

### SkillLink
`id`, `skillId`, `entityType`, `entityId`, `relationshipType` (teaches, requires, assesses, supports).

### SkillAssessment
`id`, `skillId`, `proficiencyLevel`, `assessedAt`, `evidenceIds[]`, `assessmentAttemptId?`, `reviewerType`, `notes?`.

Proficiency levels: unassessed, beginner, developing, proficient, advanced. Allow future levels to be configured.

### Project (Expedition)
`id`, `title`, `description`, `goal`, `status`, `difficulty`, `estimatedMinutes?`, `dueDate?`, `repositoryUrl?`, `sortOrder`, timestamps, `archivedAt?`.

### ProjectMilestone
`id`, `projectId`, `title`, `description`, `acceptanceCriteria[]`, `sortOrder`, `status`, `completedAt?`.

### BadgeDefinition and EarnedBadge
`BadgeDefinition`: `id`, `name`, `description`, `iconKey`, `criteriaType`, `criteriaConfig`, `xpReward`, `isActive`.  
`EarnedBadge`: `id`, `badgeDefinitionId`, `earnedAt`, `evidenceSummary?`.

### XPTransaction
`id`, `sourceType`, `sourceId`, `points`, `reason`, `createdAt`, `idempotencyKey`.

An immutable transaction ledger prevents duplicate reward farming and allows totals to be recalculated.

### AppSettings
`id`, `theme`, `gamificationMode`, `weeklyGoalMinutes`, `timezone`, `reducedMotion`, `dashboardPreferences`, timestamps.

## 3. Relationships

```text
Role <---- many-to-many ----> LearningPath
LearningPath 1 ---- many ---- Course (Course.pathId optional)
Course 1 ---- many ---- Module
Module 1 ---- many ---- Lesson
Lesson / Module / Course / Path 1 ---- many ---- Task
Supported learning entity 1 ---- many ---- Resource
Supported learning entity 1 ---- many ---- Note
Supported learning entity 1 ---- many ---- ProgressRecord / ProgressEvent
Task / AssessmentAttempt / Project 1 ---- many ---- Evidence
Assessment 1 ---- many ---- AssessmentAttempt
Learning entity 1 ---- many ---- MentorReview
Skill many ---- many ---- Role / Journey / Course / Lesson through SkillLink
Project 1 ---- many ---- ProjectMilestone
BadgeDefinition 1 ---- many ---- EarnedBadge
Learning events 1 ---- 0..many ---- XPTransaction
```

## 4. Progress calculation rules

- Task status is recorded directly.
- Lesson progress is derived from required tasks and any configured lesson assessment.
- Module progress is derived from its lessons.
- Course progress is derived from modules.
- Journey progress is derived from its courses and journey-level milestones.
- Archived children are excluded from active progress calculations but retained in history.
- A parent is not Mastered simply because every child was opened or marked Completed.
- Mastery requires configured evidence, assessment, or mentor-review criteria.
- If no child tasks/content exist, display “Not configured” or “No required tasks”; never imply 100% completion.
- Show a count with percentages, e.g. `6 of 10 required quests`.
- Manual overrides must display an override indicator and reason.

## 5. Suggested IndexedDB indexes

Index all primary IDs and frequently queried fields: `roleIds`, `pathId`, `courseId`, `moduleId`, `parentId`, `entityId`, `status`, `updatedAt`, `archivedAt`, `resourceType`, `verificationStatus`, `lastVerifiedAt`, `startedAt`, `skillId`, `projectId`, and `idempotencyKey` where supported. Add compound indexes only after confirming actual query patterns.

## 6. Backup format

Use a versioned JSON format:

```json
{
  "format": "skillora-backup",
  "schemaVersion": 1,
  "appVersion": "0.1.0",
  "exportedAt": "2026-11-28T00:00:00.000Z",
  "data": {
    "roles": [],
    "learningPaths": [],
    "courses": [],
    "modules": [],
    "lessons": [],
    "tasks": [],
    "resources": [],
    "progressRecords": [],
    "progressEvents": [],
    "studySessions": [],
    "notes": [],
    "evidence": [],
    "assessments": [],
    "assessmentAttempts": [],
    "mentorReviews": [],
    "skills": [],
    "skillLinks": [],
    "skillAssessments": [],
    "projects": [],
    "projectMilestones": [],
    "badgeDefinitions": [],
    "earnedBadges": [],
    "xpTransactions": [],
    "settings": []
  }
}
```

The implementation must include every persisted table. Validate schema version, entity shapes, IDs, and references before modifying current data.
