# 06 — Feature Specifications and Acceptance Criteria

## 1. Home Base dashboard

**Behaviour**
- Summarize active journeys, current focus, weekly learning time, recent activity, upcoming targets, blocked work, and recent achievements.
- Recommend one Next Best Task with a human-readable reason.
- Let the learner change the active journey or dismiss the suggestion.

**Acceptance criteria**
- Metrics update after edits, task changes, or session changes.
- Empty dashboard provides useful setup actions.
- Recommendation respects prerequisites and does not suggest blocked work as immediately actionable.
- No dashboard metric implies job readiness from completion percentage.

## 2. Roles and journeys

**Behaviour**
- Create multiple roles and journeys; associate journeys with zero, one, or multiple roles.
- Duplicate journeys and customize the duplicate.
- Support target dates, estimated effort, prerequisites, and milestones.

**Acceptance criteria**
- New role names require no code change.
- Deleting a role cannot silently delete linked journeys.
- Reordering persists after refresh.
- A standalone journey works without a role.

## 3. Curriculum editor

**Behaviour**
- Create and manage courses, modules, lessons, and tasks.
- Support standalone courses and content moves.
- Provide keyboard-accessible ordering controls; drag-and-drop is optional enhancement.

**Acceptance criteria**
- Parent-child relationships remain valid after moves.
- Moving content preserves progress, notes, evidence, and resources.
- Destructive action explains affected records.

## 4. Lesson workspace

**Behaviour**
- Present objectives, prerequisites, resources, notes, quests, evidence, assessment, time tracking, and mentor review in one focused view.
- User can record confidence and reflection.
- Completion rules can require tasks and/or assessments.

**Acceptance criteria**
- Lesson works when optional sections are absent.
- User can mark a completed lesson for revision without losing past history.
- Mastery is only awarded when configured criteria are met.

## 5. Resource Vault

**Behaviour**
- Store multiple resource types and free/paid/freemium/unknown access.
- Store why a resource is recommended, verification state, and last-checked date.
- Filter and search resources.

**Acceptance criteria**
- Unverified resources are visibly labelled.
- External links open safely.
- A resource can be marked outdated or broken without deleting its learning record.

## 6. Quests, assessments, and evidence

**Behaviour**
- Quests contain instructions, acceptance criteria, priority, estimated duration, and optional evidence requirements.
- Assessments support multiple attempts and score/feedback history.
- Evidence can be attached to tasks, assessments, or projects.

**Acceptance criteria**
- A completed quest can retain evidence and review history.
- Failed assessment attempts remain visible after a later pass.
- Evidence links are validated for safe protocols and displayed as user-provided references.

## 7. Study sessions and time tracking

**Behaviour**
- Timer supports start, pause, resume, stop, and manual entry.
- Sessions can be assigned to content or left unassigned.
- Dashboard aggregates time by selected period.

**Acceptance criteria**
- Pause/stop cannot double-count duration.
- Manual duration is validated.
- Stored timestamps are consistent across timezone changes.

## 8. Notes

**Behaviour**
- Add Markdown/plain-text notes to any supported entity.
- Search, tag, pin, edit, and archive notes.

**Acceptance criteria**
- Markdown preview sanitizes output and disables arbitrary HTML by default.
- Notes survive content reordering and archiving.

## 9. Mentor Desk

**Behaviour**
- Rubric covers understanding, correctness, edge cases, maintainability, performance, troubleshooting, and communication.
- Record reviewer type and reviewer name where applicable.
- Produce strengths, gaps, and specific next actions.

**Acceptance criteria**
- Self-review is visually distinct from human review.
- Scores include descriptions and do not imply certification.
- Review does not silently change completion or mastery unless an explicit rule applies.

## 10. Gamification

**Behaviour**
- Award XP for meaningful, deduplicated learning actions.
- Show ranks, badges, optional streaks, and weekly quests.
- Let the user reduce or disable rewards and animations.

**Acceptance criteria**
- XP transactions are idempotent.
- Repeatedly toggling a status cannot farm XP.
- XP rules are discoverable.
- Gamification can be disabled while learning data remains intact.

## 11. Growth Stats

**Behaviour**
- Present time, activity, completion, mastery, assessments, skills, and resource freshness separately.
- Allow filtering by date range and journey.

**Acceptance criteria**
- Every chart has a text summary.
- Skill level links to evidence or assessment history.
- No unexplained single score is labelled career readiness.

## 12. Backup and restore

**Behaviour**
- Export all application records in a versioned JSON file.
- Validate restore file and show record counts before confirmation.
- Offer a current-data backup before replacement.

**Acceptance criteria**
- Round-trip import/export preserves IDs and relationships.
- Invalid or unsupported files do not modify current data.
- Failed restore does not leave partial data.
